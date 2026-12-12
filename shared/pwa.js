/* PWA helper: install card (Android prompt / iOS hint) + offline note. Service worker is registered by each portal's index.html. */
(function(){
function standalone(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;}
function card(){if(standalone())return '<div class="k-card"><h3>📲 অ্যাপ হিসেবে চালু আছে</h3><p class="k-note">আপনি পোর্টালটি হোম-স্ক্রিন অ্যাপ হিসেবে ব্যবহার করছেন। 👍</p></div>';
  var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  return '<div class="k-card"><h3>📲 ফোনে অ্যাপের মতো রাখুন</h3><p class="k-note">হোম-স্ক্রিনে যোগ করলে এক ট্যাপে খুলবে, ফুল-স্ক্রিনে চলবে এবং দেখা পেজগুলো ইন্টারনেট ছাড়াও খুলবে।</p>'+(ios?'<p>iPhone: Safari-তে <b>শেয়ার (⬆)</b> → <b>Add to Home Screen</b>।</p>':'<button class="k-btn full" id="pwa-i">📲 অ্যাপ ইনস্টল করুন</button><p class="k-note" id="pwa-n">না দেখালে ব্রাউজারের মেনু (⋮) → “Install app / Add to Home screen”।</p>')+'</div>';}
function bind(root){var b=(root||document).querySelector('#pwa-i');if(!b)return;b.onclick=function(){var e=window.__bip;if(!e){var n=(root||document).querySelector('#pwa-n');if(n)n.style.fontWeight=700;return;}e.prompt();e.userChoice.then(function(){window.__bip=null;});};}
window.TPSPwa={card:card,bind:bind,standalone:standalone};
})();
