/* Trishna shared solar engine — pure functions, no DOM. All numbers are ESTIMATES; assumptions are exposed in SE.A so the UI can show them. */
(function(root){
var A={
  yieldPerKwMonth:120,      // units per kW per month (annual ≈1440) — conservative for Tripura
  roofSqftPerKw:100,        // shadow-free roof needed per kW
  pricePerKw:null,          // optional manual ₹/kW override; default = Trishna price book (same as website quote builder)
  tariff:7.5,               // ₹/unit blended average (set by Trishna)
  tariffEscalation:0.03,    // yearly grid-tariff rise
  degradation:0.005,        // yearly panel output loss
  years:25,
  inverterYear:12,inverterPct:0.12, // inverter replacement (share of gross cost) assumed in this year
  fdRate:0.07,              // bank fixed-deposit comparison
  co2PerKwh:0.82,           // kg CO2 per grid kWh (approx. Indian grid)
  kgPerTree:21,             // kg CO2 absorbed per tree per year (approx.)
  lat:23.25,                // Belonia, South Tripura
  profile:[1.08,1.12,1.15,1.05,0.9,0.7,0.7,0.75,0.8,0.95,1.05,1.05] // relative monthly yield Jan..Dec (est.)
};
/* Trishna price book — exact port of website TPS.quickPrice (standard quality). 2kW on-grid 1,60,000 · 3kW on-grid 2,25,000 · 3kW hybrid 3,00,000 · 3kW off-grid 4,25,000 */
var INV={on:[0,0,28800,40700,48000,55000,65000,73000,85000,95000,105000],hy:[0,30000,40000,50700,62000,75000,90000,102000,115000,128000,140000],off:[0,30000,40000,50400,65000,80000,95000,108000,120000,133000,145000]},XTRA={on:10000,hy:13000,off:13000};
var TYPES={on:'অন-গ্রিড',hy:'হাইব্রিড',off:'অফ-গ্রিড'};
function priceInt(T,kw,bat){var ip=kw<=10?INV[T][kw]:INV[T][10]+(kw-10)*XTRA[T];var np=Math.ceil(kw*1000*(T==='off'?1.15:1)/550-1e-9);
  var base=Math.min(80000,Math.max(15000,Math.round((15000+65000*(kw-2)/28)/500)*500)),inst=Math.min(80000,base+(T==='hy'?2000:T==='off'?5000:0));
  var bt=(T==='on')?0:(bat||(T==='hy'?2.5:7.5))*22000+(T==='hy'?8000:12500);
  return np*17800+ip+10000*kw+5000+5000*kw+(T==='off'?0:10000)+bt+inst;}
function price(T,kw,bat){T=INV[T]?T:'on';kw=Math.max(2,+kw||2);if(kw%1&&kw<=10){var a=Math.floor(kw),b=Math.ceil(kw),f=kw-a;return Math.round(priceInt(T,a,bat)*(1-f)+priceInt(T,b,bat)*f);}return priceInt(T,kw,bat);}
function subsidy(kw){kw=+kw||0;if(kw<1)return 0;return kw>=3?85800:kw>=2?66000:33000;}   // Tripura: ₹33,000 / 66,000 / 85,800
function round(n,d){var p=Math.pow(10,d||0);return Math.round(n*p)/p;}
function size(o){o=o||{};var tariff=+o.tariff||A.tariff,units=+o.units||(+o.bill?Math.round(+o.bill/tariff):0);if(!units)return null;
  var need=Math.max(2,Math.ceil(units/A.yieldPerKwMonth*2)/2),roof=+o.roofSqft>0?Math.floor(+o.roofSqft/A.roofSqftPerKw*2)/2:null,kw=need,limited=false;
  if(roof!==null&&roof<need){kw=Math.max(roof,0);limited=true;}
  if(o.maxKw)kw=Math.min(kw,o.maxKw);
  return {units:units,need:need,roofKw:roof,kw:kw,roofLimited:limited,roofNeeded:Math.round(kw*A.roofSqftPerKw)};}
function cost(kw,o){o=o||{};var T=INV[o.type]?o.type:'on',pk=+o.pricePerKw||A.pricePerKw,gross=pk?Math.round(kw*pk):price(T,kw,o.bat),sub=(o.noSubsidy||T==='off')?0:subsidy(kw);return {gross:gross,subsidy:sub,net:Math.max(0,gross-sub)};}
function project(kw,o){o=o||{};var tariff=+o.tariff||A.tariff,esc=o.escalation!=null?+o.escalation:A.tariffEscalation,deg=o.degradation!=null?+o.degradation:A.degradation,Y=o.years||A.years,
  c=cost(kw,o),yr=[],cum=[],grid=[],cf=[-c.net],tot=0,gtot=0,pay=null,units1=kw*A.yieldPerKwMonth*12,unitsUsed=o.units?o.units*12:null;
  for(var y=1;y<=Y;y++){var gen=units1*Math.pow(1-deg,y-1),t=tariff*Math.pow(1+esc,y-1),useful=unitsUsed!=null?Math.min(gen,unitsUsed):gen,sv=useful*t,rep=(y===A.inverterYear&&!o.noReplace)?c.gross*A.inverterPct:0;
    yr.push(Math.round(sv));tot+=sv-rep;cum.push(Math.round(tot-c.net));cf.push(sv-rep);
    if(unitsUsed!=null)gtot+=unitsUsed*t;
    if(pay===null&&tot>=c.net){var prev=tot-(sv-rep);pay=(y-1)+(c.net-prev)/Math.max(1,sv-rep);}}
  return {cost:c,yearly:yr,cum:cum,total:Math.round(tot),net25:Math.round(tot-c.net),payback:pay===null?null:round(pay,1),irr:irr(cf),gridTotal:Math.round(gtot),replaceCost:Math.round(c.gross*A.inverterPct),year1:yr[0],unitsYear1:Math.round(units1)};}
function irr(cf){var lo=-0.9,hi=1,f=function(r){return cf.reduce(function(a,v,i){return a+v/Math.pow(1+r,i);},0);};if(f(lo)*f(hi)>0)return null;
  for(var i=0;i<80;i++){var m=(lo+hi)/2;if(f(lo)*f(m)<=0)hi=m;else lo=m;}return round((lo+hi)/2*100,1);}
function emi(P,annualPct,months){var r=annualPct/1200;if(!P||!months)return 0;if(!r)return Math.round(P/months);return Math.round(P*r*Math.pow(1+r,months)/(Math.pow(1+r,months)-1));}
function fdCompare(net,Y,o){o=o||{};var r=o.fdRate!=null?o.fdRate:A.fdRate,out=[];for(var y=1;y<=(Y||A.years);y++)out.push(Math.round(net*Math.pow(1+r,y)-net));return out;}
function co2(unitsYear){var kg=unitsYear*A.co2PerKwh;return {kgYear:Math.round(kg),trees:Math.round(kg/A.kgPerTree),tons25:round(kg*A.years/1000*0.9,1)};}
function monthly(kw){var base=kw*A.yieldPerKwMonth,sum=A.profile.reduce(function(a,b){return a+b;},0)/12;return A.profile.map(function(f){return Math.round(base*f/sum);});}
function sun(month,lat){lat=lat==null?A.lat:lat;var days=[31,28,31,30,31,30,31,31,30,31,30,31],n=0,i;for(i=0;i<month;i++)n+=days[i];n+=Math.round(days[month]/2);
  var dec=23.44*Math.sin((2*Math.PI/365)*(284+n)),rad=Math.PI/180,x=-Math.tan(lat*rad)*Math.tan(dec*rad),hrs=2/15*Math.acos(Math.max(-1,Math.min(1,x)))/rad,elev=90-Math.abs(lat-dec);
  return {declination:round(dec,1),dayHours:round(hrs,2),noonElevation:round(elev,1),shadowRatio:round(1/Math.tan(elev*rad),2)};}
var APPL=[['fan','সিলিং ফ্যান',70,10,1,'🌀'],['led','LED বাল্ব (১০W)',10,6,1,'💡'],['tube','টিউবলাইট',36,5,1,'💡'],['tv','টিভি',100,5,1,'📺'],['fridge','ফ্রিজ',150,24,0.35,'🧊'],['ac','এসি (১.৫ টন)',1400,6,0.6,'❄'],['pump','পানির পাম্প (০.৫HP)',400,1,1,'🚰'],['wm','ওয়াশিং মেশিন',500,1,1,'🧺'],['geyser','গিজার',2000,0.5,1,'🚿'],['iron','ইস্ত্রি',1000,0.4,1,'👔'],['induction','ইন্ডাকশন চুলা',1800,1.5,0.7,'🍳'],['rice','রাইস কুকার',700,1,0.6,'🍚'],['pc','কম্পিউটার/ল্যাপটপ',120,5,1,'💻'],['router','ওয়াইফাই রাউটার',10,24,1,'📶'],['charger','মোবাইল চার্জ',10,3,1,'🔋'],['mixer','মিক্সার',500,0.3,1,'🥤'],['cooler','এয়ার কুলার',200,6,1,'🌬'],['shop','দোকানের লাইট+ফ্যান',300,10,1,'🏪']];
function applUnits(id,qty,hours){for(var i=0;i<APPL.length;i++)if(APPL[i][0]===id){var a=APPL[i];return round(a[2]*(hours==null?a[3]:hours)*a[4]*30/1000*(+qty||0),1);}return 0;}
var SE={price:price,TYPES:TYPES,A:A,subsidy:subsidy,size:size,cost:cost,project:project,irr:irr,emi:emi,fdCompare:fdCompare,co2:co2,monthly:monthly,sun:sun,APPL:APPL,applUnits:applUnits,round:round};
if(typeof module!=='undefined')module.exports=SE;root.SE=SE;
})(typeof window!=='undefined'?window:globalThis);
