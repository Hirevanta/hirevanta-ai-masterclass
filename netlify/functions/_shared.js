const crypto=require('crypto');
const {getStore}=require('@netlify/blobs');
function response(statusCode,payload){return {statusCode,headers:{'Content-Type':'application/json','Cache-Control':'no-store','Access-Control-Allow-Origin':'*'},body:JSON.stringify(payload)}}
function parse(event){try{return JSON.parse(event.body||'{}')}catch{return {}}}
function env(){if(!process.env.RAZORPAY_KEY_ID||!process.env.RAZORPAY_KEY_SECRET)throw new Error('Payment gateway setup is not complete. Please contact HIREVANTA.');return {key:process.env.RAZORPAY_KEY_ID,secret:process.env.RAZORPAY_KEY_SECRET}}
async function rzp(path,method='GET',body=null){const {key,secret}=env();const headers={'Authorization':'Basic '+Buffer.from(key+':'+secret).toString('base64'),'Content-Type':'application/json'};const r=await fetch('https://api.razorpay.com/v1/'+path,{method,headers,body:body?JSON.stringify(body):undefined});const d=await r.json();if(!r.ok)throw new Error('Payment provider error. Please contact support.');return d}
function safeEq(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;return crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b))}
function store(){return getStore('hirevanta-aihr-masterclass-registrations')}
function id(orderId){return 'order/'+orderId}
function registrationId(order){return 'HV-AI-'+order.replace(/[^a-zA-Z0-9]/g,'').slice(-9).toUpperCase()}
module.exports={crypto,response,parse,env,rzp,safeEq,store,id,registrationId};
