/* Referrer levels page — ladder, perks, extra reward (when program is ON), appreciation feed, partner certificate with public verify QR. */
window.TPSR_levels=function(v,c){
var K=c.K,P=c.P,R=P.R,E=K.esc,I=K.inr,S=TPSR.stats(P),n=S.installed;
v.innerHTML=K.skeleton(3);
Promise.all([c.sb.rpc('referrer_levels'),c.sb.from('referrer_appreciations').select('*').order('created_at',{ascending:false}).limit(30)]).then(function(r){
  var D=(r[0]&&r[0].data)||null,on=!!(D&&D.on),base=D&&D.base!=null?+D.base:null,L=(D&&D.levels&&D.levels.length)?D.levels:c.lv.map(function(l,i){return {lv:i,icon:l[1],name:l[2],min:l[0],perk:'',bonus:null,one_time:null};});
  var ap=(r[1]&&r[1].data)||[],cur=0;L.forEach(function(l,i){if(n>=l.min)cur=i;});var C=L[cur],N=L[cur+1]||null;
  var pct=N?Math.min(100,Math.round((n-C.min)/(N.min-C.min)*100)):100;
  var h='<div class="k-hero"><p style="margin:0">আপনার লেভেল</p><div style="display:flex;gap:12px;align-items:center;margin-top:6px"><div style="font-size:54px">'+C.icon+'</div><div style="flex:1"><h2 style="margin:0">'+E(C.name)+'</h2>'+(N?'<div class="k-bar" style="margin:8px 0 4px"><i style="width:'+pct+'%"></i></div><small>'+E(N.icon+' '+N.name)+'-এ উঠতে আর <b>'+(N.min-n)+'</b>টি ইনস্টলেশন</small>':'<small>🏆 সর্বোচ্চ লেভেলে আছেন — অসংখ্য ধন্যবাদ!</small>')+'</div></div></div>';
  if(on){var per=(base||0)+(+C.bonus||0),up=N?(+N.one_time||0):0;
    h+='<div class="k-card"><h3>💰 আপনার রিওয়ার্ড</h3><div class="k-kpi"><div><b>'+I(per)+'</b><small>পরের ইনস্টলে (আনুমানিক)</small></div><div><b>'+I(+C.bonus||0)+'</b><small>লেভেল-বোনাস প্রতি ইনস্টলে</small></div>'+(N?'<div><b>'+I(up)+'</b><small>'+E(N.name)+'-এ উঠলে একবারের বোনাস</small></div>':'')+'</div><p class="k-note">অঙ্ক আনুমানিক; ইনস্টলেশন সম্পন্ন ও যাচাইয়ের পর কোম্পানির নিয়ম অনুযায়ী চূড়ান্ত হয়।</p></div>';}
  else h+='<div class="k-card"><h3>🎁 লেভেল-সুবিধা</h3><p class="k-note">প্রতিটি লেভেলে আলাদা স্বীকৃতি ও সুবিধা আছে। অতিরিক্ত রিওয়ার্ডের ঘোষণা হলে এখানেই দেখতে পাবেন।</p></div>';
  h+='<div class="k-card"><h3>🪜 লেভেল-সিঁড়ি</h3>'+L.map(function(l,i){var ok=i<=cur;return '<div style="display:flex;gap:12px;align-items:flex-start;padding:11px 0;border-bottom:1px solid var(--k-line);opacity:'+(ok?1:.62)+'"><span style="font-size:30px">'+l.icon+'</span><div style="flex:1"><b>'+E(l.name)+(i===cur?' <span class="k-pill">আপনি এখানে</span>':'')+'</b><div class="k-note">'+l.min+'+ সফল ইনস্টলেশন'+(l.perk?' · '+E(l.perk):'')+'</div>'+(on&&(+l.bonus>0||+l.one_time>0)?'<div class="k-note" style="color:var(--k-g);font-weight:700">'+(+l.bonus>0?'+'+I(+l.bonus)+' প্রতি ইনস্টলে ':'')+(+l.one_time>0?' · '+I(+l.one_time)+' একবার':'')+'</div>':'')+'</div><span>'+(ok?'✅':'🔒')+'</span></div>';}).join('')+'</div>';
  h+='<div class="k-card"><h3>💛 স্বীকৃতি ও ধন্যবাদ</h3>'+(ap.length?ap.map(function(a){return '<div style="padding:10px 0;border-bottom:1px solid var(--k-line)"><b>'+E(a.title)+'</b><div style="font-size:14px">'+E(a.message||'')+'</div><small class="k-note">'+TPSR.ago(a.created_at)+'</small></div>';}).join(''):'<p class="k-note">প্রথম সফল ইনস্টলেশনের পর এখানে আপনার জন্য অভিনন্দন-বার্তা আসবে।</p>')+'</div>';
  h+='<div class="k-card"><h3>📜 পার্টনার সার্টিফিকেট</h3><p class="k-note">আপনার লেভেল ও সাফল্যের সার্টিফিকেট — QR স্ক্যান করে যে-কেউ আসল কি না যাচাই করতে পারবে (শুধু নামের প্রথম অংশ দেখায়, ফোন নম্বর নয়)।</p><canvas id="cc" style="width:100%;border-radius:12px;border:1px solid var(--k-line);background:#fff"></canvas><div class="k-row keep" style="margin-top:10px"><button class="k-btn" id="cd">⬇ ছবি সেভ</button><button class="k-btn alt" id="cs">📤 শেয়ার</button></div><div id="cm"></div></div>';
  v.innerHTML=h;
  cert(C,n);
}).catch(function(e){v.innerHTML='<div class="k-card"><div class="k-err">'+E(e.message||'লোড হয়নি')+'</div></div>';});
function vurl(){return location.origin+location.pathname.replace(/[^\/]*$/,'')+'?award='+encodeURIComponent(R.code);}
function cert(C,n){var cv=document.getElementById('cc'),W=1600,H=1130,x=cv.getContext('2d'),fam='"Noto Sans Bengali",system-ui,sans-serif';cv.width=W;cv.height=H;
  var lg=new Image();lg.crossOrigin='anonymous';
  Promise.all([document.fonts&&document.fonts.load?document.fonts.load('800 60px "Noto Sans Bengali"','প্রশংসা'):0,new Promise(function(ok){lg.onload=ok;lg.onerror=ok;lg.src='../media/logo-shield.png';}),K.qr(vurl())]).then(function(a){var q=a[2];
    function draw(qi){x.fillStyle='#fffdf5';x.fillRect(0,0,W,H);x.strokeStyle='#0f6b3f';x.lineWidth=14;x.strokeRect(36,36,W-72,H-72);x.strokeStyle='#f59e0b';x.lineWidth=4;x.strokeRect(62,62,W-124,H-124);
      if(lg.naturalWidth)x.drawImage(lg,W/2-60,90,120,120);x.textAlign='center';x.fillStyle='#0f6b3f';x.font='800 40px '+fam;x.fillText('TRISHNA POWER SOLUTION',W/2,262);
      x.fillStyle='#10243a';x.font='800 76px '+fam;x.fillText('পার্টনার প্রশংসাপত্র',W/2,380);x.font='500 34px '+fam;x.fillText('এই মর্মে প্রশংসা করা হচ্ছে যে',W/2,452);
      x.fillStyle='#0f6b3f';x.font='800 92px '+fam;x.fillText(R.name.slice(0,26),W/2,572);x.fillStyle='#10243a';x.font='500 36px '+fam;
      x.fillText('সৌরশক্তির বার্তা ছড়িয়ে '+n+'টি পরিবারকে সফলভাবে ইনস্টলেশন পর্যন্ত পৌঁছে দিয়েছেন',W/2,650);
      x.font='800 64px '+fam;x.fillStyle='#b45309';x.fillText(C.icon+' '+C.name+' পার্টনার',W/2,760);
      x.fillStyle='#10243a';x.font='600 30px '+fam;x.textAlign='left';x.fillText('পার্টনার কোড: '+R.code,130,960);x.fillText('তারিখ: '+new Date().toLocaleDateString('en-IN'),130,1008);x.fillText('বেলোনিয়া, দক্ষিণ ত্রিপুরা · GST 16AVFPM9748K2ZV',130,1056);
      if(qi){x.fillStyle='#fff';x.fillRect(W-420,880,260,260-60);x.drawImage(qi,W-410,860,200,200);x.textAlign='center';x.font='600 22px '+fam;x.fillText('স্ক্যান করে যাচাই করুন',W-310,1085);}
      cv.__ready=1;}
    if(q){var im=new Image();im.onload=function(){draw(im);};im.onerror=function(){draw(null);};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(q.svg.replace('<svg ','<svg width="400" height="400" '));}else draw(null);});
  function blob(){return new Promise(function(ok){try{cv.toBlob(ok,'image/png');}catch(e){ok(null);}});}
  document.getElementById('cd').onclick=function(){blob().then(function(b){var m=document.getElementById('cm');if(!b){m.innerHTML='<div class="k-err">সেভ করা যায়নি — ছবির উপর চেপে ধরে সেভ করুন।</div>';return;}var l=document.createElement('a');l.href=URL.createObjectURL(b);l.download='trishna-partner-'+R.code+'.png';document.body.appendChild(l);l.click();setTimeout(function(){l.remove();URL.revokeObjectURL(l.href);},1500);});};
  document.getElementById('cs').onclick=function(){K.share({title:'Trishna পার্টনার সার্টিফিকেট',text:'আমি Trishna Power Solution-এর '+C.name+' পার্টনার! যাচাই করুন:',url:vurl()});};}
};
