const {crypto,response,parse,rzp,safeEq,store,id,registrationId}=require('./_shared');
exports.handler=async event=>{
 if(event.httpMethod!=='POST')return response(405,{message:'Method not allowed'});
 try{
 const b=parse(event),oid=String(b.orderId||''),token=String(b.token||'');if(!/^order_[\w]+$/.test(oid))return response(400,{message:'Invalid order'});
 const st=store(),record=await st.get(id(oid),{type:'json'});if(!record||!safeEq(record.tokenHash,crypto.createHash('sha256').update(token).digest('hex')))return response(403,{message:'Not authorised'});
 if(record.status==='confirmed')return response(200,{status:'confirmed',registrationId:registrationId(oid)});
 const p=await rzp('orders/'+encodeURIComponent(oid)+'/payments');
 const captured=Array.isArray(p.items)?p.items.find(x=>x.status==='captured'&&Number(x.amount)===9900&&x.order_id===oid):null;
 if(captured){await st.setJSON(id(oid),{...record,status:'confirmed',paymentId:captured.id,confirmedAt:new Date().toISOString()});return response(200,{status:'confirmed',registrationId:registrationId(oid)})}
 return response(200,{status:'pending'});
 }catch(e){console.error('status error',e.message);return response(503,{message:'Status unavailable. Try later.'})}
};
