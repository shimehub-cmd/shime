if(typeof dlg==='undefined')window.dlg=NOEL;

let gi=0,GL=[],RL=[],LB=[];const GI=x=>typeof x==='string'?{src:x}:(x||{}),isV=s=>/\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(s||'')||/^data:video/.test(s||'');
onReady(async()=>{
 $('#hero').style.backgroundImage=`linear-gradient(0deg,#15110af5 12%,#15110ab0 55%,#15110a50 100%),url("${C.hero}")`;
 const F=C.founder||{};$('#fimg').src=F.img||'img/founder.svg';if(F.name)$('#fname').textContent=F.name;if(F.role)$('#frole').textContent=F.role;fetch('/api/shime?a=founder').then(r=>r.json()).then(f=>{if(f.img)$('#fimg').src=f.img;if(f.name)$('#fname').textContent=f.name;if(f.role)$('#frole').textContent=f.role}).catch(()=>{});
 $('#c1').innerHTML=`<small>Call</small>${show(C.phone)}`;$('#c1').href='tel:'+tel(C.phone);
 if(C.phone2){$('#c2').innerHTML=`<small>Call</small>${show(C.phone2)}`;$('#c2').href='tel:'+tel(C.phone2)}else $('#c2').remove();
 $('#ce').innerHTML=`<small>Email</small>${esc(C.email)}`;$('#ce').href='mailto:'+C.email;$('#cw').href='https://wa.me/'+C.whatsapp;
 $('#svc').innerHTML=(C.services||[]).map(s=>`<li><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join('');
 $('#pg').innerHTML=partnerTiles(C.partners);
 GL=(C.gallery||[]).map(GI).filter(g=>g.src);if(!GL.some(g=>isV(g.src)))$('#gf').hidden=true;galDraw('a');
 const sp=C.showPrices!==false;
 $('#pk').innerHTML=C.packages.map((p,i)=>{const pay=p.pay!==false&&+p.deposit>0,pr=sp&&p.showPrice!==false&&+p.price>0;
  return `<div class="card ${i==1?'f':''}"><h3>${esc(p.name)}</h3><div class="price">${pr?'from '+fmt(p.price,C.currency):'Custom quote'}</div>${pay?`<small>Deposit ${fmt(p.deposit,C.currency)}</small>`:''}<ul>${p.items.split('\n').filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
  ${pay?`<button class="btn ${i==1?'gold':''}" data-id="${p.id}">Reserve with deposit</button><a class="ask" href="#contact" data-q="${esc(p.name)}">or request a quote</a>`:`<a class="btn ${i==1?'gold':''}" href="#contact" data-q="${esc(p.name)}">Request a quote</a>`}</div>`}).join('');
 $('#ipk').innerHTML='<option>Not sure yet</option>'+C.packages.map(p=>`<option>${esc(p.name)}</option>`).join('')+'<option>Décor only</option><option>Day-of coordination only</option>';
 $('#faqs').innerHTML=(C.faq||[]).map(f=>`<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
 let T=(C.testimonials||[]).map(t=>({n:t.n,q:t.q}));
 try{const r=await fetch(API+'?a=testimonials');if(r.ok)T=T.concat((await r.json()).testimonials.map(t=>({n:t.n,q:t.q,r:t.r})))}catch(e){}
 if(T.length){$('#tsec').style.display='';$('#quotes').innerHTML=T.map(t=>`<blockquote>${t.r?`<div class="stars" aria-label="${t.r} out of 5">${'★'.repeat(t.r)}</div>`:''}${esc(t.q)}<cite>${esc(t.n)}</cite></blockquote>`).join('')}
 const q=new URLSearchParams(location.search).get('paid');if(q){const n=$('#note');n.style.display='block';n.textContent='Checking your payment…';
  try{const v=await (await fetch('/.netlify/functions/chapa-verify?tx_ref='+q)).json();n.textContent=v.status==='success'?'Payment received. Thank you, we will contact you within 24 hours.':'Payment status: '+(v.status||'unknown')+'. Contact us if you were charged.'}catch(e){n.textContent='Could not confirm payment. Contact us with reference '+q}}
});
function partnerTiles(a){const one=(a||[]).map(p=>`<div class="pt">${p.logo?`<img src="${p.logo}" alt="${esc(p.name)} logo" loading="lazy">`:`<span class="wm">${esc(p.name)}</span>`}${p.alt?`<small>${esc(p.alt)}</small>`:''}</div>`).join('');return one+one}
function galDraw(f){let n=0;$('#gal').innerHTML=GL.map((g,i)=>{const v=isV(g.src);if(f==='p'&&v||f==='v'&&!v)return'';n++;return `<button type="button" class="gi${n>12?' hid':''}" data-g="${i}" aria-label="Open ${v?'video':'photo'} ${i+1}">${v?`<video src="${esc(g.src)}#t=0.1"${g.poster?` poster="${esc(g.poster)}"`:''} muted playsinline loop preload="metadata"></video><span class="pl" aria-hidden="true">▶</span>`:`<img src="${esc(g.src)}" alt="${esc(g.title||'Shime wedding photo '+(i+1))}" loading="lazy">`}</button>`}).join('');$('#gmore').hidden=n<=12}
const lb=$('#lb');function openLb(i,L){if(L)LB=L;if(!LB.length)return;gi=(i+LB.length)%LB.length;const g=LB[gi];$('#lbm').innerHTML=isV(g.src)?`<video src="${esc(g.src)}" controls autoplay playsinline></video>`:`<img src="${esc(g.src)}" alt="">`;$('#lc').textContent=(gi+1)+' / '+LB.length;lb.classList.add('o');document.body.style.overflow='hidden'}
function closeLb(){lb.classList.remove('o');$('#lbm').innerHTML='';document.body.style.overflow=''}
$('#lx').onclick=closeLb;$('#lp').onclick=()=>openLb(gi-1);$('#ln').onclick=()=>openLb(gi+1);lb.onclick=e=>{if(e.target===lb)closeLb()};
document.addEventListener('keydown',e=>{if(!lb.classList.contains('o'))return;if(e.key==='Escape')closeLb();if(e.key==='ArrowLeft')openLb(gi-1);if(e.key==='ArrowRight')openLb(gi+1)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-id]'),g=e.target.closest('#gal [data-g]'),fb=e.target.closest('#gf button'),rb=e.target.closest('#reelg [data-r]'),a=e.target.closest('[data-q]');
 if(b){const p=C.packages.find(x=>x.id===b.dataset.id);dlg.pk=p.id;$('#pt').textContent=p.name+' package';$('#pa').textContent='Deposit: '+fmt(p.deposit,C.currency);$('#pe').textContent='';dlg.showModal()}
 if(g)openLb(+g.dataset.g,GL);if(rb)openLb(+rb.dataset.r,RL);if(fb){document.querySelectorAll('#gf button').forEach(x=>x.classList.toggle('on',x===fb));galDraw(fb.dataset.f)}if(e.target.closest('#gmore')){document.querySelectorAll('#gal .hid').forEach(x=>x.classList.remove('hid'));$('#gmore').hidden=true}if(a){$('#ipk').value=a.dataset.q;$('#imsg').value='I would like a quote for the '+a.dataset.q+' package.'}});
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
$('#pay').onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));f.package=dlg.pk;$('#pe').textContent='Opening Chapa…';
 try{const d=await (await fetch('/.netlify/functions/chapa-init',{method:'POST',body:JSON.stringify(f)})).json();if(d.checkout_url)location.href=d.checkout_url;else $('#pe').textContent=d.error||'Payment could not start.'}catch(x){$('#pe').textContent='Network error. Try again.'}};
