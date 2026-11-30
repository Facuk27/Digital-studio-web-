/* Client System 360 — real estate demo. Local, in-memory only: nothing is sent or stored. */
(function(){
"use strict";
const LANG=document.documentElement.lang==="es"?"es":"en";
const DAY=864e5,now=Date.now();

const T={
es:{
 stages:{new:"Nueva consulta",qualified:"Calificada",viewing:"Visita agendada",offer:"Oferta / tasación",follow:"Seguimiento"},
 ops:{buy:"Compra",rent:"Alquiler",sell:"Venta",value:"Tasación",manage:"Administración"},
 all:"Todas",late:"Vencido",today:"Hoy",tomorrow:"Mañana",inDays:n=>"En "+n+" días",daysAgo:n=>n===0?"hoy":n===1?"hace 1 día":"hace "+n+" días",hoursAgo:n=>"hace "+n+" h",
 noReply:"Sin respuesta",month:"/mes",empty:"No hay consultas de ejemplo que coincidan.",
 unassigned:"Sin asignar",open:"Abrir",
 lblProp:"Propiedad",lblVal:"Presupuesto",lblNext:"Próximo paso",
 facts:{source:"Canal",agent:"Responsable",budget:"Presupuesto / valor",received:"Consulta recibida",last:"Último contacto",stage:"Etapa"},
 never:"Todavía no",
 tl:{received:"Consulta recibida por",assigned:"Asignada a",contacted:"Contacto registrado",stage:"Etapa cambiada a"},
 copy:"Copiar mensaje",copied:"Mensaje copiado",contacted:"Contacto registrado en el panel (simulación)",
 created:"Consulta registrada en el panel. Simulación local: no se envió nada.",
 moved:"Etapa actualizada",
 riskNone:"No hay consultas sin actividad en más de 7 días.",
 todayNone:"No hay tareas vencidas ni para hoy.",
 webForm:"Formulario web",nextNew:"Responder (objetivo: menos de 15 min)",
 nextBy:{new:"Primera respuesta y calificar",qualified:"Enviar selección de propiedades",viewing:"Confirmar visita",offer:"Revisar propuesta con el cliente",follow:"Retomar contacto"},
 tpl:{
  new:"Hola {n}, gracias por tu consulta. ¿Preferís que te llame unos minutos hoy o te envío la información por acá?",
  qualified:"Hola {n}, te comparto algunas opciones en {z} que coinciden con lo que buscás. ¿Te gustaría coordinar una visita esta semana?",
  viewing:"Hola {n}, te escribo para confirmar la visita en {z}. ¿Seguimos en pie con el horario acordado?",
  offer:"Hola {n}, ¿pudiste revisar la propuesta que conversamos? Quedo atento a tus comentarios para avanzar.",
  follow:"Hola {n}, hace unos días hablamos sobre tu búsqueda en {z}. ¿Seguís interesado/a? Entraron opciones nuevas que pueden servirte."
 },
 risk:"Sin actividad"
},
en:{
 stages:{new:"New inquiry",qualified:"Qualified",viewing:"Viewing booked",offer:"Offer / valuation",follow:"Follow-up"},
 ops:{buy:"Buy",rent:"Rent",sell:"Sell",value:"Valuation",manage:"Management"},
 all:"All",late:"Overdue",today:"Today",tomorrow:"Tomorrow",inDays:n=>"In "+n+" days",daysAgo:n=>n===0?"today":n===1?"1 day ago":n+" days ago",hoursAgo:n=>n+" h ago",
 noReply:"No reply",month:"/mo",empty:"No sample inquiries match.",
 unassigned:"Unassigned",open:"Open",
 lblProp:"Property",lblVal:"Budget",lblNext:"Next step",
 facts:{source:"Channel",agent:"Owner",budget:"Budget / value",received:"Inquiry received",last:"Last contact",stage:"Stage"},
 never:"Not yet",
 tl:{received:"Inquiry received via",assigned:"Assigned to",contacted:"Contact logged",stage:"Stage changed to"},
 copy:"Copy message",copied:"Message copied",contacted:"Contact logged in the workspace (simulation)",
 created:"Inquiry added to the workspace. Local simulation: nothing was sent.",
 moved:"Stage updated",
 riskNone:"No inquiries inactive for more than 7 days.",
 todayNone:"No overdue tasks or tasks due today.",
 webForm:"Website form",nextNew:"Reply (target: under 15 min)",
 nextBy:{new:"First reply and qualify",qualified:"Send property shortlist",viewing:"Confirm viewing",offer:"Review proposal with client",follow:"Re-engage"},
 tpl:{
  new:"Hi {n}, thanks for your inquiry. Would a quick call today work, or shall I send the details here?",
  qualified:"Hi {n}, here are a few options in {z} that match what you're looking for. Would you like to book a viewing this week?",
  viewing:"Hi {n}, just confirming your viewing in {z}. Are we still on for the agreed time?",
  offer:"Hi {n}, have you had a chance to review the proposal we discussed? Happy to answer any questions so we can move forward.",
  follow:"Hi {n}, we spoke a few days ago about your search in {z}. Are you still looking? A few new options have come in that may suit you."
 },
 risk:"Inactive"
}}[LANG];

// Fictional sample data. d = days since inquiry, lc = days since last contact (null = never), nd = next action due in days (negative = overdue)
const DATA={
es:[
 {n:"Camila González",op:"buy",p:"Casa familiar, 3 dorm.",z:"Malvín",v:310000,s:"new",src:"Instagram",a:null,h:3,lc:null,nd:0},
 {n:"Juan Pablo Núñez",op:"buy",p:"Primera vivienda",z:"Prado",v:140000,s:"new",src:"Formulario web",a:null,h:20,lc:null,nd:-1},
 {n:"Valentina Rodríguez",op:"buy",p:"Apartamento 2 dorm.",z:"Pocitos",v:245000,s:"viewing",src:"Portal inmobiliario",a:"Lucía",d:6,lc:1,nd:0},
 {n:"Martín Pereira",op:"value",p:"Casa en Carrasco",z:"Carrasco",v:520000,s:"qualified",src:"Formulario web",a:"Pablo",d:3,lc:2,nd:0},
 {n:"Florencia Díaz",op:"rent",p:"Casa con jardín",z:"Carrasco",v:2200,s:"qualified",src:"Portal inmobiliario",a:"Lucía",d:5,lc:4,nd:-2},
 {n:"Andrés Martínez",op:"sell",p:"Apartamento frente al mar",z:"Punta del Este",v:390000,s:"offer",src:"Referido",a:"Pablo",d:21,lc:3,nd:1},
 {n:"Diego Silva",op:"buy",p:"Monoambiente para inversión",z:"Punta Carretas",v:180000,s:"follow",src:"WhatsApp",a:"Lucía",d:18,lc:9,nd:-4},
 {n:"Mariana López",op:"buy",p:"Apartamento 3 dorm.",z:"Punta Carretas",v:365000,s:"follow",src:"Portal inmobiliario",a:"Pablo",d:30,lc:14,nd:-7},
 {n:"Federico Castro",op:"manage",p:"Edificio de 4 unidades",z:"Centro",v:390000,s:"viewing",src:"Referido",a:"Pablo",d:8,lc:2,nd:2},
 {n:"Sofía Fernández",op:"rent",p:"Apartamento 1 dorm.",z:"Cordón",v:900,s:"new",src:"WhatsApp",a:"Lucía",h:30,lc:0,nd:1}
],
en:[
 {n:"Emma Laurent",op:"buy",p:"3-bed family home",z:"Oakfield",v:475000,s:"new",src:"Instagram",a:null,h:3,lc:null,nd:0},
 {n:"Noah Williams",op:"buy",p:"First home",z:"West End",v:310000,s:"new",src:"Website form",a:null,h:20,lc:null,nd:-1},
 {n:"Olivia Chen",op:"buy",p:"2-bed apartment",z:"Riverside",v:780000,s:"viewing",src:"Property portal",a:"Laura",d:6,lc:1,nd:0},
 {n:"James Walker",op:"value",p:"Detached family home",z:"Hillcrest",v:625000,s:"qualified",src:"Website form",a:"Mark",d:3,lc:2,nd:0},
 {n:"Sofia Martin",op:"rent",p:"House with garden",z:"Parkside",v:3200,s:"qualified",src:"Property portal",a:"Laura",d:5,lc:4,nd:-2},
 {n:"Daniel Brooks",op:"sell",p:"Harbour townhouse",z:"Harbour",v:890000,s:"offer",src:"Referral",a:"Mark",d:21,lc:3,nd:1},
 {n:"Amira Khan",op:"buy",p:"Investment studio",z:"Central Quarter",v:240000,s:"follow",src:"WhatsApp",a:"Laura",d:18,lc:9,nd:-4},
 {n:"Lucas Meyer",op:"buy",p:"3-bed apartment",z:"North Quay",v:540000,s:"follow",src:"Property portal",a:"Mark",d:30,lc:14,nd:-7},
 {n:"Maya Patel",op:"manage",p:"4-unit residential",z:"Old Town",v:390000,s:"viewing",src:"Referral",a:"Mark",d:8,lc:2,nd:2},
 {n:"Ethan Reid",op:"rent",p:"1-bed apartment",z:"Riverside",v:1400,s:"new",src:"WhatsApp",a:"Laura",h:30,lc:0,nd:1}
]}[LANG];

const STAGES=["new","qualified","viewing","offer","follow"];
let id=0;
const leads=DATA.map(x=>{
 const received=x.h!=null?now-x.h*36e5:now-x.d*DAY;
 const L={id:++id,name:x.n,op:x.op,prop:x.p,zone:x.z,value:x.v,stage:x.s,src:x.src,agent:x.a,received,
  last:x.lc==null?null:now-x.lc*DAY,due:now+x.nd*DAY,next:T.nextBy[x.s],log:[]};
 L.log.push({t:received,k:"received",v:x.src});
 if(x.a)L.log.push({t:received+36e5,k:"assigned",v:x.a});
 if(x.lc!=null)L.log.push({t:L.last,k:"contacted",v:""});
 return L;
});

const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const loc=LANG==="es"?"es-UY":"en-US";
const money=(v,op)=>"USD "+v.toLocaleString(loc)+(op==="rent"?T.month:"");
const dayDiff=t=>Math.round((new Date(t).setHours(0,0,0,0)-new Date(now).setHours(0,0,0,0))/DAY);
const dueLabel=t=>{const d=dayDiff(t);return d<0?{c:"late",x:T.late+" · "+T.daysAgo(-d)}:d===0?{c:"today",x:T.today}:d===1?{c:"",x:T.tomorrow}:{c:"",x:T.inDays(d)}};
const ago=t=>{const h=Math.floor((now-t)/36e5);return h<24?T.hoursAgo(Math.max(h,1)):T.daysAgo(Math.floor(h/24))};
const inactiveDays=L=>Math.floor((now-(L.last??L.received))/DAY);
const isRisk=L=>L.stage!=="new"&&inactiveDays(L)>7;
const fmtDate=t=>new Date(t).toLocaleDateString(loc,{day:"numeric",month:"short"});
const first=n=>n.split(" ")[0];

let filter="all",query="",openId=null;

function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("show"),2800)}

