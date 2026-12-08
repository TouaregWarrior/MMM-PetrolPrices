const codes = { petrol: ['E10'], diesel: ['B7'], both: ['E10','B7'], premium: ['E5'] };
function config(c) {
 const postcode = String(c.postcode || '').toUpperCase().replace(/\s/g,'');
 if (!/^(GIR0AA|[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2})$/.test(postcode)) throw Error('Enter a valid UK postcode');
 if (!codes[c.fuelType]) throw Error('Invalid fuelType');
 const radius = Number(c.radius); if (!Number.isFinite(radius)||radius<1||radius>50) throw Error('Radius must be 1–50 miles');
 return {postcode,radius,fuels:codes[c.fuelType]};
}
function merge(responses, fuels, old = []) {
 const map = new Map(), previous = new Map(old.map(s=>[s.id,s]));
 for (const response of responses) {
  if (!Array.isArray(response.stations)) throw Error('Unexpected station response');
  for (const s of response.stations) {
   if (!s.id || !Number.isFinite(s.distance) || s.distance<0) continue;
   const row = map.get(s.id)||{id:s.id,name:s.displayName||s.name||s.brand||'Unknown',brand:s.brand||'',postcode:s.postcode||'—',distance:s.distance,prices:{},reported:{},changes:{}};
   for(const f of fuels) {
    const p=s.prices?.[f]; if(typeof p!=='number'||!Number.isFinite(p)||p<=0) continue;
    const stamp=s.updated?.[f]||null;
    if(row.prices[f]!==undefined && Date.parse(row.reported[f])>Date.parse(stamp)) continue;
    row.prices[f]=p; row.reported[f]=stamp;
    const prior=previous.get(s.id); const before=prior?.prices?.[f];
    row.changes[f]=typeof before==='number'?(before===p?(prior.changes?.[f]||0):Math.round((p-before)*10)/10):0;
   }
   map.set(s.id,row);
  }
 }
 return [...map.values()].filter(s=>fuels.some(f=>s.prices[f]!==undefined));
}
module.exports={config,merge};
