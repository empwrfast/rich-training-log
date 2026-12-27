let ride=null;let cfg={full:true,stage:0,names:{},over:{},rest:90,esd0:"2026-12-01"},S={},tab="today",open=null,db=null,uid=null,ready=false,dirtyT=0,col=null,remoteT={};
const iso=(d=new Date())=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const at=s=>{const[a,b,c]=s.split("-");return new Date(a,b-1,c)};
const nice=s=>at(s).toLocaleDateString("en-CA",{weekday:"short",month:"short",day:"numeric"});
let date=iso();const dayKey=()=>cfg.over[date]||K[at(date).getDay()];
// the plan for a split day on a date: a one day plan wins, then the newest dated range, then the original
const DP=(k=dayKey(),d=date)=>{const p=cfg.plans||[],f=t=>{for(let i=p.length;i--;)if(t(p[i]))return p[i].p};return f(x=>x.d==d&&x.k==k)||f(x=>!x.d&&x.k==k&&x.from<=d&&(!x.until||d<=x.until))||D[k]};
const sid=()=>"s_"+date+"_"+dayKey();
const blank=()=>({date,day:dayKey(),energy:"ok",pre:null,post:null,log:{},extra:[],plyo:{},note:"",done:false,t:0});
const cur=()=>S[sid()]||blank();
function mut(fn){const id=sid(),s=structuredClone(cur());fn(s);s.t=Date.now();S[id]=s;mirror();queue(id)}
function mcfg(fn){cfg=structuredClone(cfg);fn(cfg);cfg.t=Date.now();mirror();queue("cfg")}
const LSK="rt-log-v1";
function mirror(){try{localStorage.setItem(LSK,JSON.stringify({cfg,S,pend:[...pend]}))}catch{}}
const pend=new Set();let qt=0,busy=false;
function queue(id){pend.add(id);mirror();say(db?"Saving":"Saved on this phone only");clearTimeout(qt);qt=setTimeout(flush,700)}
async function flush(){if(!db||!ready||busy)return;busy=true;
 while(pend.size){const id=[...pend][0],body=id=="cfg"?cfg:S[id],t=body?.t;
  try{body?await col.doc(id).set(structuredClone(body)):await col.doc(id).delete();if((id=="cfg"?cfg:S[id])?.t===t)pend.delete(id);mirror();if(!pend.size)say("Saved")}
  catch(e){say("Saved on this phone, syncing soon");setTimeout(flush,15000);break}}
 busy=false}
const say=m=>{const s=$("#save");s.textContent=m;s.dataset.k=m=="Saved"?"ok":m=="Saving"?"go":"no"};
const nm=(k,e,s)=>s.log[e.id]?.n||cfg.names[k+"."+e.id]||e.n;
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:0};
const topOf=sets=>(sets||[]).filter(x=>x.d&&(x.k||"")==""&&num(x.w)>0).sort((a,b)=>num(b.w)-num(a.w)||num(b.r)-num(a.r))[0];
const est=x=>Math.round(num(x.w)*(1+num(x.r)/30));
const r5=n=>Math.round(n/5)*5;
const hist=()=>Object.entries(S).filter(([,s])=>Object.values(s.log||{}).some(l=>l.sets?.some(x=>x.d))||s.done||rideLine(s.ride)).sort((a,b)=>b[1].date.localeCompare(a[1].date)||b[1].t-a[1].t);
function lastOf(name){for(const[id,s]of hist()){if(id==sid()||s.date>date)continue;for(const l of Object.values(s.log))if(l.n==name&&l.sets?.some(x=>x.d))return{date:s.date,l}}}
const fields=(e,name)=>e.f||( /hold|iso\b/i.test(name)?LS:LR);
const line=(l,f)=>l.sets.filter(x=>x.d&&x.k!="u").map(x=>[x.w&&x.w+(f?.[0]=="lb"||!f?" lb":" "+f[0]),x.r&&(f&&f[1]!="reps"?x.r+" "+f[1]:"x "+x.r)].filter(Boolean).join(" ")).join(", ");
const wk=(d=date)=>Math.max(0,Math.min(3,Math.floor(Math.round((at(d)-at(cfg.esd0||"2026-12-01"))/864e5)/7)));
function plan(k,w){const x=ESD[w];return k=="sat"?{sub:`${x[4]} x ${x[2]} s hard, ${x[3]} s easy`,steps:["Warm up 10 min with 2 or 3 short build ups","Hard is 7 out of 10, not all out. Stay seated, drive with your arms","Spin easy between reps, never stop. Cool down 5 min"],segs:[{n:"Warm Up",s:600},...Array.from({length:x[4]},(_,i)=>[{n:"Go Hard",s:x[2],w:1,r:i+1,of:x[4]},{n:"Easy Spin",s:x[3],r:i+1,of:x[4]}]).flat(),{n:"Cool Down",s:300}]}
 :k=="tue"?{sub:x[0]+" min Zone 2",steps:["Easy the whole way, full sentences","Note the watts at that effort. That's your Zone 2 number"],segs:[{n:"Zone 2",s:x[0]*60}]}
 :{sub:x[1]+" min very easy",steps:["Easier than Tuesday. Flush, not training"],segs:[{n:"Recovery",s:x[1]*60}]}}
const rideLine=R=>RF.filter(([f])=>R?.f?.[f]).map(([f,l,u])=>f=="reps"?R.f[f]+" reps hit":f=="avgw"?R.f[f]+" W avg":f=="maxw"?R.f[f]+" W max":f=="cal"?R.f[f]+" cal":R.f[f]+" "+u).join(", ");
function lastRide(k){for(const[id,s]of hist())if(id!=sid()&&s.date<=date&&s.ride?.k==k&&rideLine(s.ride))return s}
function rideHTML(s){const own=DP().ride,k=s.ride?s.ride.k:own,w=wk(),p=k&&plan(k,w),L=k&&lastRide(k),hot=k=="sat"&&(quiet()||s.pre>=3);
 return `<section class="block"><div class="row"><h2>${own?"Your Ride":"Add A Ride"}</h2><span class="mut">ESD block, week ${w+1} of 4</span></div><div class="ex" style="margin-top:0">
 <div class="seg">${["tue","fri","sat"].map(x=>`<button type="button" data-a="rk" data-v="${x}" ${pr(x==k)}>${RN[x]}</button>`).join("")}</div>
 ${k?`<h3 style="margin-top:18px">${p.sub}</h3>${hot?'<p class="tag">Hard intervals brace. Recovery Spin is the light option today</p>':""}<ul style="margin:8px 0 0;padding-left:18px">${p.steps.map(x=>`<li>${x}</li>`).join("")}</ul>${L?`<p class="last">Last, ${esc(nice(L.date))}: ${esc(rideLine(L.ride))}</p>`:""}
 <button type="button" class="big" data-a="rgo" style="margin-top:14px">${ride?"Restart the clock":"Start the clock"}</button><p class="mut" style="margin-top:8px">Beeps on every change. Keep this page open and the volume up.</p>
 <div class="ridef">${RF.filter(([f])=>f!="reps"||k=="sat").map(([f,l,u])=>`<div><label for="rf-${f}">${l}${u?" ("+u+")":""}</label><input id="rf-${f}" data-r="${f}" inputmode="decimal" value="${esc(s.ride?.f?.[f])}"></div>`).join("")}</div>`:""}
 <div class="panel"><div><span class="lb">Week of the block</span><div class="seg">${[0,1,2,3].map(x=>`<button type="button" data-a="wkset" data-v="${x}" ${pr(x==w)}>Week ${x+1}</button>`).join("")}</div></div><p class="mut">Repeat the week if the morning after is worse than usual.</p></div></div></section>`}
let xm="";const xn=v=>v==null||v===""||!isFinite(v)?null:+v;
const rideOf=s=>s.ride&&rideLine(s.ride)?s.ride:null;
function xOut(){return Object.values(S).filter(rideOf).map(s=>({d:s.date,k:s.ride.k,w:s.ride.w||wk(s.date)+1,p:s.post??s.pre??0,am:s.am??null,...Object.fromEntries(RF.map(([f])=>[f,xn(s.ride.f[f])]))})).sort((a,b)=>b.d.localeCompare(a.d))}
function xIn(t){let a;try{a=JSON.parse(t.trim().replace(/^RIDES/,""))}catch{}if(!Array.isArray(a))return"That text isn't a ride copy. Tap Copy My Rides in the ESD app first.";let c=0;
 for(const x of a){if(!x||!/^\d{4}-\d\d-\d\d$/.test(x.d)||!RN[x.k]||Object.values(S).some(s=>s.date==x.d&&rideOf(s)?.k==x.k))continue;const f={};for(const[g]of RF){const v=xn(x[g]);if(v!=null)f[g]=String(v)}
  const id="s_"+x.d+"_"+x.k,o=S[id];S[id]={...blank(),date:x.d,day:x.k,done:true,post:xn(x.p),...(o||{}),am:o?.am??xn(x.am),ride:{k:x.k,w:xn(x.w)||1,f},t:Date.now()+c};queue(id);c++}
 return c?c+(c==1?" ride added.":" rides added."):"Nothing new. They were already here."}