function render(fresh){
 // chips
 $("#chips").innerHTML=["all",...STAGES].map(s=>{const n=s==="all"?leads.length:leads.filter(l=>l.stage===s).length;return '<button type="button" class="chip" data-s="'+s+'" aria-pressed="'+(filter===s)+'">'+(s==="all"?T.all:T.stages[s])+'<span>'+n+'</span></button>'}).join("");
 // list
 const q=query.trim().toLowerCase();
 const rows=leads.filter(l=>(filter==="all"||l.stage===filter)&&(l.name+" "+l.prop+" "+l.zone+" "+l.src).toLowerCase().includes(q))
  .sort((a,b)=>a.due-b.due);
 $("#rows").innerHTML=rows.map(l=>{const d=dueLabel(l.due);const noReply=l.stage==="new"&&l.last==null;
  return '<button type="button" class="row'+(fresh===l.id?" fresh":"")+'" data-id="'+l.id+'">'
  +'<span class="c-name"><strong>'+esc(l.name)+(noReply?'<span class="flag">'+T.noReply+'</span>':isRisk(l)?'<span class="flag">'+T.risk+' '+inactiveDays(l)+'d</span>':'')+'</strong><small>'+T.ops[l.op]+' · '+esc(l.src)+' · '+ago(l.received)+'</small></span>'
  +'<span class="c-prop"><span class="cell-label">'+T.lblProp+':</span><span>'+esc(l.prop)+'</span><small>'+esc(l.zone)+'</small></span>'
  +'<span class="c-val"><span class="cell-label">'+T.lblVal+':</span>'+money(l.value,l.op)+'</span>'
  +'<span class="c-stage"><span class="status s-'+l.stage+'">'+T.stages[l.stage]+'</span></span>'
  +'<span class="c-next"><span>'+esc(l.next)+'</span><small class="due '+d.c+'">'+d.x+(l.agent?' · '+esc(l.agent):' · '+T.unassigned)+'</small></span>'
  +'</button>'}).join("")||'<p class="empty">'+T.empty+'</p>';
 // metrics
 $("#m-active").textContent=leads.length;
 $("#m-noreply").textContent=leads.filter(l=>l.stage==="new"&&l.last==null).length;
 $("#m-late").textContent=leads.filter(l=>dayDiff(l.due)<0).length;
 $("#m-viewing").textContent=leads.filter(l=>l.stage==="viewing").length;
 // funnel
 const max=Math.max(1,...STAGES.map(s=>leads.filter(l=>l.stage===s).length));
 $("#funnel").innerHTML=STAGES.map(s=>{const n=leads.filter(l=>l.stage===s).length;return '<div class="frow"><span>'+T.stages[s]+'</span><div class="bar"><span style="width:'+Math.round(n/max*100)+'%"></span></div><b>'+n+'</b></div>'}).join("");
 // today
 const today=leads.filter(l=>dayDiff(l.due)<=0).sort((a,b)=>a.due-b.due).slice(0,5);
 $("#today").innerHTML=today.map(l=>{const d=dueLabel(l.due);return '<div class="task"><div><b>'+esc(l.next)+'</b><small>'+esc(l.name)+' · <span class="due '+d.c+'">'+d.x+'</span></small></div><button type="button" class="btn ghost small" data-id="'+l.id+'">'+T.open+'</button></div>'}).join("")||'<p class="note">'+T.todayNone+'</p>';
 // risk
 const risk=leads.filter(isRisk).sort((a,b)=>inactiveDays(b)-inactiveDays(a));
 $("#risk").innerHTML=risk.map(l=>'<div class="task"><div><b>'+esc(l.name)+'</b><small>'+esc(l.prop)+' · '+T.risk+' '+inactiveDays(l)+'d</small></div><button type="button" class="btn ghost small" data-id="'+l.id+'">'+T.open+'</button></div>').join("")||'<p class="note">'+T.riskNone+'</p>';
}

