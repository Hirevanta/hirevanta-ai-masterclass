const {crypto,response,parse,env,rzp,safeEq,store,id,registrationId}=require('./_shared');
exports.handler=async event=>{
 if(event.httpMethod!=='POST')return response(405,{message:'Method not allowed'});
 try{
 const b=parse(event),oid=String(b.orderId||''),pid=String(b.razorpay_payment_id||''),sig=String(b.razorpay_signature||''),ticket=String(b.token||'');
 if(!/^order_[\w]+$/.test(oid)||!/^pay_[\w]+$/.test(pid)||!/^[a-f0-9]{64}$/i.test(sig))return response(400,{message:'Invalid payment information.'});
 const st=store(),record=await st.get(id(oid),{type:'json'});if(!record||!safeEq(record.tokenHash,crypto.createHash('sha256').update(ticket).digest('hex')))return response(403,{message:'Registration session not found.'});
 if(record.status==='confirmed')return response(200,{confirmed:true,registrationId:registrationId(oid)});
 const mac=crypto.createHmac('sha256',env().secret).update(oid+'|'+pid).digest('hex');if(!safeEq(mac,sig))return response(403,{message:'Payment verification failed.'});
 const p=await rzp('payments/'+encodeURIComponent(pid));
 if(p.order_id!==oid||Number(p.amount)!==9900||p.currency!=='INR')return response(403,{message:'Payment does not match this registration.'});
 if(p.status!=='captured')return response(200,{confirmed:false,message:'Payment is still being processed.'});
 await st.setJSON(id(oid),{...record,status:'confirmed',paymentId:pid,confirmedAt:new Date().toISOString()});
 return response(200,{confirmed:true,registrationId:registrationId(oid)});
 }catch(e){console.error('verification failed',e.message);return response(503,{message:'Verification unavailable. Do not pay again. Try checking status shortly.'})}
};