const PW=()=>esc(cfg.pw||"Pain");const quiet=()=>cfg.full===false;
const script=(e,s)=>quiet()||!e.main?Array(s.energy=="low"&&/^[cr](6|12|24)$/.test(e.id)?2:e.sets||3).fill(""):e.main==2?(s.energy=="low"?["",""]:["","","","o"]):["u","u","u","",...(s.energy=="low"?[]:s.energy=="high"?["o"]:["b","b"])];
function sets(e,s){const l=s.log[e.id];return l?.sets&&(l.cut||l.sets.some(x=>x.d||x.w||x.r))?l.sets:script(e,s).map(k=>({w:"",r:"",d:false,...(k&&{k})}))}
function put(e,name,fn){mut(s=>{const l={n:name,...s.log[e.id],sets:structuredClone(sets(e,s))};fn(l);l.f=fields(e,name);s.log[e.id]=l})}
const range=t=>{const m=/(?:x|rounds of) (\d+)(?: to (\d+))?(?! s\b)/.exec(t||"");return m&&{lo:+m[1],hi:+(m[2]||m[1])}};
const isLb=f=>f[0]=="lb"&&f[1]=="reps";
// weight to use today: same as last time, 5 lb more once every rep was there
function goal(e,n){const L=lastOf(n),t=L&&topOf(L.l.sets);if(!t)return null;const w=num(t.w);if(e.main&&!quiet())return{w:w+(e.main==1&&num(t.r)>=6?5:0),up:e.main==1&&num(t.r)>=6};
 const g=range(e.rx),d=L.l.sets.filter(x=>x.d&&!x.k),up=!!g&&d.length>=(e.sets||3)&&d.every(x=>num(x.r)>=g.hi&&num(x.w)>=w);return{w:w+(up?5:0),up}}
function tgt(e,n,s){const f=fields(e,n),ss=sets(e,s),L=lastOf(n);if(!isLb(f))return ss.map((x,i)=>({w:L?.l.sets[i]?.w||"",r:L?.l.sets[i]?.r||""}));
 const G=goal(e,n),g=range(quiet()&&e.q&&n==e.n?e.q:e.rx),rr=g?(g.lo==g.hi?String(g.lo):g.lo+"-"+g.hi):"";if(!e.main||quiet()){let c=G?String(G.w):"";return ss.map(x=>{if(x.k=="u")return{w:"",r:"",e:"light"};const z={w:c,r:rr};if(x.w)c=x.w;return z})}
 const T=topOf(ss),h=num(T?.w)||num(ss.find(x=>!x.k&&x.w)?.w)||G?.w||0;let u=0;
 return ss.map(x=>{if(x.k=="u"){const j=Math.min(u++,2);return{w:h?String(r5(h*[.5,.7,.85][j])):"",r:String([8,5,3][j]),e:["easy","medium","close"][j]}}
  if(x.k=="b")return{w:h?String(r5(h*.85)):"",r:"4-6"};if(x.k=="o")return{w:h?String(r5(h*.8)):"",r:"max"};return{w:T?T.w:h?String(h):"",r:e.main==1?"4-6":""}})}
const recount=(t,k)=>t.replace(/^\d+(?= x )/,k);
const pl=(n,w)=>n+" "+w+(n==1?"":"s");
function todo(e,n,s){const q=quiet(),ss=sets(e,s),f=fields(e,n);if(q&&e.q&&n==e.n)return e.q;const G=isLb(f)&&goal(e,n);
 if(e.main&&!q){const T=topOf(ss),lb=ss.filter(x=>x.k=="b"&&!x.d).length,lo=ss.some(x=>x.k=="o"&&!x.d),h=num(T?.w);
  if(e.main==2)return `${pl(ss.filter(x=>!x.k).length,"heavy set")}${G?" at "+G.w+" lb":""}${ss.some(x=>x.k=="o")?", then one max rep set at "+(h?r5(h*.8)+" lb":"20% less"):""}.`;
  const nx=[lb&&pl(lb,"back off set")+(h?` at ${r5(h*.85)} lb`:" at 15% less"),lo&&"one max rep set"+(h?` at ${r5(h*.8)} lb`:" at 20% less")].filter(Boolean).join(", then ");
  if(T)return nx?`Heavy set done. Now ${nx}.`:"Done. Move on.";
  return `Work up to one heavy set of 4 to 6${G?`, ${G.w} lb today`:""}.${nx?` Then ${nx}.`:" Then you're done."}`}
 const w=ss.filter(x=>x.k!="u").length,t=recount(e.rx||"",w),g=range(e.rx);return t+(isLb(f)&&g&&!e.x&&!/,/.test(t)?G?`. Use ${G.w} lb${G.up?", you hit every rep last time":""}`:`. Pick a weight that gets hard by rep ${g.hi}`:"")}
function brief(e,s){const n=nm(dayKey(),e,s),ss=sets(e,s),b=ss.filter(x=>x.k=="b").length,o=ss.some(x=>x.k=="o");if(e.main&&!quiet())return (e.main==1?"heavy 4 to 6":pl(ss.filter(x=>!x.k).length,"heavy set"))+(b?", then "+pl(b,"back off"):"")+(o?", then max reps":"");
 return recount(quiet()&&e.q&&n==e.n?e.q:e.rx||pl(ss.length,"set"),ss.filter(x=>x.k!="u").length).split(/[,.;]/)[0]}
const inToday=(b,i,s)=>s.energy=="high"||(s.energy=="low"?b.core||/^(Main Lift|Arms)$/.test(b.t):!b.opt)||s.extra.some(x=>x.b===i)||(b.ex||[]).some(e=>s.log[e.id]?.sets?.some(x=>x.d));
let rm=null,und=null,ed=null;
// total volume: weight x reps on every ticked set, warm ups left out
const vol=l=>l?.sets&&isLb(l.f||LR)?l.sets.reduce((t,x)=>x.d&&x.k!="u"?t+num(x.w)*num(x.r):t,0):0,vs=s=>Object.values(s?.log||{}).reduce((t,l)=>t+vol(l),0),lb=n=>Math.round(n).toLocaleString("en-US")+" lb";
const lastDay=()=>hist().find(([id,s])=>id!=sid()&&s.date<=date&&s.day==dayKey()&&vs(s)>0)?.[1];
function volT(e,s){const v=vol(s.log[e.id]),L=lastOf(nm(dayKey(),e,s)),p=L?vol(L.l):0;return v||p?`Volume <b>${lb(v)}</b>${p?`, last time ${lb(p)}`:""}`:""}
const same=(e,s)=>{const c={};for(const x of sets(e,s))if(x.k!="u")c[x.k||""]=(c[x.k||""]||0)+1;return c};
function totals(s){let n=0,p=0;for(const l of Object.values(s.log))for(const x of l.sets||[])if(x.d&&x.k!="u"){n++;if((l.f||LR)[1]=="reps")p+=num(x.r)}const v=vs(s),L=lastDay();return `<div class="nums"><div><b class="num">${lb(v)}</b><span class="mut">Total volume</span></div><div><b class="num">${n}</b><span class="mut">Sets</span></div><div><b class="num">${p.toLocaleString("en-US")}</b><span class="mut">Reps</span></div></div><p class="mut">${L?`Last ${DP(L.day,L.date)?.n?esc(DP(L.day,L.date).n):"time"}, ${esc(nice(L.date))}: ${lb(vs(L))}. `:""}Weight times reps on ticked sets. Warm ups don't count.</p>`}
const find=id=>{for(const b of DP().b)for(const e of b.ex)if(e.id==id)return e;const x=cur().extra.find(x=>x.id==id);return x&&{id,n:x.n,rx:x.rx||"",f:x.f,sets:x.sets||3,alts:[],x:1}};
const pr=(on)=>`aria-pressed="${!!on}"`;
const inB=(i,s)=>[...DP().b[i].ex,...s.extra.filter(x=>x.b===i).map(x=>find(x.id))].filter(e=>!s.skip?.[e.id]);
let ups=null,upm="";
function showP(n,e){const c=cfg.clips?.[n],v=VID[n];return `<div class="panel">${c?`<video class="clip" src="/_blob/${encodeURIComponent(c)}" controls playsinline loop muted autoplay></video>`:FIG[n]?figBox(n):""}${v?.[3]&&!/^(Pulses on|He does|The floor|This is his|Foam)/.test(v[3])?`<p>${v[3]}</p>`:""}
 ${ups?`<div class="row"><label class="upl" for="clipf">${c?"Replace my clip":"Add my own clip"}</label><input type="file" id="clipf" accept="video/*" data-n="${esc(n)}" class="vh">${c?`<button type="button" class="lk" data-a="clipx">Remove my clip</button>`:""}</div>`:""}<p class="mut" id="upm" role="status">${esc(upm)}</p>${v&&!c?`<iframe class="ytf" src="https://www.youtube-nocookie.com/embed/${v[0]}?playsinline=1&rel=0" title="${esc(n)} by ${esc(v[1])}" allow="fullscreen; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" loading="lazy"></iframe><p class="mut">${esc(v[1])}</p>`:""}</div>`}
