const NodeHelper = require('node_helper');
const fs=require('node:fs/promises');
const path=require('node:path');
const {config,merge}=require('./fuel');
const BASE='https://cheapestfuelnearme.co.uk';
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function get(endpoint){
 for(let i=0;i<3;i++){
  try {const r=await fetch(BASE+endpoint,{signal:AbortSignal.timeout(15000),headers:{Accept:'application/json'}}); if(!r.ok){const e=Error(`Fuel API HTTP ${r.status}`);e.permanent=r.status>=400&&r.status<500&&r.status!==429;throw e;} return await r.json();}
  catch(e){if(e.permanent||i===2)throw e;await pause(2000*(i+1));}
 }
}
module.exports=NodeHelper.create({
 start(){this.jobs=new Map();this.memory=new Map();},
 async socketNotificationReceived(n,p){
  if(n!=='FUEL_REQUEST'||!p?.id)return;
  try{
   const c=config(p.config||{}), key=`${c.postcode}-${c.radius}-${c.fuels.join('-')}`;
   if(!this.jobs.has(key))this.jobs.set(key,this.load(c,key).finally(()=>this.jobs.delete(key)));
   const data=await this.jobs.get(key);this.sendSocketNotification('FUEL_RESULT',{id:p.id,...data});
  }catch(e){this.sendSocketNotification('FUEL_RESULT',{id:p.id,error:e.message});}
 },
 async load(c,key){
  const dir=path.join(__dirname,'.cache'), file=path.join(dir,key+'.json');
  let old=this.memory.get(key); if(!old){try{old=JSON.parse(await fs.readFile(file,'utf8'));}catch{}}
  if(old?.fetched && Date.now()-Date.parse(old.fetched)<900000)return old;
  try{
   const geo=await get('/api/postcode/'+encodeURIComponent(c.postcode));
   const {latitude,longitude}=geo.result||{};if(!Number.isFinite(latitude)||!Number.isFinite(longitude))throw Error('Postcode not found');
   const responses=await Promise.all(c.fuels.map(f=>get('/api/stations?'+new URLSearchParams({lat:latitude,lon:longitude,fuel:f,radius:c.radius,unit:'mi',sort:'cheapest',limit:100}))));
   const data={rows:merge(responses,c.fuels,old?.rows),fetched:new Date().toISOString(),sourceUpdated:responses.map(r=>r.lastUpdated).filter(Boolean).sort()[0]||null,truncated:responses.some(r=>r.total>r.stations.length||r.stations.length===100)};
   this.memory.set(key,data);
   try{await fs.mkdir(dir,{recursive:true,mode:0o700});await fs.writeFile(file+'.tmp',JSON.stringify(data),{mode:0o600});await fs.rename(file+'.tmp',file);}catch(e){console.warn('MMM-PetrolPrices cache:',e.message);}
   return data;
  }catch(e){return {...(old||{}),error:e.message,stale:true};}
 }
});
