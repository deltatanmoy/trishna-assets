/* TPSPrint — shared print helpers for Trishna staff tools (no CDN, no libraries).
   pack()        efficient rectangle packing onto A4 / 4x6 / any sheet (MaxRects, rotation, cutting gap) — less paper waste
   sheetCanvas() render one packed sheet to a canvas at chosen DPI (calls your draw function per item)
   pdf()         multi-page PDF (JPEG pages) in exact paper size
   htmlToCanvas()  render a small HTML+CSS snippet (e.g. ID card) to a canvas (SVG foreignObject; embeds images + Bengali font when online)
   All sizes in millimetres. */
(function(){
var SHEETS={a4:{w:210,h:297,name:'A4'},'4x6':{w:101.6,h:152.4,name:'4×6 in'},a5:{w:148,h:210,name:'A5'},'5x7':{w:127,h:178,name:'5×7 in'},a3:{w:297,h:420,name:'A3'}};
/* ---------- packing (MaxRects) ---------- */
function MR(w,h){this.W=w;this.H=h;this.free=[{x:0,y:0,w:w,h:h}];}
MR.prototype.score=function(w,h,m){var best=null;
  for(var i=0;i<this.free.length;i++){var f=this.free[i];
    [[w,h,0],[h,w,1]].forEach(function(o){if(o[2]&&!m.rot)return;if(o[2]&&Math.abs(w-h)<1e-9)return;
      if(o[0]<=f.w+1e-9&&o[1]<=f.h+1e-9){var lw=f.w-o[0],lh=f.h-o[1],s1,s2;
        if(m.h==='baf'){s1=f.w*f.h-o[0]*o[1];s2=Math.min(lw,lh);}else if(m.h==='blsf'){s1=Math.max(lw,lh);s2=Math.min(lw,lh);}else{s1=Math.min(lw,lh);s2=Math.max(lw,lh);}
        if(!best||s1<best.s1-1e-9||(Math.abs(s1-best.s1)<1e-9&&s2<best.s2)){best={s1:s1,s2:s2,x:f.x,y:f.y,w:o[0],h:o[1],rot:o[2]};}}});}
  return best;};
MR.prototype.place=function(r){var nf=[];
  for(var i=0;i<this.free.length;i++){var f=this.free[i];
    if(r.x>=f.x+f.w-1e-9||r.x+r.w<=f.x+1e-9||r.y>=f.y+f.h-1e-9||r.y+r.h<=f.y+1e-9){nf.push(f);continue;}
    if(r.x>f.x+1e-9)nf.push({x:f.x,y:f.y,w:r.x-f.x,h:f.h});
    if(r.x+r.w<f.x+f.w-1e-9)nf.push({x:r.x+r.w,y:f.y,w:f.x+f.w-(r.x+r.w),h:f.h});
    if(r.y>f.y+1e-9)nf.push({x:f.x,y:f.y,w:f.w,h:r.y-f.y});
    if(r.y+r.h<f.y+f.h-1e-9)nf.push({x:f.x,y:r.y+r.h,w:f.w,h:f.y+f.h-(r.y+r.h)});}
  this.free=nf.filter(function(a,i){for(var j=0;j<nf.length;j++){if(i===j)continue;var b=nf[j];
    if(a.x>=b.x-1e-9&&a.y>=b.y-1e-9&&a.x+a.w<=b.x+b.w+1e-9&&a.y+a.h<=b.y+b.h+1e-9){var same=Math.abs(a.x-b.x)<1e-9&&Math.abs(a.y-b.y)<1e-9&&Math.abs(a.w-b.w)<1e-9&&Math.abs(a.h-b.h)<1e-9;if(!same||j<i)return false;}}return true;});};
function runPack(list,S,gap,rot,heur){
  var UW=S.w-2*S.margin+gap,UH=S.h-2*S.margin+gap,sheets=[],unfit=[];
  list.forEach(function(it){var w=it.w+gap,h=it.h+gap,placed=false;
    if(!(w<=UW+1e-9&&h<=UH+1e-9)&&!(rot&&h<=UW+1e-9&&w<=UH+1e-9)){unfit.push(it);return;}
    for(var s=0;s<sheets.length&&!placed;s++){var b=sheets[s].mr.score(w,h,{rot:rot,h:heur});if(b){sheets[s].mr.place({x:b.x,y:b.y,w:b.w,h:b.h});sheets[s].items.push({x:S.margin+b.x,y:S.margin+b.y,w:b.w-gap,h:b.h-gap,rot:!!b.rot,item:it.item});placed=true;}}
    if(!placed){var mr=new MR(UW,UH),bb=mr.score(w,h,{rot:rot,h:heur});if(!bb){unfit.push(it);return;}mr.place({x:bb.x,y:bb.y,w:bb.w,h:bb.h});sheets.push({mr:mr,items:[{x:S.margin+bb.x,y:S.margin+bb.y,w:bb.w-gap,h:bb.h-gap,rot:!!bb.rot,item:it.item}]});}});
  return {sheets:sheets,unfit:unfit};}
function runShelf(list,S,gap,rot,mode){
  var UW=S.w-2*S.margin+gap,UH=S.h-2*S.margin+gap,sheets=[],unfit=[],L=list.map(function(it){var w=it.w+gap,h=it.h+gap,r=false;
    if(rot&&((mode==='tall'&&w>h)||(mode==='wide'&&h>w))){var t=w;w=h;h=t;r=true;}return {w:w,h:h,r:r,item:it.item};}).sort(function(a,b){return b.h-a.h||b.w-a.w;});
  var cur=null;
  function fits(w,h){return w<=UW+1e-9&&h<=UH+1e-9;}
  L.forEach(function(it){if(!fits(it.w,it.h)){unfit.push(it);return;}
    var done=false;
    for(var si=0;si<sheets.length&&!done;si++){var sh=sheets[si];
      for(var ri=0;ri<sh.rows.length&&!done;ri++){var row=sh.rows[ri];if(it.h<=row.h+1e-9&&row.x+it.w<=UW+1e-9){sh.items.push({x:S.margin+row.x,y:S.margin+row.y,w:it.w-gap,h:it.h-gap,rot:it.r,item:it.item});row.x+=it.w;done=true;}}
      if(!done&&sh.y+it.h<=UH+1e-9){var nr={x:it.w,y:sh.y,h:it.h};sh.rows.push(nr);sh.items.push({x:S.margin,y:S.margin+nr.y,w:it.w-gap,h:it.h-gap,rot:it.r,item:it.item});sh.y+=it.h;done=true;}}
    if(!done){var ns={rows:[{x:it.w,y:0,h:it.h}],y:it.h,items:[{x:S.margin,y:S.margin,w:it.w-gap,h:it.h-gap,rot:it.r,item:it.item}]};sheets.push(ns);}});
  return {sheets:sheets,unfit:unfit};}
/* items:[{id,w,h,n,name,...}]  sheet:{w,h} | key  opts:{margin,gap,rotate}  → {sheets:[{items:[{x,y,w,h,rot,item}],util}],unfit,total,util,sheet} */
function pack(items,sheet,opts){opts=opts||{};var S=typeof sheet==='string'?SHEETS[sheet]:sheet;S={w:S.w,h:S.h,margin:opts.margin==null?(S.margin==null?5:S.margin):opts.margin};
  var gap=opts.gap==null?2:opts.gap,rot=opts.rotate!==false,list=[];
  items.forEach(function(it){for(var i=0;i<(it.n||1);i++)list.push({w:it.w,h:it.h,item:it});});
  var orders=[function(a,b){return b.w*b.h-a.w*a.h;},function(a,b){return Math.max(b.w,b.h)-Math.max(a.w,a.h)||b.w*b.h-a.w*a.h;},function(a,b){return b.h-a.h||b.w-a.w;}],best=null;
  orders.forEach(function(o){['bssf','baf','blsf'].forEach(function(h){var r=runPack(list.slice().sort(o),S,gap,rot,h);
    var waste=r.sheets.length?r.sheets[r.sheets.length-1].items.reduce(function(a,p){return a+p.w*p.h;},0):0;
    var key=[r.unfit.length,r.sheets.length,-waste];
    if(!best||key[0]<best.k[0]||(key[0]===best.k[0]&&(key[1]<best.k[1]||(key[1]===best.k[1]&&key[2]<best.k[2]))))best={r:r,k:key};});});
  ['asis','tall','wide'].forEach(function(m){var r=runShelf(list,S,gap,rot,m);var waste=r.sheets.length?r.sheets[r.sheets.length-1].items.reduce(function(a,p){return a+p.w*p.h;},0):0;var key=[r.unfit.length,r.sheets.length,-waste];
    if(!best||key[0]<best.k[0]||(key[0]===best.k[0]&&(key[1]<best.k[1]||(key[1]===best.k[1]&&key[2]<best.k[2]))))best={r:r,k:key};});
  var res=best?best.r:{sheets:[],unfit:list},used=0;
  var out=res.sheets.map(function(s){var a=s.items.reduce(function(t,p){return t+p.w*p.h;},0);used+=a;return {items:s.items,util:a/((S.w-2*S.margin)*(S.h-2*S.margin))};});
  return {sheets:out,unfit:res.unfit.map(function(x){return x.item;}),total:list.length,util:out.length?used/(out.length*(S.w-2*S.margin)*(S.h-2*S.margin)):0,sheet:S,gap:gap};}
/* how many copies of one item fit on one sheet */
function capacity(w,h,sheet,opts){var lo=1,hi=400,S=typeof sheet==='string'?SHEETS[sheet]:sheet,r=pack([{w:w,h:h,n:1}],S,opts);if(!r.sheets.length)return 0;
  while(lo<hi){var mid=Math.ceil((lo+hi+1)/2),q=pack([{w:w,h:h,n:mid}],S,opts);if(q.sheets.length===1&&!q.unfit.length)lo=mid;else hi=mid-1;}return lo;}
/* ---------- canvas rendering of a packed sheet ---------- */
function sheetCanvas(sheetRes,sheetIdx,draw,o){o=o||{};var S=sheetRes.sheet,dpi=o.dpi||300,k=dpi/25.4,c=document.createElement('canvas');c.width=Math.round(S.w*k);c.height=Math.round(S.h*k);
  var x=c.getContext('2d');x.fillStyle=o.bg||'#fff';x.fillRect(0,0,c.width,c.height);
  (sheetRes.sheets[sheetIdx]||{items:[]}).items.forEach(function(p,i){
    x.save();x.translate(p.x*k,p.y*k);
    if(p.rot){x.translate(p.w*k,0);x.rotate(Math.PI/2);}
    x.save();x.beginPath();x.rect(0,0,(p.rot?p.h:p.w)*k,(p.rot?p.w:p.h)*k);x.clip();
    draw(x,p.item,k,{w:p.rot?p.h:p.w,h:p.rot?p.w:p.h,index:i});x.restore();x.restore();
    if(o.guides!==false){x.save();x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=Math.max(1,k*.12);x.setLineDash([k*1.2,k*1.2]);
      var g=(sheetRes.gap||2)/2;x.strokeRect((p.x-g)*k,(p.y-g)*k,(p.w+2*g)*k,(p.h+2*g)*k);x.restore();}});
  if(o.footer){x.fillStyle='#8a97a3';x.font=Math.round(k*2.2)+'px sans-serif';x.fillText(o.footer,S.margin*k,c.height-Math.max(1.2,S.margin*.35)*k);}
  return c;}
/* ---------- encoding helpers ---------- */
function toBlob(c,type,q){return new Promise(function(ok,no){c.toBlob(function(b){b?ok(b):no(new Error('ছবি তৈরি হয়নি'));},type||'image/png',q);});}
function dl(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(a.href);},1500);}
function jpegBytes(c,q){return toBlob(c,'image/jpeg',q||.92).then(function(b){return b.arrayBuffer();}).then(function(a){return new Uint8Array(a);});}
/* ---------- PDF (pages = [{jpeg:Uint8Array, pw, ph (pixels), w, h (mm)}]) ---------- */
function pdf(pages){var enc=new TextEncoder(),parts=[],off=0,offs=[];
  function add(x){var b=typeof x==='string'?enc.encode(x):x;parts.push(b);off+=b.length;}
  function obj(n,body){offs[n]=off;add(n+' 0 obj\n');add(body);add('\nendobj\n');}
  add('%PDF-1.4\n%âãÏÓ\n');
  var n=pages.length,kids=[];for(var i=0;i<n;i++)kids.push((3+i*3)+' 0 R');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids ['+kids.join(' ')+'] /Count '+n+' >>');
  pages.forEach(function(p,i){var pg=3+i*3,ct=pg+1,im=pg+2,W=(p.w*72/25.4).toFixed(2),H=(p.h*72/25.4).toFixed(2),cs='q '+W+' 0 0 '+H+' 0 0 cm /Im0 Do Q';
    obj(pg,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /Im0 '+im+' 0 R >> >> /Contents '+ct+' 0 R >>');
    obj(ct,'<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream');
    offs[im]=off;add(im+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+p.pw+' /Height '+p.ph+' /ColorSpace /'+(p.cmyk?'DeviceCMYK':'DeviceRGB')+' /BitsPerComponent 8 /Filter /'+(p.cmyk?'FlateDecode':'DCTDecode')+' /Length '+p.jpeg.length+' >>\nstream\n');add(p.jpeg);add('\nendstream\nendobj\n');});
  var xr=off,total=3+n*3;add('xref\n0 '+total+'\n0000000000 65535 f \n');
  for(var k=1;k<total;k++)add(('0000000000'+offs[k]).slice(-10)+' 00000 n \n');
  add('trailer\n<< /Size '+total+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF');
  return new Blob(parts,{type:'application/pdf'});}
/* sheets → PDF blob */
function sheetsPdf(sheetRes,draw,o){o=o||{};var dpi=o.dpi||300,jobs=[];
  sheetRes.sheets.forEach(function(s,i){jobs.push(function(){var c=sheetCanvas(sheetRes,i,draw,o);
    if(o.cmyk&&typeof CompressionStream!=='undefined')return cmykBytes(c).then(function(b){return {jpeg:b,cmyk:1,pw:c.width,ph:c.height,w:sheetRes.sheet.w,h:sheetRes.sheet.h};});
    return jpegBytes(c,.93).then(function(b){return {jpeg:b,pw:c.width,ph:c.height,w:sheetRes.sheet.w,h:sheetRes.sheet.h};});});});
  var out=[];return jobs.reduce(function(p,j){return p.then(function(){return j().then(function(r){out.push(r);});});},Promise.resolve()).then(function(){return pdf(out);});}

/* ---------- colour: RGB -> CMYK (true DeviceCMYK in PDF) and a CMYK-gamut simulation for PNG/JPEG ---------- */
function cmykBytes(c){var x=c.getContext('2d'),W=c.width,H=c.height,out=new Uint8Array(W*H*4),o=0,y0,STR=256;
  for(y0=0;y0<H;y0+=STR){var h=Math.min(STR,H-y0),d=x.getImageData(0,y0,W,h).data;
    for(var i=0;i<d.length;i+=4){var r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,K=1-Math.max(r,g,b);
      if(K>=.999){out[o++]=0;out[o++]=0;out[o++]=0;out[o++]=255;}else{var iv=1/(1-K);out[o++]=Math.round((1-r-K)*iv*255);out[o++]=Math.round((1-g-K)*iv*255);out[o++]=Math.round((1-b-K)*iv*255);out[o++]=Math.round(K*255);}}}
  var cs=new CompressionStream('deflate'),wr=cs.writable.getWriter();
  var rd=new Response(cs.readable).arrayBuffer();wr.write(out);wr.close();return rd.then(function(a){return new Uint8Array(a);});};
function cmykSim(c){var x=c.getContext('2d'),W=c.width,H=c.height,y0,STR=256;
  for(y0=0;y0<H;y0+=STR){var h=Math.min(STR,H-y0),im=x.getImageData(0,y0,W,h),d=im.data;
    for(var i=0;i<d.length;i+=4){var r=d[i],g=d[i+1],b=d[i+2],gr=.299*r+.587*g+.114*b;
      r=gr+(r-gr)*.88;g=gr+(g-gr)*.88;b=gr+(b-gr)*.86;       /* print gamut is smaller than a screen */
      d[i]=Math.max(0,Math.min(255,r*.955+9));d[i+1]=Math.max(0,Math.min(255,g*.955+9));d[i+2]=Math.max(0,Math.min(255,b*.95+10));}
    x.putImageData(im,0,y0);}return c;}
/* ---------- DPI metadata (so the file opens at the right physical size) ---------- */
var _crcT=null;function crc32(u){if(!_crcT){_crcT=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;_crcT[n]=c>>>0;}}var c2=0xFFFFFFFF;for(var i=0;i<u.length;i++)c2=_crcT[(c2^u[i])&255]^(c2>>>8);return (c2^0xFFFFFFFF)>>>0;}
function setDpi(blob,dpi){return blob.arrayBuffer().then(function(a){var u=new Uint8Array(a),ppm=Math.round(dpi/0.0254);
  if(u[0]===0x89&&u[1]===0x50){var ch=new Uint8Array(21),dv=new DataView(ch.buffer);dv.setUint32(0,9);ch.set([0x70,0x48,0x59,0x73],4);dv.setUint32(8,ppm);dv.setUint32(12,ppm);ch[16]=1;dv.setUint32(17,crc32(ch.subarray(4,17)));
    var p=33,o=new Uint8Array(u.length+21);o.set(u.subarray(0,p));o.set(ch,p);o.set(u.subarray(p),p+21);return new Blob([o],{type:'image/png'});}
  if(u[0]===0xFF&&u[1]===0xD8&&u[2]===0xFF&&u[3]===0xE0){u[13]=1;u[14]=dpi>>8;u[15]=dpi&255;u[16]=dpi>>8;u[17]=dpi&255;return new Blob([u],{type:'image/jpeg'});}
  return blob;});}
/* ---------- HTML → canvas (SVG foreignObject) ---------- */
var _font=null;
function fontCss(){if(_font)return _font;
  _font=fetch('https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;600;700&display=swap').then(function(r){return r.ok?r.text():'';}).then(function(css){
    var blocks=css.split('@font-face').slice(1).filter(function(b){return /unicode-range:[^;]*(U\+09|U\+0000)/i.test(b)||/bengali/i.test(b);}).slice(0,6);
    return Promise.all(blocks.map(function(b){var m=/url\(([^)]+)\)/.exec(b);if(!m)return '';return fetch(m[1].replace(/['"]/g,'')).then(function(r){return r.blob();}).then(function(bl){return new Promise(function(ok){var fr=new FileReader();fr.onload=function(){ok('@font-face'+b.replace(/url\([^)]+\)/,'url('+fr.result+')'));};fr.readAsDataURL(bl);});});}));
  }).then(function(a){return a.join('\n');}).catch(function(){return '';});return _font;}
function toData(src){if(!src||/^data:/.test(src))return Promise.resolve(src);return fetch(src).then(function(r){return r.blob();}).then(function(b){return new Promise(function(ok){var fr=new FileReader();fr.onload=function(){ok(fr.result);};fr.onerror=function(){ok(src);};fr.readAsDataURL(b);});}).catch(function(){return src;});}
function inlineImgs(html){var re=/(<img[^>]*?\ssrc=)(["'])(.*?)\2/g,m,jobs=[];
  while((m=re.exec(html))){(function(full,pre,q,src){jobs.push(toData(src.replace(/&amp;/g,'&')).then(function(d){return [full,pre+'"'+String(d).replace(/"/g,'&quot;')+'"'];}));})(m[0],m[1],m[2],m[3]);}
  return Promise.all(jobs).then(function(rs){rs.forEach(function(r){html=html.split(r[0]).join(r[1]);});return html;});}
/* html: markup of ONE fixed-size element (w×h CSS px). css: styles. scale: pixel ratio. */
function htmlToCanvas(html,css,w,h,scale){scale=scale||3;
  return Promise.all([inlineImgs(html),fontCss()]).then(function(r){
    var ns='http://www.w3.org/1999/xhtml',tmp=document.createElement('div');tmp.innerHTML=r[0];var body=new XMLSerializer().serializeToString(tmp),ex=function(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;');};
    var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w*scale+'" height="'+h*scale+'" viewBox="0 0 '+w+' '+h+'"><foreignObject width="'+w+'" height="'+h+'"><div xmlns="'+ns+'" style="width:'+w+'px;height:'+h+'px;font-family:\'Noto Sans Bengali\',\'Nirmala UI\',Vrinda,\'Hind Siliguri\',system-ui,sans-serif"><style>'+ex((r[1]||'')+css)+'</style>'+body+'</div></foreignObject></svg>';
    return new Promise(function(ok,no){var img=new Image();img.onload=function(){var c=document.createElement('canvas');c.width=w*scale;c.height=h*scale;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);ok(c);};img.onerror=function(){no(new Error('কার্ড ছবিতে রূপান্তর হয়নি—প্রিন্ট বাটন ব্যবহার করুন'));};img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);});});}
window.TPSPrint={cmykBytes:function(c){return cmykBytes(c);},cmykSim:cmykSim,setDpi:setDpi,SHEETS:SHEETS,pack:pack,capacity:capacity,sheetCanvas:sheetCanvas,toBlob:toBlob,download:dl,jpegBytes:jpegBytes,pdf:pdf,sheetsPdf:sheetsPdf,htmlToCanvas:htmlToCanvas};
if(typeof module!=='undefined')module.exports=window.TPSPrint;
})();