function moreP(e,n,s){const k=dayKey(),l=s.log[e.id];return `<div class="panel"><div><span class="lb">Swap for</span><div class="seg">${[...new Set([n,e.n,...(e.alts||[])])].map(a=>`<button type="button" data-a="pick" data-v="${esc(a)}" ${pr(a==n)}>${esc(a)}</button>`).join("")}</div></div>
 <div><label for="own">Or type your own</label><div class="row"><input id="own" style="flex:1" autocomplete="off"><button type="button" data-a="own">Use it</button></div></div>
 <div><label for="nt">Notes</label><textarea id="nt" data-f="note" rows="2">${esc(l?.note)}</textarea></div><div><label for="md">VOLTRA mode</label><select id="md" data-f="mode">${MODES.map(m=>`<option ${l?.mode==m?"selected":""}>${m}</option>`).join("")}</select></div>
 <div class="links">${e.x?"":n!=e.n&&cfg.names[k+"."+e.id]!=n?`<button type="button" class="lk" data-a="keep">Keep ${esc(n)} every ${D[k].d}</button>`:""}<button type="button" class="lk" data-a="${e.x?"rmx":"skip"}">${e.x?"Remove it":"Skip it today"}</button></div></div>`}
const PLAY='<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3.5v17L20 12Z"/></svg>';
function exHTML(e,s){const k=dayKey(),n=nm(k,e,s),f=fields(e,n),q=quiet(s),L=lastOf(n),ss=sets(e,s),top=e.main&&!q&&topOf(ss),l=s.log[e.id],swapped=n!=e.n,demo=VID[n]||FIG[n]||cfg.clips?.[n],tg=tgt(e,n,s),R=rm==e.id&&ss.length>1;let wn=0;
 return `<article class="exr" id="ex-${esc(e.id)}" data-ex="${esc(e.id)}"><div class="hd"><button type="button" class="nm" data-a="${demo?"vid":"more"}" aria-expanded="${open==e.id+":vid"}">${esc(n)}${demo?`<span class="ply">${PLAY}</span>`:""}</button><button type="button" class="dots" data-a="more" aria-expanded="${open==e.id+":more"}" aria-label="Swap, notes and more for ${esc(n)}">•••</button></div>
 <p class="rx">${esc(todo(e,n,s))}${q&&e.b&&!swapped?' <span class="tag">Braces hard</span>':""}</p>${l?.note?`<p class="mut">${esc(l.note)}</p>`:""}${L?`<p class="last">Last: ${esc(line(L.l,L.l.f))}</p>`:""}
 ${open==e.id+":vid"?showP(n,e):""}${open==e.id+":more"?moreP(e,n,s):""}
 ${ss.map((x,i)=>`<div class="set ${x.k=="u"?"wu":""}"><span class="k">${x.k=="u"?"Warm up":x.k=="b"?"Back off":x.k=="o"?"Max reps":(++wn,e.main==1&&!q?"Heavy":wn)}</span>
 ${f[0]?`<span><input id="w-${esc(e.id)}-${i}" data-i="${i}" data-f="w" inputmode="decimal" value="${esc(x.w)}" placeholder="${esc(tg[i].w||tg[i].e||" ")}" aria-label="Set ${i+1} ${f[0]}"><i>${f[0]}</i></span>`:"<span></span>"}
 <span><input id="r-${esc(e.id)}-${i}" data-i="${i}" data-f="r" inputmode="decimal" value="${esc(x.r)}" placeholder="${esc(tg[i].r||" ")}" aria-label="Set ${i+1} ${f[1]}">${String(tg[i].r).length>3?"":`<i>${f[1]}</i>`}</span>
 ${R?`<button type="button" class="tick rmv" data-a="del" data-i="${i}" aria-label="Remove set ${i+1}">✕</button>`:`<button type="button" class="tick" data-a="tick" data-i="${i}" ${pr(x.d)} aria-label="Set ${i+1} done">✓</button>`}</div>`).join("")}
 <p class="vol" id="vol-${esc(e.id)}">${volT(e,s)}</p><div class="links"><button type="button" class="lk" data-a="add">+ Set</button><button type="button" class="lk" data-a="wadd">+ Warm Up</button>${Object.values(same(e,s)).some(c=>c>1)?`<button type="button" class="lk" data-a="all">Apply To All</button>`:""}${ss.length>1?`<button type="button" class="lk" data-a="rm">${R?"Keep All":"Remove"}</button>`:""}${und?.x==e.id?`<button type="button" class="lk" data-a="und">Undo</button>`:""}${top&&num(top.r)?`<span class="mut">Est. max ${est(top)}</span>`:""}</div></article>`}
let ob=null;const sx=new Set();
const cnt=(E,s)=>E.reduce((a,e)=>{const x=sets(e,s).filter(y=>y.k!="u");return[a[0]+x.filter(y=>y.d).length,a[1]+x.length]},[0,0]);
function blocks(s){const d=DP(),B=d.b.map((b,i)=>({...b,i,E:inB(i,s)}));const lo=s.extra.filter(x=>x.b==null).map(x=>find(x.id));if(lo.length)B.push({t:"Added",i:"x",E:lo,ex:[]});
 return B.map(b=>{const[c,n]=cnt(b.E,s),o=ob===String(b.i),done=n&&c==n,I=b.i==="x"||inToday(b,b.i,s);return `<section class="blk ${o?"op":""} ${I?"":"off"}"><button type="button" class="bh" data-a="blk" data-v="${b.i}" aria-expanded="${o}"><span><b class="num">${esc(b.t)}</b>${o?"":`${b.E.length?I?b.E.map(e=>`<span class="mut"><strong>${esc(nm(dayKey(),e,s))}</strong>, ${esc(brief(e,s))}</span>`).join(""):`<span class="mut">${b.E.map(e=>esc(nm(dayKey(),e,s))).join(", ")}</span>`:`<span class="mut">All skipped</span>`}`}</span><span class="ct ${done?"dn2":""}">${done?"✓":c?c+"/"+n:!I?"Not today":n+(n==1?" set":" sets")}</span></button>
 ${o?`<div class="bd">${b.sup?`<p class="mut">${esc(b.sup)}</p>`:""}${b.E.map(e=>exHTML(e,s)).join("")}${b.ex.filter(e=>s.skip?.[e.id]).map(e=>`<p class="mut skp" data-ex="${esc(e.id)}">Skipped: ${esc(nm(dayKey(),e,s))} <button type="button" class="lk" data-a="unskip">Undo</button></p>`).join("")}
 ${b.i==="x"?"":open=="add:"+b.i?`<div class="row" style="margin-top:14px"><input id="nb" style="flex:1" autocomplete="off" placeholder="Exercise name" aria-label="Exercise name"><button type="button" data-a="addin" data-v="${b.i}">Add</button></div>`:`<button type="button" class="lk" data-a="addb" data-v="${b.i}">+ Exercise</button>`}</div>`:""}</section>`}).join("")}
