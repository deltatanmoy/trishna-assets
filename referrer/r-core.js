/* Referrer portal core — stats, levels, badges, next-best-action engine. Pure client logic over the referrer's own rows. */
(function(){
if(window.TPSR&&window.TPSR.v)return;
var K=window.TPS,DAY=864e5,OPEN=['submitted','contacted','confirmed'],PROB={submitted:.15,contacted:.3,confirmed:.8};
var MON=['জানু','ফেব্রু','মার্চ','এপ্রি','মে','জুন','জুলা','আগ','সেপ্টে','অক্টো','নভে','ডিসে'];
var STG={submitted:['জমা হয়েছে','📝'],contacted:['যোগাযোগ হয়েছে','📞'],confirmed:['কনফার্ম','✅'],installed:['ইনস্টল হয়েছে','🏠'],rejected:['বাতিল','✖']};
function ymIST(d){var s=new Date(d).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});return s.slice(0,7);}
function stats(P){var rows=P.rows||[],by={},i;rows.forEach(function(r){by[r.status]=(by[r.status]||0)+1;});
  var inst=by.installed||0,rej=by.rejected||0,open=rows.filter(function(r){return OPEN.indexOf(r.status)>=0;});
  var rw=rows.filter(function(r){return +r.reward>0&&r.reward_status!=='cancelled';}),avgData=rw.length?rw.reduce(function(a,r){return a+ +r.reward;},0)/rw.length:0,avgMan=+K.store.get('avgrw',0)||0,avg=avgData||avgMan;
  var paid=0,due=0;rows.forEach(function(r){if(r.reward_status==='paid')paid+=+r.reward||0;else if(r.reward_status==='approved')due+=+r.reward||0;});
  var exp=open.reduce(function(a,r){return a+(PROB[r.status]||0)*avg;},0),resolved=inst+rej;
  var now=new Date(),mon=[];for(i=5;i>=0;i--){var d=new Date(now.getFullYear(),now.getMonth()-i,15),k=ymIST(d);mon.push({k:k,label:MON[d.getMonth()],total:0,installed:0});}
  rows.forEach(function(r){var k=ymIST(r.created_at);mon.forEach(function(m){if(m.k===k){m.total++;if(r.status==='installed')m.installed++;}});});
  var week=rows.filter(function(r){return Date.now()-new Date(r.created_at)<7*DAY;}).length,streak=0;
  for(i=0;i<52;i++){var a=Date.now()-(i+1)*7*DAY,b=Date.now()-i*7*DAY,has=rows.some(function(r){var t=new Date(r.created_at).getTime();return t>=a&&t<b;});if(has)streak++;else if(i>0||!has){if(i===0&&!has)continue;break;}}
  var last=rows.length?Math.floor((Date.now()-new Date(rows[0].created_at))/DAY):null,monthNow=mon[5];
  return {total:rows.length,by:by,installed:inst,open:open,rejected:rej,paid:paid,due:due,avg:avg,avgFromData:!!avgData,expected:Math.round(exp),conv:resolved>=3?inst/resolved:null,months:mon,week:week,streak:streak,lastDays:last,monthTotal:monthNow.total,monthInstalled:monthNow.installed,levelInfo:window.TPSR_level(inst)};}
