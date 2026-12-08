// Amharic translation layer. English is the source; Amharic is applied on top and can be switched off.
(()=>{
const T=Object.assign({},window.SHIME_T);
const tr=x=>T[x]||x,F=(k,v)=>(T[k]||k).replace(/\{(\w+)\}/g,(a,x)=>v[x]);
let lang=localStorage.shime_lang==='am'?'am':'en',busy=false;const store=new WeakMap(),title0=document.title;
function conv(o,p){const t=o.trim();if(!t)return null;let m;const out=(()=>{
 if(T[t])return T[t];
 if(p&&p.closest('#wd'))return t.replace(/[A-Z][a-z]+/g,tr);
 if(p&&p.closest('#live,#wx'))return t.replace(/Partly cloudy|Overcast|Clear|Fog|Drizzle|Rain|Showers|Thunderstorms/g,tr).replace(/(\d+)% chance of rain today\. Updates every 15 minutes\./,(a,n)=>F('{n}% chance of rain today. Updates every 15 minutes.',{n}));
 if(m=/^from (.+) (ETB|USD)$/.exec(t))return F('from {n} {c}',{n:m[1],c:tr(m[2])});
 if(m=/^Deposit:? (.+) (ETB|USD)$/.exec(t))return F('Deposit {n} {c}',{n:m[1],c:tr(m[2])});
 if(m=/^(.+) package$/.exec(t))return F('{p} package',{p:tr(m[1])});
 if(m=/^Call (.+)$/.exec(t))return F('Call {n}',{n:m[1]});
 if(m=/^© (\d+) (.+)$/.exec(t))return `© ${m[1]} ${tr(m[2])}`;
 if(m=/^Shime wedding photo (\d+)$/.exec(t))return F('Shime wedding photo {n}',{n:m[1]});
 if(m=/^(\w+) (\d+), (\d+) \(Ethiopian\) · Local time (.+)$/.exec(t))return F('{m} {d}, {y} (Ethiopian) · Local time {t}',{m:tr(m[1]),d:m[2],y:m[3],t:m[4]});
 if(m=/^Payment status: (.*)\. Contact us if you were charged\.$/.exec(t))return F('Payment status: {s}. Contact us if you were charged.',{s:m[1]});
 if(m=/^Could not confirm payment\. Contact us with reference (.+)$/.exec(t))return F('Could not confirm payment. Contact us with reference {r}',{r:m[1]});
 return null})();
 return out==null?null:o.slice(0,o.indexOf(t))+out+o.slice(o.indexOf(t)+t.length)}
function walk(){const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>/^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(n.parentNode.nodeName)?2:1}),L=[];let n;while(n=w.nextNode())L.push(n);
 L.forEach(n=>{const r=store.get(n);if(lang==='am'){if(r&&n.data===r.tr)return;const o=n.data,p=n.parentElement,x=conv(o,p);if(x==null||x===o){store.delete(n);return}
  if(p&&p.tagName==='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',o.trim());store.set(n,{o,tr:x});n.data=x}else if(r&&n.data===r.tr){n.data=r.o;store.delete(n)}});
 document.querySelectorAll('[placeholder],[aria-label],[alt],[data-l]').forEach(e=>['placeholder','aria-label','alt','data-l'].forEach(a=>{if(!e.hasAttribute(a))return;const c=e.getAttribute(a),r=e._o&&e._o[a];
  if(lang==='am'){if(r&&c===r.tr)return;const x=conv(c,e);if(x&&x!==c){(e._o=e._o||{})[a]={o:c,tr:x};e.setAttribute(a,x)}}else if(r&&c===r.tr){e.setAttribute(a,r.o);delete e._o[a]}}))}
const mo=new MutationObserver(()=>{if(lang!=='am'||busy)return;busy=true;mo.disconnect();walk();mo.observe(document.body,{childList:true,subtree:true,characterData:true});busy=false});
function apply(){busy=true;mo.disconnect();document.documentElement.lang=lang;document.title=lang==='am'?tr(title0):title0;if($b)$b.querySelector('span').textContent=lang==='am'?'EN':'አማ';walk();mo.observe(document.body,{childList:true,subtree:true,characterData:true});busy=false}
let $b=null;apply();
const rd=setInterval(()=>{if(typeof C==='undefined'||!C)return;clearInterval(rd);$b=document.getElementById('lang');if($b)$b.onclick=()=>{lang=lang==='am'?'en':'am';localStorage.shime_lang=lang;apply()};Object.assign(T,C.am||{});apply();if(lang==='am'){lang='en';apply();lang='am';apply()}},100);
})();
