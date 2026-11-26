const {crypto,response,parse,env,rzp,store,id}=require('./_shared');
exports.handler=async event=>{
 if(event.httpMethod!=='POST')return response(405,{message:'Method not allowed'});
 try{
 const b=parse(event);const name=String(b.name||'').trim().slice(0,100),phone=String(b.phone||'').trim(),email=String(b.email||'').trim().toLowerCase().slice(0,150);
 if(name.length<2||!/^[0-9]{10}$/.test(phone)||!/^\S+@\S+\.\S+$/.test(email))return response(400,{message:'Please enter valid registration details.'});
 const {key}=env();const token=crypto.randomBytes(24).toString('hex');
 const order=await rzp('orders','POST',{amount:9900,currency:'INR',receipt:'HVAI'+Date.now(),notes:{purpose:'HIREVANTA AI for HR Masterclass',student:name,contact:phone,email}});
 if(!order.id)return response(502,{message:'Could not create payment order. Please retry.'});
 await store().setJSON(id(order.id),{orderId:order.id,name,phone,email,amount:9900,status:'pending',tokenHash:crypto.createHash('sha256').update(token).digest('hex'),createdAt:new Date().toISOString()});
 return response(200,{keyId:key,orderId:order.id,amount:9900,checkToken:token});
 }catch(e){console.error('order creation failed',e.message);return response(503,{message:'Online registration is not configured or is temporarily unavailable. No payment has been collected. Contact HIREVANTA.'})}
};