function openLead(lid){
 const l=leads.find(x=>x.id===lid);if(!l)return;openId=lid;
 $("#d-op").textContent=T.ops[l.op]+" · "+l.zone;
 $("#d-name").textContent=l.name;
 $("#d-facts").innerHTML=[
  [T.facts.source,l.src],[T.facts.agent,l.agent||T.unassigned],[T.facts.budget,money(l.value,l.op)],
  [T.facts.received,fmtDate(l.received)+" ("+ago(l.received)+")"],[T.facts.last,l.last?fmtDate(l.last):T.never],[T.lblProp,l.prop]
 ].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join("");
 $("#d-stage").innerHTML=STAGES.map(s=>'<option value="'+s+'"'+(s===l.stage?" selected":"")+'>'+T.stages[s]+'</option>').join("");
 const tplKey=isRisk(l)?"follow":l.stage;
 $("#d-msg").textContent=T.tpl[tplKey].replace("{n}",first(l.name)).replace("{z}",l.zone);
 $("#d-log").innerHTML=l.log.slice().sort((a,b)=>b.t-a.t).map(e=>'<li><b>'+fmtDate(e.t)+'</b> · '+T.tl[e.k]+(e.v?' '+esc(e.k==="stage"?T.stages[e.v]:e.v):'')+'</li>').join("");
 const dlg=$("#lead");if(!dlg.open)dlg.showModal();
}