$('#inq').onsubmit=async e=>{e.preventDefault();const f=e.target,m=$('#ok'),b=$('#isend');m.className='fm';
 if(!f.name.value.trim()||!f.phone.value.trim()){m.className='fm bad';m.textContent='Please enter your name and phone number.';return}
 b.disabled=true;m.textContent='Sending…';const d=Object.fromEntries(new FormData(f));
 try{await post('inquiry',d);f.reset();m.className='fm ok';m.textContent='Thank you. We will reply within 24 hours.'}
 catch(x){m.className='fm bad';m.textContent='Could not send right now. Please call or message us on WhatsApp.'}b.disabled=false};

onReady(()=>{const hs=document.getElementById('hs');if(!hs)return;
 const G=(C.gallery||[]).map(GI).filter(g=>g.src&&!isV(g.src)).map(g=>g.src).slice(0,10);hs.innerHTML=G.map((s,i)=>`<i class="${i?'':'on'}" style="background-image:url('${s}')"></i>`).join('');
 const hd=document.getElementById('hd'),sl=[...hs.children];let k=0,t;hd.innerHTML=G.map((_,i)=>`<button type="button" class="${i?'':'on'}" aria-label="Photo ${i+1}"></button>`).join('');const dt=[...hd.children];
 const go=n=>{k=(n+sl.length)%sl.length;sl.forEach((e,i)=>e.classList.toggle('on',i===k));dt.forEach((e,i)=>e.classList.toggle('on',i===k))},run=()=>{clearInterval(t);if(sl.length>1)t=setInterval(()=>go(k+1),3800)};
 dt.forEach((b,i)=>b.onclick=()=>{go(i);run()});const card=document.getElementById('hg');card.onmouseenter=()=>clearInterval(t);card.onmouseleave=run;run();
 document.getElementById('hsv').innerHTML=(C.services||[]).slice(0,3).map(s=>`<li><b>${esc(s.t)}</b><small>${esc(s.d)}</small></li>`).join('');
 const sp=C.showPrices!==false;document.getElementById('hpk').innerHTML=(C.packages||[]).slice(0,3).map(p=>`<li><b>${esc(p.name)}</b><em>${sp&&p.showPrice!==false&&+p.price>0?'from '+fmt(p.price,C.currency):'Custom quote'}</em></li>`).join('')});

