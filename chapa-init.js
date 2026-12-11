// Starts a Chapa checkout. The deposit amount is read from site-config.json on the server so it cannot be changed in the browser.
const R=(s,b)=>({statusCode:s,headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
exports.handler=async(e)=>{
  if(e.httpMethod!=='POST')return R(405,{error:'POST only'});
  const key=process.env.CHAPA_SECRET_KEY; if(!key)return R(500,{error:'CHAPA_SECRET_KEY is not set in the Render environment variables.'});
  try{
    const b=JSON.parse(e.body||'{}'), site=process.env.SITE_URL||('https://'+e.headers.host);
    const cfg=await (await fetch(site+'/site-config.json')).json();
    const p=(cfg.packages||[]).find(x=>x.id===b.package); if(!p||p.pay===false||!(+p.deposit>0))return R(400,{error:'Online deposit is not available for this package'});
    const tx_ref='shime-'+Date.now()+'-'+Math.random().toString(36).slice(2,7);
    const r=await fetch('https://api.chapa.co/v1/transaction/initialize',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify({amount:String(p.deposit),currency:cfg.currency||'ETB',email:b.email,first_name:(b.name||'Guest').split(' ')[0],last_name:(b.name||'').split(' ').slice(1).join(' ')||'-',phone_number:b.phone,tx_ref,
      callback_url:site+'/.netlify/functions/chapa-verify',return_url:site+'/?paid='+tx_ref,customization:{title:'Shime Deposit',description:'Deposit for '+p.name.replace(/[^\w .-]/g,'')+' package'}})});
    const d=await r.json(); if(!r.ok||!d.data)return R(400,{error:d.message||'Chapa error'});
    return R(200,{checkout_url:d.data.checkout_url,tx_ref});
  }catch(err){return R(500,{error:err.message});}
};