const fold=(id,t,r,body)=>`<section class="blk ${sx.has(id)?"op":""}"><button type="button" class="bh" data-a="fold" data-v="${id}" aria-expanded="${sx.has(id)}"><span><b class="num">${t}</b></span><span class="ct">${r}</span></button>${sx.has(id)?`<div class="bd">${body()}</div>`:""}</section>`;
function plyoHTML(s){return PLYO.filter(p=>p[2]<=cfg.stage+1).map(p=>`<div class="li"><div>${p[0]}<br><span class="mut">${p[1]}</span></div><button type="button" class="tick" style="width:52px" data-a="ply" data-v="${esc(p[0])}" ${pr(s.plyo?.[p[0]])} aria-label="${esc(p[0])} done">✓</button></div>`).join("")+`<div style="padding-top:12px"><label for="pd">Dose (your sheet has none)</label><input id="pd" data-s="pdose" value="${esc(s.pdose)}"></div>`}
const painRow=(id,v,l)=>`<div><span class="lb">${l}</span><div class="pain">${Array.from({length:11},(_,i)=>`<button type="button" data-a="${id}" data-v="${i}" ${pr(v===i)} aria-label="${i} out of 10">${i}</button>`).join("")}</div></div>`;
const EN={low:"Low",ok:"Normal",high:"High"};
function today(){const s=cur(),d=DP(),np=Object.values(s.plyo||{}).filter(Boolean).length;
 if(ob===null)ob=d.b.length?String(Math.max(0,d.b.findIndex((b,i)=>{const[c,n]=cnt(inB(i,s),s);return n&&c<n&&inToday(b,i,s)}))):"";
 return `${askHTML()}${fold("chk","Check In",`Energy ${EN[s.energy]}${s.pre!=null?", "+PW().toLowerCase()+" "+esc(s.pre):""}${quiet()?", light":""}`,()=>`<div class="check0"><div class="two"><div><span class="lb">Energy</span><div class="seg">${Object.entries(EN).map(([v,l])=>`<button type="button" data-a="energy" data-v="${v}" ${pr(s.energy==v)}>${l}</button>`).join("")}</div></div><div><span class="lb">Version</span><div class="seg"><button type="button" data-a="clr" data-v="1" ${pr(!quiet())}>Full</button><button type="button" data-a="clr" data-v="0" ${pr(quiet())}>Light</button></div></div></div>${painRow("pre",s.pre,PW()+" right now, 0 to 10")}</div>`)}
 ${quiet()?'<p class="nt"><b>Light version.</b> No max sets, no breath holding. Stop any move that hurts.</p>':s.pre>=3?`<p class="nt"><b>${PW()} is at ${esc(s.pre)}.</b> Heavy bracing can make that worse. <button type="button" class="lk" data-a="clr" data-v="0">Go light</button></p>`:""}${s.energy=="low"?'<p class="nt"><b>Low energy:</b> '+(d.b.some(b=>b.ex.some(e=>/^[cr](6|12|24)$/.test(e.id)))?"2 rounds instead of 3 on the 6 12 24s, then arms. Skip the pump chaser if you want.":d.b.some(b=>b.core)?"take the top sets easy.":"main lift and arms, one heavy set and out.")+' Everything marked Not Today can wait.</p>':""}
 ${d.b.length?fold("ply","Prep And Plyo",np?np+" done":"Optional",()=>plyoHTML(s)):""}
 ${d.ride?rideHTML(s):""}${blocks(s)}${d.ride?"":fold("ride","Add A Ride",rideLine(s.ride)?"✓":"Optional",()=>rideHTML(s))}
 ${fold("fin","Finish",s.done?"✓":vs(s)?lb(vs(s)):"",()=>`<div class="check0">${totals(s)}${painRow("post",s.post,PW()+" after, 0 to 10")}${painRow("am",s.am??null,PW()+" next morning, 0 to 10")}<div><label for="sn">How it went</label><textarea id="sn" data-s="note" rows="3">${esc(s.note)}</textarea></div><button type="button" class="big" data-a="fin">${s.done?"Session finished. Reopen":"Finish session"}</button></div>`)}`}
let wo=0;function weekOf(){const t=at(date);t.setDate(t.getDate()-t.getDay()+7*wo);return K.map((k,i)=>{const x=new Date(t);x.setDate(t.getDate()+i);return iso(x)})}
function week(){return `<div class="row wkn"><h2>${weekOf().includes(iso())?"This Week":"Week Of "+esc(at(weekOf()[0]).toLocaleDateString("en-CA",{month:"short",day:"numeric"}))}</h2><div class="row"><button type="button" data-a="wo" data-v="-1" aria-label="Week before">‹</button><button type="button" data-a="wo" data-v="1" aria-label="Week after">›</button></div></div><p class="mut">Tap a day to open it.</p><div style="margin-top:12px">${weekOf().map((dt,i)=>{const k=cfg.over[dt]||K[i],h=hist().find(([,s])=>s.date==dt);return `<button type="button" class="day" data-a="go" data-v="${dt}"><b>${K[i]}</b><span><strong>${esc(DP(k,dt).n)}</strong><br><span class="mut">${DP(k,dt).ride?plan(DP(k,dt).ride,wk(dt)).sub:esc(DP(k,dt).s)}</span></span><span class="mut">${h?(h[1].done?"Done":"Started"):dt==iso()?"Today":""}</span></button>`}).join("")}</div>
 <section class="block"><h2>How The Coaches Program It</h2>${COACH.map(c=>`<div class="panelx" style="margin-top:12px"><h3>${c[0]}</h3><p style="margin-top:6px">${c[1]}</p><p class="mut" style="margin-top:6px"><a href="${c[2]}" target="_blank" rel="noopener">Source</a></p></div>`).join("")}</section>
 <section class="block check"><div><label for="rs">Rest timer, seconds</label><input id="rs" data-c="rest" inputmode="numeric" value="${esc(cfg.rest)}"></div></section>`}
function run(){return `<h2>Back To Running</h2><p style="margin-top:8px">Move up after two sessions in a row with pain at 2 or less, and back to normal the next morning.${cfg.runnote?" "+esc(cfg.runnote):""}</p>
 <p class="mut" style="margin-top:8px">Iso types, order and doses follow <a href="https://www.just-fly-sports.com/modern-speed-training-alex-natera/">Dr Alex Natera's published table</a>. The stages, the move up rule and where each plyo sits are a first draft for you to edit.</p>
 ${ST.map((x,i)=>`<section class="ex stage ${i==cfg.stage?"cur":""}"><div class="n">${i+1}</div><div><h3>${x[0]}</h3><ul>${x[1].map(y=>`<li>${y}</li>`).join("")}</ul>${STV[i]?`<div class="seg" style="margin-top:12px">${["ankle","knee","hip"].map(q=>{const id=["hold","push","switch"][i]+":"+q;return `<button type="button" data-a="stv" data-v="${id}" ${pr(open==id)}>Show ${q}</button>`}).join("")}</div>${["ankle","knee","hip"].some(q=>open==["hold","push","switch"][i]+":"+q)?figBox(open):""}`:""}${PLYO.some(p=>p[2]==i+1)?`<p class="mut" style="margin-top:8px">Plyo opens: ${PLYO.filter(p=>p[2]==i+1).map(p=>p[0]).join("; ")}</p>`:""}
 <div style="margin-top:12px">${i==cfg.stage?"<strong>You're here</strong>":`<button type="button" data-a="stage" data-v="${i}">Move here</button>`}</div></div></section>`).join("")}`}