onReady(()=>{const r=document.getElementById('reelg');if(!r)return;
 const all=(C.gallery||[]).map(GI);RL=(C.reels||[]).map(GI).filter(x=>x.src);if(!RL.length)RL=all.filter(x=>isV(x.src));
 const PL={instagram:{n:'Instagram',u:C.instagram||'#'},tiktok:{n:'TikTok',u:C.tiktok||'https://www.tiktok.com/search?q='+encodeURIComponent('shime wedding planner')},facebook:{n:'Facebook',u:C.facebook||''}};
 $('#rig').href=PL.instagram.u;$('#rtk').href=PL.tiktok.u;if(PL.facebook.u){$('#rfb').href=PL.facebook.u;$('#rfb').hidden=false}
 const cap=(sm,t)=>`<span class="rc"><small>${esc(sm)}</small><b>${esc(t)}</b></span>`,ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k==='instagram'?'ig':k==='tiktok'?'tt':'fb']}</svg>`;
 const local=()=>{ // fallback while no live posts are available
  if(RL.length)r.innerHTML=RL.slice(0,8).map((x,i)=>`<button type="button" class="rl" data-r="${i}" aria-label="Play reel ${i+1}"><video src="${esc(x.src)}#t=0.1"${x.poster?` poster="${esc(x.poster)}"`:''} muted playsinline loop preload="metadata"></video><span class="pl" aria-hidden="true">▶</span>${cap('REEL · '+String(i+1).padStart(2,'0'),x.title||'Shime moment')}</button>`).join('');
  else{const ks=['instagram','tiktok','facebook'].filter(k=>PL[k].u);r.innerHTML=all.filter(x=>!isV(x.src)).slice(0,4).map((x,i)=>{const k=ks[i%ks.length];return `<a class="rl" href="${esc(PL[k].u)}" target="_blank" rel="noopener"><img src="${esc(x.src)}" alt="" loading="lazy"><span class="pl" aria-hidden="true">▶</span>${cap('REEL · '+String(i+1).padStart(2,'0'),'Watch on '+PL[k].n)}</a>`}).join('')}};
 local();
 fetch('/api/social').then(x=>x.ok?x.json():Promise.reject()).then(d=>{const L=(d.items||[]);if(!L.length)return;
  const draw=f=>{r.innerHTML=L.filter(x=>f==='all'||x.platform===f).map((x,i)=>`<a class="rl" href="${esc(x.url)}" target="_blank" rel="noopener" aria-label="Watch on ${PL[x.platform].n}"><img src="${esc(x.thumb)}" alt="${esc(x.caption||'Shime wedding video')}" loading="lazy" referrerpolicy="no-referrer"><span class="pl" aria-hidden="true">▶</span><span class="pb">${ic(x.platform)}${PL[x.platform].n}</span>${cap(x.caption||('REEL · '+String(i+1).padStart(2,'0')),'Watch on '+PL[x.platform].n)}</a>`).join('')};
  const ps=['all',...['instagram','tiktok','facebook'].filter(k=>L.some(x=>x.platform===k))],f=$('#rf');
  if(ps.length>2){f.hidden=false;f.innerHTML=ps.map((k,i)=>`<button type="button" data-f="${k}" class="${i?'':'on'}">${k==='all'?'All':PL[k].n}</button>`).join('');
   f.onclick=e=>{const b=e.target.closest('button');if(!b)return;f.querySelectorAll('button').forEach(z=>z.classList.toggle('on',z===b));draw(b.dataset.f)}}
  draw('all')}).catch(()=>{})});
const hv=(e,on)=>{const t=e.target.closest&&e.target.closest('.gi,.rl');if(!t||t.contains(e.relatedTarget))return;const v=t.querySelector('video');if(v)on?v.play().catch(()=>{}):v.pause()};
document.addEventListener('mouseover',e=>hv(e,1));document.addEventListener('mouseout',e=>hv(e,0));
