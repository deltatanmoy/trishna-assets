/* Referrer → shared knowledge hub (same data & UI as customer portal, from ../shared/) */
window.TPSR_know=function(v,c){var K=c.K;v.innerHTML=K.skeleton(2);
  K.load('../shared/m-know.js').then(function(){v.innerHTML='<div id="kh"></div>';TPSKnow.mount(document.getElementById('kh'),{CFG:c.CFG,tab:new URLSearchParams(location.search).get('sub')});}).catch(function(){v.innerHTML='<div class="k-card"><div class="k-err">লোড হয়নি — ইন্টারনেট দেখে আবার চেষ্টা করুন।</div></div>';});};
