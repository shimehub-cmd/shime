if(typeof dlg==='undefined')window.dlg=NOEL;

let gi=0;
onReady(async()=>{
 $('#hero').style.backgroundImage=`linear-gradient(0deg,#15110af5 12%,#15110ab0 55%,#15110a50 100%),url("${C.hero}")`;
 const F=C.founder||{};$('#fimg').src=F.img||'img/founder.svg';if(F.name)$('#fname').textContent=F.name;if(F.role)$('#frole').textContent=F.role;fetch('/api/shime?a=founder').then(r=>r.json()).then(f=>{if(f.img)$('#fimg').src=f.img;if(f.name)$('#fname').textContent=f.name;if(f.role)$('#frole').textContent=f.role}).catch(()=>{});
 $('#c1').innerHTML=`<small>Call</small>${show(C.phone)}`;$('#c1').href='tel:'+tel(C.phone);
 if(C.phone2){$('#c2').innerHTML=`<small>Call</small>${show(C.phone2)}`;$('#c2').href='tel:'+tel(C.phone2)}else $('#c2').remove();
 $('#ce').innerHTML=`<small>Email</small>${esc(C.email)}`;$('#ce').href='mailto:'+C.email;$('#cw').href='https://wa.me/'+C.whatsapp;
 $('#svc').innerHTML=(C.services||[]).map(s=>`<li><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join('');
 $('#pg').innerHTML=partnerTiles(C.partners);
 $('#gal').innerHTML=(C.gallery||[]).map((s,i)=>`<img src="${s}" data-i="${i}" alt="Shime wedding photo ${i+1}" loading="lazy">`).join('');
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
const lb=$('#lb');function openLb(i){gi=(i+C.gallery.length)%C.gallery.length;$('#lb img').src=C.gallery[gi];$('#lc').textContent=(gi+1)+' / '+C.gallery.length;lb.classList.add('o');document.body.style.overflow='hidden'}
function closeLb(){lb.classList.remove('o');document.body.style.overflow=''}
$('#lx').onclick=closeLb;$('#lp').onclick=()=>openLb(gi-1);$('#ln').onclick=()=>openLb(gi+1);lb.onclick=e=>{if(e.target===lb)closeLb()};
document.addEventListener('keydown',e=>{if(!lb.classList.contains('o'))return;if(e.key==='Escape')closeLb();if(e.key==='ArrowLeft')openLb(gi-1);if(e.key==='ArrowRight')openLb(gi+1)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-id]'),g=e.target.closest('#gal img'),a=e.target.closest('[data-q]');
 if(b){const p=C.packages.find(x=>x.id===b.dataset.id);dlg.pk=p.id;$('#pt').textContent=p.name+' package';$('#pa').textContent='Deposit: '+fmt(p.deposit,C.currency);$('#pe').textContent='';dlg.showModal()}
 if(g)openLb(+g.dataset.i);if(a){$('#ipk').value=a.dataset.q;$('#imsg').value='I would like a quote for the '+a.dataset.q+' package.'}});
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
$('#pay').onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));f.package=dlg.pk;$('#pe').textContent='Opening Chapa…';
 try{const d=await (await fetch('/.netlify/functions/chapa-init',{method:'POST',body:JSON.stringify(f)})).json();if(d.checkout_url)location.href=d.checkout_url;else $('#pe').textContent=d.error||'Payment could not start.'}catch(x){$('#pe').textContent='Network error. Try again.'}};
$('#inq').onsubmit=async e=>{e.preventDefault();const f=e.target,m=$('#ok'),b=$('#isend');m.className='fm';
 if(!f.name.value.trim()||!f.phone.value.trim()){m.className='fm bad';m.textContent='Please enter your name and phone number.';return}
 b.disabled=true;m.textContent='Sending…';const d=Object.fromEntries(new FormData(f));
 try{await post('inquiry',d);f.reset();m.className='fm ok';m.textContent='Thank you. We will reply within 24 hours.'}
 catch(x){m.className='fm bad';m.textContent='Could not send right now. Please call or message us on WhatsApp.'}b.disabled=false};

onReady(()=>{const hs=document.getElementById('hs');if(!hs)return;
 const G=(C.gallery||[]).slice(0,10);hs.innerHTML=G.map((s,i)=>`<i class="${i?'':'on'}" style="background-image:url('${s}')"></i>`).join('');
 const hd=document.getElementById('hd'),sl=[...hs.children];let k=0,t;hd.innerHTML=G.map((_,i)=>`<button type="button" class="${i?'':'on'}" aria-label="Photo ${i+1}"></button>`).join('');const dt=[...hd.children];
 const go=n=>{k=(n+sl.length)%sl.length;sl.forEach((e,i)=>e.classList.toggle('on',i===k));dt.forEach((e,i)=>e.classList.toggle('on',i===k))},run=()=>{clearInterval(t);if(sl.length>1)t=setInterval(()=>go(k+1),3800)};
 dt.forEach((b,i)=>b.onclick=()=>{go(i);run()});const card=document.getElementById('hg');card.onmouseenter=()=>clearInterval(t);card.onmouseleave=run;run();
 document.getElementById('hsv').innerHTML=(C.services||[]).slice(0,3).map(s=>`<li><b>${esc(s.t)}</b><small>${esc(s.d)}</small></li>`).join('');
 const sp=C.showPrices!==false;document.getElementById('hpk').innerHTML=(C.packages||[]).slice(0,3).map(p=>`<li><b>${esc(p.name)}</b><em>${sp&&p.showPrice!==false&&+p.price>0?'from '+fmt(p.price,C.currency):'Custom quote'}</em></li>`).join('')});