function refLink(P,CFG){return CFG.base+'customer/?ref='+encodeURIComponent(P.R.code);}
function ago(t){var d=Math.floor((Date.now()-new Date(t))/DAY);return d<=0?'আজ':d===1?'গতকাল':d+' দিন আগে';}
function waTo(phone,msg){var p=String(phone||'').replace(/\D/g,'').slice(-10);return 'https://wa.me/91'+p+'?text='+encodeURIComponent(msg);}
function actions(P,st,CFG){var A=[],R=P.R;
  if(!R.upi)A.push({i:'💳',t:'UPI ID যোগ করুন — না হলে রিওয়ার্ড পাঠানো যাবে না।',go:'more',cta:'UPI দিন',p:1});
  if(st.due>0)A.push({i:'💰',t:K.inr(st.due)+' রিওয়ার্ড অনুমোদিত — পেমেন্টের অপেক্ষায়। দেরি হলে সাপোর্টে জানান।',wa:K.wa(CFG.wa,'নমস্কার, আমি রেফারার '+R.name+' ('+R.code+')। আমার অনুমোদিত রিওয়ার্ডের পেমেন্ট সম্পর্কে জানতে চাই।'),cta:'সাপোর্টে জানান',p:1});
  P.rows.filter(function(r){return r.status==='confirmed';}).slice(0,2).forEach(function(r){A.push({i:'🎉',t:r.name+' কনফার্ম হয়েছেন! ইনস্টলেশনের জন্য প্রস্তুত থাকতে একবার ধন্যবাদ জানান।',wa:waTo(r.phone,'নমস্কার '+r.name+', আপনার সোলার প্রজেক্ট এগোচ্ছে জেনে খুশি হলাম! Trishna Power Solution-এর টিম শিগগিরই যোগাযোগ করবে।'),cta:'WhatsApp',p:2});});
  P.rows.filter(function(r){return r.status==='submitted'&&Date.now()-new Date(r.created_at)>2*DAY;}).slice(0,3).forEach(function(r){A.push({i:'⏰',t:r.name+' — '+ago(r.created_at)+' জমা, এখনও যোগাযোগ হয়নি। একটি নরম ফলো-আপ পাঠান।',wa:waTo(r.phone,'নমস্কার '+r.name+', আমি '+R.name+'। সোলার নিয়ে যে কথা হয়েছিল — Trishna Power Solution-এর টিম আপনাকে ফোন করবে। সুবিধামতো সময় জানালে ভালো হয়।'),cta:'ফলো-আপ',p:3});});
  if(st.lastDays===null)A.push({i:'🚀',t:'এখনও কোনো রেফারেল নেই। আজ একজনের সঙ্গেই শুরু করুন — বাড়ির বিল জিজ্ঞেস করে।',go:'refer',cta:'প্রথম রেফারেল',p:4});
  else if(st.lastDays>=14)A.push({i:'📣',t:st.lastDays+' দিন কোনো নতুন রেফারেল নেই। এ সপ্তাহে ২ জনের সঙ্গে কথা বলুন — পোস্টার/মেসেজ রেডি আছে।',go:'share',cta:'শেয়ার-কিট',p:4});
  if(st.week<(+K.store.get('wgoal',2)||2)&&st.lastDays!==null&&st.lastDays<14)A.push({i:'🎯',t:'সাপ্তাহিক লক্ষ্য: '+(+K.store.get('wgoal',2)||2)+' জন — এ সপ্তাহে '+st.week+' জন হয়েছে।',go:'refer',cta:'রেফার করুন',p:5});
  return A.sort(function(a,b){return a.p-b.p;}).slice(0,5);}
function badges(P,st){var x=K.store.get('badges',{});return [
  ['first','🌟','প্রথম পদক্ষেপ','প্রথম রেফারেল জমা',st.total>=1],['five','✋','পাঁচের হাত','৫টি রেফারেল',st.total>=5],['ten','🔟','দশে দশ','১০টি রেফারেল',st.total>=10],
  ['inst1','🏠','প্রথম ইনস্টল','প্রথম সফল ইনস্টলেশন',st.installed>=1],['inst3','🥈','তিনের জাদু','৩টি সফল ইনস্টল',st.installed>=3],['inst10','👑','ইনস্টল-কিং','১০টি সফল ইনস্টল',st.installed>=10],
  ['streak','🔥','ধারাবাহিক','টানা ৩ সপ্তাহ রেফারেল',st.streak>=3],['paid','💸','প্রথম আয়','প্রথম রিওয়ার্ড পরিশোধ',st.paid>0],
  ['poster','🎨','ডিজাইনার','পোস্টার তৈরি করেছেন',!!x.poster],['quiz','🧠','পিচ-মাস্টার','পিচ কুইজে ৮০%+',!!x.quiz],['lb','📈','র‍্যাঙ্কার','লিডারবোর্ডে নাম এসেছে',!!x.lb]].map(function(b){return {id:b[0],icon:b[1],name:b[2],desc:b[3],ok:b[4]};});}
function award(id){var x=K.store.get('badges',{});if(x[id])return false;x[id]=Date.now();K.store.set('badges',x);return true;}
function timeline(r){var order=['submitted','contacted','confirmed','installed'],idx=order.indexOf(r.status),rej=r.status==='rejected';
  var steps=order.map(function(s,i){return [STG[s][1],STG[s][0],!rej&&i<=idx];});steps.push(['💰','রিওয়ার্ড অনুমোদিত',r.reward_status==='approved'||r.reward_status==='paid']);steps.push(['🏦','পরিশোধিত',r.reward_status==='paid']);
  if(rej)return '<div class="k-pill r">বাতিল হয়েছে</div>';
  return '<div style="display:flex;gap:2px;margin:8px 0">'+steps.map(function(s,i){return '<div style="flex:1;text-align:center;font-size:10.5px;color:'+(s[2]?'var(--k-g)':'var(--k-mut)')+';font-weight:'+(s[2]?800:500)+'"><div style="font-size:18px;filter:'+(s[2]?'none':'grayscale(1) opacity(.45)')+'">'+s[0]+'</div><div class="k-bar" style="height:4px;margin:3px 0"><i style="width:'+(s[2]?100:0)+'%"></i></div>'+s[1]+'</div>';}).join('')+'</div>';}
window.TPSR={v:1,stats:stats,refLink:refLink,ago:ago,waTo:waTo,actions:actions,badges:badges,award:award,timeline:timeline,STG:STG,MON:MON,PROB:PROB};
})();
