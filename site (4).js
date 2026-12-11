// Shared: config, header, footer, WhatsApp button, helpers. Loaded on every public page.
const NOEL=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':NOEL,set:()=>true,apply:()=>NOEL}),$=s=>document.querySelector(s)||NOEL,fmt=(n,c)=>Number(n).toLocaleString()+' '+c,esc=s=>String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const tel=n=>'+251'+String(n).replace(/^0/,'').replace(/\D/g,''),show=n=>String(n).replace(/(\d{4})(\d{3})(\d{3})/,'$1 $2 $3');
const API='/api/shime';let C;const ready=[];const onReady=f=>C?f():ready.push(f);
const IC={ig:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>',tt:'<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.4 2.6 2 4.2 5 4.4"/>',fb:'<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>',wa:'<path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z"/>'};
async function post(a,d){const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({a,...d})});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Could not send');return j}
(async()=>{
 try{C=await (await fetch('site-config.json')).json()}catch(e){C={brand:'Shime Wedding Planner + Events',packages:[],gallery:[],partners:[]}}
 try{const L=await (await fetch(API+'?a=config',{cache:'no-store',signal:AbortSignal.timeout(2500)})).json();if(L&&typeof L==='object'&&Object.keys(L).length)Object.assign(C,L)}catch(e){}
 if(location.search.includes('preview')){try{Object.assign(C,JSON.parse(localStorage.shime_cfg||'{}'))}catch(e){}}
 const P=location.pathname.split('/').pop()||'index.html',N=[['index.html','Home'],['about.html','About'],['services.html','Services'],['gallery.html','Gallery'],['packages.html','Packages'],['plan.html','Plan Your Day'],['reviews.html','Reviews'],['contact.html','Contact']];
 const h=document.createElement('div');h.innerHTML=`<div id="bar"><span id="live"></span><span id="ann">${esc(C.announce||'')}</span><a id="barcall" href="tel:${tel(C.phone||'')}">Call ${show(C.phone||'')}</a></div>
 <header><a class="brand" href="index.html"><img src="img/logo.jpg" alt="Shime logo"><span>Shime</span></a>
 <button id="lang" type="button" aria-label="Change language"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg><span>አማ</span></button>
 <button id="menu" aria-label="Open menu" aria-expanded="false">☰</button>
 <nav id="nav" aria-label="Main">${N.map(([u,t])=>`<a href="${u}"${u===P?' class="on"':''}>${t}</a>`).join('')}<a class="btn" href="contact.html">Book a consultation</a></nav><i id="prog"></i></header>`;
 document.body.prepend(...h.children);
 const maps='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent((C.brand||'Shime')+' '+(C.address||'Addis Ababa'));
 const tk=C.tiktok||'https://www.tiktok.com/search?q='+encodeURIComponent('shime wedding planner');
 const svg=k=>`<svg viewBox="0 0 24 24">${IC[k]}</svg>`;
 const f=document.createElement('footer');f.id='foot';f.innerHTML=`<div class="fg"><div><div class="fb0">Shime Wedding Planner + Events</div><p>Thoughtfully planned celebrations, personalized experiences, and unforgettable moments.</p></div>
 <div><h4>Visit us</h4><p>${esc(C.address||'')}</p>${C.addressDetail?`<p>${esc(C.addressDetail)}</p>`:''}<a href="${maps}" target="_blank" rel="noopener">View on map</a></div>
 <div><h4>Contact</h4><a href="tel:${tel(C.phone||'')}">${show(C.phone||'')}</a>${C.phone2?`<a href="tel:${tel(C.phone2)}">${show(C.phone2)}</a>`:''}<a href="https://wa.me/${C.whatsapp}" target="_blank" rel="noopener">WhatsApp</a><a href="mailto:${esc(C.email||'')}">${esc(C.email||'')}</a>
 <div class="soc"><a href="${esc(C.instagram||'#')}" target="_blank" rel="noopener" aria-label="Instagram">${svg('ig')}</a><a href="${esc(tk)}" target="_blank" rel="noopener" aria-label="TikTok">${svg('tt')}</a>${C.facebook?`<a href="${esc(C.facebook)}" target="_blank" rel="noopener" aria-label="Facebook">${svg('fb')}</a>`:''}<a href="https://wa.me/${C.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp">${svg('wa')}</a></div></div>
 <div><h4>Explore</h4>${N.map(([u,t])=>`<a href="${u}">${t}</a>`).join('')}<a href="packages.html#faq">FAQ</a></div></div>
 <div class="dev"><a id="dev" href="mailto:leoulnigussu@gmail.com?subject=Website%20inquiry" aria-label="Developed by Addis Software. Tap to call on a phone or email on a computer."><span class="dv1">Developed by</span><span class="dv2">Addis Software</span><span class="dv3" aria-hidden="true">Get your own website</span></a></div>
 <div class="cp">© ${new Date().getFullYear()} ${esc(C.brand||'')}</div>`;
 document.body.append(f);
 { const d=$('#dev'),ph=matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);if(ph)d.href='tel:+251940182503';d.onclick=e=>{e.preventDefault();location.href=ph?'tel:+251940182503':'mailto:leoulnigussu@gmail.com?subject=Website%20inquiry'} }
 const w=document.createElement('a');w.id='wa';w.target='_blank';w.rel='noopener';w.setAttribute('aria-label','Chat on WhatsApp');w.href='https://wa.me/'+C.whatsapp+'?text='+encodeURIComponent(C.waMsg||'');
 w.innerHTML='<svg viewBox="0 0 24 24" fill="#fff"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.9L2 22l5.25-1.38A9.9 9.9 0 1 0 12.04 2zm5.8 14.1c-.25.7-1.45 1.33-2 1.4-.52.07-1.17.1-1.9-.12-.44-.14-1-.32-1.73-.63-3.04-1.3-5-4.37-5.15-4.58-.15-.2-1.23-1.63-1.23-3.1 0-1.48.77-2.2 1.04-2.5.27-.3.6-.37.8-.37h.57c.18 0 .43-.07.67.5.25.6.85 2.07.92 2.22.08.15.13.33.03.52-.1.2-.15.32-.3.5l-.45.52c-.15.15-.3.3-.13.6.17.3.77 1.25 1.65 2.03 1.13 1 2.1 1.32 2.4 1.47.3.15.47.13.65-.08.17-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.28.1 1.75.83 2.05.98.3.15.5.22.57.35.08.12.08.72-.17 1.42z"/></svg><span>Chat on WhatsApp</span>';document.body.append(w);
 const m=$('#menu'),n=$('#nav');m.onclick=()=>{const o=n.classList.toggle('o');m.setAttribute('aria-expanded',o);m.textContent=o?'✕':'☰'};n.onclick=e=>{if(e.target.closest('a')){n.classList.remove('o');m.textContent='☰'}};
 const hd=$('header'),pr=$('#prog');addEventListener('scroll',()=>{hd.classList.toggle('s',scrollY>40);document.body.classList.toggle('sc',scrollY>40);pr.style.width=(scrollY/Math.max(1,document.body.scrollHeight-innerHeight)*100)+'%'},{passive:true});
 ready.forEach(f=>f());ready.length=0;
})();
