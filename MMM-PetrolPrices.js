Module.register('MMM-PetrolPrices',{
 defaults:{postcode:'',fuelType:'both',radius:5,maxResults:5,sortBy:'price',sortFuel:'petrol',updateInterval:3600000,showStationName:true,showPostcode:true,showDistance:true,showUpdateTime:true,enableColors:true,showPriceChanges:true,showReportAge:false,compactMode:true,shortStationNames:true,fontSize:null,showFuelCodes:false,showAttribution:false,showLocalAverage:false,excludeRetailers:[],separateTables:false},
 getStyles(){return ['MMM-PetrolPrices.css'];},
 start(){this.fuelData=null;this.pending=false;this.active=true;this.request();},
 request(){if(!this.active||this.pending)return;this.pending=true;this.sendSocketNotification('FUEL_REQUEST',{id:this.identifier,config:{postcode:this.config.postcode,fuelType:this.config.fuelType,radius:this.config.radius}});this.watchdog=setTimeout(()=>{this.pending=false;this.fuelData={...this.fuelData,error:'Request timed out',stale:true};this.updateDom();this.schedule();},120000);},
 schedule(){clearTimeout(this.timer);if(this.active)this.timer=setTimeout(()=>this.request(),Math.max(900000,Number(this.config.updateInterval)||3600000));},
 suspend(){this.active=false;clearTimeout(this.timer);},
 resume(){this.active=true;this.request();},
 socketNotificationReceived(n,p){if(n!=='FUEL_RESULT'||p.id!==this.identifier)return;clearTimeout(this.watchdog);this.pending=false;this.fuelData=p;this.updateDom();this.schedule();},
 getHeader(){
  const header=this.data.header;
  if(!header||!this.config.showUpdateTime||!this.fuelData?.fetched)return header;
  const stamp=new Date(this.fuelData.fetched);
  if(!Number.isFinite(stamp.getTime()))return header;
  return `${header} (${stamp.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Europe/London'})})`;
 },
 stationLabel(s){
  if(this.config.shortStationNames)return this.shortName(s);
  return String(s.name||s.brand||"").trim().split(/\s+/,2).join(" ").replace(/[,;]+$/, "");
 },
 shortName(s){
  const name=String(s.brand||s.name||"").trim();
  const brands=[[/^eg on the move\b/i,"EG"],[/^asda\b/i,"Asda"],[/^jet\b/i,"Jet"],[/^tesco\b/i,"Tesco"],[/^morrisons\b/i,"Morrisons"],[/^sainsbury[’\']?s\b/i,"Sainsbury’s"],[/^shell\b/i,"Shell"],[/^bp\b/i,"BP"],[/^esso\b/i,"Esso"],[/^texaco\b/i,"Texaco"],[/^gulf\b/i,"Gulf"],[/^applegreen\b/i,"Applegreen"]];
  return brands.find(([pattern])=>pattern.test(name))?.[1]||name;
 },
 getDom(){
  const c=this.config,d=this.fuelData,w=document.createElement('div');w.className='fuel-prices'+(c.compactMode?' fuel-compact':'');if(c.showPriceChanges)w.classList.add('fuel-changes');w.style.fontSize=(Math.max(10,Math.min(32,Number(c.fontSize)||(c.compactMode?17:20))))+'px';
  const add=(parent,tag,text,cls)=>{const el=document.createElement(tag);if(text!==null)el.textContent=text;if(cls)el.className=cls;parent.appendChild(el);return el;};
  if(!d){add(w,'div','Loading fuel prices…','fuel-note');return w;}
  if(d.error)add(w,'div',d.rows?'Cached prices – '+d.error:d.error,'fuel-note');
  if(!d.rows)return w;
  const fuels=({petrol:['E10'],diesel:['B7'],both:['E10','B7'],premium:['E5']})[c.fuelType]||[];
  const labels=c.showFuelCodes?{E10:'E10',B7:'B7',E5:'E5'}:{E10:'Petrol',B7:'Diesel',E5:'E5'};
  const excluded=Array.isArray(c.excludeRetailers)?c.excludeRetailers.map(x=>String(x).toLowerCase()):[];
  const rows=d.rows.filter(s=>!excluded.some(x=>x&&(s.name.toLowerCase().includes(x)||s.brand.toLowerCase().includes(x))));
  const age=t=>{const v=Date.parse(t);if(!Number.isFinite(v))return 'unknown';const h=Math.max(0,Math.floor((Date.now()-v)/3600000));return h<24?h+'h':Math.floor(h/24)+'d';};
  const groups=c.separateTables?fuels.map(f=>[f]):[fuels];
  for(const group of groups){
   const sort=group.length===1?group[0]:c.sortFuel==='diesel'?'B7':'E10';
   const pool=rows.filter(s=>group.some(f=>s.prices[f]!==undefined));
   const ranked=pool.slice().sort((a,b)=>c.sortBy==='distance'?a.distance-b.distance:(a.prices[sort]??Infinity)-(b.prices[sort]??Infinity)||a.distance-b.distance);
   const stats={};for(const f of group){const vals=pool.map(s=>s.prices[f]).filter(Number.isFinite);stats[f]={min:Math.min(...vals),max:Math.max(...vals),avg:vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:null};}
   if(!ranked.length){add(w,'div','No matching stations','fuel-note');continue;}
   const table=add(w,'table',null),head=add(table,'thead',null),hr=add(head,'tr',null);
   if(c.showStationName)add(hr,'th','Station','fuel-station');if(c.showPostcode)add(hr,'th','Postcode','fuel-postcode');if(c.showDistance)add(hr,'th','Mi','fuel-num fuel-distance');for(const f of group)add(hr,'th',labels[f],'fuel-num fuel-price');
   const body=add(table,'tbody',null);
   for(const s of ranked.slice(0,Math.max(1,Math.min(100,Number(c.maxResults)||5)))){
    const tr=add(body,'tr',null);if(c.showStationName){const cell=add(tr,'td',this.stationLabel(s),'fuel-station');cell.title=s.name;}if(c.showPostcode)add(tr,'td',s.postcode,'fuel-postcode');if(c.showDistance)add(tr,'td',s.distance.toFixed(1),'fuel-num fuel-distance');
    for(const f of group){const p=s.prices[f],st=stats[f];let cls='fuel-num fuel-price';if(d.stale||p===undefined)cls+=' fuel-muted';else if(c.enableColors&&st.min!==st.max){if(p===st.min)cls+=' fuel-cheap';else if(p===st.max)cls+=' fuel-expensive';}const td=add(tr,'td',p===undefined?'—':p.toFixed(1),cls);const delta=s.changes[f];if(c.showPriceChanges&&delta&&p!==undefined){
     const colour=d.stale||!c.enableColors?'fuel-muted':delta>0?'fuel-expensive':'fuel-cheap';
     const arrow=add(td,'span',delta>0?'↑':'↓','fuel-arrow '+colour);
     td.prepend(arrow);
     td.title=(delta>0?'Up ':'Down ')+Math.abs(delta).toFixed(1)+'p per litre';
    }
    if(c.showReportAge&&p!==undefined)add(td,'small','Reported '+age(s.reported[f]),'fuel-note');}
   }
   if(c.showLocalAverage)add(w,'div',group.map(f=>labels[f]+' avg '+(stats[f].avg===null?'—':stats[f].avg.toFixed(1)+'p')).join(' · '),'fuel-note');
  }
  if(d.truncated)add(w,'div','Results limited by API','fuel-note');
  if(c.showAttribution)add(w,'div','Cheapest Fuel · UK Fuel Finder (OGL v3.0)','fuel-note');
  return w;
 }
});