document.addEventListener("click",e=>{
 const chip=e.target.closest(".chip");if(chip){filter=chip.dataset.s;render();return}
 const r=e.target.closest("[data-id]");if(r){openLead(+r.dataset.id);return}
 if(e.target.closest("[data-close]")){e.target.closest("dialog").close();return}
 if(e.target.closest("#open-form")){$("#newlead").showModal();return}
});
$("#search").addEventListener("input",e=>{query=e.target.value;render()});
$("#d-stage").addEventListener("change",e=>{const l=leads.find(x=>x.id===openId);l.stage=e.target.value;l.next=T.nextBy[l.stage];l.due=now+DAY;l.log.push({t:Date.now(),k:"stage",v:l.stage});render();openLead(l.id);toast(T.moved)});
$("#d-contact").addEventListener("click",()=>{const l=leads.find(x=>x.id===openId);l.last=Date.now();l.due=now+2*DAY;if(l.stage==="new"){l.stage="qualified";l.next=T.nextBy.qualified}l.log.push({t:Date.now(),k:"contacted",v:""});render();openLead(l.id);toast(T.contacted)});
$("#d-copy").addEventListener("click",()=>{const txt=$("#d-msg").textContent;(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>toast(T.copied)).catch(()=>{const r=document.createRange();r.selectNodeContents($("#d-msg"));const s=getSelection();s.removeAllRanges();s.addRange(r)})});
$("#form").addEventListener("submit",e=>{
 e.preventDefault();const f=new FormData(e.target);
 const L={id:++id,name:(f.get("name")||"").trim()||"—",op:f.get("op"),prop:(f.get("prop")||"").trim()||T.ops[f.get("op")],zone:(f.get("zone")||"").trim()||"—",value:Math.max(0,parseInt(String(f.get("budget")).replace(/\D/g,""))||0),stage:"new",src:T.webForm,agent:null,received:Date.now(),last:null,due:now,next:T.nextNew,log:[]};
 L.log.push({t:L.received,k:"received",v:T.webForm});
 leads.unshift(L);filter="all";query="";$("#search").value="";
 $("#newlead").close();e.target.reset();render(L.id);toast(T.created);
 const row=document.querySelector('.row[data-id="'+L.id+'"]');if(row)row.scrollIntoView({behavior:"smooth",block:"center"});
});
render();
})();
