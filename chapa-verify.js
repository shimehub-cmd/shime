exports.handler=async(e)=>{
  const key=process.env.CHAPA_SECRET_KEY, t=(e.queryStringParameters||{}).tx_ref||(e.queryStringParameters||{}).trx_ref;
  if(!key||!t)return{statusCode:400,body:JSON.stringify({error:'Missing key or tx_ref'})};
  const r=await fetch('https://api.chapa.co/v1/transaction/verify/'+encodeURIComponent(t),{headers:{Authorization:'Bearer '+key}});
  const d=await r.json(); console.log('chapa verify',t,d.data&&d.data.status);
  return{statusCode:200,headers:{'Content-Type':'application/json'},body:JSON.stringify({status:d.data&&d.data.status,amount:d.data&&d.data.amount})};
};
