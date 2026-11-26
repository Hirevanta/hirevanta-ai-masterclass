const {response,store,safeEq}=require('./_shared');
exports.handler=async event=>{
 if(event.httpMethod!=='GET')return response(405,{message:'Method not allowed'});
 const t=event.headers['x-admin-token']||event.headers['X-Admin-Token']||'';
 if(!process.env.HIREVANTA_ADMIN_TOKEN||!safeEq(t,process.env.HIREVANTA_ADMIN_TOKEN))return response(403,{message:'Unauthorised'});
 try{
 const st=store();const {blobs}=await st.list({prefix:'order/'});const result=[];
 for(const item of blobs){const x=await st.get(item.key,{type:'json'});if(x&&x.status==='confirmed'){result.push({registrationId:'HV-AI-'+x.orderId.replace(/[^a-zA-Z0-9]/g,'').slice(-9).toUpperCase(),name:x.name,phone:x.phone,email:x.email,amount:x.amount/100,paymentId:x.paymentId,confirmedAt:x.confirmedAt})}}
 result.sort((a,b)=>(b.confirmedAt||'').localeCompare(a.confirmedAt||''));
 return response(200,{registrations:result});
 }catch(e){return response(503,{message:'Could not load registrations'})}
};