const val=(k,v)=>{v=String(v).trim().replace(",",".");if(k=="t"||k=="h"){const m=v.match(/^(?:(\d+):)?(\d+(?:\.\d+)?)$/);return m?(+m[1]||0)*60+ +m[2]:null}const n=parseFloat(v);return isFinite(n)&&n>0?n:null};
const show=(k,v)=>k=="t"||k=="h"?Math.floor(v/60)+":"+String(+(v%60).toFixed(1)).padStart(v%60%1?4:2,"0"):v+(k=="cal"?" cal":k=="rd"?" rds":k=="lb"?" lb":k=="w"?" W":"");
function board(id,k){const b={};for(const x of cfg.scores||[])if(x.c==id&&(!b[x.who]||(k=="t"?x.v<b[x.who].v:x.v>b[x.who].v)))b[x.who]=x;return Object.values(b).sort((a,c)=>k=="t"?a.v-c.v:c.v-a.v)}
let who="Rich",cm="";
function compete(){const sec=[["Yours",(cfg.ch||[]).map(c=>[c.n,c.k,c.note||"",c.id])],["Metcons And Medleys",MET.map(c=>[c[0],c[1],c[2]&&"Score on your screenshot: "+c[2],c[0],c[3]])],["The Standards",CH.map(c=>[c[0],c[1],"Standard: "+c[2],c[0]])]];
 return `<h2>Compete</h2><p style="margin-top:8px">Type anyone's score. Best one per person counts.</p>${quiet()||cur().pre>=3?'<div class="warn"><p>All out efforts brace hard. Sit this one out today and run the clock for someone.</p></div>':""}
 ${sec.filter(x=>x[1].length).map(([g,all])=>`<h2 style="margin-top:32px">${g}</h2>`+all.map(([n,k,std,id,how])=>{const b=board(id,k),o=open=="c:"+id;return `<section class="panelx" style="margin-top:12px"><button type="button" class="jump chd" data-a="copen" data-v="${esc(id)}" aria-expanded="${o}"><h3>${esc(n)}</h3><span class="mut">${b[0]?esc(b[0].who)+" "+esc(show(k,b[0].v)):"Open"}</span></button>
 ${o?`<p class="mut" style="margin-top:4px">${KU[k]}${std?". "+esc(std):""}</p>${how?`<ul style="margin:10px 0 14px;padding-left:18px">${how.map(h=>`<li>${h}</li>`).join("")}</ul>`:""}${b.map((x,i)=>`<div class="ldr"><b class="num">${i+1}</b><span>${esc(x.who)}<br><span class="mut">${esc(nice(x.d))}</span></span><b class="num">${esc(show(k,x.v))}</b><button type="button" class="tick" data-a="sdel" data-v="${esc(x.id)}" aria-label="Remove ${esc(x.who)}'s score">✕</button></div>`).join("")}
 <div class="ridef"><div><label for="cw">Name</label><input id="cw" value="${esc(who)}" autocomplete="off"></div><div><label for="cv">${k=="t"||k=="h"?"Time, like 1:05":k=="lb"?"Weight (lb)":k=="w"?"Watts":k=="cal"?"Calories":k=="rd"?"Rounds, like 4.5":"Reps"}</label><input id="cv" inputmode="${k=="t"||k=="h"?"text":"decimal"}" autocomplete="off"></div></div>
 <button type="button" class="big" data-a="sadd" data-v="${esc(id)}" data-k="${k}" style="margin-top:12px">Put it on the board</button><p class="mut" role="status">${esc(cm)}</p>${(cfg.ch||[]).some(c=>c.id==id)?`<button type="button" data-a="cdel" data-v="${esc(id)}" style="margin-top:8px">Delete this challenge</button>`:""}`:""}</section>`}).join("")).join("")}
 <section class="block check"><h3>Add A Challenge</h3><div><label for="nn">Name</label><input id="nn" autocomplete="off"></div><div><label for="nr">What to do</label><textarea id="nr" rows="2"></textarea></div><div><label for="nk">Who wins</label><select id="nk">${Object.entries(KU).map(([k,l])=>`<option value="${k}">${l}</option>`).join("")}</select></div><button type="button" data-a="cadd">Add it</button></section>
 <p class="mut" style="margin-top:14px">Metcons and medleys come from your screenshots. The standards come from your Standard Challenge poster.</p>`}
function log(){const h=hist(),lifts={};for(const[,s]of h)for(const l of Object.values(s.log)){const t=topOf(l.sets);if(t&&(l.f||LR)[1]=="reps")(lifts[l.n]??=[]).push([s.date,t])}
 const ls=Object.entries(lifts).filter(([,v])=>v.length>1).sort((a,b)=>b[1].length-a[1].length).slice(0,8);
 return `<h2>History</h2><section class="panelx" style="margin-top:14px"><h3>Rides To And From The ESD App</h3><p class="mut" style="margin-top:6px">Copy in one, paste in the other. Rides already there are skipped.</p>
 <div class="row" style="margin-top:12px"><button type="button" data-a="xcopy">Copy my rides</button><a href="https://claude.ai/artifact/Npw2wGb5APJPm63DHEDzDG" target="_blank" rel="noopener">Open the ESD app</a></div><label for="xbox" style="margin-top:14px">Paste rides from the ESD app</label><div class="row"><input id="xbox" style="flex:1" autocomplete="off"><button type="button" data-a="xin">Bring them in</button></div><p class="mut" id="xmsg" role="status" style="margin-top:8px">${esc(xm)}</p></section>${h.length?"":'<p style="margin-top:8px">Nothing logged yet. Tick off a set and the session shows up here.</p>'}
 ${(()=>{const r=h.filter(([,s])=>vs(s)>0).slice(0,8).reverse(),m=Math.max(...r.map(([,s])=>vs(s)));return r.length?`<section class="panelx" style="margin-top:14px"><h3>Total Volume</h3><p class="mut">Weight times reps, each workout</p>${r.map(([,s])=>`<div class="bar"><span>${esc(at(s.date).toLocaleDateString("en-CA",{month:"short",day:"numeric"}))}</span><div style="width:${Math.max(38,vs(s)/m*100)}%">${lb(vs(s))}</div></div>`).join("")}</section>`:""})()}
 ${ls.map(([n,v])=>{const r=v.slice(0,6).reverse(),m=Math.max(...r.map(x=>est(x[1])));return `<section class="panelx" style="margin-top:14px"><h3>${esc(n)}</h3><p class="mut">Best set each session, estimated max in lb</p>${r.map(([dt,t])=>`<div class="bar"><span>${esc(at(dt).toLocaleDateString("en-CA",{month:"short",day:"numeric"}))}</span><div style="width:${Math.max(38,est(t)/m*100)}%">${est(t)} (${esc(t.w)} x ${esc(t.r)})</div></div>`).join("")}</section>`}).join("")}
 ${["tue","fri","sat"].map(k=>{const r=h.filter(([,s])=>s.ride?.k==k&&num(s.ride.f?.avgw)>0).slice(0,6).reverse(),m=Math.max(...r.map(([,s])=>num(s.ride.f.avgw)));return r.length>1?`<section class="panelx" style="margin-top:14px"><h3>${RN[k]}</h3><p class="mut">Average watts</p>${r.map(([,s])=>`<div class="bar"><span>${esc(at(s.date).toLocaleDateString("en-CA",{month:"short",day:"numeric"}))}</span><div style="width:${Math.max(30,num(s.ride.f.avgw)/m*100)}%">${num(s.ride.f.avgw)} W</div></div>`).join("")}</section>`:""}).join("")}
 <section class="block">${h.map(([id,s])=>`<details class="pl panelx"><summary><span>${esc(nice(s.date))}, ${esc(DP(s.day,s.date)?.n)}${vs(s)?`<br><span class="volh">${lb(vs(s))}</span>`:""}</span><span class="mut">${s.pre!=null?PW()+" "+esc(s.pre)+(s.post!=null?" to "+esc(s.post):"")+(s.am!=null?", next morning "+esc(s.am):""):""}</span></summary>${Object.values(s.log).filter(l=>l.sets?.some(x=>x.d)).map(l=>`<p style="margin:6px 0"><strong>${esc(l.n)}</strong>: ${esc(line(l,l.f))}${vol(l)?` <span class="mut">(${lb(vol(l))})</span>`:""}${l.mode&&l.mode!=MODES[0]?" ("+esc(l.mode)+")":""}${l.note?`<br><span class="mut">${esc(l.note)}</span>`:""}</p>`).join("")}${rideLine(s.ride)?`<p style="margin:6px 0"><strong>${esc(RN[s.ride.k])}</strong>: ${esc(rideLine(s.ride))}</p>`:""}${s.note?`<p class="mut">${esc(s.note)}</p>`:""}<p style="padding:8px 0 14px"><button type="button" data-a="edit" data-v="${esc(id)}">Open and edit</button></p></details>`).join("")}</section>`}
function render(){const k=dayKey(),y=scrollY;$("#title").textContent=DP().n;$("#title").classList.toggle("long",/\S{8}/.test(DP().n));$("#sub").textContent=nice(date)+(date==iso()?", today":"")+". "+DP().s+".";
 $("#days").innerHTML=K.map(x=>`<button type="button" data-a="day" data-v="${x}" ${pr(x==k)}>${D[x].d}</button>`).join("");
 $("#tabs").innerHTML=[["today","Workout"],["week","Week"],["run","Run Back"],["compete","Compete"],["log","History"]].map(([v,l])=>`<button type="button" data-a="tab" data-v="${v}" ${v==tab?'aria-current="page"':""}>${l}</button>`).join("");
 $("footer .er").textContent=cfg.foot||"";$("#view").innerHTML={today,week,run,compete,log}[tab]();scrollTo(0,y);dial();figGo()}
function dial(){const s=cur();let n=0,d=0;for(const[i,b]of DP().b.entries())if(inToday(b,i,s)){const[c,t]=cnt(inB(i,s),s);n+=t;d+=c}
 const v=vs(s);$("#dn").textContent=(n?d+" of "+n+" sets done":"")+(v?(n?", ":"")+lb(v)+" total":"")}
