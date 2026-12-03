/* ==========================================================================
   DEMO STORE — stands in for the site's database (Supabase in the real build).
   The site and the admin are on the same origin here, so they share these
   localStorage keys: a submission made on the site shows up in the admin.
   ========================================================================== */
const STORE={
  get:(k,d)=>{ try{ const v=localStorage.getItem(k); return v==null?d:JSON.parse(v); }catch(_){ return d; } },
  set:(k,v)=>localStorage.setItem(k,JSON.stringify(v)),
  subs:()=>STORE.get("tsl3_subs",[]), saveSubs:v=>STORE.set("tsl3_subs",v),
  events:()=>STORE.get("tsl3_events",[]), saveEvents:v=>STORE.set("tsl3_events",v),
  settings:()=>({...LEGAL_DEFAULTS,...STORE.get("tsl3_settings",{})}), saveSettings:v=>STORE.set("tsl3_settings",v),
};
/* per-site legal settings: edited in the admin (Settings), read by the site's privacy and cookie pages */
const LEGAL_DEFAULTS={
  devName:"Charles Church",                 // the developer: responsible for buyers' personal data on this site
  devPrivacyUrl:"",                         // the developer's own privacy notice (linked, never copied in)
  devContact:"",                            // where buyers send data requests
  operatorName:"Tidywork",                  // runs Tidy Space Lite for the developer
  operatorDetails:"[Tidywork legal name, company number and registered address]",
  retentionMonths:12,
  analyticsOnWebsite:true,
  marketingText:"Yes, {dev} can email me news about {site}. I can unsubscribe at any time.",
};
const uid=()=>Math.random().toString(36).slice(2,10)+Math.random().toString(36).slice(2,6);

/* seed believable demo data once (all addresses are @example.com) */
function seedDemo(plots,force){
  if(!force&&localStorage.getItem("tsl3_seeded")) return;
  let s=7; const rnd=()=>(s=(s*16807)%2147483647)/2147483647, pick=a=>a[Math.floor(rnd()*a.length)];
  const pool=plots.filter(p=>["available","reserved"].includes(p.status)).map(p=>p.no);
  const names=["amy.patel","j.morgan","sam.hughes","priya.k","tom.evans","lucy.ward","dan.okafor","hannah.b","mike.rowe","sophie.lee","raj.singh","emma.clarke","chris.walsh","nina.f","oliver.grant","zoe.adams","ben.taylor","kate.m","leo.harris","grace.ng","matt.cole","ella.brown","jack.dunn","mia.wright","ryan.shaw","chloe.hall","adam.price","ruth.james","sean.kelly","fay.turner","ivan.p","jess.moore","alex.reid","holly.cook","neil.barker","tara.wood"];
  const day=864e5, now=Date.now(), subs=[], events=[];
  names.forEach((n,i)=>{
    const at=now-Math.floor(rnd()*30*day)-Math.floor(rnd()*day), k=1+Math.floor(rnd()*4), set=new Set();
    while(set.size<k) set.add(pick(pool));
    const sub={id:uid(),token:uid(),email:n+"@example.com",plots:[...set],marketing:rnd()<.46,at,source:rnd()<.3?"kiosk":"web",returns:[],demo:true};
    if(sub.source==="kiosk"){   // their visit to the sales-office screen, ending in the email
      const ks="ks"+uid(), t0=at-Math.floor((4+rnd()*16)*6e4), seen=[...new Set([...sub.plots,pick(pool),pick(pool)])];
      sub.ks=ks; events.push({t:t0,v:ks,ks,e:"kiosk_start",src:"kiosk"});
      seen.forEach((no,j)=>events.push({t:t0+(j+1)*9e4,v:ks,ks,e:"plot_view",n:no,src:"kiosk"}));
      sub.plots.forEach((no,j)=>events.push({t:at-(j+1)*3e4,v:ks,ks,e:"save",n:no,src:"kiosk"}));
      if(rnd()<.4) events.push({t:at-2e5,v:ks,ks,e:"street_view",src:"kiosk"});
      events.push({t:at,v:ks,ks,e:"email_sent",src:"kiosk"});
      const how=rnd()<.55?"emailed":rnd()<.6?"staff":"idle", end=how==="idle"?at+6e5:at+Math.floor((.5+rnd()*2.5)*6e4);
      events.push({t:end,v:ks,ks,e:"kiosk_end",how,dur:end-t0,src:"kiosk"});
    }
    const back=rnd()<.52?1+Math.floor(rnd()*3):0;
    for(let r=0;r<back;r++){ const t=at+Math.floor((r+1)*(rnd()*4+.2)*day); if(t>now) break;
      const viewed=[...new Set([pick(sub.plots),...(rnd()<.5?[pick(pool)]:[])])];
      sub.returns.push({at:t,viewed}); }
    subs.push(sub);
  });
  /* analytics from visitors who accepted analytics: visits, homes viewed, saves, emails, returns */
  for(let v=0;v<420;v++){
    const src=rnd()<.25?"kiosk":"web", vid=(src==="kiosk"?"ks":"v")+uid(), t0=now-Math.floor(rnd()*30*day), ks=src==="kiosk"?{ks:vid}:{};
    events.push({t:t0,v:vid,e:src==="kiosk"?"kiosk_start":"visit",src,...ks});
    if(src==="kiosk"){ const dur=Math.floor((1+rnd()*14)*6e4), how=rnd()<.5?"idle":rnd()<.7?"staff":"visitor"; events.push({t:t0+dur+(how==="idle"?6e5:0),v:vid,ks:vid,e:"kiosk_end",how,dur:dur+(how==="idle"?6e5:0),src}); }
    if(rnd()<.78){ const nv=1+Math.floor(rnd()*6); for(let j=0;j<nv;j++) events.push({t:t0+j*6e4,v:vid,e:"plot_view",n:pick(pool),src,...ks}); }
    else continue;
    if(rnd()<.18) events.push({t:t0+4e5,v:vid,e:"street_view",src,...ks});
    if(rnd()<.34){ events.push({t:t0+5e5,v:vid,e:"save",n:pick(pool),src,...ks});
      if(rnd()<.42&&src==="web") events.push({t:t0+6e5,v:vid,e:"email_sent",src}); }
  }
  subs.forEach(sb=>sb.returns.forEach(r=>{ const vid="v"+uid(); events.push({t:r.at,v:vid,e:"return",ref:sb.token,src:"web"}); r.viewed.forEach(n=>events.push({t:r.at+3e4,v:vid,e:"plot_view",n,ref:sb.token,src:"web"})); }));
  /* consent decisions: anonymous counts only */
  for(let c=0;c<560;c++) events.push({t:now-Math.floor(rnd()*30*day),e:rnd()<.75?"consent_yes":"consent_no",src:"web"});
  STORE.saveSubs(subs); STORE.saveEvents(events); localStorage.setItem("tsl3_seeded","1");
}
/* retention: delete submissions older than the setting */
function applyRetention(){ const m=STORE.settings().retentionMonths, cut=Date.now()-m*30.5*864e5; const s=STORE.subs(), k=s.filter(x=>x.at>=cut); if(k.length!==s.length) STORE.saveSubs(k); }
