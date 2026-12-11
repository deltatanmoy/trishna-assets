/* Bridge to the public website's ready-made tools (deep links via #tps-* panels). No tool code is duplicated — the website stays the single source. */
(function(){
var T=[['quote','🧾','কোটেশন বিল্ডার','প্যানেল বেছে দাম ও ভর্তুকি দেখুন'],['emi','💳','EMI ক্যালকুলেটর','মাসিক কিস্তির হিসাব'],['roof','🏠','ছাদ ও ছায়া','ছাদে কত kW বসবে'],['netmeter','🔌','নেট-মিটার গাইড','বাড়তি বিদ্যুৎ বিক্রির নিয়ম'],['tracker','🧭','ভর্তুকি ট্র্যাকার','৯ ধাপে আবেদন'],['maint','🛠','সার্ভিস ও রক্ষণাবেক্ষণ','প্যানেল পরিষ্কার ও পরীক্ষা'],['gallery','🖼','ইনস্টলেশন গ্যালারি','আমাদের কাজ দেখুন'],['faq','❓','প্রশ্নোত্তর','সাধারণ জিজ্ঞাসা'],['booking','📅','ফ্রি সার্ভে বুক','সময় ঠিক করুন'],['learn','📚','শিখুন','সোলার পাঠ']];
function url(CFG,id){return String(CFG&&CFG.site||'https://trishnapowersolution.blogspot.com/').replace(/\/?$/,'/')+'#tps-'+id;}
function card(CFG,E){E=E||function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
  return '<div class="k-card"><h3>🌐 ওয়েবসাইট টুলবক্স</h3><p class="k-note">আমাদের পাবলিক ওয়েবসাইটের রেডিমেড টুল — এক ট্যাপে খুলবে।</p><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px">'
   +T.map(function(t){return '<a href="'+E(url(CFG,t[0]))+'" target="_blank" rel="noopener" style="display:block;padding:10px;border:1px solid var(--k-line);border-radius:12px;text-decoration:none;color:inherit"><span style="font-size:22px">'+t[1]+'</span><b style="display:block;font-size:14px">'+E(t[2])+'</b><small class="k-note">'+E(t[3])+'</small></a>';}).join('')+'</div></div>';}
window.TPSSite={tools:T,url:url,card:card};
})();