let end=0,ti=0,ac=null,lock=null;
const el=()=>ride.acc+(ride.t0?Date.now()-ride.t0:0);
function goRide(k){try{ac??=new AudioContext();ac.resume()}catch{}clearInterval(ti);ride={segs:plan(k,wk()).segs,acc:0,t0:Date.now(),i:-1,c:0};$("#timer").hidden=false;$("#tadd").textContent="Pause";ti=setInterval(rtick,200);rtick();try{navigator.wakeLock?.request("screen").then(l=>lock=l,()=>{})}catch{}}
function rtick(){let t=el()/1000,i=0;while(i<ride.segs.length&&t>=ride.segs[i].s)t-=ride.segs[i++].s;const g=ride.segs[i];
 if(!g){clearInterval(ti);beep(880,.7);ride=null;$("#clock").textContent="Done";$("#what").textContent="Punch in the screen";$("#tadd").textContent="+30 s";lock?.release?.();return}
 const l=Math.ceil(g.s-t);if(i!=ride.i){ride.i=i;beep(g.w?1000:500,.3)}else if(l<=3&&l!=ride.c&&ride.segs[i+1]?.w){ride.c=l;beep(660,.08)}if(l>3)ride.c=0;
 $("#clock").textContent=Math.floor(l/60)+":"+String(l%60).padStart(2,"0");$("#what").textContent=g.n+(g.r?`, ${g.r} of ${g.of}`:"");$("#timer").classList.toggle("hot",!!g.w)}
function tick(){const l=Math.max(0,Math.ceil((end-Date.now())/1000));$("#clock").textContent=Math.floor(l/60)+":"+String(l%60).padStart(2,"0");if(!l){clearInterval(ti);beep();setTimeout(()=>{if(Date.now()>=end)$("#timer").hidden=true},4000)}}
function beep(f=880,d=.35){try{const o=ac.createOscillator(),g=ac.createGain();g.gain.value=.15;o.frequency.value=f;o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch{}try{navigator.vibrate?.(300)}catch{}}
function startT(z){if(ride)return;if(z==1){end=0;clearInterval(ti);$("#timer").hidden=true;return}$("#what").textContent=z==10?"Next move":"Rest";$("#tadd").textContent="+30 s";try{ac??=new AudioContext();ac.resume()}catch{}end=Date.now()+(z||num(cfg.rest)||90)*1000;$("#timer").hidden=false;clearInterval(ti);ti=setInterval(tick,250);tick()}
$("#tadd").onclick=()=>{if(ride){if(ride.t0){ride.acc=el();ride.t0=0;clearInterval(ti);$("#tadd").textContent="Resume"}else{ride.t0=Date.now();ti=setInterval(rtick,200);$("#tadd").textContent="Pause"}return}end=Math.max(end,Date.now())+30000;clearInterval(ti);ti=setInterval(tick,250);tick()};$("#tstop").onclick=()=>{ride=null;lock?.release?.();$("#timer").classList.remove("hot");clearInterval(ti);end=0;$("#timer").hidden=true};
document.addEventListener("click",ev=>{const b=ev.target.closest("[data-a]");if(!b)return;const a=b.dataset.a,v=b.dataset.v,i=+b.dataset.i,xid=b.closest("[data-ex]")?.dataset.ex,e=xid&&find(xid),n=e&&nm(dayKey(),e,cur());let focus=null;
 const tog=x=>open=open==x?null:x;
 switch(a){
 case"tab":tab=v;open=null;wo=0;render();scrollTo(0,0);return;
 case"day":mcfg(c=>c.over[date]=v);tab="today";open=null;ob=null;break;
 case"wo":wo+=+v;break;case"asend":askGo();return;case"astop":askC?.abort();return;case"aundo":askUndo();return;case"go":ob=null;wo=0;date=v;tab="today";open=null;render();scrollTo(0,0);return;
 case"edit":{ob=null;const s=S[v];if(!s)return;date=s.date;if(dayKey()!=s.day)mcfg(c=>c.over[date]=s.day);tab="today";render();scrollTo(0,0);return}
 case"energy":mut(s=>s.energy=v);break;case"pre":case"post":case"am":mut(s=>s[a]=s[a]===+v?null:+v);break;
 case"clr":mcfg(c=>c.full=v=="1");break;case"stage":mcfg(c=>c.stage=+v);break;
 case"xcopy":{const o=xOut();if(!o.length){xm="No rides logged here yet.";break}const t="RIDES"+JSON.stringify(o);(navigator.clipboard?.writeText(t)??Promise.reject()).then(()=>{xm=o.length+" copied. Paste in the ESD app.";$("#xmsg")&&($("#xmsg").textContent=xm)},()=>{const x=$("#xbox");if(x){x.value=t;x.focus();x.select();$("#xmsg").textContent="Select the text in the box and copy it."}});return}
 case"xin":xm=xIn($("#xbox").value);break;
 case"copen":cm="";tog("c:"+v);break;
 case"sadd":{const x=val(b.dataset.k,$("#cv").value);who=$("#cw").value.trim();if(!who||x==null){cm=who?"Type the score first.":"Type a name first.";break}const old=board(v,b.dataset.k)[0];mcfg(c=>(c.scores??=[]).push({id:Date.now().toString(36),c:v,who,v:x,d:iso()}));const nw=board(v,b.dataset.k)[0];cm=nw!==old&&nw.who==who&&nw.v==x&&(!old||old.v!=x)?who+" leads.":"On the board.";break}
 case"sdel":mcfg(c=>c.scores=c.scores.filter(x=>x.id!=v));break;
 case"cadd":{const n=$("#nn").value.trim();if(!n){$("#nn").focus();return}const id="c"+Date.now().toString(36),k=$("#nk").value,note=$("#nr").value.trim();mcfg(c=>(c.ch??=[]).unshift({id,n,k,note}));open="c:"+id;break}
 case"cdel":mcfg(c=>{c.ch=c.ch.filter(x=>x.id!=v);c.scores=(c.scores||[]).filter(x=>x.c!=v)});break;
 case"rk":mut(s=>s.ride={...s.ride,k:v});break;
 case"wkset":{const t=at(date);t.setDate(t.getDate()-(t.getDay()+5)%7-7*v);const z=iso(t);mcfg(c=>c.esd0=z);break}
 case"rgo":goRide(cur().ride?.k||DP().ride);break;
 case"addb":open=open=="add:"+v?null:"add:"+v;focus="#nb";break;
 case"addin":{const t=$("#nb").value.trim();if(!t)return;mut(s=>s.extra.push({id:"x"+Date.now().toString(36),n:t,b:+v}));open=null;break}
 case"skip":mut(s=>s.skip={...s.skip,[xid]:true});open=null;break;case"unskip":mut(s=>s.skip={...s.skip,[xid]:false});break;
 case"more":tog(xid+":more");break;case"blk":ob=ob===v?"":v;open=null;break;case"fold":sx.has(v)?sx.delete(v):sx.add(v);break;case"vid":upm="";tog(xid+":vid");break;case"clipx":{const id=cfg.clips?.[n];mcfg(c=>{delete c.clips[n]});ups?.delete(id).catch(()=>{});break}case"stv":tog(v);break;
 case"pick":case"own":{const t=(a=="own"?$("#own").value:v).trim();if(!t)return;put(e,t,l=>l.n=t);open=null;break}
 case"keep":mcfg(c=>c.names[dayKey()+"."+xid]=n);open=null;break;
 case"rmx":mut(s=>{s.extra=s.extra.filter(x=>x.id!=xid);delete s.log[xid]});open=null;break;
 case"tick":{let on;const T=tgt(e,n,cur())[i];put(e,n,l=>{const x=l.sets[i];on=x.d=!x.d;if(on){if(!x.w&&T.w)x.w=T.w;if(!x.r&&/^\d+$/.test(T.r)&&(x.k=="u"||!isLb(fields(e,n))||!e.rx||/^\d+ x \d+( each side)?$/.test(e.rx)&&!quiet()))x.r=T.r;if(e.main&&!x.r&&x.k!="u")focus=`#r-${CSS.escape(xid)}-${i}`}});und=null;if(on&&!(cur().log[xid].sets[i].k=="u"&&e.g))startT(e.g);break}
 case"add":put(e,n,l=>{const p=l.sets.at(-1);l.sets.push({w:p?.w||"",r:"",d:false,...(p?.k&&{k:p.k})});l.cut=1});break;
 case"wadd":{let at;put(e,n,l=>{at=l.sets.findIndex(x=>x.k!="u");if(at<0)at=l.sets.length;l.sets.splice(at,0,{w:"",r:"",d:false,k:"u"});l.cut=1});und=null;focus=`#w-${CSS.escape(xid)}-${at}`;break}
 case"all":{const s=cur(),q=sets(e,s),c=same(e,s),T=tgt(e,n,s),ok=j=>q[j]&&q[j].k!="u"&&c[q[j].k||""]>1,j=ed&&ed.x==xid&&ed.id==sid()&&ok(ed.i)&&(q[ed.i].w||q[ed.i].r)?ed.i:q.findIndex((x,j)=>ok(j)&&(x.w||x.r)),i0=j<0?q.findIndex((x,j)=>ok(j)):j;if(i0<0)return;const src=q[i0],w=src.w||T[i0].w||"",r=src.r||(/^\d+$/.test(T[i0].r)?T[i0].r:"");
  if(!w&&!r){focus=`#w-${CSS.escape(xid)}-${i0}`;break}und={x:xid,id:sid(),s:structuredClone(q),cut:s.log[xid]?.cut};put(e,n,l=>{for(const x of l.sets)if(!x.d&&(x.k||"")==(src.k||"")){if(w)x.w=w;if(r)x.r=r}});if(!w&&isLb(fields(e,n)))focus=`#w-${CSS.escape(xid)}-${i0}`;break}
 case"rm":rm=rm==xid?null:xid;und=null;break;case"del":put(e,n,l=>{und={x:xid,i,v:l.sets.splice(i,1)[0],id:sid()};l.cut=1});rm=null;break;
 case"und":if(und.id==sid())put(e,n,l=>{if(und.s){l.sets=und.s;l.cut=und.cut||0}else{l.sets.splice(und.i,0,und.v);l.cut=1}});und=null;break;
 case"ply":mut(s=>{s.plyo??={};s.plyo[v]=!s.plyo[v]});break;
 case"fin":mut(s=>{s.done=!s.done;s.end=Date.now()});break}
 render();if(focus)$(focus)?.focus()});
document.addEventListener("input",ev=>{const t=ev.target,f=t.dataset.f,x=t.closest("[data-ex]");if(t.dataset.r)return mut(s=>{s.ride??={k:DP(s.day,s.date)?.ride};s.ride.w??=wk(s.date)+1;s.ride.f={...s.ride.f,[t.dataset.r]:t.value.replace(",",".")}});if(t.dataset.s)return mut(s=>s[t.dataset.s]=t.value);if(t.dataset.c)return mcfg(c=>c[t.dataset.c]=t.value);if(!f||!x)return;const e=find(x.dataset.ex),n=nm(dayKey(),e,cur());put(e,n,l=>{f=="mode"||f=="note"?l[f]=t.value:l.sets[+t.dataset.i][f]=t.value.replace(",",".")});if(f=="w"||f=="r"){ed={x:e.id,i:+t.dataset.i,id:sid()};const q=document.getElementById("vol-"+e.id);if(q)q.innerHTML=volT(e,cur());dial()}});
document.addEventListener("change",async ev=>{const t=ev.target;if(t.id!="clipf")return;const f=t.files[0],n=t.dataset.n;if(!f)return;const m=x=>{upm=x;const p=$("#upm");if(p)p.textContent=x};if(f.size>32*1048576){m("That clip is over 32 MB. Trim it shorter and try again.");return}m("Adding your clip. Keep this open.");try{const r=await ups.upload(f);upm="";mcfg(c=>(c.clips??={})[n]=r.id);render()}catch(e){m(e?.message||"That didn't go through. Try again.")}});
document.addEventListener("change",ev=>{if(ev.target.dataset.f=="w"||ev.target.dataset.f=="r"){const e=find(ev.target.closest("[data-ex]").dataset.ex);if(e?.main)setTimeout(()=>{const a=document.activeElement?.id;if(a&&/^(w|r)-/.test(a)||document.activeElement==document.body){render();a&&document.getElementById(a)?.focus()}},0)}});
const SUN='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></svg>',MOON='<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/></svg>';
const setMode=m=>{document.documentElement.dataset.mode=m;$("#mode").innerHTML=m=="dark"?MOON:SUN;try{localStorage.setItem("rt-mode2",m)}catch{}};
let m0="dark";try{m0=localStorage.getItem("rt-mode2")||"dark"}catch{}setMode(m0);
$("#mode").onclick=()=>setMode(document.documentElement.dataset.mode=="dark"?"light":"dark");
try{const m=JSON.parse(localStorage.getItem(LSK)||"null");if(m){cfg={...cfg,...m.cfg};S=m.S||{};(m.pend||[]).forEach(x=>pend.add(x))}}catch{}
const typing=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
const push=()=>{mirror();clearTimeout(qt);flush()};document.addEventListener("visibilitychange",push);addEventListener("pagehide",push);addEventListener("online",push);

/* Talking to Claude: plain words in, plans out. Every answer is checked here before it touches a plan. */
let samp=null,askT="",askB=false,askC=null,askE="",turns=[],last=null,bak=null;
const UN={lb_reps:LR,lb_sec:LS,reps:["","reps"],sec:["","sec"],breaths:["","breaths"],min_watts:MW};
const tx=(v,n)=>String(v??"").replace(/(\d)\s*[\u2013\u2014]\s*(\d)/g,"$1 to $2").replace(/\s*[\u2013\u2014]\s*/g,", ").replace(/\s+/g," ").trim().slice(0,n);
const okD=d=>/^\d{4}-\d\d-\d\d$/.test(d||"")&&iso(at(d))==d;
const unitOf=f=>Object.keys(UN).find(u=>UN[u].join()==f.join())||"lb_reps";
function planOut(k,d,s){const p=DP(k,d);return{title:p.n,subtitle:p.s,ride:p.ride||null,blocks:p.b.map((b,i)=>({name:b.t,how:b.sup||"",optional:!!b.opt,exercises:[...b.ex,...(s?s.extra.filter(x=>x.b===i).map(x=>find(x.id)):[])].filter(e=>!s?.skip?.[e.id]).map(e=>{const n=s?nm(k,e,s):cfg.names[k+"."+e.id]||e.n;return{id:e.id,name:n,sets:s?sets(e,s).filter(x=>x.k!="u").length:e.sets||3,rx:e.rx,unit:unitOf(fields(e,n)),rest:e.g||num(cfg.rest)||90,top_set:!!e.main}})}))}}
function planIn(x,k,d,s){if(!x||!Array.isArray(x.blocks))return null;const old=DP(k,d),oe={},used=new Set();for(const b of old.b)for(const e of b.ex)oe[e.id]=e;if(s)for(const y of s.extra)oe[y.id]=find(y.id)||y;
 const b=x.blocks.slice(0,12).map(q=>{const t=tx(q?.name,40)||"Block",ob=old.b.find(z=>z.t==t),opt=q?.optional===true;return{t,sup:tx(q?.how,320),...(opt?{opt:1}:{core:ob&&!ob.core?0:1}),ex:(Array.isArray(q?.exercises)?q.exercises:[]).slice(0,10).map(y=>{const n=tx(y?.name,70);if(!n)return null;const o=oe[y.id],was=o&&(s?nm(k,o,s):cfg.names[k+"."+o.id]||o.n),keep=o&&was==n&&!used.has(o.id),id=keep?o.id:"c"+Math.random().toString(36).slice(2,9);used.add(id);
   const z=Math.round(num(y.sets)),g=Math.round(num(y.rest)),top=y.top_set===true;return{id,n,rx:tx(y.rx,200),sets:Math.max(1,Math.min(12,z||3)),f:UN[y.unit]||LR,...(g>0&&(g!=(num(cfg.rest)||90)||o?.g)?{g:Math.max(5,Math.min(600,g))}:{}),...(top?{main:o?.main||1}:{}),alts:(Array.isArray(y.swaps)?y.swaps:keep?o.alts||[]:[]).slice(0,5).map(v=>tx(v,70)).filter(Boolean),...(keep&&o.b?{b:1}:{}),...(keep&&o.q&&o.rx==y.rx?{q:o.q}:{})}}).filter(Boolean)}}).filter(q=>q.ex.length);
 const ride=["tue","fri","sat"].includes(x.ride)?x.ride:undefined;if(!b.length&&!ride)return null;return{n:tx(x.title,28)||old.n,s:tx(x.subtitle,60).replace(/\.$/,"")||old.s,...(ride&&{ride}),b}}
const splitOf=d=>cfg.over[d]||K[at(d).getDay()];
const DN={sun:"Sunday",mon:"Monday",tue:"Tuesday",wed:"Wednesday",thu:"Thursday",fri:"Friday",sat:"Saturday"};
function askCtx(){return ""}
function askApply(A,at0){const id=sid(),before={plans:structuredClone(cfg.plans||[]),id,s:structuredClone(S[id]||null)},did=[],td=iso();let P=structuredClone(cfg.plans||[]),hit=false;const s=cur();
 for(const c of (Array.isArray(A.changes)?A.changes:[]).slice(0,40)){if(!c)continue;const one=okD(c.date),k=one?splitOf(c.date):K.includes(c.day)?c.day:null;if(!k)continue;
  if(one){const here=c.date==date,p=c.plan===null?null:planIn(c.plan,k,c.date,here?s:null);if(c.plan!==null&&!p)continue;P=P.filter(x=>!(x.d==c.date&&x.k==k));if(p)P.push({k,d:c.date,p});else if(DP(k,c.date)!==D[k]&&P.some(x=>!x.d&&x.k==k))P.push({k,d:c.date,p:D[k]});did.push(nice(c.date));if(here)hit=true}
  else{const lo=date<td?date:td,f=okD(c.from)&&c.from>=lo?c.from:td<date&&!okD(c.from)?td:lo,u=okD(c.until)&&c.until>=f?c.until:null,here=k==dayKey()&&date>=f&&(!u||date<=u),p=c.plan===null?structuredClone(D[k]):planIn(c.plan,k,date,here?s:null);if(!p)continue;
   P=P.filter(x=>!(x.k==k&&(x.d?x.d>=f&&(!u||x.d<=u):x.from>=f&&(!u||x.until&&x.until<=u))));P.push({k,from:f,until:u,p});const q=x=>at(x).toLocaleDateString("en-CA",{month:"short",day:"numeric"});did.push(`Every ${DN[k]}, ${q(f)}${u?" to "+q(u):" on"}`);if(here)hit=true}}
 if(did.length)mcfg(c=>{c.plans=P});
 if(hit){ob=null;open=null;if(S[id])mut(s=>{s.extra=[];s.skip={};for(const b of DP().b)for(const e of b.ex){const l=s.log[e.id];if(!l?.sets||e.main)continue;while(l.sets.length<e.sets)l.sets.push({w:"",r:"",d:false});while(l.sets.length>e.sets&&!l.sets.at(-1).d)l.sets.pop()}})}
 for(const g of (Array.isArray(A.log)?A.log:[]).slice(0,20)){const nn=tx(g?.name,70).toLowerCase();let e=null;for(const i of DP().b.keys())for(const y of inB(i,cur()))if(nm(dayKey(),y,cur()).toLowerCase()==nn)e=y;if(!e||!Array.isArray(g.sets))continue;const n=nm(dayKey(),e,cur());let c=0;
  put(e,n,l=>{for(const x of g.sets.slice(0,12)){if(!x||x.done===false)continue;const w=x.w==null||!isFinite(x.w)?"":String(+x.w),r=x.r==null||!isFinite(x.r)?"":String(+x.r);if(!w&&!r)continue;const free=l.sets.find(y=>!y.d&&y.k!="u");c++;if(free)Object.assign(free,{w,r,d:true});else{l.sets.push({w,r,d:true});l.cut=1}}});if(c)did.push(`${n}, ${pl(c,"set")} logged`)}
 if(did.length){before.t=S[id]?.t;bak=before}return did}
function askUndo(){if(!bak)return;const b=bak;bak=null;mcfg(c=>{c.plans=b.plans});if(b.id==sid()&&S[b.id]){const same=S[b.id].t===b.t;mut(s=>{if(same&&b.s){for(const x of Object.keys(s))delete s[x];Object.assign(s,b.s)}else if(same)Object.assign(s,blank());else{s.extra=b.s?.extra||[];s.skip=b.s?.skip||{}}})}
 last={me:last?.me||"",re:"Undone. It's back to how it was.",did:[]};turns.push({role:"assistant",content:"(He tapped Undo. That change was taken back.)"});ob=null;open=null;render()}
const AE={not_granted:"Claude needs your OK to run in here. Reopen the log and allow it when it asks.",rate_limited:"Claude is at its limit for now. Give it a bit and send it again.",session_expired:"You're signed out. Reopen the log and sign in.",invalid_json:"That one came back scrambled. Send it again, or ask for a week at a time.",prompt_too_large:"That's too much text at once. Send it in smaller pieces.",refused:"Claude wouldn't answer that one. Try wording it another way."};
async function askGo(){const m=askT.trim();if(!m||askB||!samp){$("#ask")?.focus();return}askB=true;askE="";askC=new AbortController();const d0=sid();last={me:m,re:"",did:[]};render();
 try{const A=await samp.json([{role:"user",content:askCtx()},...turns.slice(-8),{role:"user",content:m}],{cache:false,signal:askC.signal});
  if(sid()!=d0){askE="You switched days while Claude was working, so nothing changed. Send it again."}
  else{const did=askApply(A||{},d0),want=(A?.changes?.length||0)+(A?.log?.length||0);let re=tx(A?.reply,900)||"Done.";if(want&&!did.length)re="I couldn't fit that into the log, so nothing changed. Try wording it another way.";last={me:m,re,did};askT="";turns.push({role:"user",content:m},{role:"assistant",content:re+(did.length?" (Changed: "+did.join("; ")+")":"")})}}
 catch(e){askE=e?.code=="cancelled"?"Stopped. Nothing changed.":AE[e?.code]||"That didn't go through. Nothing changed. Send it again."}
 askB=false;askC=null;document.activeElement?.id=="ask"&&document.activeElement.blur();render()}
function askHTML(){if(!samp)return"";return `<section class="ask"><label for="ask">Tell Claude</label><div class="askr"><textarea id="ask" rows="2" placeholder="Type a workout or a change" ${askB?"disabled":""}>${esc(askT)}</textarea><button type="button" class="big" data-a="${askB?"astop":"asend"}">${askB?"Stop":"Send"}</button></div>
 <div role="status">${askB?`<p class="mut" style="margin-top:10px">Working on it. Can take up to a minute.</p>`:askE?`<p style="margin-top:10px">${esc(askE)}</p>`:last?`<div class="ans"><p>${esc(last.re)}</p>${last.did.length?`<p class="mut">Changed: ${esc(last.did.join("; "))}${bak?` <button type="button" class="lk" data-a="aundo">Undo</button>`:""}</p>`:""}</div>`:""}</div></section>`}
document.addEventListener("input",ev=>{if(ev.target.id=="ask")askT=ev.target.value});
let started=false;const start=()=>{if(!started){started=true;render()}};
const slow=setTimeout(()=>{start();say("Offline. Saving on this phone")},3000);
(async()=>{try{const u=await window.claude?.use("user");uid=await u?.id();db=uid?await window.claude.use("db"):null}catch{db=null}
 if(!db){clearTimeout(slow);start();say("Saved on this phone only");return}
 window.claude.use("sample").then(f=>{samp=f;if(f&&tab=="today"&&!typing())render()},()=>{});
 window.claude.use("assets").then(a=>{ups=a;if(open?.endsWith(":vid")&&!typing())render()},()=>{});
 col=db.collection("data/users/"+uid);
 col.onSnapshot(sn=>{const first=!ready&&!sn.metadata.fromCache;let ch=false;const seen=new Set();
  for(const d of sn.docs){const v=d.data(),id=d.id;seen.add(id);const mine=id=="cfg"?cfg:S[id];
   if(pend.has(id)&&mine){if(first&&(v.t||0)>(mine.t||0)){pend.delete(id)}else continue}
   if(id=="cfg"){if((v.t||0)!==(cfg.t||0)){cfg={rest:90,esd0:"2026-12-01",...v,names:{...v.names},over:{...v.over}};ch=true}}
   else if(id.startsWith("s_")&&v.t!==mine?.t){S={...S,[id]:{...blank(),...v,log:{...v.log},extra:[...(v.extra||[])]}};ch=true}}
  if(!sn.metadata.fromCache){for(const id of Object.keys(S))if(!seen.has(id)&&!pend.has(id)){delete S[id];ch=true}
   ready=true;clearTimeout(slow);if(!pend.size)say("Saved")}
  mirror();if(!started){if(ready)start()}else if(ch&&!typing())render();if(ready&&pend.size)flush()},
  ()=>{clearTimeout(slow);db=null;start();say("Saved on this phone. Reopen to sync")})})();

