(function(){
"use strict";

const DEFAULT_PAGES = [
  { id:"finance",      name:"Spending Tracker",  short:"Finance",   href:"pages/finance.html",      icon:"wallet",    desc:"Track expenses, budgets, and spending habits across categories." },
  { id:"grades",       name:"Grade Calculator",  short:"Grades",    href:"pages/grades.html",       icon:"grad",      desc:"Calculate course standings and required scores on future assessments." },
  { id:"stylist",      name:"Fashion Stylist",   short:"Stylist",   href:"pages/stylist.html",      icon:"shirt",     desc:"Piece outfits together on the mirror and manage your weekly laundry." },
  { id:"vinyl",        name:"Vinyl Shelf",       short:"Music",     href:"pages/vinyl.html",        icon:"music",     desc:"Spin records on the turntable and curate your music collection." },
  { id:"notes",        name:"Notes",             short:"Notes",     href:"pages/notes.html",        icon:"note",      desc:"Write, format and keep everything in one place." },
  { id:"snippet",      name:"Snippet",           short:"Snippet",   href:"pages/snippet.html",      icon:"bookmark",  desc:"Paste text, images, and files on one device and copy or download them anywhere." },
  { id:"calendar",     name:"Calendar",          short:"Calendar",  href:"pages/calendar.html",     icon:"cal",       desc:"Bring in your iPhone calendar and make every event your own." },
  { id:"todo",         name:"To-Do List",        short:"To-do",     href:"pages/todo.html",         icon:"todo",      desc:"Reminders with dates, categories and tags." },
  { id:"focus",        name:"Focus",             short:"Focus",     href:"pages/focus.html",        icon:"plane",     desc:"Pick a seat, board, and stay focused until you land." },
  { id:"timeUntil",    name:"Time Until",        short:"Time Until",href:"pages/timeUntil.html",    icon:"timer",     desc:"Count down to the dates that matter." },
  { id:"blocks",       name:"Blocks Planner",     short:"Blocks",   href:"pages/blocks.html",       icon:"grid",      desc:"Build your weekly timetable with color-coded blocks and export as PDF or image." },
  { id:"tracker",      name:"Goal Tracker",      short:"Goals",     href:"pages/goals.html",        icon:"target",    desc:"Track daily habits, streaks, and long-term milestones." },
  { id:"watchlist",    name:"Watchlist",         short:"Watchlist", href:"pages/watchlist.html",    icon:"film",      desc:"Search and save movies and online series with ratings, duration, and episodes." },
  { id:"weather",      name:"Weather",           short:"Weather",   href:"pages/weather.html",      icon:"cloud",     desc:"Forecasts, air quality, sun and moon for your places." },
  { id:"birthday",     name:"Birthday Alert",    short:"Birthday",  href:"pages/birthday.html",     icon:"gift",      desc:"Never miss an upcoming birthday with countdowns and gift notes." },
  { id:"pico",         name:"PICO AI",           short:"PICO AI",   href:"pages/pico.html",         icon:"sparkle",   desc:"Your AI chat operator powered by Gemini." },
  { id:"so-thats-how", name:"So That's How",     short:"Explained", href:"pages/so-thats-how.html", icon:"lightbulb", desc:"Everyday tech and household science explained visually." },
  { id:"project",      name:"Projects",          short:"Projects",  href:"pages/project.html",      icon:"library",   desc:"All previous projects leading up to Project 23." },
  { id:"downforce",    name:"Downforce",         short:"Downforce", href:"../downforce/index.html", icon:"car",       logo:"../downforce/downforce.png",            desc:"High-speed arcade racing dev build.", featured:true },
  { id:"between-us",   name:"Between Us",        short:"Between Us",href:"../between-us/index.html",icon:"users",     logo:"../between-us/assets/between_us.png",   desc:"Social deduction party game dev build.", featured:true }
];
const APP_COLORS = {
  finance: "#30d158",
  grades: "#0a84ff",
  stylist: "#ff5c9d",
  closet: "#ff5c9d",
  vinyl: "#bf5af2",
  notes: "#ff9f0a",
  snippet: "#5e5ce6",
  vault: "#5e5ce6",
  calendar: "#ff453a",
  todo: "#0a84ff",
  focus: "#5e5ce6",
  timeUntil: "#ff375f",
  countdown: "#ff375f",
  blocks: "#00b8c8",
  schedule: "#00b8c8",
  tracker: "#30d158",
  watchlist: "#ff375f",
  weather: "#30b0c7",
  birthday: "#ff5c9d",
  pico: "#bf5af2",
  "so-thats-how": "#ffd60a",
  project: "#64d2ff",
  library: "#64d2ff",
  downforce: "#ff9f0a",
  "between-us": "#ff6b8b"
};
const CFG = Object.assign({ name:"Project 23", code:"PW0226", version:"v1.0", shortcutUrl:"", creator:"" }, window.P23||{});
const APP = CFG.name;
const DB = window.DB = { APP, cfg:CFG };
const BASE_PAGES = (Array.isArray(CFG.pages)&&CFG.pages.length?CFG.pages:DEFAULT_PAGES).map(p=>Object.assign({icon:"note",desc:""},p,{short:p.short||p.name}));
DB.pages = BASE_PAGES.slice();
const DEBUG = (()=>{ try{ return localStorage.getItem("p23.debug")==="1"; }catch{ return false; } })();
const dbg = (...a)=>{ if(DEBUG) console.warn("[P23]",...a); };
const $ = (s,r=document)=>r.querySelector(s);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const CLOUD = {
  "p23.events":       { kind:"col", name:"events"  },
  "p23.todos":        { kind:"col", name:"todos"   },
  "p23.flightLog":    { kind:"col", name:"flights" },
  "p23.activeFlight": { kind:"doc", name:"activeFlight" },
  "p23.notes":        { kind:"col", name:"notes" },
  "p23.countdowns":   { kind:"docArray", name:"countdowns" },
  "p23.weather":      { kind:"doc", name:"weather" },
  "p23.home":         { kind:"doc", name:"home" },
  "p23.pico_chats":   { kind:"col", name:"pico_chats" },
  "p23.watchlist":    { kind:"docArray", name:"watchlist" },
  "p23.schedule":     { kind:"col", name:"schedule" },
  "p23.scheduleMeta": { kind:"doc", name:"scheduleMeta" },
  "p23.vault":        { kind:"col", name:"vault" }
};
const mem = {};
DB.get = (k,d)=>{
  if(CLOUD[k]){
    if(!uid && (k==="p23.watchlist" || k==="p23.pico_chats" || k==="p23.schedule" || k==="p23.scheduleMeta" || k==="p23.vault")) return d;
    const v = mem[k];
    if(v !== undefined) return v;
    try{ const lv = localStorage.getItem(k); if(lv!=null) return JSON.parse(lv); }catch{}
    return d;
  }
  try{ const v = localStorage.getItem(k); return v==null ? d : JSON.parse(v); }catch{ return d; }
};
DB.set = (k,v)=>{
  if(CLOUD[k]){
    if(!uid && (k==="p23.watchlist" || k==="p23.pico_chats" || k==="p23.schedule" || k==="p23.scheduleMeta" || k==="p23.vault")) return;
    const cloned = v !== undefined && v !== null ? JSON.parse(JSON.stringify(v)) : v;
    mem[k] = cloned;
    try{ localStorage.setItem(k, JSON.stringify(cloned)); }catch{}
    queue(k);
    if(k==="p23.pico_chats") document.dispatchEvent(new CustomEvent("p23pico"));
    if(k==="p23.watchlist") document.dispatchEvent(new CustomEvent("p23watchlist"));
    if(k==="p23.schedule" || k==="p23.scheduleMeta") document.dispatchEvent(new CustomEvent("p23schedule"));
    if(k==="p23.vault") document.dispatchEvent(new CustomEvent("p23vault"));
    if(k==="p23.countdowns") document.dispatchEvent(new CustomEvent("p23countdowns"));
    if(k==="p23.events" || k==="p23.todos" || k==="p23.countdowns" || k==="p23.activeFlight" || k==="p23.fired"){
      setTimeout(()=>{ if(typeof syncScheduleToSW === "function") syncScheduleToSW(); }, 60);
    }
    return;
  }
  try{ localStorage.setItem(k, JSON.stringify(v)); }catch{}
};
DB.del = k=>DB.set(k, CLOUD[k] && (CLOUD[k].kind==="col" || CLOUD[k].kind==="docArray") ? [] : null);
DB.uid = ()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
DB.esc = s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const DEFAULTS = { theme:"space", notifyOn:false, notifyEvents:true, notifyTodos:true, notifyCountdowns:true, notifyFlight:true, notifyGoals:true, notifStyle:"glass", sound:true, notifSound:true, volume:.6, lite:false, pinD:null, pinP:null, pageOrder:null };
DB.settings = Object.assign({}, DEFAULTS, DB.get("p23.settings", {}));
function syncPageOrder(){
  const ord = DB.settings && Array.isArray(DB.settings.pageOrderV2) ? DB.settings.pageOrderV2 : null;
  if(!ord || !ord.length){ DB.pages = BASE_PAGES.slice(); return; }
  const map = new Map(BASE_PAGES.map(p=>[p.id, p]));
  const next = [];
  ord.forEach(id=>{ if(map.has(id)){ next.push(map.get(id)); map.delete(id); } });
  map.forEach(p=>next.push(p));
  DB.pages = next;
}
function savePageOrder(ids){
  DB.settings.pageOrderV2 = ids;
  syncPageOrder();
  if(Array.isArray(DB.settings.pinD)) DB.settings.pinD = pinnedFor("pinD", 5);
  if(Array.isArray(DB.settings.pinP)) DB.settings.pinP = pinnedFor("pinP", 5);
  DB.saveSettings();
}
syncPageOrder();

let settingsTimer = null;
DB.saveSettings = ()=>{
  DB.set("p23.settings", DB.settings);
  if(!baseRef) return;
  clearTimeout(settingsTimer);
  settingsTimer = setTimeout(()=>baseRef.set({settings:DB.settings},{merge:true}).catch(()=>{}), 600);
};
const THEME_META = {
  light:"#fefaeb",
  dark:"#0c1018",
  oled:"#000000",
  space:"#05030f",
  aurora:"#040d12",
  sunset:"#120814"
};
const THEME_OPTIONS = [
  ["light","Light","Warm cream"],
  ["dark","Dark","Midnight slate"],
  ["oled","True Dark","Pitch black"],
  ["space","Space","Deep cosmos"],
  ["aurora","Aurora","Northern lights"],
  ["sunset","Sunset","Twilight coral"]
];
function applyTheme(t){
  const valid = THEME_META[t] ? t : "space";
  document.documentElement.dataset.theme = valid;
  const m = document.querySelector('meta[name="theme-color"]');
  if(m) m.content = THEME_META[valid];
  document.querySelectorAll(".theme").forEach(b=>b.setAttribute("aria-pressed", b.dataset.pick===valid));
}
DB.setTheme = t=>{ DB.settings.theme = t; DB.saveSettings(); applyTheme(t); document.dispatchEvent(new CustomEvent("themechange",{detail:t})); };
applyTheme(DB.settings.theme);

const applyLite = ()=>document.documentElement.classList.toggle("lite", !!DB.settings.lite);
applyLite();

function applyNotifStyle(s){
  const st = s === "classic" ? "classic" : "glass";
  document.documentElement.dataset.notifStyle = st;
  document.querySelectorAll(".nstyle").forEach(b=>b.setAttribute("aria-pressed", b.dataset.nstyle===st));
}
DB.setNotifStyle = s=>{
  DB.settings.notifStyle = s === "classic" ? "classic" : "glass";
  DB.saveSettings();
  applyNotifStyle(DB.settings.notifStyle);
};
applyNotifStyle(DB.settings.notifStyle);

DB.palette = ["#6c5ce7","#ff5c9d","#00b8c8","#12b886","#ffb020","#f03e5f","#4c8dff","#8d93b8"];
DB.fonts = [
  ["Default",""],["Rounded",'Fredoka,"Arial Rounded MT Bold",sans-serif'],["Serif",'"Playfair Display",Georgia,serif'],
  ["Handwritten",'Caveat,"Bradley Hand",cursive'],["Mono",'"Space Mono",Menlo,monospace'],["Bold display",'"Bricolage Grotesque",sans-serif']
];
DB.ALERTS = [[-1,"No notification"],[0,"At the time"],[5,"5 minutes before"],[10,"10 minutes before"],[15,"15 minutes before"],[30,"30 minutes before"],[60,"1 hour before"],[1440,"1 day before"]];
DB.dayKey = d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
DB.startOfDay = d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
DB.toInputDate = ms=>DB.dayKey(new Date(ms));
DB.toInputTime = ms=>{ const d=new Date(ms); return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"); };
DB.fromInputs = (date,time)=>{ const [y,m,d]=date.split("-").map(Number); const [h,mi]=(time||"00:00").split(":").map(Number); return new Date(y,m-1,d,h,mi).getTime(); };
DB.fmtTime = ms=>new Date(ms).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"});

const unfold = t=>t.replace(/\r\n/g,"\n").replace(/\n[ \t]/g,"");
DB.unescapeText = s=>s.replace(/\\n/gi,"\n").replace(/\\,/g,",").replace(/\\;/g,";").replace(/\\\\/g,"\\");
function parseICSDate(value, params){
  const allDay = /VALUE=DATE(?!-)/.test(params) || /^\d{8}$/.test(value);
  const m = value.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/);
  if(!m) return null;
  let d;
  if(allDay) d = new Date(+m[1],+m[2]-1,+m[3]);
  else if(m[7]) d = new Date(Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0)));
  else d = new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0));
  return { ms:d.getTime(), allDay };
}
DB.parseICSDate = parseICSDate;
function triggerMinutes(body){
  const m = body.match(/^TRIGGER[^:\n]*:(.*)$/mi); if(!m) return null;
  const t = m[1].trim().match(/^(-?)P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/);
  if(!t) return null;
  const mins = (+(t[2]||0))*10080+(+(t[3]||0))*1440+(+(t[4]||0))*60+(+(t[5]||0));
  return t[1]==="-" ? mins : 0;
}
DB.parseICSEvents = function(text){
  const out = [], overrides = [];
  for(const b of unfold(text).split("BEGIN:VEVENT").slice(1)){
    const body = b.split("END:VEVENT")[0];
    const ev = { id:DB.uid(), title:"(No title)", rrule:null, exdates:[], location:"", notes:"", color:DB.palette[2], font:"", uid:"" };
    for(const line of body.split("\n")){
      const i = line.indexOf(":"); if(i<0) continue;
      const left = line.slice(0,i), val = line.slice(i+1).trim();
      const name = left.split(";")[0].toUpperCase(), params = left.slice(name.length).toUpperCase();
      if(name==="SUMMARY") ev.title = DB.unescapeText(val);
      else if(name==="LOCATION") ev.location = DB.unescapeText(val).replace(/\n/g,", ");
      else if(name==="DESCRIPTION" && !ev.notes) ev.notes = DB.unescapeText(val);
      else if(name==="UID") ev.uid = val;
      else if(name==="DTSTART"){ const p=parseICSDate(val,params); if(p){ ev.start=p.ms; ev.allDay=p.allDay; } }
      else if(name==="DTEND"){ const p=parseICSDate(val,params); if(p) ev.end=p.ms; }
      else if(name==="RRULE") ev.rrule = val;
      else if(name==="EXDATE") val.split(",").forEach(v=>{ const p=parseICSDate(v,params); if(p) ev.exdates.push(DB.dayKey(new Date(p.ms))); });
      else if(name==="RECURRENCE-ID"){ const p=parseICSDate(val,params); if(p) ev.recurrenceId = DB.dayKey(new Date(p.ms)); }
    }
    if(ev.start==null) continue;
    ev.dur = ev.end!=null ? Math.max(0,ev.end-ev.start) : (ev.allDay?86400000:0);
    delete ev.end;
    const trig = triggerMinutes(body);
    ev.alert = trig!=null ? trig : (ev.allDay ? -1 : 0);
    (ev.recurrenceId ? overrides : out).push(ev);
  }
  overrides.forEach(o=>{ const parent = out.find(e=>e.uid && e.uid===o.uid); if(parent) parent.exdates.push(o.recurrenceId); out.push(o); });
  return out;
};

const DAYS = ["SU","MO","TU","WE","TH","FR","SA"];
DB.occurrences = function(ev, rangeStart, rangeEnd){
  const starts = [], s = new Date(ev.start);
  if(!ev.rrule) starts.push(ev.start);
  else {
    const r = Object.fromEntries(ev.rrule.split(";").map(p=>p.split("=")));
    const interval = +(r.INTERVAL||1), count = r.COUNT ? +r.COUNT : Infinity;
    let until = Infinity;
    if(r.UNTIL){ const p = parseICSDate(r.UNTIL.replace(/Z$/,""),""); if(p) until = p.ms+86400000; }
    const limit = Math.min(until, rangeEnd.getTime());
    let n = 0, guard = 0;
    const push = t=>{ if(t>=ev.start && t<limit && n<count){ starts.push(t); n++; } };
    if(r.FREQ==="WEEKLY" && r.BYDAY){
      const want = r.BYDAY.split(",").map(x=>DAYS.indexOf(x.slice(-2)));
      const base = DB.startOfDay(s); base.setDate(base.getDate()-((base.getDay()+6)%7));
      for(let d=DB.startOfDay(s); d.getTime()<limit && n<count && guard++<20000; d.setDate(d.getDate()+1)){
        const wk = Math.floor(Math.round((DB.startOfDay(d)-base)/86400000)/7);
        if(wk%interval===0 && want.includes(d.getDay())) push(new Date(d.getFullYear(),d.getMonth(),d.getDate(),s.getHours(),s.getMinutes()).getTime());
      }
    } else {
      for(let i=0; guard++<20000; i++){
        const d = new Date(s);
        if(r.FREQ==="DAILY") d.setDate(s.getDate()+i*interval);
        else if(r.FREQ==="WEEKLY") d.setDate(s.getDate()+i*7*interval);
        else if(r.FREQ==="MONTHLY") d.setMonth(s.getMonth()+i*interval);
        else if(r.FREQ==="YEARLY") d.setFullYear(s.getFullYear()+i*interval);
        else break;
        if(d.getTime()>=limit || n>=count) break;
        push(d.getTime());
      }
    }
  }
  const ex = ev.exdates||[], out = [];
  for(const t of starts){
    const end = t+(ev.dur||0);
    if(end<rangeStart.getTime() && t<rangeStart.getTime()) continue;
    if(t>=rangeEnd.getTime()) continue;
    if(ex.includes(DB.dayKey(new Date(t)))) continue;
    out.push({ev, start:t, end});
  }
  return out;
};
DB.loadEvents = ()=>{
  const list = DB.get("p23.events",[]);
  list.forEach(e=>{
    if(!e.id) e.id=DB.uid();
    if(e.color==null) e.color=DB.palette[2];
    if(e.font==null) e.font="";
    if(e.notes==null) e.notes="";
    if(e.alert==null) e.alert = e.allDay?-1:0;
    if(!e.exdates) e.exdates=[];
  });
  return list;
};

const IC = {
  bell:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  pin:'<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  repeat:'<path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
  cal:'<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  todo:'<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>',
  check:'<path d="M20 6L9 17l-5-5"/>',
  plane:'<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/>',
  upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/>',
  trash:'<path d="M3 6h18"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  flag:'<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
  info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
  volume:'<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  tag:'<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  chevron:'<path d="M6 9l6 6 6-6"/>',
  code:'<path d="M16 18l6-6-6-6"/><path d="M8 6l-6 6 6 6"/>',
  sparkle:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  db:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
  type:'<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  more:'<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  alert:'<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  folder:'<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  note:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h6"/>',
  timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
  cloud:'<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 0 1 0 9z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>',
  edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  x:'<path d="M18 6L6 18M6 6l12 12"/>',
  grip:'<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>',
  up:'<path d="M18 15l-6-6-6 6"/>', down:'<path d="M6 9l6 6 6-6"/>', left:'<path d="M15 18l-6-6 6-6"/>',
  link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  locate:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3"/>',
  wind:'<path d="M9.6 4.6A2 2 0 1 1 11 8H2M12.6 19.4A2 2 0 1 0 14 16H2M17.7 7.7A2.5 2.5 0 1 1 19.5 12H2"/>',
  drop:'<path d="M12 2.7s7 7.2 7 12a7 7 0 0 1-14 0c0-4.8 7-12 7-12z"/>',
  thermo:'<path d="M14 14.8V4a2 2 0 0 0-4 0v10.8a4 4 0 1 0 4 0z"/>',
  eye:'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
  gauge:'<path d="M12 14l4-4"/><path d="M3.3 17a10 10 0 1 1 17.4 0"/>',
  sunrise:'<path d="M17 18a5 5 0 0 0-10 0M12 2v7M4.2 10.2l1.4 1.4M1 18h2M21 18h2M18.4 11.6l1.4-1.4M23 22H1M8 6l4-4 4 4"/>',
  sunset:'<path d="M17 18a5 5 0 0 0-10 0M12 9V2M4.2 10.2l1.4 1.4M1 18h2M21 18h2M18.4 11.6l1.4-1.4M23 22H1M16 5l-4 4-4-4"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  refresh:'<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15"/>',
  quote:'<path d="M3 21c3 0 7-1 7-8V5c0-1.2-.8-2-2-2H4c-1.2 0-2 .8-2 2v6c0 1.2.8 2 2 2h4M15 21c3 0 7-1 7-8V5c0-1.2-.8-2-2-2h-4c-1.2 0-2 .8-2 2v6c0 1.2.8 2 2 2h4"/>',
  book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  indent:'<path d="M3 4h18M11 9h10M11 14h10M3 19h18M3 8l4 3-4 3z"/>',
  outdent:'<path d="M3 4h18M11 9h10M11 14h10M3 19h18M7 8l-4 3 4 3z"/>',
  hr:'<path d="M3 12h18"/><path d="M8 6l4-3 4 3M8 18l4 3 4-3"/>',
  highlight:'<path d="M9 11l-6 6v3h9l3-3"/><path d="M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>',
  undo:'<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',
  redo:'<path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 15-6.7L21 13"/>',
  pin2:'<path d="M12 17v5M9 3h6l-1 6 3 3H7l3-3z"/>',
  user:'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  library:'<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-0.5-5H20"/>',
  lightbulb:'<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1.3.5 2.6 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  globe:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  bookmark:'<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  external:'<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14L21 3"/>',
  film:'<rect x="2" y="2" width="20" height="20" rx="2.5"/><path d="M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5"/>',
  music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  gamepad:'<rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4M15 11h.01M18 13h.01"/>',
  send:'<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/>',
  tv:'<rect x="2" y="7" width="20" height="15" rx="2"/><polyline points="17 2 12 7 7 2"/>',
  star:'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  wallet:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/><circle cx="16.5" cy="14" r="1.2"/>',
  grad:'<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  shirt: '<path d="M10 6a2 2 0 1 1 2 2v1.5"/><path d="M12 9.5L3.3 15.4a1.5 1.5 0 0 0 .85 2.7h15.7a1.5 1.5 0 0 0 .85-2.7L12 9.5z"/><path d="M19 2.5l.65 1.85L21.5 5l-1.85.65L19 7.5l-.65-1.85L16.5 5l1.85-.65z"/>',

  target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  gift:'<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5" rx="1"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
  car:'<path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2"/><circle cx="6.5" cy="16.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>',
  users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'
};
const ICON_LOGOS = {
  car: "../downforce/downforce.png",
  downforce: "../downforce/downforce.png",
  users: "../between-us/assets/between_us.png",
  "between-us": "../between-us/assets/between_us.png"
};
DB.icon = (n,cls="ic",customLogo="")=>{
  const svgKey = n==="downforce" ? "car" : n==="between-us" ? "users" : n;
  const logoSrc = customLogo || ICON_LOGOS[n] || "";
  const svg = `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${logoSrc?' style="display:none"':""}>${IC[svgKey]||""}</svg>`;
  if(logoSrc){
    return `<img class="ic-logo ${cls}" src="${DB.esc(logoSrc)}" alt="" onload="if(this.parentElement)this.parentElement.classList.add('has-logo')" onerror="if(this.nextElementSibling)this.nextElementSibling.style.display='';if(this.parentElement)this.parentElement.classList.remove('has-logo');this.remove()">${svg}`;
  }
  return svg;
};

DB.appIcon = function(pageId, fallbackIcon="note", customLogo=""){
  const id = normPageId(pageId);
  if(id==="downforce" || id==="between-us" || customLogo){
    return DB.icon(fallbackIcon || id, "ic", customLogo);
  }
  const now = new Date();
  const calMon = now.toLocaleDateString("en-US", { month:"short" }).toUpperCase();
  const calDay = now.getDate();
  const wrap = (bg, inner) => `<svg class="app-art" viewBox="0 0 64 64" aria-hidden="true">${bg}${inner}</svg>`;
  const rbg = (gid, c1, c2, c3) => `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="${c3?"55%":"100%"}" stop-color="${c2}"/>${c3?`<stop offset="100%" stop-color="${c3}"/>`:""}</linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#${gid})"/><rect x=".75" y=".75" width="62.5" height="62.5" rx="15.25" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1.5"/>`;

  const MAP = {
    finance: wrap(rbg("g_fin","#34d399","#059669","#065f46"),
      `<rect x="11" y="18" width="42" height="28" rx="6" fill="rgba(255,255,255,.2)" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>
       <rect x="11" y="24" width="42" height="6" fill="rgba(0,0,0,.28)"/>
       <rect x="16" y="34" width="10" height="7" rx="2" fill="#fde047"/>
       <circle cx="43" cy="37.5" r="3.5" fill="rgba(255,255,255,.85)"/><circle cx="47" cy="37.5" r="3.5" fill="rgba(255,255,255,.55)"/>`),
    grades: wrap(rbg("g_grd","#38bdf8","#2563eb","#1d4ed8"),
      `<defs><linearGradient id="g_grd_c" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#e0f2fe"/></linearGradient></defs>
       <rect x="13" y="12" width="38" height="40" rx="9" fill="url(#g_grd_c)"/>
       <text x="32.5" y="34.5" text-anchor="middle" fill="#1d4ed8" font-family="Bricolage Grotesque,Outfit,system-ui,sans-serif" font-size="20" font-weight="800" letter-spacing="-0.8">A+</text>
       <rect x="19" y="40.5" width="26" height="4.5" rx="2.25" fill="#cbd5e1"/>
       <rect x="19" y="40.5" width="19.5" height="4.5" rx="2.25" fill="#10b981"/>`),
    stylist: wrap(rbg("g_sty","#fb7185","#ec4899","#9d174d"),
      `<path d="M29 19a3.5 3.5 0 1 1 5.2 3.1L32 23.5V26" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
       <path d="M32 26L13 40.5c-1.8 1.4-.8 4.2 1.5 4.2h35c2.3 0 3.3-2.8 1.5-4.2L32 26z" fill="rgba(255,255,255,.2)" stroke="#fff" stroke-width="2.8" stroke-linejoin="round"/>
       <path d="M47 13l1.3 3.6 3.6 1.3-3.6 1.3-1.3 3.6-1.3-3.6-3.6-1.3 3.6-1.3z" fill="#fde047"/>`),
    vinyl: wrap(rbg("g_vin","#c084fc","#7c3aed","#3b0764"),
      `<circle cx="32" cy="32" r="22" fill="#18181b" stroke="rgba(255,255,255,.22)" stroke-width="1.4"/>
       <circle cx="32" cy="32" r="16.5" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="1"/>
       <circle cx="32" cy="32" r="12.5" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="1"/>
       <circle cx="32" cy="32" r="8.2" fill="#fb7185"/>
       <circle cx="32" cy="32" r="2.5" fill="#18181b"/>`),
    notes: `<svg class="app-art" viewBox="0 0 64 64" aria-hidden="true">
      <defs><linearGradient id="g_nt" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs>
      <rect width="64" height="64" rx="16" fill="#fffdf7"/>
      <path d="M0 16C0 7.2 7.2 0 16 0h32c8.8 0 16 7.2 16 16v4H0v-4z" fill="url(#g_nt)"/>
      <line x1="12" y1="30" x2="52" y2="30" stroke="#e5dcc5" stroke-width="2" stroke-linecap="round"/>
      <line x1="12" y1="40" x2="52" y2="40" stroke="#e5dcc5" stroke-width="2" stroke-linecap="round"/>
      <line x1="12" y1="50" x2="38" y2="50" stroke="#e5dcc5" stroke-width="2" stroke-linecap="round"/>
      <rect x=".75" y=".75" width="62.5" height="62.5" rx="15.25" fill="none" stroke="rgba(0,0,0,.08)" stroke-width="1.5"/>
    </svg>`,
    snippet: wrap(rbg("g_sn","#818cf8","#4f46e5","#312e81"),
      `<rect x="17" y="15" width="30" height="36" rx="5.5" fill="rgba(255,255,255,.22)" stroke="rgba(255,255,255,.45)" stroke-width="1.4"/>
       <rect x="24" y="11" width="16" height="7" rx="3.5" fill="#38bdf8"/>
       <line x1="23" y1="27" x2="41" y2="27" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
       <line x1="23" y1="35" x2="41" y2="35" stroke="rgba(255,255,255,.8)" stroke-width="2.6" stroke-linecap="round"/>
       <line x1="23" y1="43" x2="34" y2="43" stroke="rgba(255,255,255,.65)" stroke-width="2.6" stroke-linecap="round"/>`),
    calendar: `<svg class="app-art" viewBox="0 0 64 64" aria-hidden="true">
      <defs><linearGradient id="g_cal" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff5e57"/><stop offset="100%" stop-color="#e11d48"/></linearGradient></defs>
      <rect width="64" height="64" rx="16" fill="#ffffff"/>
      <path d="M0 16C0 7.2 7.2 0 16 0h32c8.8 0 16 7.2 16 16v6H0v-6z" fill="url(#g_cal)"/>
      <text x="32" y="16" text-anchor="middle" fill="#ffffff" font-family="Outfit,system-ui,sans-serif" font-size="10.5" font-weight="800" letter-spacing="1">${calMon}</text>
      <text x="32" y="51" text-anchor="middle" fill="#18181b" font-family="Bricolage Grotesque,Outfit,system-ui,sans-serif" font-size="30" font-weight="800">${calDay}</text>
      <rect x=".75" y=".75" width="62.5" height="62.5" rx="15.25" fill="none" stroke="rgba(0,0,0,.08)" stroke-width="1.5"/>
    </svg>`,
    todo: wrap(rbg("g_td","#ffffff","#eef2ff"),
      `<circle cx="18" cy="20" r="4.5" fill="#0a84ff"/><rect x="27" y="17.5" width="24" height="5" rx="2.5" fill="#cbd5e1"/>
       <circle cx="18" cy="32" r="4.5" fill="#ff9f0a"/><rect x="27" y="29.5" width="20" height="5" rx="2.5" fill="#cbd5e1"/>
       <circle cx="18" cy="44" r="4.5" fill="#30d158"/><rect x="27" y="41.5" width="24" height="5" rx="2.5" fill="#cbd5e1"/>
       <path d="M16.2 44l1.2 1.3 2.5-2.6" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`),
    focus: wrap(rbg("g_foc","#38bdf8","#4f46e5","#1e1b4b"),
      `<path d="M46.5 17.5c-1.8-1-4.8.2-8.2 3.5l-5.2 5-14.2-3.4c-.9-.2-1.8.2-2.2 1l-.5.9c-.4.8-.1 1.7.7 2.2l10.2 5.4-4 5.8h-4.5l-1.5 1.8 4.8 3.2 3.2 4.8 1.8-1.5v-4.5l5.8-4 5.4 10.2c.5.8 1.4 1.1 2.2.7l.9-.5c.8-.4 1.2-1.3 1-2.2l-3.4-14.2 5-5.2c3.3-3.4 4.5-6.4 3.5-8.2z" fill="#fff"/>`),
    timeUntil: wrap(rbg("g_tm","#ff6b8b","#e11d48","#881337"),
      `<circle cx="32" cy="34" r="18" fill="rgba(255,255,255,.16)" stroke="rgba(255,255,255,.32)" stroke-width="3.5"/>
       <path d="M32 16a18 18 0 1 1-14.5 28.6" fill="none" stroke="#fff" stroke-width="3.8" stroke-linecap="round"/>
       <path d="M27 11h10" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
       <path d="M32 25v9l6 3.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`),
    blocks: wrap(rbg("g_pl","#22d3ee","#0284c7","#0c4a6e"),
      `<rect x="12" y="14" width="18" height="16" rx="4.5" fill="#fff"/>
       <rect x="34" y="14" width="18" height="10" rx="4.5" fill="#fde047"/>
       <rect x="34" y="28" width="18" height="22" rx="4.5" fill="rgba(255,255,255,.82)"/>
       <rect x="12" y="34" width="18" height="16" rx="4.5" fill="#6ee7b7"/>`),
    tracker: wrap(rbg("g_tr","#34d399","#059669","#065f46"),
      `<circle cx="30" cy="34" r="18.5" fill="rgba(255,255,255,.16)"/>
       <circle cx="30" cy="34" r="13.5" fill="none" stroke="rgba(255,255,255,.78)" stroke-width="3.6"/>
       <circle cx="30" cy="34" r="5.2" fill="#ffffff"/>
       <path d="M30 34L47 17" stroke="#fde047" stroke-width="3.4" stroke-linecap="round"/>
       <path d="M42.5 15.5l6-.5-.5 6-3.2-2.3-2.3-3.2z" fill="#fde047"/>`),
    watchlist: wrap(rbg("g_wl","#ff5c7c","#e11d48","#881337"),
      `<rect x="11" y="15" width="42" height="34" rx="10" fill="rgba(255,255,255,.18)" stroke="rgba(255,255,255,.34)" stroke-width="1.4"/>
       <path d="M27.8 24.4c0-1.6 1.7-2.6 3.1-1.8l12.2 7.6c1.3.8 1.3 2.8 0 3.6l-12.2 7.6c-1.4.8-3.1-.2-3.1-1.8V24.4z" fill="#ffffff"/>`),
    weather: wrap(rbg("g_wx","#38bdf8","#0ea5e9","#0284c7"),
      `<defs><linearGradient id="g_wx_s" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient><linearGradient id="g_wx_c" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#e0f2fe"/></linearGradient></defs>
       <circle cx="41" cy="24" r="11.5" fill="url(#g_wx_s)"/>
       <path d="M21.5 47.5h22.5a8.5 8.5 0 0 0 1.4-16.9A11.8 11.8 0 0 0 22.8 28a9.8 9.8 0 0 0-1.3 19.5z" fill="url(#g_wx_c)"/>`),
    birthday: wrap(rbg("g_bd","#fb7185","#ec4899","#be185d"),
      `<defs><linearGradient id="g_bd_r" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs>
       <path d="M32 23c-4.2 0-9.5-2.6-9.5-6.2 0-2.5 2.2-4.3 4.6-4.3 2.9 0 4.9 3.6 4.9 10.5zm0 0c4.2 0 9.5-2.6 9.5-6.2 0-2.5-2.2-4.3-4.6-4.3-2.9 0-4.9 3.6-4.9 10.5z" fill="none" stroke="url(#g_bd_r)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
       <rect x="15" y="30" width="34" height="21" rx="5.5" fill="rgba(255,255,255,.92)"/>
       <rect x="12.5" y="22.5" width="39" height="8.5" rx="3.5" fill="#ffffff"/>
       <rect x="15" y="31" width="34" height="2.2" fill="rgba(190,24,93,.12)"/>
       <rect x="29" y="22.5" width="6" height="28.5" rx="1.5" fill="url(#g_bd_r)"/>`),
    pico: wrap(rbg("g_pc","#ff4655","#7c3aed","#0f172a"),
      `<polygon points="32,11 50,21.5 50,42.5 32,53 14,42.5 14,21.5" fill="rgba(255,255,255,.14)" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/>
       <circle cx="32" cy="32" r="6.5" fill="#00f5d4"/>
       <path d="M32 11v10M32 43v10M14 21.5l8.5 5M41.5 37.5l8.5 5M50 21.5l-8.5 5M22.5 37.5L14 42.5" stroke="rgba(255,255,255,.7)" stroke-width="2" stroke-linecap="round"/>`),
    "so-thats-how": wrap(rbg("g_st","#fde047","#f59e0b","#b45309"),
      `<path d="M32 13a14 14 0 0 0-8.5 25.1c1.4 1.1 2.2 2.7 2.4 4.4h12.2c.2-1.7 1-3.3 2.4-4.4A14 14 0 0 0 32 13z" fill="#fff"/>
       <rect x="26" y="45" width="12" height="3.5" rx="1.75" fill="rgba(255,255,255,.85)"/>
       <rect x="28" y="50.5" width="8" height="3" rx="1.5" fill="rgba(255,255,255,.7)"/>`),
    project: wrap(rbg("g_pr","#60a5fa","#2563eb","#1e40af"),
      `<path d="M12 22c0-3 2.4-5.5 5.5-5.5h9l4 4h16c3.1 0 5.5 2.5 5.5 5.5v20c0 3-2.4 5.5-5.5 5.5h-29c-3.1 0-5.5-2.5-5.5-5.5V22z" fill="rgba(255,255,255,.28)"/>
       <rect x="12" y="25" width="40" height="23" rx="5.5" fill="#fff" fill-opacity=".93"/>`)
  };
  return MAP[id] || DB.icon(fallbackIcon || "note");
};

DB.wordmark = ()=>{
  const L=w=>[...w].map((c,i)=>`<span class="l" style="--i:${i}">${c}</span>`).join("");
  const dg=(to,j)=>`<span class="dg" style="--j:${j}"><i style="--to:${to}">${[0,1,2,3,4,5,6,7,8,9].map(n=>`<b>${n}</b>`).join("")}</i></span>`;
  return `<span class="wm" role="img" aria-label="Project 23"><span class="wm-w" aria-hidden="true">${L("Project")}</span><span class="wm-d" aria-hidden="true">${dg(2,0)}${dg(3,1)}</span></span>`;
};

let stageEl=null;
const stageAt=Date.now();
const firstSessionVisit = (()=>{
  try{
    sessionStorage.removeItem("p23.wipe");
    if(sessionStorage.getItem("p23.booted")==="1") return false;
    sessionStorage.setItem("p23.booted","1");
    return true;
  }catch{ return false; }
})();
function buildStage(){
  const w=document.createElement("div");
  w.className="p23stage";
  w.setAttribute("aria-hidden","true");
  const L=[..."Project"].map((c,i)=>`<span class="ps-char" style="--i:${i}">${c}</span>`).join("");
  w.innerHTML=`<div class="ps-backdrop">
    <div class="ps-mesh"></div>
    <div class="ps-halo"></div>
    <div class="ps-flare f1"></div>
    <div class="ps-flare f2"></div>
    <div class="ps-center">
      <div class="ps-rig">
        <div class="ps-wave w1"></div>
        <div class="ps-wave w2"></div>
        <div class="ps-arc a1"></div>
        <div class="ps-arc a2"></div>
        <div class="ps-arc a3"></div>
        <div class="ps-emblem">
          <div class="ps-emblem-in">
            <img class="ps-logo" src="assets/logo.png" alt="">
            <span class="ps-glint"></span>
          </div>
        </div>
      </div>
      <div class="ps-brand">
        <div class="ps-title"><span class="ps-w">${L}</span><span class="ps-num"><span class="ps-char" style="--i:7">2</span><span class="ps-char" style="--i:8">3</span></span></div>
        <div class="ps-spectrum"><i></i></div>
      </div>
    </div>
  </div>`;
  return w;
}
function mountStage(){
  if(!firstSessionVisit || stageEl || reduceMotion || DB.settings.lite) return;
  stageEl=buildStage();
  document.documentElement.appendChild(stageEl);
}
mountStage();

function dismissStage(){
  if(!stageEl || stageEl._closing) return;
  const w=stageEl;
  w._closing=true;
  stageEl=null;
  const minShow = 220;
  const wait = (reduceMotion || DB.settings.lite) ? 0 : Math.max(0, minShow - (Date.now() - stageAt));
  setTimeout(()=>{
    if(reduceMotion || DB.settings.lite){ w.remove(); return; }
    const bd = w.querySelector(".ps-backdrop"), ctr = w.querySelector(".ps-center");
    if(ctr){
      ctr.animate([
        { opacity:1, transform:"scale(1)", filter:"blur(0px)" },
        { opacity:0, transform:"scale(1.18)", filter:"blur(8px)" }
      ], { duration:220, easing:"cubic-bezier(.22,1,.36,1)", fill:"forwards" });
    }
    if(bd){
      bd.animate([
        { opacity:1, transform:"scale(1)" },
        { opacity:0, transform:"scale(1.02)" }
      ], { duration:240, delay:20, easing:"cubic-bezier(.16,1,.3,1)", fill:"forwards" }).onfinish=()=>w.remove();
    } else {
      w.remove();
    }
  }, wait);
}
function showLoader(){
  if(firstSessionVisit && !stageEl && !reduceMotion && !DB.settings.lite) mountStage();
}
function hideLoader(){
  dismissStage();
}
function finishReady(){
  dismissStage();
  if(isCurrentPageLocked() && !uid){
    lockMainVault();
    enforcePageAccess();
    return;
  }
  unlockMainVault();
  if(!readyDone){ readyDone=true; resolveReady(); }
  enforcePageAccess();
}
function resolveBaseHref(href){
  try{ return new URL(href, document.baseURI).href; }catch{ return href; }
}
function wipeOut(href){
  location.href = resolveBaseHref(href);
}
function navClick(e,a){
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.button!==0) return;
  const href=a.getAttribute("href"); if(!href) return;
  try{
    const resolved = new URL(href, document.baseURI);
    if(resolved.origin === location.origin && resolved.pathname === location.pathname && !resolved.hash){ e.preventDefault(); return; }
  }catch{}
  if(a.classList.contains("nav")){
    const r=a.getBoundingClientRect(), s=document.createElement("span"), sz=Math.max(r.width,r.height)*1.6;
    s.className="rip"; s.style.cssText=`width:${sz}px;height:${sz}px;left:${e.clientX-r.left-sz/2}px;top:${e.clientY-r.top-sz/2}px`;
    a.appendChild(s); setTimeout(()=>s.remove(),400);
  }
}
addEventListener("pageshow",e=>{
  document.querySelectorAll(".p23veil").forEach(x=>x.remove());
  if(e.persisted) document.querySelectorAll(".p23stage").forEach(x=>x.remove());
});

DB.modal = function(node, onClose){
  const ov = document.createElement("div"); ov.className="overlay";
  const box = document.createElement("div"); box.className="modal"; box.setAttribute("role","dialog"); box.setAttribute("aria-modal","true");
  box.appendChild(node); ov.appendChild(box); document.body.appendChild(ov);
  let done=false;
  const close = ()=>{
    if(done) return;
    done=true;
    document.removeEventListener("keydown",esc);
    const finish=()=>{ ov.remove(); if(onClose) onClose(); };
    if(reduceMotion || DB.settings.lite){ finish(); return; }
    ov.classList.add("closing");
    setTimeout(finish, 160);
  };
  const esc = e=>{ if(e.key==="Escape") close(); };
  document.addEventListener("keydown",esc);
  ov.addEventListener("mousedown",e=>{ if(e.target===ov) close(); });
  const f = box.querySelector("input,select,textarea,button"); if(f && !f.classList.contains("cs-native")) f.focus();
  return close;
};
DB.confirmMerge = function(kind, dupes, total){
  return new Promise(res=>{
    const n=document.createElement("div"); let answer="cancel";
    n.innerHTML=`<h2>Some ${kind} already exist</h2>
      <p>${dupes} of the ${total} ${kind} you're importing are identical to ones you already have.</p>
      <div class="hint"><b>Merge</b> skips the duplicates and adds only the new ones.<br><b>Keep both</b> adds everything, including the duplicates.</div>
      <div class="actions"><button class="left ghost" id="mgNo">Cancel import</button><button id="mgBoth">Keep both</button><button class="primary" id="mgYes">Merge</button></div>`;
    const close=DB.modal(n,()=>res(answer));
    n.querySelector("#mgYes").onclick=()=>{ answer="merge"; close(); };
    n.querySelector("#mgBoth").onclick=()=>{ answer="both"; close(); };
    n.querySelector("#mgNo").onclick=()=>{ answer="cancel"; close(); };
  });
};
DB.enhanceSelect = function(sel){
  if(sel._cs){ sel._cs.refresh(); return sel._cs; }
  const wrap=document.createElement("div"); wrap.className="cs";
  if(sel.style.width) wrap.style.width=sel.style.width;
  const btn=document.createElement("button"); btn.type="button"; btn.className="cs-btn"; btn.setAttribute("aria-haspopup","listbox"); btn.setAttribute("aria-expanded","false");
  btn.innerHTML=`<span class="lab"></span>${DB.icon("chevron")}`;
  sel.classList.add("cs-native"); sel.parentNode.insertBefore(wrap,sel); wrap.append(btn,sel);
  let list=null, idx=-1;
  const opts=()=>[...sel.options];
  const refresh=()=>{ const o=sel.options[sel.selectedIndex]; btn.querySelector(".lab").textContent=o?o.textContent:""; btn.disabled=sel.disabled; if(sel.id) btn.setAttribute("aria-label",sel.getAttribute("aria-label")||btn.textContent); };
  const close=()=>{ if(!list) return; list.remove(); list=null; wrap.classList.remove("open"); btn.setAttribute("aria-expanded","false"); document.removeEventListener("pointerdown",outside,true); removeEventListener("resize",close); document.removeEventListener("scroll",onScroll,true); };
  const outside=e=>{ if(list && !list.contains(e.target) && !wrap.contains(e.target)) close(); };
  const onScroll=e=>{ if(list && !list.contains(e.target)) close(); };
  const choose=i=>{ const o=opts()[i]; if(!o) return; sel.value=o.value; close(); refresh(); sel.dispatchEvent(new Event("input",{bubbles:true})); sel.dispatchEvent(new Event("change",{bubbles:true})); btn.focus(); };
  const mark=()=>{ [...list.children].forEach((li,i)=>li.classList.toggle("act",i===idx)); const a=list.children[idx]; if(a) a.scrollIntoView({block:"nearest"}); };
  const open=()=>{
    if(list||sel.disabled) return;
    list=document.createElement("ul"); list.className="cs-list"; list.setAttribute("role","listbox");
    opts().forEach((o,i)=>{ const li=document.createElement("li"); li.setAttribute("role","option"); li.innerHTML=`<span>${DB.esc(o.textContent)}</span>${o.selected?DB.icon("check"):""}`; if(o.selected){ li.classList.add("sel"); idx=i; } li.onclick=()=>choose(i); list.appendChild(li); });
    document.body.appendChild(list);
    const r=btn.getBoundingClientRect(), below=innerHeight-r.bottom-12, above=r.top-12, h=Math.min(list.scrollHeight+8,280);
    list.style.minWidth=r.width+"px"; list.style.left=Math.max(8,Math.min(r.left,innerWidth-Math.max(r.width,list.offsetWidth)-8))+"px";
    if(below>=h||below>=above){ list.style.top=(r.bottom+4)+"px"; list.style.maxHeight=Math.max(120,below)+"px"; } else { list.style.bottom=(innerHeight-r.top+4)+"px"; list.style.maxHeight=Math.max(120,above)+"px"; }
    wrap.classList.add("open"); btn.setAttribute("aria-expanded","true");
    document.addEventListener("pointerdown",outside,true); addEventListener("resize",close); document.addEventListener("scroll",onScroll,true); mark();
  };
  btn.onclick=()=>list?close():open();
  btn.addEventListener("keydown",e=>{
    const n=opts().length;
    if(e.key==="Escape"&&list){ e.preventDefault(); e.stopPropagation(); close(); return; }
    if(["ArrowDown","ArrowUp","Enter"," "].includes(e.key)){
      e.preventDefault(); if(!list){ open(); return; }
      if(e.key==="ArrowDown") idx=Math.min(n-1,idx+1); else if(e.key==="ArrowUp") idx=Math.max(0,idx-1); else { choose(idx); return; }
      mark();
    } else if(e.key.length===1 && !e.ctrlKey && !e.metaKey){
      const q=e.key.toLowerCase(), i=opts().findIndex((o,j)=>j>idx&&o.textContent.toLowerCase().startsWith(q)); const k=i>=0?i:opts().findIndex(o=>o.textContent.toLowerCase().startsWith(q));
      if(k>=0){ idx=k; if(list) mark(); else choose(k); }
    }
  });
  sel._cs={refresh,close}; refresh(); return sel._cs;
};

let fdb=null, auth=null, baseRef=null, uid=null;
DB.user = null; DB.profile = null; DB.syncState = "off";
let resolveReady; DB.ready = new Promise(r=>resolveReady=r);
DB.whenReady = fn=>DB.ready.then(fn);
const sleep = ms=>new Promise(r=>setTimeout(r,ms));

const shadow = {}, pending = new Set(), chain = {};
let flushTimer=null, inflight=0, errored=false;
const SYNC_LABELS = { saved:"Synced", saving:"Saving…", error:"Retrying…", off:"Offline" };
function setSync(s){
  DB.syncState = s;
  const label = SYNC_LABELS[s] || "Offline";
  document.querySelectorAll(".sync-dot").forEach(dot=>{
    dot.className = "sync-dot " + s;
    dot.title = "Cloud sync: " + label;
  });
  const meBtn = $("#meBtn");
  if(meBtn) meBtn.title = "Account · Cloud sync: " + label;
  const setPill = $("#setSyncPill");
  if(setPill){
    setPill.className = "sync-pill-set " + s;
    const t = setPill.querySelector("span");
    if(t) t.textContent = label;
  }
}
function queue(k){ if(!uid) return; pending.add(k); setSync("saving"); clearTimeout(flushTimer); flushTimer=setTimeout(flush,450); }
async function flush(){
  clearTimeout(flushTimer);
  const keys=[...pending]; pending.clear();
  await Promise.all(keys.map(k=>chain[k]=(chain[k]||Promise.resolve()).then(()=>push(k))));
  if(!pending.size && !inflight) setSync(errored?"error":"saved");
}
let slowWarned=false;
async function push(k){
  const spec = CLOUD[k]; inflight++;
  const slowT=setTimeout(()=>{ if(!slowWarned){ slowWarned=true; DB.toast("Still saving…","Your changes are kept on this device and will sync when the connection recovers.",7000); } },15000);
  try{
    if(spec.kind==="doc"){
      const ref = baseRef.collection("state").doc(spec.name), v = mem[k], j = v?JSON.stringify(v):null;
      if(shadow[k]===j) return;
      if(v) await ref.set(JSON.parse(j)); else await ref.delete();
      shadow[k]=j;
    } else if(spec.kind==="docArray"){
      const ref = baseRef.collection("state").doc(spec.name), arr = Array.isArray(mem[k]) ? mem[k] : [];
      const cleanArr = JSON.parse(JSON.stringify(arr));
      const j = JSON.stringify(cleanArr);
      if(shadow[k]===j) return;
      await ref.set({ items: cleanArr, updatedAt: Date.now() });
      shadow[k]=j;
    } else {
      const arr = mem[k]||[], prev = shadow[k]||new Map(), next = new Map(), ops = [];
      for(const it of arr){
        if(!it.id) it.id=DB.uid();
        it.id = String(it.id);
        const cleanObj = JSON.parse(JSON.stringify(it));
        const j = JSON.stringify(cleanObj);
        next.set(it.id, j);
        if(prev.get(it.id)!==j) ops.push(["s",it.id,j]);
      }
      prev.forEach((j,id)=>{ if(!next.has(id)) ops.push(["d",String(id)]); });
      if(ops.length){
        const col = baseRef.collection(spec.name);
        for(let i=0;i<ops.length;i+=400){
          const b = fdb.batch();
          ops.slice(i,i+400).forEach(([t,id,j])=> t==="s" ? b.set(col.doc(id),JSON.parse(j)) : b.delete(col.doc(id)));
          await b.commit();
        }
      }
      shadow[k]=next;
    }
    errored=false; slowWarned=false;
  }catch(e){
    errored=true; dbg("sync failed",e);
    DB.toast("Couldn't save your changes","We'll keep trying. Check your connection.",4000);
    pending.add(k); clearTimeout(flushTimer); flushTimer=setTimeout(flush,8000);
  }finally{ clearTimeout(slowT); inflight--; }
}
DB.flush = flush;
addEventListener("pagehide",()=>{ if(pending.size) flush(); });
document.addEventListener("visibilitychange",()=>{ if(document.hidden && pending.size) flush(); });

let readyDone=false, pendingCode=null, gateEl=null, gateState="", gateDismiss=null, authBusy=false;
const authWaiters=[], loginHooks=[];
Object.defineProperty(DB, "isGuest", { value: ()=>!uid, writable: false, configurable: false });
DB.onLogin = fn=>{ loginHooks.push(fn); };
const GENERIC_ERR = "Something went wrong on our end. Please try again later.";
const GOOGLE_G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

const CACHED_USER_KEY = "p23.cachedUser";
const TERMS_CACHE_KEY = "p23.termsAcceptedMap";
function isTermsCachedForUid(id){
  if(!id) return false;
  try{
    const m = JSON.parse(localStorage.getItem(TERMS_CACHE_KEY) || "{}");
    return Boolean(m && m[id] === true);
  }catch{ return false; }
}
function markTermsCachedForUid(id, val){
  if(!id) return;
  try{
    const m = JSON.parse(localStorage.getItem(TERMS_CACHE_KEY) || "{}") || {};
    if(val) m[id] = true; else delete m[id];
    localStorage.setItem(TERMS_CACHE_KEY, JSON.stringify(m));
  }catch{}
}
function toEpochMs(v){
  if(!v) return 0;
  if(typeof v === "number") return Number.isFinite(v) ? v : 0;
  if(typeof v.toMillis === "function") return v.toMillis();
  if(typeof v.seconds === "number") return v.seconds * 1000;
  const parsed = Date.parse(v);
  return Number.isFinite(parsed) ? parsed : 0;
}
function fmtLoginTime(ms){
  const n = toEpochMs(ms);
  if(!n) return "Just now";
  const d = new Date(n);
  return d.toLocaleDateString([], { month:"short", day:"numeric", year:"numeric" }) + " · " + d.toLocaleTimeString([], { hour:"numeric", minute:"2-digit" });
}
function withTimeout(promise, ms, fallbackVal = null){
  return Promise.race([
    Promise.resolve(promise).catch(()=>fallbackVal),
    new Promise(res=>setTimeout(()=>res(fallbackVal), ms))
  ]);
}

function closeGate(){ if(gateEl) gateEl.classList.add("hide"); gateDismiss=null; gateState=""; }
function cancelAuth(){ closeGate(); authWaiters.splice(0).forEach(r=>r(false)); }
function gate(state,o={}){
  if(!gateEl){
    gateEl=document.createElement("div"); gateEl.className="authgate"; document.body.appendChild(gateEl);
    gateEl.addEventListener("mousedown",e=>{ if(e.target===gateEl && gateDismiss) gateDismiss(); });
    document.addEventListener("keydown",e=>{ if(e.key==="Escape" && gateDismiss && gateEl && !gateEl.classList.contains("hide")) gateDismiss(); });
  }
  gateEl.classList.remove("hide"); gateState=state; gateDismiss=o.dismiss||null;
  const emblem=`<div class="gate-app-ic"><img src="assets/logo.png" alt=""></div>`;
  const head=`<h1>${DB.wordmark()}</h1>`, err=o.error?`<div class="gate-err">${DB.esc(o.error)}</div>`:"";
  const x=gateDismiss?`<button class="gate-x ghost iconbtn" id="gClose" aria-label="Close">${DB.icon("x")}</button>`:"";
  const foot=`<div class="gate-foot"><a href="pages/about.html">About Project 23</a><span>·</span><a href="pages/terms.html">Terms &amp; Conditions</a></div>`;
  if(state==="loading") gateEl.innerHTML=`<div class="gate-card">${head}<div class="gate-load-ring"><div class="ll"><img class="base" src="assets/logo.png" alt=""><img class="fill" src="assets/logo.png" alt=""></div></div><p class="gate-sub" style="margin-bottom:.2rem">${DB.esc(o.text||"Signing in…")}</p><div class="gate-bar"><i></i></div>${o.showRedirectFallback?`<div class="gate-pills" style="margin-top:1.15rem"><a href="#" class="gate-sec-btn" id="gForceRedirect">Popup blocked? Use Redirect Sign-In</a></div>`:""}</div>`;
  else if(state==="signin") gateEl.innerHTML=`<div class="gate-card">${x}${emblem}${head}<p class="gate-sub">${DB.esc(o.text || 'Sign in with Google to sync your Launchpad, widgets, and apps across devices.')}</p>
      <button class="gbtn" id="gSign">${GOOGLE_G}Continue with Google</button>${err}
      <div class="gate-div">or</div>
      <div class="gate-pills">
        <a href="#" class="gate-sec-btn" id="gNew">Create an account</a>
        <a href="#" class="gate-sec-btn" id="gSignRedirect">Use Redirect Sign-In (Home Screen App)</a>
      </div>${foot}</div>`;
  else if(state==="create") gateEl.innerHTML=`<div class="gate-card">${x}${emblem}${head}<p class="gate-sub">Enter your access password to create a new Project 23 account.</p>
      <label for="gPass" style="text-align:left">Access password</label>
      <input type="password" id="gPass" class="gate-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Enter access password">
      <button class="gbtn" id="gGo" style="margin-top:.85rem">${GOOGLE_G}Continue with Google</button>${err}
      <div class="gate-pills" style="margin-top:.85rem">
        <a href="#" class="gate-sec-btn" id="gGoRedirect">Continue via Redirect</a>
        <a href="#" class="gate-sec-btn" id="gBack">Back to Sign In</a>
      </div>
      <div class="gate-foot"><span>By continuing you agree to our</span><a href="pages/terms.html" target="_blank" rel="noopener">Terms</a></div></div>`;
  else if(state==="password") gateEl.innerHTML=`<div class="gate-card">${emblem}${head}<p class="gate-sub">Welcome! Enter the access password to finish creating your account.</p>
      <input type="password" id="gPass" class="gate-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Access password">${err}
      <div class="row" style="justify-content:center;margin-top:1rem"><button id="gCancel">Cancel</button><button class="primary" id="gOk">Create account</button></div></div>`;
  else gateEl.innerHTML=`<div class="gate-card">${x}${emblem}${head}<div class="gate-err" style="text-align:center">${DB.esc(o.error||GENERIC_ERR)}</div><p style="margin-top:1rem"><button id="gClose2">Close</button></p></div>`;
  const q=id=>gateEl.querySelector("#"+id), on=(id,fn)=>{ const e=q(id); if(e) e.onclick=fn; };
  on("gClose",()=>gateDismiss&&gateDismiss()); on("gClose2",()=>cancelAuth());
  on("gSign",()=>startGoogle(null, false));
  on("gSignRedirect",e=>{ e.preventDefault(); startGoogle(null, true); });
  on("gForceRedirect",e=>{ e.preventDefault(); startGoogle(pendingCode, true); });
  on("gNew",e=>{ e.preventDefault(); gate("create",{dismiss:cancelAuth}); });
  on("gBack",e=>{ e.preventDefault(); gate("signin",{dismiss:cancelAuth}); });
  const pass=q("gPass");
  if(pass){ setTimeout(()=>pass.focus(),50); pass.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); (q("gGo")||q("gOk")).click(); } }); }
  on("gGo",()=>{ const v=pass.value; if(!v){ pass.focus(); return; } startGoogle(v, false); });
  on("gGoRedirect",e=>{ e.preventDefault(); const v=pass.value; if(!v){ pass.focus(); return; } startGoogle(v, true); });
  on("gOk",()=>{ const v=pass.value; if(!v){ pass.focus(); return; } if(passResolve) passResolve(v); });
  on("gCancel",()=>{ if(passResolve) passResolve(null); });
}
let passResolve=null;
function askPassword(error){ return new Promise(res=>{ passResolve=v=>{ passResolve=null; res(v); }; gate("password",{error}); }); }

DB.requireAuth = ()=>{
  if(uid) return Promise.resolve(true);
  if(auth && auth.currentUser){
    return handleAuth(auth.currentUser).then(()=>Boolean(uid));
  }
  return new Promise(res=>{ authWaiters.push(res); if(!auth){ gate("error",{dismiss:cancelAuth}); return; } gate("signin",{dismiss:cancelAuth}); });
};

async function startGoogle(code, forceRedirect=false){
  if(!auth){ gate("error",{dismiss:cancelAuth}); return; }
  pendingCode=code||null;
  try{
    if(pendingCode){
      sessionStorage.setItem("p23.pendingCode", pendingCode);
      localStorage.setItem("p23.pendingCode", pendingCode);
    } else {
      sessionStorage.removeItem("p23.pendingCode");
      localStorage.removeItem("p23.pendingCode");
    }
  }catch{}
  const prov=new firebase.auth.GoogleAuthProvider();
  prov.setCustomParameters({prompt:"select_account"});

  if(forceRedirect){
    try{
      try{
        sessionStorage.setItem("p23.redirectPending", "1");
        localStorage.setItem("p23.redirectPending", String(Date.now()));
      }catch{}
      gate("loading",{text:"Redirecting to Google…"});
      if(firebase.auth.Auth && firebase.auth.Auth.Persistence && firebase.auth.Auth.Persistence.LOCAL){
        await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(()=>{});
      }
      await auth.signInWithRedirect(prov);
      return;
    }catch(e){
      dbg("redirect sign-in", e);
      gate(code?"create":"signin",{dismiss:cancelAuth,error:"Could not start redirect sign-in. Try 'Continue with Google' instead."});
      return;
    }
  }

  let fallbackTimer = null;
  try{
    const popPromise = auth.signInWithPopup(prov);
    gate("loading",{text:"Opening Google…", showRedirectFallback: true});
    fallbackTimer = setTimeout(()=>{
      if(gateState==="loading" && !uid){
        gate("loading",{text:"Still waiting for Google window…", showRedirectFallback: true});
      }
    }, 2800);
    const cred = await popPromise;
    clearTimeout(fallbackTimer);
    if(cred && cred.user && !uid){
      await handleAuth(cred.user);
    }
  }catch(e){
    clearTimeout(fallbackTimer);
    dbg("sign-in",e);
    if(["auth/popup-blocked","auth/operation-not-supported-in-this-environment","auth/web-storage-unsupported"].includes(e&&e.code)){
      try{
        try{
          sessionStorage.setItem("p23.redirectPending", "1");
          localStorage.setItem("p23.redirectPending", String(Date.now()));
        }catch{}
        gate("loading",{text:"Redirecting to Google…"});
        await auth.signInWithRedirect(prov);
        return;
      }catch(e2){ e=e2; dbg(e2); }
    }
    const back=code?"create":"signin";
    if(["auth/popup-closed-by-user","auth/cancelled-popup-request"].includes(e&&e.code)){
      gate(back,{
        dismiss:cancelAuth,
        error: isStandalone ? "Home Screen popup was closed or blocked by iOS. Tap 'Use Redirect Sign-In' below to sign in directly." : ""
      });
    }
    else if(e&&e.code==="auth/network-request-failed") gate(back,{dismiss:cancelAuth,error:"We couldn't reach Google. Check your connection and try again."});
    else if(e&&e.code==="auth/unauthorized-domain") gate(back,{dismiss:cancelAuth,error:"This domain isn't authorized in Firebase Auth settings yet."});
    else gate(back,{dismiss:cancelAuth,error:GENERIC_ERR});
  }
}
DB.signOut = async()=>{
  try{ localStorage.removeItem(CACHED_USER_KEY); }catch{}
  try{ await flush(); await auth.signOut(); }catch{}
  location.reload();
};

async function createAccount(user,base){
  const prof={...base, username:user.displayName || (user.email||"traveller").split("@")[0], createdAt:base.lastLoginAt, termsAccepted:false};
  let savedCode=null;
  try{
    savedCode=sessionStorage.getItem("p23.pendingCode") || localStorage.getItem("p23.pendingCode");
    sessionStorage.removeItem("p23.pendingCode");
    localStorage.removeItem("p23.pendingCode");
  }catch{}
  let code=pendingCode||savedCode, err="", tries=0; pendingCode=null;
  for(;;){
    if(code==null){ code=await askPassword(err); if(code===null) throw {code:"cancelled"}; }
    gate("loading",{text:"Creating your account…"});
    try{ await baseRef.set({...prof, inviteCode:code}); break; }
    catch(e){
      if(e&&e.code==="permission-denied"){
        if(++tries>=5){ DB.toast("Too many attempts","Please try again later.",5000); throw {code:"cancelled"}; }
        err="That password isn't right. Please try again."; code=null; continue;
      }
      throw e;
    }
  }
  baseRef.update({inviteCode:firebase.firestore.FieldValue.delete()}).catch(()=>{});
  return prof;
}

async function loadAll(user){
  uid=user.uid; DB.user=user;
  baseRef=fdb.collection("users").doc(uid);

  let cachedProf = null;
  try{
    const rawCp = localStorage.getItem(CACHED_USER_KEY);
    if(rawCp){
      const parsedCp = JSON.parse(rawCp);
      if(parsedCp && parsedCp.uid === uid) cachedProf = parsedCp;
    }
  }catch{}

  const cachedTermsOk = Boolean((cachedProf && cachedProf.termsAccepted === true) || isTermsCachedForUid(uid));
  const nowMs = Date.now();
  DB.profile = {
    uid,
    email: user.email || (cachedProf && cachedProf.email) || "",
    photoURL: user.photoURL || (cachedProf && cachedProf.photoURL) || "",
    username: (cachedProf && cachedProf.username) || user.displayName || (user.email || "Traveller").split("@")[0],
    termsAccepted: cachedTermsOk,
    lastLoginAt: (cachedProf && cachedProf.lastLoginAt) || nowMs,
    prevLoginAt: (cachedProf && cachedProf.prevLoginAt) || 0
  };

  const snap = await withTimeout(baseRef.get(), 4000, null);
  const now = firebase.firestore.FieldValue.serverTimestamp();
  const base = { uid, email:user.email||"", photoURL:user.photoURL||"", lastLoginAt:now, lastLoginMs:nowMs };
  let prof = null;
  const fromCache = Boolean(snap && snap.metadata && snap.metadata.fromCache);

  if(snap && snap.exists){
    prof = snap.data() || {};
    const prevMs = toEpochMs(prof.lastLoginMs || prof.lastLoginAt);
    let alreadyLoggedSession = false;
    try{ alreadyLoggedSession = sessionStorage.getItem("p23.loginTracked") === uid; }catch{}
    if(!alreadyLoggedSession){
      if(prevMs && Math.abs(nowMs - prevMs) > 60000) base.prevLoginAt = prevMs;
      base.loginCount = firebase.firestore.FieldValue.increment(1);
      try{ sessionStorage.setItem("p23.loginTracked", uid); }catch{}
    }
    baseRef.set(base,{merge:true}).catch(()=>{});
  } else if(snap && !snap.exists && !cachedProf){
    prof = await createAccount(user,base);
    try{ sessionStorage.setItem("p23.loginTracked", uid); }catch{}
  } else {
    prof = cachedProf || { username: DB.profile.username };
  }

  let acceptedTerms = cachedTermsOk;
  if(prof && prof.termsAccepted === true){
    acceptedTerms = true;
    markTermsCachedForUid(uid, true);
  } else if(snap && snap.exists && !fromCache && prof && prof.termsAccepted === false){
    acceptedTerms = false;
    markTermsCachedForUid(uid, false);
  } else if(snap && snap.exists && !fromCache && prof && prof.termsAccepted === undefined && !cachedTermsOk){
    acceptedTerms = false;
    baseRef.set({termsAccepted:false},{merge:true}).catch(()=>{});
  }

  const resolvedPrevLogin = toEpochMs(base.prevLoginAt || (prof && prof.prevLoginAt) || (cachedProf && cachedProf.prevLoginAt));
  const resolvedLastLogin = nowMs || toEpochMs((prof && (prof.lastLoginMs || prof.lastLoginAt)) || (cachedProf && cachedProf.lastLoginAt));
  DB.profile = {
    uid,
    email: base.email || DB.profile.email,
    photoURL: base.photoURL || DB.profile.photoURL,
    username: (prof && prof.username) || DB.profile.username || "Traveller",
    termsAccepted: acceptedTerms,
    lastLoginAt: resolvedLastLogin,
    prevLoginAt: resolvedPrevLogin
  };
  try{
    localStorage.setItem(CACHED_USER_KEY, JSON.stringify(DB.profile));
  }catch{}
  if(acceptedTerms === true || (snap && snap.exists && !fromCache && prof && prof.termsAccepted !== true)){
    syncTermsEnforcement(acceptedTerms);
  }

  if(prof && prof.pushSent && typeof prof.pushSent === "object"){
    const mergedFired = Object.assign({}, DB.get("p23.fired", {}), prof.pushSent);
    try{ localStorage.setItem("p23.fired", JSON.stringify(mergedFired)); }catch{}
  }
  if(prof && prof.settings){
    DB.settings=Object.assign({},DEFAULTS,prof.settings);
    DB.set("p23.settings",DB.settings);
    syncPageOrder();
    applyTheme(DB.settings.theme);
    applyLite();
    applyNotifStyle(DB.settings.notifStyle);
    if(navGroup) renderNav();
  }

  const [ev,td,fl,af,nt,cd,wx,hm,pc,wl,sc,scm,vt,tr]=await Promise.all([
    withTimeout(baseRef.collection("events").get(), 4000, null),
    withTimeout(baseRef.collection("todos").get(), 4000, null),
    withTimeout(baseRef.collection("flights").get(), 4000, null),
    withTimeout(baseRef.collection("state").doc("activeFlight").get(), 4000, null),
    withTimeout(baseRef.collection("notes").get(), 4000, null),
    withTimeout(baseRef.collection("state").doc("countdowns").get(), 4000, null),
    withTimeout(baseRef.collection("state").doc("weather").get(), 4000, null),
    withTimeout(baseRef.collection("state").doc("home").get(), 4000, null),
    withTimeout(baseRef.collection("pico_chats").get(), 4000, null),
    withTimeout(baseRef.collection("state").doc("watchlist").get(), 4000, null),
    withTimeout(baseRef.collection("schedule").get(), 4000, null),
    withTimeout(baseRef.collection("state").doc("scheduleMeta").get(), 4000, null),
    withTimeout(baseRef.collection("vault").get(), 4000, null),
    withTimeout(baseRef.collection("state").doc("tracker").get(), 4000, null)
  ]);
  if(tr && tr.exists && Array.isArray(tr.data()?.items)){
    try{ localStorage.setItem("p23.tracker", JSON.stringify(tr.data().items)); }catch{}
  }

  const fill=(k,qs)=>{
    if(qs && qs.docs){
      const arr=qs.docs.map(d=>d.data());
      mem[k]=arr;
      shadow[k]=new Map(arr.map(x=>[x.id,JSON.stringify(x)]));
      try{ localStorage.setItem(k,JSON.stringify(arr)); }catch{}
    } else {
      let localArr=[];
      try{ const raw=localStorage.getItem(k); if(raw) localArr=JSON.parse(raw)||[]; }catch{}
      mem[k]=Array.isArray(localArr)?localArr:[];
      if(!shadow[k]) shadow[k]=new Map();
    }
  };
  fill("p23.events",ev); fill("p23.todos",td); fill("p23.flightLog",fl); fill("p23.notes",nt);
  if(cd && cd.exists && Array.isArray(cd.data()?.items)){
    const arr = cd.data().items;
    mem["p23.countdowns"] = arr;
    shadow["p23.countdowns"] = JSON.stringify(arr);
    try{ localStorage.setItem("p23.countdowns", JSON.stringify(arr)); }catch{}
  } else if(cd && !cd.exists){
    mem["p23.countdowns"] = [];
    shadow["p23.countdowns"] = "[]";
    try{ localStorage.setItem("p23.countdowns", "[]"); }catch{}
  } else {
    let localCd = [];
    try{ const lcd = localStorage.getItem("p23.countdowns"); if(lcd) localCd = JSON.parse(lcd) || []; }catch{}
    mem["p23.countdowns"] = Array.isArray(localCd) ? localCd : [];
    if(shadow["p23.countdowns"] === undefined) shadow["p23.countdowns"] = JSON.stringify(mem["p23.countdowns"]);
  }
  if(wl && wl.exists && Array.isArray(wl.data()?.items)){
    const arr = wl.data().items.slice().sort((a,b)=>(b.addedAt||0)-(a.addedAt||0));
    mem["p23.watchlist"] = arr;
    shadow["p23.watchlist"] = JSON.stringify(arr);
    try{ localStorage.setItem("p23.watchlist", JSON.stringify(arr)); }catch{}
  } else if(wl && !wl.exists){
    mem["p23.watchlist"] = [];
    shadow["p23.watchlist"] = "[]";
    try{ localStorage.setItem("p23.watchlist", "[]"); }catch{}
  } else {
    let localWl=[];
    try{ const lw=localStorage.getItem("p23.watchlist"); if(lw) localWl=JSON.parse(lw)||[]; }catch{}
    mem["p23.watchlist"]=Array.isArray(localWl)?localWl:[];
    if(shadow["p23.watchlist"] === undefined) shadow["p23.watchlist"]=JSON.stringify(mem["p23.watchlist"]);
  }
  if(pc && pc.docs && pc.docs.length){
    fill("p23.pico_chats",pc);
    mem["p23.pico_chats"].sort((a,b)=>(b.updated||0)-(a.updated||0));
    if(prof && prof.picoChats !== undefined){
      baseRef.update({picoChats:firebase.firestore.FieldValue.delete()}).catch(()=>{});
    }
  } else if(prof && Array.isArray(prof.picoChats) && prof.picoChats.length){
    mem["p23.pico_chats"]=prof.picoChats.slice().sort((a,b)=>(b.updated||0)-(a.updated||0));
    shadow["p23.pico_chats"]=new Map();
    try{ localStorage.setItem("p23.pico_chats",JSON.stringify(mem["p23.pico_chats"])); }catch{}
    queue("p23.pico_chats");
    baseRef.update({picoChats:firebase.firestore.FieldValue.delete()}).catch(()=>{});
  } else {
    let localChats=[];
    try{ const lc=localStorage.getItem("p23.pico_chats"); if(lc) localChats=JSON.parse(lc)||[]; }catch{}
    mem["p23.pico_chats"]=Array.isArray(localChats)?localChats:[];
    shadow["p23.pico_chats"]=new Map();
    if(mem["p23.pico_chats"].length) queue("p23.pico_chats");
  }
  mem["p23.flightLog"].sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  const one=(k,d)=>{
    if(d && typeof d.exists === "boolean"){
      mem[k]=d.exists?d.data():null;
      shadow[k]=d.exists?JSON.stringify(d.data()):null;
      try{ if(mem[k]) localStorage.setItem(k, JSON.stringify(mem[k])); }catch{}
    } else {
      try{ const lv=localStorage.getItem(k); if(lv!=null) mem[k]=JSON.parse(lv); }catch{}
    }
  };
  if(sc && sc.docs && sc.docs.length){
    fill("p23.schedule",sc);
  } else {
    let localSc=[];
    try{ const ls=localStorage.getItem("p23.schedule"); if(ls) localSc=JSON.parse(ls)||[]; }catch{}
    mem["p23.schedule"]=Array.isArray(localSc)?localSc:[];
    shadow["p23.schedule"]=new Map();
    if(mem["p23.schedule"].length) queue("p23.schedule");
  }
  one("p23.activeFlight",af); one("p23.weather",wx); one("p23.home",hm);
  if(scm) one("p23.scheduleMeta",scm);
  if(vt && vt.docs){
    fill("p23.vault",vt);
    mem["p23.vault"].sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  } else {
    let localVt=[];
    try{ const lvt=localStorage.getItem("p23.vault"); if(lvt) localVt=JSON.parse(lvt)||[]; }catch{}
    mem["p23.vault"]=Array.isArray(localVt)?localVt:[];
    if(!shadow["p23.vault"]) shadow["p23.vault"]=new Map();
  }
  setSync(snap ? "saved" : "off");
  document.dispatchEvent(new CustomEvent("p23pico"));
  document.dispatchEvent(new CustomEvent("p23watchlist"));
  document.dispatchEvent(new CustomEvent("p23vault"));
  if(!baseRef._liveAttached){
    baseRef._liveAttached = true;
    baseRef.onSnapshot(docSnap=>{
      const d = docSnap && docSnap.exists ? docSnap.data() : null;
      if(d && typeof d.termsAccepted === "boolean"){
        const isLocalPending = Boolean(docSnap.metadata && (docSnap.metadata.hasPendingWrites || docSnap.metadata.fromCache));
        const liveAccepted = d.termsAccepted === true;
        if(liveAccepted || !isLocalPending){
          markTermsCachedForUid(uid, liveAccepted);
          if(DB.profile){
            DB.profile.termsAccepted = liveAccepted;
            try{ localStorage.setItem(CACHED_USER_KEY, JSON.stringify(DB.profile)); }catch{}
          }
          syncTermsEnforcement(liveAccepted);
        }
      }
      if(d && d.pushSent && typeof d.pushSent === "object"){
        const cur = DB.get("p23.fired", {});
        let changed = false;
        for(const k of Object.keys(d.pushSent)){
          if(!cur[k]){ cur[k] = d.pushSent[k]; changed = true; }
        }
        if(changed){
          try{ localStorage.setItem("p23.fired", JSON.stringify(cur)); }catch{}
        }
      }
    }, ()=>{});
    baseRef.collection("vault").onSnapshot(snap=>{
      if(pending.has("p23.vault") || inflight>0) return;
      const arr = snap.docs.map(d=>d.data()).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
      mem["p23.vault"] = arr;
      shadow["p23.vault"] = new Map(arr.map(x=>[String(x.id),JSON.stringify(x)]));
      try{ localStorage.setItem("p23.vault",JSON.stringify(arr)); }catch{}
      document.dispatchEvent(new CustomEvent("p23vault"));
    }, ()=>{});
    baseRef.collection("schedule").onSnapshot(snap=>{
      if(pending.has("p23.schedule") || inflight>0) return;
      const arr = snap.docs.map(d=>d.data());
      mem["p23.schedule"] = arr;
      shadow["p23.schedule"] = new Map(arr.map(x=>[String(x.id),JSON.stringify(x)]));
      try{ localStorage.setItem("p23.schedule",JSON.stringify(arr)); }catch{}
      document.dispatchEvent(new CustomEvent("p23schedule"));
    }, ()=>{});
    baseRef.collection("state").doc("watchlist").onSnapshot(docSnap=>{
      if(pending.has("p23.watchlist") || inflight>0) return;
      if(docSnap && docSnap.exists && Array.isArray(docSnap.data()?.items)){
        const arr = docSnap.data().items.slice().sort((a,b)=>(b.addedAt||0)-(a.addedAt||0));
        mem["p23.watchlist"] = arr;
        shadow["p23.watchlist"] = JSON.stringify(arr);
        try{ localStorage.setItem("p23.watchlist",JSON.stringify(arr)); }catch{}
        document.dispatchEvent(new CustomEvent("p23watchlist"));
      }
    }, ()=>{});
    baseRef.collection("pico_chats").onSnapshot(snap=>{
      if(pending.has("p23.pico_chats") || inflight>0) return;
      const arr = snap.docs.map(d=>d.data()).sort((a,b)=>(b.updated||0)-(a.updated||0));
      mem["p23.pico_chats"] = arr;
      shadow["p23.pico_chats"] = new Map(arr.map(x=>[String(x.id),JSON.stringify(x)]));
      try{ localStorage.setItem("p23.pico_chats",JSON.stringify(arr)); }catch{}
      document.dispatchEvent(new CustomEvent("p23pico"));
    }, ()=>{});
    baseRef.collection("state").doc("countdowns").onSnapshot(docSnap=>{
      if(pending.has("p23.countdowns") || inflight>0) return;
      if(docSnap && docSnap.exists && Array.isArray(docSnap.data()?.items)){
        const arr = docSnap.data().items;
        mem["p23.countdowns"] = arr;
        shadow["p23.countdowns"] = JSON.stringify(arr);
        try{ localStorage.setItem("p23.countdowns",JSON.stringify(arr)); }catch{}
        document.dispatchEvent(new CustomEvent("p23countdowns"));
      }
    }, ()=>{});
  }
}
async function loadWithRetry(user){
  for(let i=0;;i++){
    try{ await loadAll(user); return; }
    catch(e){
      if(e && e.code === "cancelled") throw e;
      dbg("load attempt",i,e);
      if(i<2 && ["permission-denied","unavailable","failed-precondition"].includes(e&&e.code)) await sleep(1200*(i+1));
      else throw e;
    }
  }
}
function resetSession(){ uid=null; baseRef=null; DB.user=null; DB.profile=null; }

function getCachedProfile(){
  try{
    const raw = localStorage.getItem(CACHED_USER_KEY);
    if(!raw) return null;
    const p = JSON.parse(raw);
    return p && p.uid ? p : null;
  }catch{ return null; }
}
function prewarmCloudMem(){
  for(const k of Object.keys(CLOUD)){
    if(mem[k] !== undefined) continue;
    try{
      const raw = localStorage.getItem(k);
      if(raw != null) mem[k] = JSON.parse(raw);
    }catch{}
  }
}
function snapshotPageCloud(){
  const snap = {};
  for(const k of Object.keys(CLOUD)){
    try{ snap[k] = JSON.stringify(mem[k] ?? null); }catch{ snap[k] = ""; }
  }
  return snap;
}
function hasCloudDiff(before){
  for(const k of Object.keys(CLOUD)){
    let nowStr = "";
    try{ nowStr = JSON.stringify(mem[k] ?? null); }catch{}
    if(before[k] !== nowStr) return true;
  }
  return false;
}

async function handleAuth(user){
  if(!user){
    if(gateState==="loading") closeGate();
    finishReady(); return;
  }
  if(authBusy) return; authBusy=true;
  const cachedProf = getCachedProfile();
  const canInstantBoot = Boolean(cachedProf && cachedProf.uid === user.uid && (cachedProf.termsAccepted === true || isTermsCachedForUid(user.uid)) && !readyDone);
  if(canInstantBoot){
    uid = user.uid;
    DB.user = user;
    baseRef = fdb.collection("users").doc(uid);
    DB.profile = {
      uid,
      email: user.email || cachedProf.email || "",
      photoURL: user.photoURL || cachedProf.photoURL || "",
      username: cachedProf.username || user.displayName || (user.email || "Traveller").split("@")[0],
      termsAccepted: true,
      lastLoginAt: cachedProf.lastLoginAt || Date.now(),
      prevLoginAt: cachedProf.prevLoginAt || 0
    };
    prewarmCloudMem();
    const beforeSync = snapshotPageCloud();
    stopGateGuard();
    unlockMainVault();
    afterLogin();
    closeGate();
    finishReady();
    authWaiters.splice(0).forEach(r=>r(true));
    loadWithRetry(user).then(()=>{
      authBusy = false;
      const me = $("#meBtn"); if(me) me.innerHTML = avatarHTML() + `<span class="sync-dot ${DB.syncState||"off"}" aria-hidden="true"></span>`;
      document.dispatchEvent(new CustomEvent("p23sync"));
      if(hasCloudDiff(beforeSync)){
        loginHooks.forEach(f=>{ try{ f(); }catch(e){ dbg(e); } });
      }
    }).catch(e=>{
      authBusy = false;
      dbg("Background sync warning:", e);
    });
    return;
  }
  if(readyDone && !uid) gate("loading",{text:"Loading your data…"});
  try{ await loadWithRetry(user); }
  catch(e){
    authBusy=false;
    if(e&&e.code==="cancelled"){
      resetSession();
      try{ await user.delete(); }catch{}
      try{ await auth.signOut(); }catch{}
      cancelAuth(); finishReady(); return;
    }
    dbg("Auth data load warning (continuing with local cache):", e);
    uid = user.uid;
    DB.user = user;
    if(!DB.profile){
      DB.profile = { uid:user.uid, email:user.email||"", photoURL:user.photoURL||"", username:user.displayName||"Traveller" };
    }
  }
  authBusy=false;
  const wasGuest=readyDone;
  stopGateGuard();
  unlockMainVault();
  afterLogin(); closeGate(); finishReady();
  document.dispatchEvent(new CustomEvent("p23sync"));
  if(wasGuest) loginHooks.forEach(f=>{ try{ f(); }catch(e){ dbg(e); } });
  authWaiters.splice(0).forEach(r=>r(true));
}

function initFirebase(){
  const cfg=window.FIREBASE_CONFIG;
  if(!cfg || !cfg.apiKey || /YOUR_/.test(cfg.apiKey) || !window.firebase){ dbg("Firebase is not configured or failed to load"); finishReady(); return; }
  try{
    if(!firebase.apps || !firebase.apps.length) firebase.initializeApp(cfg);
    auth=firebase.auth(); fdb=firebase.firestore();
    try{ firebase.firestore.setLogLevel("silent"); }catch{}
    if(firebase.auth.Auth && firebase.auth.Auth.Persistence && firebase.auth.Auth.Persistence.LOCAL){
      auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(()=>{});
    }
    if(!isIOS && !isStandalone){
      fdb.enablePersistence({synchronizeTabs:true}).catch(()=>{});
    }
  }catch(e){ dbg(e); finishReady(); return; }
  let redirectPending = false;
  try{
    const rp = sessionStorage.getItem("p23.redirectPending") || localStorage.getItem("p23.redirectPending");
    if(rp){
      const age = Number(rp);
      if(rp === "1" || (!isNaN(age) && Date.now() - age < 180000)) redirectPending = true;
      sessionStorage.removeItem("p23.redirectPending");
      localStorage.removeItem("p23.redirectPending");
    }
  }catch{}

  let redirectDone = false;
  if(redirectPending) gate("loading", { text: "Completing Google sign-in…" });

  let initialAuthTimer = setTimeout(()=>{
    if(!uid && !auth.currentUser){
      redirectDone = true;
      handleAuth(null);
    }
  }, redirectPending ? 8000 : 1800);

  auth.getRedirectResult().then(res=>{
    redirectDone = true;
    if(res && res.user){
      clearTimeout(initialAuthTimer);
      handleAuth(res.user);
      return;
    }
    if(auth.currentUser){
      clearTimeout(initialAuthTimer);
      handleAuth(auth.currentUser);
      return;
    }
    if(redirectPending){
      clearTimeout(initialAuthTimer);
      handleAuth(null);
      gate("signin", {
        dismiss: cancelAuth,
        error: "Your browser blocked cross-site redirect cookies. Please tap 'Continue with Google' above to sign in with the popup instead."
      });
    }
  }).catch(e=>{
    redirectDone = true;
    clearTimeout(initialAuthTimer);
    dbg("redirect result error", e);
    if(redirectPending){
      gate("signin", { dismiss: cancelAuth, error: (e && e.message) ? e.message : GENERIC_ERR });
    }
  });

  auth.onAuthStateChanged(user=>{
    if(user){
      clearTimeout(initialAuthTimer);
      handleAuth(user);
    } else if(!redirectPending || redirectDone){
      clearTimeout(initialAuthTimer);
      handleAuth(null);
    }
  });
}
Object.defineProperty(DB, "userId", { value: ()=>uid, writable: false, configurable: false });
let projectAssetsCache = null;
DB.loadProjectAssets = async function(){
  if(!uid || !fdb) return null;
  if(projectAssetsCache) return projectAssetsCache;
  try{
    const snap = await fdb.collection("config").doc("projects").get();
    if(snap && snap.exists){
      projectAssetsCache = snap.data() || {};
      return projectAssetsCache;
    }
  }catch(e){ dbg("Failed to load config/projects", e); }
  return null;
};

let actx=null, userInteracted=false;
function audioCtx(){ if(actx) return actx; const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return null; try{ actx=new AC(); }catch{} return actx; }
function unlockAudio(){
  userInteracted = true;
  const c = audioCtx();
  if(c && (c.state==="suspended" || c.state==="interrupted")) c.resume().catch(()=>{});
}
["pointerdown","keydown","touchend","click"].forEach(ev=>addEventListener(ev,unlockAudio,{passive:true}));
document.addEventListener("visibilitychange",()=>{
  if(!document.hidden) unlockAudio();
});

DB.chime = function(force){
  if(!force && !DB.settings.notifSound) return;
  const c = audioCtx();
  if(!c) return;
  const playTone = ctx=>{
    try{
      const vol = Math.max(0,Math.min(1,DB.settings.volume))*.5;
      if(vol<=0) return;
      [880,1318.5].forEach((f,i)=>{
        const t = ctx.currentTime+i*.14, o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine";
        o.frequency.value = f;
        g.gain.setValueAtTime(0,t);
        g.gain.linearRampToValueAtTime(vol,t+.02);
        g.gain.exponentialRampToValueAtTime(.0008,t+.9);
        o.connect(g).connect(ctx.destination);
        o.start(t);
        o.stop(t+1);
      });
    }catch(err){ dbg("chime err", err); }
  };
  if(c.state==="running"){
    playTone(c);
  } else if(c.state==="suspended" || c.state==="interrupted"){
    c.resume().then(()=>{
      if(c.state==="running") playTone(c);
    }).catch(()=>{});
  }
};
const audioChanged = ()=>document.dispatchEvent(new CustomEvent("p23audio"));

const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform==="MacIntel" && navigator.maxTouchPoints>1);
const isStandalone = window.navigator.standalone===true || matchMedia("(display-mode: standalone)").matches;
let swReg=null, bellBtn=null, panel=null;
function fmtNotifDate(ms){
  return new Date(ms).toLocaleDateString([], { month:"short", day:"numeric" });
}
function fmtNotifWhen(ms, hasTime=true){
  return hasTime ? `${fmtNotifDate(ms)} at ${DB.fmtTime(ms)}` : `${fmtNotifDate(ms)} · All day`;
}
function notifPageLabel(tag, url){
  if(/^ev\|/.test(tag) || (url && url.includes("calendar.html"))) return "Calendar";
  if(/^todo\|/.test(tag) || (url && url.includes("todo.html"))) return "To-Do List";
  if(/^cd\|/.test(tag) || (url && url.includes("timeUntil.html"))) return "Time Until";
  if(tag==="landing" || /^flight\|/.test(tag) || (url && url.includes("focus.html"))) return "Focus";
  if(/^bday\|/.test(tag) || (url && url.includes("birthday.html"))) return "Birthday Alert";
  if(/^goal\|/.test(tag) || (url && url.includes("goals.html"))) return "Goal Tracker";
  if(tag==="update" || /^update\|/.test(tag) || (url && url.includes("about.html"))) return "About";
  if(tag==="test" || tag==="welcome") return "Settings";
  const cur = pageById(document.body && document.body.dataset ? document.body.dataset.page : "");
  return cur ? cur.name : "Project 23";
}
function formatInAppHeader(title){
  const clean = String(title || "Project 23").replace(/\s+from\s+Project\s+23$/i, "").trim();
  return clean === "Project 23" ? "Project 23" : `${clean} from Project 23`;
}
function formatOsTitle(title){
  const clean = String(title || "Project 23").replace(/\s+from\s+Project\s+23$/i, "").trim();
  const isApple = isIOS || /Macintosh/.test(navigator.userAgent || "");
  if(isApple) return clean;
  return clean === "Project 23" ? "Project 23" : `${clean} from Project 23`;
}

function goalCurrentPeriodKey(goal, nowMs = Date.now()){
  const d = new Date(nowMs);
  const ymd = dt => `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,"0")}-${String(dt.getDate()).padStart(2,"0")}`;
  const freq = (goal && goal.freq) || "daily";
  if(freq === "daily") return ymd(d);
  if(freq === "yearly") return `yr-${d.getFullYear()}`;
  if(freq === "monthly") return `mo-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
  const sod = ms => { const x = new Date(ms); return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(); };
  const mon = ms => { const x = new Date(ms); const diff = (x.getDay()+6)%7; return new Date(x.getFullYear(), x.getMonth(), x.getDate()-diff).getTime(); };
  if(freq === "weekly") return `wk-${ymd(new Date(mon(nowMs)))}`;
  if(freq === "biweekly"){
    const a = mon(goal.anchorMs || goal.createdAt || nowMs);
    const idx = Math.floor(Math.max(0, Math.round((mon(nowMs) - a)/86400000)) / 14);
    const s = new Date(a); s.setDate(s.getDate() + idx * 14);
    return `bwk-${ymd(s)}`;
  }
  const n = Math.max(2, parseInt(goal.intervalDays, 10) || 3);
  const a = sod(goal.anchorMs || goal.createdAt || nowMs);
  const idx = Math.floor(Math.max(0, Math.round((sod(nowMs) - a)/86400000)) / n);
  const s = new Date(a); s.setDate(s.getDate() + idx * n);
  return `nd-${n}-${ymd(s)}`;
}
function goalIsDoneForPeriod(goal, nowMs = Date.now()){
  if(!goal) return false;
  const target = Math.max(1, Number(goal.target) || 1);
  const key = goalCurrentPeriodKey(goal, nowMs);
  const count = goal.history && typeof goal.history === "object" ? (Number(goal.history[key]) || 0) : 0;
  return { done: count >= target, count, target };
}

function computeUpcomingSchedule(){
  if(!uid || !DB.settings.notifyOn) return [];
  const now = Date.now(), s = DB.settings;
  const HORIZON = 7 * 86400000;
  const WINDOW = 60 * 60000;
  const schedule = [];

  if(s.notifyEvents){
    const rs = new Date(now - WINDOW - 86400000), re = new Date(now + HORIZON);
    for(const ev of DB.loadEvents()){
      const a = ev.alert; if(a==null || a<0) continue;
      for(const o of DB.occurrences(ev, rs, re)){
        const at = o.start + (ev.allDay ? 9*3600000 : 0) - a*60000;
        if(at >= now - WINDOW && at <= now + HORIZON){
          const whenLine = fmtNotifWhen(o.start, !ev.allDay) + (ev.location ? " · " + ev.location : "");
          schedule.push({
            key: "ev|" + ev.id + "|" + o.start,
            title: "Calendar",
            body: `${ev.title}\n${whenLine}`,
            url: resolveBaseHref("pages/calendar.html"),
            fireAt: at
          });
        }
      }
    }
  }
  if(s.notifyTodos){
    for(const t of DB.get("p23.todos",[])){
      if(t.done || !t.due) continue;
      const due = DB.fromInputs(t.due, t.time || "09:00"), at = due - Math.max(0,t.alert??0)*60000;
      if(at >= now - WINDOW*3 && at <= now + HORIZON){
        const whenLine = fmtNotifWhen(due, Boolean(t.time)) + (t.category ? " · " + t.category : "");
        schedule.push({
          key: "todo|" + t.id + "|" + due,
          title: "To-Do List",
          body: `${t.title}\n${whenLine}`,
          url: resolveBaseHref("pages/todo.html"),
          fireAt: at
        });
      }
    }
  }
  if(s.notifyCountdowns !== false){
    for(const c of DB.get("p23.countdowns",[])){
      if(c.notify===false || !c.target) continue;
      if(c.target >= now - WINDOW && c.target <= now + HORIZON){
        schedule.push({
          key: "cd|" + c.id + "|" + c.target,
          title: "Time Until",
          body: `${c.title}\n${fmtNotifWhen(c.target, true)}`,
          url: resolveBaseHref("pages/timeUntil.html"),
          fireAt: c.target
        });
      }
    }
  }
  if(s.notifyFlight !== false){
    const af = DB.get("p23.activeFlight", null);
    if(af && af.end && af.end >= now - WINDOW && af.end <= now + HORIZON){
      const flightLabel = af.dest ? `Focus Flight to ${af.dest}` : "Focus Flight";
      schedule.push({
        key: "flight|" + (af.id || af.start || af.end),
        title: "Focus",
        body: `${flightLabel}\n${fmtNotifWhen(af.end, true)}`,
        url: resolveBaseHref("pages/focus.html"),
        fireAt: af.end
      });
    }
  }
  if(s.notifyGoals !== false){
    const goals = DB.get("p23.tracker", []);
    if(Array.isArray(goals)){
      for(const g of goals){
        if(!g || !g.remindOn || typeof g.remindHour !== "number") continue;
        const hr = Math.max(0, Math.min(23, Math.floor(g.remindHour)));
        const baseD = new Date(now);
        for(let dayOff = 0; dayOff < 7; dayOff++){
          const fireD = new Date(baseD.getFullYear(), baseD.getMonth(), baseD.getDate() + dayOff, hr, 0, 0, 0);
          const at = fireD.getTime();
          if(at < now - WINDOW || at > now + HORIZON) continue;
          if(dayOff === 0 && goalIsDoneForPeriod(g, now).done) continue;
          const unit = g.unit ? ` ${g.unit}` : "";
          const st = dayOff === 0 ? goalIsDoneForPeriod(g, now) : { count:0, target:Math.max(1, Number(g.target)||1) };
          schedule.push({
            key: `goal|${g.id}|${DB.dayKey(fireD)}`,
            title: "Goal Tracker",
            body: `${g.title}\n${st.count} / ${st.target}${unit} — reminder to complete your goal`,
            url: resolveBaseHref("pages/goals.html"),
            fireAt: at
          });
        }
      }
    }
  }
  schedule.sort((a,b)=>a.fireAt - b.fireAt);
  return schedule.slice(0, 120);
}

const P23_VAPID_PUBLIC_KEY = window.P23_VAPID_PUBLIC_KEY || "BCarY0wiguPHp8SkHaYQAtiXktOrKOs4j8FlMBHxdwXCEcLwS3XTHmnqFP-ajKamovji8VmvS8cCiacIMGSQm08";

function urlBase64ToUint8Array(base64String){
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const out = new Uint8Array(raw.length);
  for(let i=0;i<raw.length;++i) out[i] = raw.charCodeAt(i);
  return out;
}

function getPushDeviceId(){
  let id = localStorage.getItem("p23.pushDeviceId");
  if(!id){
    id = "dev_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    localStorage.setItem("p23.pushDeviceId", id);
  }
  return id;
}

async function pullSwFiredState(){
  if(!("indexedDB" in window)) return;
  try{
    const db = await new Promise((resolve, reject)=>{
      const req = indexedDB.open("p23-bg-notif-db", 1);
      req.onupgradeneeded = ()=>{
        const d = req.result;
        if(!d.objectStoreNames.contains("state")) d.createObjectStore("state");
      };
      req.onsuccess = ()=>resolve(req.result);
      req.onerror = ()=>reject(req.error);
    });
    const stateObj = await new Promise(resolve=>{
      const tx = db.transaction("state", "readonly");
      const req = tx.objectStore("state").get("notifState");
      req.onsuccess = ()=>resolve(req.result || null);
      req.onerror = ()=>resolve(null);
    });
    if(!stateObj) return;
    if(stateObj.fired && typeof stateObj.fired === "object"){
      const cur = DB.get("p23.fired", {});
      let changed = false;
      for(const k of Object.keys(stateObj.fired)){
        if(!cur[k]){ cur[k] = stateObj.fired[k]; changed = true; }
      }
      if(changed){
        try{ localStorage.setItem("p23.fired", JSON.stringify(cur)); }catch{}
      }
    }
    if(Array.isArray(stateObj.pendingLog) && stateObj.pendingLog.length){
      const existingKeys = new Set(nlog().map(x=>x.tag));
      stateObj.pendingLog.forEach(item=>{
        if(item && item.title && (!item.key || !existingKeys.has(item.key))){
          addLog(item.title, item.body, item.key, item.url);
        }
      });
      stateObj.pendingLog = [];
      await new Promise(resolve=>{
        const tx = db.transaction("state", "readwrite");
        tx.objectStore("state").put(stateObj, "notifState");
        tx.oncomplete = ()=>resolve(true);
        tx.onerror = ()=>resolve(false);
      });
    }
  }catch(e){ dbg("pullSwFiredState", e); }
}

let pushSyncTimer = null, hasActiveWebPush = false;
async function syncPushToFirestore(reg, schedule){
  if(!uid || !baseRef) return;
  clearTimeout(pushSyncTimer);
  pushSyncTimer = setTimeout(async ()=>{
    try{
      const update = {
        pushSchedule: DB.settings.notifyOn ? schedule : [],
        pushSent: DB.get("p23.fired", {}),
        pushUpdatedAt: Date.now()
      };
      const vapid = (window.P23_VAPID_PUBLIC_KEY || P23_VAPID_PUBLIC_KEY || "").trim();
      if(DB.settings.notifyOn && vapid && "serviceWorker" in navigator && "Notification" in window && Notification.permission === "granted"){
        const readyReg = await navigator.serviceWorker.ready;
        if(readyReg && readyReg.pushManager){
          let sub = await readyReg.pushManager.getSubscription();
          if(!sub){
            sub = await readyReg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: urlBase64ToUint8Array(vapid)
            });
          }
          if(sub){
            hasActiveWebPush = true;
            const devId = getPushDeviceId();
            update.pushDevices = {
              [devId]: {
                subscription: sub.toJSON(),
                ios: isIOS,
                standalone: isStandalone,
                updatedAt: Date.now()
              }
            };
          }
        }
      }
      await baseRef.set(update, { merge: true });
    }catch(e){ dbg("syncPushToFirestore", e); }
  }, 800);
}

async function syncScheduleToSW(){
  try{
    await pullSwFiredState();
    const reg = await registerSW();
    const schedule = computeUpcomingSchedule();
    const vapid = (window.P23_VAPID_PUBLIC_KEY || P23_VAPID_PUBLIC_KEY || "").trim();
    if(reg){
      const payload = {
        type: "P23_SYNC_SCHEDULE",
        notifyOn: Boolean(uid && DB.settings.notifyOn),
        webPushActive: Boolean(hasActiveWebPush || vapid),
        schedule,
        fired: DB.get("p23.fired", {})
      };
      const target = reg.active || navigator.serviceWorker.controller;
      if(target) target.postMessage(payload);
      if(reg.periodicSync && typeof reg.periodicSync.register === "function"){
        reg.periodicSync.register("p23-notif-check", { minInterval: 15 * 60 * 1000 }).catch(()=>{});
      }
      if(reg.sync && typeof reg.sync.register === "function"){
        reg.sync.register("p23-notif-check").catch(()=>{});
      }
    }
    syncPushToFirestore(reg, schedule);
  }catch(e){ dbg("syncScheduleToSW", e); }
}

async function registerSW(){
  if(swReg || !("serviceWorker" in navigator)) return swReg;
  if(!(location.protocol==="https:" || location.hostname==="localhost" || location.hostname==="127.0.0.1")) return null;
  try{
    swReg = await navigator.serviceWorker.register(resolveBaseHref("sw.js"));
    if(navigator.serviceWorker){
      navigator.serviceWorker.addEventListener("message", ev=>{
        if(!ev.data) return;
        if(ev.data.type==="SW_UPDATED"){
          checkAppUpdate();
        } else if(ev.data.type==="P23_SW_FIRED_SYNC"){
          if(ev.data.fired && typeof ev.data.fired === "object"){
            const merged = Object.assign({}, DB.get("p23.fired", {}), ev.data.fired);
            try{ localStorage.setItem("p23.fired", JSON.stringify(merged)); }catch{}
          }
          if(Array.isArray(ev.data.newlyFired) && ev.data.newlyFired.length){
            const existingKeys = new Set(nlog().map(x=>x.tag));
            ev.data.newlyFired.forEach(item=>{
              if(item && item.title && (!item.key || !existingKeys.has(item.key))){
                addLog(item.title, item.body, item.key, item.url);
              }
            });
          }
        }
      });
      swReg.addEventListener("updatefound", ()=>{
        const inst = swReg.installing;
        if(!inst) return;
        inst.addEventListener("statechange", ()=>{
          if(inst.state==="installed" && navigator.serviceWorker.controller){
            checkAppUpdate();
          }
        });
      });
    }
    setTimeout(syncScheduleToSW, 400);
  }catch(e){ dbg(e); }
  return swReg;
}
const toastIcon = t=>t==null?"check":/^ev\|/.test(t)?"cal":/^todo\|/.test(t)?"todo":/^cd\|/.test(t)?"timer":/^goal\|/.test(t)?"target":t==="landing"||/^flight\|/.test(t)?"plane":t==="update"||/^update\|/.test(t)?"sparkle":"bell";
const notifTone = t=>t==null?"accent":/^ev\|/.test(t)?"cal":/^todo\|/.test(t)?"todo":/^cd\|/.test(t)?"timer":t==="landing"||/^flight\|/.test(t)?"flight":t==="update"||/^update\|/.test(t)?"update":"accent";
DB.toast = function(title, body, ms=6000, tag, url){
  let box = $("#toasts"); if(!box){ box=document.createElement("div"); box.id="toasts"; box.setAttribute("aria-live","polite"); document.body.appendChild(box); }
  const isUpdate = tag==="update" || /^update\|/.test(String(tag||""));
  const targetUrl = url || (isUpdate ? "pages/about.html#patchNotesSection" : "");
  const t = document.createElement("div"); t.className="toast"; t.dataset.tone=notifTone(tag); t.style.setProperty("--dur",ms+"ms");
  if(targetUrl) t.style.cursor = "pointer";
  const bodyHtml = body ? `<span class="muted">${DB.esc(body).replace(/\n/g, "<br>")}</span>` : "";
  t.innerHTML = `<span class="ti">${DB.icon(toastIcon(tag))}</span><div class="tb-copy"><b>${DB.esc(title)}</b>${bodyHtml}</div><i class="tbar"></i>`;
  box.appendChild(t);
  const kill = ()=>{ t.classList.add("out"); setTimeout(()=>t.remove(),300); };
  t.onclick = ()=>{
    kill();
    if(targetUrl) location.href = resolveBaseHref(targetUrl);
  };
  setTimeout(kill, ms);
};
DB.notif = {
  isIOS, isStandalone,
  supported:()=>"Notification" in window,
  perm:()=>"Notification" in window ? Notification.permission : "unsupported",
  on:()=>!!DB.settings.notifyOn,
  async enable(){
    DB.settings.notifyOn = true; DB.saveSettings();
    let p = this.perm();
    if(this.supported() && p==="default") p = await Notification.requestPermission();
    await registerSW();
    await syncScheduleToSW();
    if(p==="unsupported") DB.toast(isIOS&&!isStandalone?"Add to Home Screen for phone alerts":"Alerts on while this page is open",
      isIOS&&!isStandalone?"In Safari tap Share, then Add to Home Screen, and open Project 23 from there.":"This browser can't show system notifications.",7000);
    else if(p==="denied") DB.toast("Alerts on while this page is open","System notifications are blocked. iPhone: Settings, Notifications, Project 23.",8000);
    else if(p==="granted") DB.fire("Settings", `Notifications Enabled\n${fmtNotifWhen(Date.now(), true)}`, {tag:"welcome"});
    refreshBell(); renderPanel(); document.dispatchEvent(new CustomEvent("p23notif"));
    return p;
  },
  disable(){
    DB.settings.notifyOn=false; DB.saveSettings();
    syncScheduleToSW();
    refreshBell(); renderPanel(); document.dispatchEvent(new CustomEvent("p23notif"));
  }
};
const NLOG="p23.notifLog";
const nlog = ()=>DB.get(NLOG,[]);
let shown=[];
function addLog(title,body,tag,url){
  const hdr = formatInAppHeader(title);
  const open=!!(panel&&!panel.hidden), e={id:DB.uid(),title:hdr,body:body||"",tag:tag||"",url:url||"",ts:Date.now(),read:open};
  const l=nlog(); l.unshift(e); DB.set(NLOG,l.slice(0,40));
  if(open) shown.unshift({...e,u:true});
  updateBadge(); renderPanel();
}
const KNOWN_PAGE_TITLES = new Set(["Calendar","To-Do List","Time Until","Focus","Birthday Alert","Settings","About","Spending Tracker","Grade Calculator","Fashion Stylist","Vinyl Shelf","Notes","Snippet","Blocks Planner","Goal Tracker","Watchlist","Weather","PICO AI","So That's How","Projects"]);
DB.fire = async function(title, body, o={}){
  if(!DB.settings.notifyOn && !o.force) return;
  let pageTitle = o.page || title;
  let finalBody = body || "";
  const cleanTitle = String(title || "").replace(/\s+from\s+Project\s+23$/i, "").trim();
  if(!o.page && !KNOWN_PAGE_TITLES.has(cleanTitle)){
    pageTitle = notifPageLabel(o.tag || "", o.url || "");
    finalBody = finalBody ? `${title}\n${finalBody}` : String(title || "");
  } else {
    pageTitle = cleanTitle;
  }
  const inAppTitle = formatInAppHeader(pageTitle);
  const osTitle = formatOsTitle(pageTitle);
  addLog(inAppTitle, finalBody, o.tag, o.url);
  DB.toast(inAppTitle, finalBody, 7000, o.tag, o.url); DB.chime();
  if(DB.notif.perm()!=="granted") return;
  try{
    const reg = await registerSW();
    const opts = { body: finalBody, tag:o.tag, icon:"assets/icon.png", badge:"assets/icon.png", data:{url:o.url||"./index.html"} };
    if(reg && reg.showNotification) await reg.showNotification(osTitle, opts); else new Notification(osTitle, opts);
  }catch(e){ dbg(e); }
};
let checkingDue = false;
DB.checkDue = async function(){
  if(!uid || !DB.settings.notifyOn || checkingDue) return;
  checkingDue = true;
  try{
    await pullSwFiredState();
    const now = Date.now(), fired = DB.get("p23.fired",{}), s = DB.settings;
  let dirty=false;
  const once = (key,title,body,url)=>{ if(fired[key]) return; fired[key]=now; dirty=true; DB.fire(title,body,{tag:key,url}); };
  const WINDOW = 60*60000;
  if(s.notifyEvents){
    const rs = new Date(now-WINDOW-86400000), re = new Date(now+26*3600000);
    for(const ev of DB.loadEvents()){
      const a = ev.alert; if(a==null || a<0) continue;
      for(const o of DB.occurrences(ev, rs, re)){
        const at = o.start + (ev.allDay ? 9*3600000 : 0) - a*60000;
        if(at<=now && now-at<WINDOW){
          const whenLine = fmtNotifWhen(o.start, !ev.allDay) + (ev.location ? " · " + ev.location : "");
          once("ev|"+ev.id+"|"+o.start, "Calendar", `${ev.title}\n${whenLine}`, "pages/calendar.html");
        }
      }
    }
  }
  if(s.notifyTodos){
    for(const t of DB.get("p23.todos",[])){
      if(t.done || !t.due) continue;
      const due = DB.fromInputs(t.due, t.time || "09:00"), at = due - Math.max(0,t.alert??0)*60000;
      if(at<=now && now-at<WINDOW*3){
        const whenLine = fmtNotifWhen(due, Boolean(t.time)) + (t.category ? " · " + t.category : "");
        once("todo|"+t.id+"|"+due, "To-Do List", `${t.title}\n${whenLine}`, "pages/todo.html");
      }
    }
  }
  if(s.notifyCountdowns !== false){
    for(const c of DB.get("p23.countdowns",[])){
      if(c.notify===false || !c.target) continue;
      if(c.target<=now && now-c.target<WINDOW){
        once("cd|"+c.id+"|"+c.target, "Time Until", `${c.title}\n${fmtNotifWhen(c.target, true)}`, "pages/timeUntil.html");
      }
    }
  }
  if(s.notifyGoals !== false){
    const goals = DB.get("p23.tracker", []);
    if(Array.isArray(goals)){
      const nowD = new Date(now);
      const todayKey = DB.dayKey(nowD);
      for(const g of goals){
        if(!g || !g.remindOn || typeof g.remindHour !== "number") continue;
        const st = goalIsDoneForPeriod(g, now);
        if(st.done) continue;
        const hr = Math.max(0, Math.min(23, Math.floor(g.remindHour)));
        const at = new Date(nowD.getFullYear(), nowD.getMonth(), nowD.getDate(), hr, 0, 0, 0).getTime();
        if(at <= now && now - at < WINDOW){
          const unit = g.unit ? ` ${g.unit}` : "";
          once(`goal|${g.id}|${todayKey}`, "Goal Tracker", `${g.title}\n${st.count} / ${st.target}${unit} — time to complete your goal`, "pages/goals.html");
        }
      }
    }
  }
    for(const k in fired) if(now-fired[k] > 7*86400000){ delete fired[k]; dirty=true; }
    if(dirty){
      DB.set("p23.fired", fired);
      syncScheduleToSW();
    }
  }finally{
    checkingDue = false;
  }
};
const stateText = ()=>{ const p=DB.notif.perm(); if(!DB.settings.notifyOn) return p==="denied"?"Off (blocked in system settings)":"Off"; return p==="granted"?"On":"On (in-app only)"; };
function updateBadge(){ const b=$("#bellBadge"); if(!b) return; const n=nlog().filter(x=>!x.read).length; b.textContent=n>9?"9+":n; b.hidden=!n; }
function refreshBell(){
  if(bellBtn) bellBtn.classList.toggle("attn",!DB.settings.notifyOn);
  updateBadge();
  const b=$("#notifBanner"); if(b && DB.settings.notifyOn) b.remove();
  const st=$("#notifState"); if(st) st.textContent=stateText();
}
const ago = ts=>{ const m=Math.round((Date.now()-ts)/60000); if(m<1) return "Just now"; if(m<60) return m+" min ago"; const h=Math.round(m/60); if(h<24) return h+(h===1?" hour ago":" hours ago"); return new Date(ts).toLocaleDateString([],{month:"short",day:"numeric"}); };
function renderPanel(){
  if(!panel || panel.hidden) return;
  const l=shown, on=DB.settings.notifyOn, unreadCnt=l.filter(x=>x.u).length;
  panel.innerHTML=`<div class="np-head">
      <div class="np-title-wrap"><b>Notifications</b>${unreadCnt?`<span class="np-pill">${unreadCnt} new</span>`:""}</div>
      ${l.length?`<button class="np-clear" id="npClear">Clear All</button>`:""}
    </div>
    ${on?"":`<div class="np-enable">
      <span class="np-en-ic">${DB.icon("bell")}</span>
      <div class="np-en-copy"><b>Turn On Alerts</b><span>Get timely reminders for events, tasks & flights.</span></div>
      <button class="primary np-en-btn" id="npEnable">Enable</button>
    </div>`}
    <div class="np-list">${l.length?l.map(n=>`<button class="np-item ${n.u?"unread":""}" data-id="${n.id}" title="Click to clear notification">
      <span class="np-ic" data-tone="${notifTone(n.tag)}">${DB.icon(toastIcon(n.tag))}</span>
      <span class="np-body">
        <span class="np-top"><b>${DB.esc(n.title)}</b><span class="np-time">${ago(n.ts)}${n.u?'<i class="np-dot"></i>':""}</span></span>
        ${n.body?`<span class="t">${DB.esc(n.body).replace(/\n/g,"<br>")}</span>`:""}
      </span>
    </button>`).join(""):`<div class="np-empty">
      <div class="np-empty-ic">${DB.icon("bell")}</div>
      <b>All Caught Up</b>
      <span>Alerts for upcoming events, reminders, and flights will appear here.</span>
    </div>`}</div>`;
  const c=$("#npClear",panel); if(c) c.onclick=()=>{ DB.set(NLOG,[]); shown=[]; updateBadge(); renderPanel(); };
  const e=$("#npEnable",panel); if(e) e.onclick=()=>DB.notif.enable();
  panel.querySelectorAll(".np-item").forEach(b=>b.onclick=ev=>{
    ev.stopPropagation();
    const id=b.dataset.id;
    const item = shown.find(x=>x.id===id) || nlog().find(x=>x.id===id);
    const isUpdate = item && (item.tag==="update" || /^update\|/.test(String(item.tag||"")));
    const targetUrl = (item && item.url) || (isUpdate ? "pages/about.html#patchNotesSection" : "");
    DB.set(NLOG, nlog().filter(x=>x.id!==id));
    shown=shown.filter(x=>x.id!==id);
    b.classList.add("clearing");
    updateBadge();
    if(targetUrl){
      location.href = resolveBaseHref(targetUrl);
      return;
    }
    setTimeout(()=>renderPanel(), 180);
  });
}
function togglePanel(){
  const hidePanel = (immediate)=>{
    if(!panel || panel.hidden) return;
    if(immediate || reduceMotion || DB.settings.lite){ panel.classList.remove("closing"); panel.hidden=true; return; }
    if(panel.classList.contains("closing")) return;
    panel.classList.add("closing");
    setTimeout(()=>{ if(panel){ panel.classList.remove("closing"); panel.hidden=true; } }, 160);
  };
  if(!panel){
    panel=document.createElement("div"); panel.className="notifpanel"; panel.hidden=true; document.body.appendChild(panel);
    document.addEventListener("pointerdown",e=>{ if(!panel.hidden && !panel.contains(e.target) && !bellBtn.contains(e.target)) hidePanel(false); });
    document.addEventListener("keydown",e=>{ if(e.key==="Escape") hidePanel(false); });
    addEventListener("resize",()=>{ hidePanel(true); });
  }
  if(!panel.hidden && !panel.classList.contains("closing")){ hidePanel(false); return; }
  panel.classList.remove("closing");
  if(menuEl) closeMenu();
  document.querySelectorAll("#toasts .toast").forEach(t=>t.remove());
  const l=nlog(); shown=l.map(n=>({...n,u:!n.read})); DB.set(NLOG,l.map(n=>({...n,read:true})));
  const r=bellBtn.getBoundingClientRect(), w=Math.min(390,innerWidth-16);
  panel.style.top=(r.bottom+10)+"px"; panel.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))+"px"; panel.style.width=w+"px";
  const tb=$("#topbar"); if(tb) tb.classList.remove("tb-hidden");
  panel.hidden=false; renderPanel(); updateBadge();
}
function buildBanner(){
  const main=$("main"); if(!main || !uid || document.body.dataset.page!=="home" || DB.settings.notifyOn || DB.get("p23.bannerOff",false)) return;
  const d=document.createElement("section"); d.className="panel row"; d.id="notifBanner"; d.style.setProperty("--i",0);
  const needHome=isIOS&&!isStandalone;
  d.innerHTML=`<span style="color:var(--accent)">${DB.icon("bell","ic-lg")}</span><div class="grow"><b>Get alerts for events, reminders and landings</b><div class="muted">${needHome?"On iPhone, first add Project 23 to your Home Screen (Share, then Add to Home Screen), then open it from there.":"Turn on notifications so Project 23 can tell you when something is due."}</div></div><button class="primary" id="nbEnable">Enable notifications</button><button class="ghost" id="nbClose" aria-label="Dismiss">${DB.icon("plus").replace('<svg','<svg style="transform:rotate(45deg)"')}</button>`;
  main.prepend(d);
  $("#nbEnable").onclick=()=>DB.notif.enable();
  $("#nbClose").onclick=()=>{ DB.set("p23.bannerOff",true); d.remove(); };
}

function buildBackground(){
  const bg = document.createElement("div"); bg.className="bg"; bg.setAttribute("aria-hidden","true");
  bg.innerHTML = "<i></i><i></i><i></i><canvas></canvas>"; document.body.prepend(bg);
  const cv = $("canvas",bg), cx = cv.getContext("2d");
  function drawStaticStars(){
    if(DB.settings.theme!=="space" || !cx){ if(cx) cx.clearRect(0,0,cv.width,cv.height); return; }
    const r = Math.min(devicePixelRatio||1, 1.5);
    const W = cv.width = Math.round(innerWidth * r);
    const H = cv.height = Math.round(innerHeight * r);
    const count = Math.min(110, Math.floor((innerWidth * innerHeight) / 11000));
    cx.clearRect(0, 0, W, H);
    cx.fillStyle = "#fff";
    for(let i = 0; i < count; i++){
      cx.globalAlpha = 0.25 + Math.random() * 0.65;
      cx.beginPath();
      cx.arc(Math.random() * W, Math.random() * H, (Math.random() * 1.25 + 0.35) * r, 0, 6.283);
      cx.fill();
    }
    cx.globalAlpha = 1;
  }
  let rt;
  addEventListener("resize", ()=>{ clearTimeout(rt); rt = setTimeout(drawStaticStars, 240); });
  document.addEventListener("themechange", drawStaticStars);
  drawStaticStars();
}

let navGroup=null, indicator=null, menuEl=null;
const initial = ()=>((DB.profile&&DB.profile.username)||(DB.user&&DB.user.displayName)||"?").trim().charAt(0).toUpperCase();
function avatarHTML(){ const url=DB.profile&&DB.profile.photoURL; return url ? `<img src="${DB.esc(url)}" alt="" referrerpolicy="no-referrer">` : `<span>${DB.esc(initial())}</span>`; }
function moveIndicator(link){
  if(!indicator||!link){ if(indicator) indicator.style.opacity=0; return; }
  const g=navGroup.getBoundingClientRect(), r=link.getBoundingClientRect();
  indicator.style.opacity=1; indicator.style.width=r.width+"px"; indicator.style.transform=`translateX(${r.left-g.left}px)`;
  navGroup.querySelectorAll(".nav").forEach(n=>n.classList.toggle("hot", n===link));
}
const isPhone = ()=>matchMedia("(max-width:760px)").matches;
const pinLimit = ()=>5;
const pinKey = ()=>isPhone()?"pinP":"pinD";
const ID_ALIAS = {
  countdown:"timeUntil", timeUntil:"countdown",
  library:"project", project:"library",
  blocks:"planner", planner:"blocks",
  vault:"snippet", snippet:"vault",
  closet:"stylist", stylist:"closet"
};
const normPageId = id=>{
  if(DB.pages.some(p=>p.id===id)) return id;
  if(ID_ALIAS[id] && DB.pages.some(p=>p.id===ID_ALIAS[id])) return ID_ALIAS[id];
  return id;
};
const pageById = id=>DB.pages.find(p=>p.id===normPageId(id));
const FEATURED_BOTTOM_IDS = new Set(["downforce", "between-us"]);
function pinnedFor(key, lim){
  const ids=DB.pages.filter(p=>!FEATURED_BOTTOM_IDS.has(p.id)).map(p=>p.id);
  const p=DB.settings[key];
  if(!Array.isArray(p)){
    const defPins = ["calendar", "blocks", "todo", "notes", "focus"].map(normPageId).filter(id=>ids.includes(id));
    return (defPins.length >= lim ? defPins : ids).slice(0,lim);
  }
  const set=new Set(p.map(normPageId));
  return ids.filter(id=>set.has(id)).slice(0,lim);
}
function pinned(){
  return pinnedFor(pinKey(), pinLimit());
}
const canHover = ()=>matchMedia("(hover:hover) and (pointer:fine)").matches;
function renderNav(){
  if(!navGroup) return;
  const page=normPageId(document.body.dataset.page||""), pins=pinned(), cur=pageById(page), curLoose=cur&&!pins.includes(page);
  const link=p=>`<a class="nav${p.id===page?" active":""}" href="${p.href}" title="${DB.esc(p.name)}"${p.id===page?' aria-current="page"':""}>${DB.icon(p.icon)}<span>${DB.esc(p.short)}</span></a>`;
  navGroup.innerHTML=`<span class="nav-ind"></span>`+pins.map(id=>link(pageById(id))).join("")+
    `<span class="nav-sep" aria-hidden="true"></span>`+
    `<button class="nav more${curLoose?" active":""}" id="moreBtn" aria-haspopup="menu" aria-expanded="false" title="All pages" aria-label="All pages">${DB.icon(curLoose?cur.icon:"grid")}<span>${curLoose?DB.esc(cur.short):"Apps"}</span></button>`;
  indicator=$(".nav-ind",navGroup);
  const links=[...navGroup.querySelectorAll(".nav")], active=navGroup.querySelector(".nav.active");
  links.forEach(l=>{
    l.addEventListener("pointerenter",e=>{ if(e.pointerType==="mouse" && canHover()) moveIndicator(l); });
    l.addEventListener("focus",()=>{ if(canHover()) moveIndicator(l); });
  });
  navGroup._active=active; navGroup._links=links;
  navGroup.querySelectorAll("a.nav").forEach(a=>a.addEventListener("click",e=>navClick(e,a)));
  $("#moreBtn",navGroup).onclick=e=>{ e.preventDefault(); e.stopPropagation(); toggleMenu(); };
  requestAnimationFrame(()=>active?moveIndicator(active):(indicator.style.opacity=0));
}
function closeMenu(immediate){
  if(!menuEl) return;
  const el=menuEl;
  menuEl=null;
  const b=$("#moreBtn"); if(b) b.setAttribute("aria-expanded","false");
  document.removeEventListener("pointerdown",menuOutside,true);
  document.removeEventListener("keydown",menuEsc);
  if(navGroup){
    const a=navGroup._active;
    if(a) moveIndicator(a);
    else if(indicator){ indicator.style.opacity=0; if(navGroup._links) navGroup._links.forEach(n=>n.classList.remove("hot")); }
  }
  if(immediate || reduceMotion || DB.settings.lite){ el.remove(); return; }
  el.classList.add("closing");
  setTimeout(()=>el.remove(), 160);
}
const menuOutside=e=>{ if(menuEl && !menuEl.contains(e.target) && !e.target.closest("#moreBtn")) closeMenu(); };
const menuEsc=e=>{ if(e.key==="Escape") closeMenu(); };
function toggleMenu(){
  if(menuEl){ closeMenu(); return; }
  if(panel && !panel.hidden) panel.hidden=true;
  const page=normPageId(document.body.dataset.page||""), btn=$("#moreBtn"), phone=isPhone(), lim=pinLimit();
  menuEl=document.createElement("div"); menuEl.className="pagemenu"; menuEl.setAttribute("role","menu");
  let arranging=false, dragId=null;
  const regularPages=()=>DB.pages.filter(p=>!FEATURED_BOTTOM_IDS.has(p.id));
  const featuredPages=()=>{
    const df=DB.pages.find(p=>p.id==="downforce") || { id:"downforce", name:"Downforce", short:"Downforce", href:"../downforce/index.html", icon:"car", logo:"../downforce/downforce.png" };
    const bu=DB.pages.find(p=>p.id==="between-us") || { id:"between-us", name:"Between Us", short:"Between Us", href:"../between-us/index.html", icon:"users", logo:"../between-us/assets/between_us.png" };
    return [df, bu];
  };
  const curIdxInReg = regularPages().findIndex(p=>p.id===page);
  let menuPage = curIdxInReg >= 8 ? 2 : 1, pageDir = 0;

  const reorder=(fromId, toId)=>{
    if(!fromId || !toId || fromId===toId) return;
    const ids=DB.pages.map(p=>p.id);
    const fi=ids.indexOf(fromId), ti=ids.indexOf(toId);
    if(fi<0 || ti<0) return;
    ids.splice(fi,1);
    ids.splice(ti,0,fromId);
    savePageOrder(ids);
    renderNav();
    draw();
  };
  const stepMove=(id, dir)=>{
    const regIds=regularPages().map(p=>p.id);
    const i=regIds.indexOf(id), ni=i+dir;
    if(i<0 || ni<0 || ni>=regIds.length) return;
    const tmp=regIds[i]; regIds[i]=regIds[ni]; regIds[ni]=tmp;
    const featIds=featuredPages().map(p=>p.id);
    savePageOrder([...regIds, ...featIds]);
    renderNav();
    draw();
  };
  const draw=()=>{
    const pins=pinned();
    const reg=regularPages();
    const page1Items=reg.slice(0, 8);
    const page2Items=reg.slice(8, 18);
    const sliceItems = menuPage === 1 ? page1Items : page2Items;
    const baseOffset = menuPage === 1 ? 0 : 8;
    const feats = featuredPages();

    menuEl.classList.toggle("is-arranging", arranging);
    menuEl.innerHTML=`<div class="pm-head">
        <div class="pm-head-txt">
          <b>All Pages</b>
          <span>${arranging ? "Drag icons or tap arrows to rearrange" : `Pin up to ${lim} to dock`}</span>
        </div>
        <div class="pm-head-actions">
          <div class="pm-pager-btns" role="group" aria-label="Menu Page Switcher">
            <button type="button" class="pm-pg-btn ${menuPage===1?"active":""}" data-pm-page="1" aria-label="Page 1">1</button>
            <button type="button" class="pm-pg-btn ${menuPage===2?"active":""}" data-pm-page="2" aria-label="Page 2">2</button>
          </div>
          <button type="button" class="pm-edit-btn${arranging?" on":""}" id="pmArrange">${arranging?"Done":"Arrange"}</button>
        </div>
      </div>
      <div class="pm-grid pm-grid-page-${menuPage}${pageDir>0?" slide-next":pageDir<0?" slide-prev":""}">`+
      sliceItems.map((p,localIdx)=>{
        const idx = baseOffset + localIdx;
        const isPin=pins.includes(p.id), isCur=p.id===page, col=APP_COLORS[p.id]||"#8e8e93";
        return `<div class="pm-app${isCur?" cur":""}${isPin?" pinned":""}" data-id="${p.id}" draggable="true" style="--app-c:${col}">
          <div class="pm-ic-wrap">
            <a href="${p.href}" class="pm-link" role="menuitem" title="${DB.esc(p.name)}" aria-label="${DB.esc(p.name)}">
              <span class="pm-ic has-art">${DB.appIcon(p.id, p.icon, p.logo||"")}</span>
            </a>
            <button type="button" class="pm-pin${isPin?" on":""}" data-id="${p.id}" aria-pressed="${isPin}" aria-label="${isPin?"Unpin":"Pin"} ${DB.esc(p.name)}" title="${isPin?"Pinned to bar (click to unpin)":"Pin to bar"}">${DB.icon("pin2")}</button>
          </div>
          <a href="${p.href}" class="pm-name" tabindex="-1" title="${DB.esc(p.name)}">${DB.esc(p.short||p.name)}</a>
          <div class="pm-mv" aria-label="Reorder ${DB.esc(p.name)}">
            <button type="button" data-mv="-1" data-id="${p.id}" ${idx===0?"disabled":""} aria-label="Move left">${DB.icon("left")}</button>
            <button type="button" data-mv="1" data-id="${p.id}" ${idx===reg.length-1?"disabled":""} aria-label="Move right">${DB.icon("left").replace('<svg','<svg style="transform:rotate(180deg)"')}</button>
          </div>
        </div>`;
      }).join("")+
      `</div>
      <div class="pm-dots-bar" role="tablist" aria-label="Menu Pages">
        <button type="button" class="pm-dot-nav" id="pmPrevPg" ${menuPage===1?"disabled":""} aria-label="Previous Page">${DB.icon("left")}</button>
        <div class="pm-dots">
          <button type="button" class="pm-dot ${menuPage===1?"active":""}" data-pm-page="1" aria-label="Page 1"></button>
          <button type="button" class="pm-dot ${menuPage===2?"active":""}" data-pm-page="2" aria-label="Page 2"></button>
        </div>
        <button type="button" class="pm-dot-nav" id="pmNextPg" ${menuPage===2?"disabled":""} aria-label="Next Page">${DB.icon("left").replace('<svg','<svg style="transform:rotate(180deg)"')}</button>
      </div>
      <div class="pm-featured-bar">
        ${feats.map(fp=>{
          const col=APP_COLORS[fp.id]||"#ff9f0a";
          const sub=fp.id==="downforce"?"Arcade Racing":"Party Game";
          return `<a href="${fp.href}" class="pm-feat-card" style="--app-c:${col}" role="menuitem" title="${DB.esc(fp.name)}">
            <span class="pm-feat-ic">${DB.icon(fp.icon, "ic", fp.logo||"")}</span>
            <span class="pm-feat-txt">
              <b>${DB.esc(fp.name)}</b>
              <small>${DB.esc(sub)}</small>
            </span>
            <svg class="pm-feat-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>
          </a>`;
        }).join("")}
      </div>`;

    pageDir = 0;
    const switchMenuPage = target=>{
      const next = target === 2 ? 2 : 1;
      if(next === menuPage) return;
      pageDir = next > menuPage ? 1 : -1;
      menuPage = next;
      draw();
    };
    $("#pmArrange",menuEl).onclick=e=>{ e.stopPropagation(); arranging=!arranging; pageDir=0; draw(); };
    menuEl.querySelectorAll("[data-pm-page]").forEach(b=>b.onclick=e=>{
      e.stopPropagation();
      switchMenuPage(Number(b.dataset.pmPage) || 1);
    });
    const prevPgBtn = $("#pmPrevPg", menuEl);
    if(prevPgBtn) prevPgBtn.onclick = e => { e.stopPropagation(); switchMenuPage(1); };
    const nextPgBtn = $("#pmNextPg", menuEl);
    if(nextPgBtn) nextPgBtn.onclick = e => { e.stopPropagation(); switchMenuPage(2); };
    const pmGrid = $(".pm-grid", menuEl);
    if(pmGrid){
      let swX = 0, swY = 0;
      pmGrid.addEventListener("touchstart", e=>{
        if(arranging || e.touches.length !== 1) return;
        swX = e.touches[0].clientX;
        swY = e.touches[0].clientY;
      }, { passive:true });
      pmGrid.addEventListener("touchend", e=>{
        if(arranging || !swX || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - swX;
        const dy = e.changedTouches[0].clientY - swY;
        swX = 0; swY = 0;
        if(Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4){
          if(dx < 0 && menuPage === 1) switchMenuPage(2);
          else if(dx > 0 && menuPage === 2) switchMenuPage(1);
        }
      }, { passive:true });
    }

    menuEl.querySelectorAll("a.pm-link, a.pm-name, a.pm-feat-card").forEach(a=>a.addEventListener("click",e=>{
      if(arranging){ e.preventDefault(); e.stopPropagation(); return; }
      closeMenu(); navClick(e,a);
    }));
    menuEl.querySelectorAll(".pm-pin").forEach(b=>b.onclick=e=>{
      e.preventDefault(); e.stopPropagation();
      let p=pinned(); const id=b.dataset.id;
      if(p.includes(id)) p=p.filter(x=>x!==id);
      else { if(p.length>=lim){ DB.toast(`You can pin up to ${lim} pages`,"Unpin one first to make room.",3200); return; } p.push(id); }
      const set=new Set(p);
      DB.settings[pinKey()]=regularPages().map(x=>x.id).filter(x=>set.has(x));
      DB.saveSettings(); renderNav(); draw();
    });
    menuEl.querySelectorAll(".pm-mv button").forEach(b=>b.onclick=e=>{
      e.preventDefault(); e.stopPropagation();
      stepMove(b.dataset.id, +b.dataset.mv);
    });
    menuEl.querySelectorAll(".pm-app:not(.pm-spare)").forEach(card=>{
      const id=card.dataset.id;
      card.addEventListener("dragstart",e=>{
        dragId=id; card.classList.add("dragging");
        if(e.dataTransfer){ e.dataTransfer.effectAllowed="move"; try{ e.dataTransfer.setData("text/plain",id); }catch{} }
      });
      card.addEventListener("dragend",()=>{ dragId=null; card.classList.remove("dragging"); menuEl.querySelectorAll(".pm-app.drop-target").forEach(x=>x.classList.remove("drop-target")); });
      card.addEventListener("dragover",e=>{
        if(!dragId || dragId===id) return;
        e.preventDefault(); if(e.dataTransfer) e.dataTransfer.dropEffect="move";
        card.classList.add("drop-target");
      });
      card.addEventListener("dragleave",()=>card.classList.remove("drop-target"));
      card.addEventListener("drop",e=>{
        e.preventDefault(); e.stopPropagation();
        card.classList.remove("drop-target");
        const from=dragId || (e.dataTransfer && e.dataTransfer.getData("text/plain"));
        dragId=null;
        reorder(from, id);
      });
      let tTarget=null;
      card.addEventListener("touchstart",e=>{
        if(!arranging || e.target.closest("button")) return;
        dragId=id; card.classList.add("dragging");
      },{passive:true});
      card.addEventListener("touchmove",e=>{
        if(!arranging || dragId!==id) return;
        const t=e.touches[0]; if(!t) return;
        e.preventDefault();
        const el=document.elementFromPoint(t.clientX,t.clientY);
        const over=el&&el.closest&&el.closest(".pm-app");
        menuEl.querySelectorAll(".pm-app.drop-target").forEach(x=>x.classList.remove("drop-target"));
        if(over && over!==card && menuEl.contains(over)){ over.classList.add("drop-target"); tTarget=over.dataset.id; }
        else tTarget=null;
      },{passive:false});
      card.addEventListener("touchend",()=>{
        if(!arranging || dragId!==id) return;
        card.classList.remove("dragging");
        menuEl.querySelectorAll(".pm-app.drop-target").forEach(x=>x.classList.remove("drop-target"));
        const to=tTarget; tTarget=null; dragId=null;
        if(to) reorder(id, to);
      });
    });
  };
  if(phone && document.activeElement && typeof document.activeElement.blur === "function" && document.activeElement !== document.body){
    document.activeElement.blur();
  }
  draw(); document.body.appendChild(menuEl); btn.setAttribute("aria-expanded","true");
  if(btn) moveIndicator(btn);
  const w=Math.min(404,innerWidth-16);
  menuEl.style.width=w+"px";
  const navRect = navGroup ? navGroup.getBoundingClientRect() : null;
  const navTop = navRect ? navRect.top : (innerHeight - 72);
  const bot = Math.max(78, Math.min(innerHeight - 120, innerHeight - navTop + 12));
  menuEl.style.left=Math.max(8,Math.min(innerWidth/2-w/2,innerWidth-w-8))+"px";
  menuEl.style.bottom=bot+"px";
  document.addEventListener("pointerdown",menuOutside,true); document.addEventListener("keydown",menuEsc);
}
function initSysStats(){
  const timeEl = $("#sysTime"), batEl = $("#sysBat"), fillEl = $("#batFill"), pctEl = $("#batPct"), sepEl = $("#sysSep"), netEl = $("#sysNet"), wrap = $("#sysStats");
  if(!wrap) return;
  const updTime = ()=>{
    if(!timeEl) return;
    const txt = new Date().toLocaleTimeString([], { hour:"numeric", minute:"2-digit" });
    if(timeEl.textContent !== txt) timeEl.textContent = txt;
  };
  const updNet = ()=>{
    if(!netEl) return;
    netEl.hidden = navigator.onLine !== false;
  };
  updTime();
  updNet();
  setInterval(updTime, 30000);
  addEventListener("online", updNet);
  addEventListener("offline", updNet);
  if(navigator.getBattery && batEl && fillEl && pctEl){
    navigator.getBattery().then(bat=>{
      const drawBat = ()=>{
        const pct = Math.max(0, Math.min(100, Math.round(bat.level * 100)));
        batEl.hidden = false;
        if(sepEl) sepEl.hidden = false;
        fillEl.style.width = Math.max(8, pct) + "%";
        pctEl.textContent = pct + "%";
        batEl.classList.toggle("charging", !!bat.charging);
        batEl.classList.toggle("low", !bat.charging && pct <= 20);
        batEl.title = `Battery: ${pct}%${bat.charging ? " (Charging)" : ""}`;
      };
      drawBat();
      bat.addEventListener("levelchange", drawBat);
      bat.addEventListener("chargingchange", drawBat);
    }).catch(()=>{});
  }
}
function buildHeader(){
  const bar=$("#topbar") || Object.assign(document.createElement("header"),{id:"topbar"});
  bar.className="topbar";
  bar.innerHTML = `
    <span class="tb-spot"></span>
    <a class="logo" href="index.html" aria-label="Project 23 home">${DB.wordmark()}</a>
    <div class="tb-actions">
      <div class="sys-stats" id="sysStats" aria-label="System status">
        <span class="sys-net" id="sysNet" hidden>Offline</span>
        <span class="sys-bat" id="sysBat" hidden title="Battery level">
          <span class="bat-ic"><span class="bat-fill" id="batFill" style="width:100%"></span></span>
          <svg class="bat-bolt" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>
          <span class="bat-pct" id="batPct"></span>
        </span>
        <span class="sys-sep" id="sysSep" hidden></span>
        <span class="sys-time" id="sysTime"></span>
      </div>
      <button class="iconbtn" id="bellBtn" title="Notifications" aria-label="Notifications">${DB.icon("bell")}<span class="badge" id="bellBadge" hidden>0</span></button>
      <button class="iconbtn" id="gearBtn" title="Settings (⌘, / Ctrl+,)" aria-label="Settings">${DB.icon("gear")}</button>
      <button class="avatar" id="meBtn" title="Account and settings" aria-label="Account and settings"><span>·</span><span class="sync-dot off" aria-hidden="true"></span></button>
      <button class="primary" id="signBtn">Sign in</button>
    </div>`;
  bar.classList.toggle("guest",!uid);
  if(!bar.parentNode) document.body.prepend(bar);
  if(document.body.dataset.public) document.body.classList.add("public");
  navGroup = document.querySelector("body > .navgroup");
  if(!navGroup){
    navGroup = document.createElement("nav");
    navGroup.className = "navgroup";
    navGroup.setAttribute("aria-label", "Main");
    document.body.appendChild(navGroup);
  }
  bellBtn=$("#bellBtn"); renderNav();
  if(!document.getElementById("p23MobileNavFix")){
    const mst = document.createElement("style");
    mst.id = "p23MobileNavFix";
    mst.textContent = `@media (max-width:760px){
      .navgroup{animation:none!important;opacity:1;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .2s cubic-bezier(.22,1,.36,1),opacity .16s ease!important;will-change:transform,opacity}
      .navgroup .nav{touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
      .pagemenu{max-height:min(74dvh,520px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:manipulation}
      html.p23-kb-open .navgroup{transform:translateX(-50%) translateY(135%)!important;opacity:0!important;pointer-events:none!important}
      html.p23-kb-open .pico-fab{transform:translateY(140%)!important;opacity:0!important;pointer-events:none!important}
      html.p23-kb-open .pagemenu{display:none!important}
    }`;
    (document.head || document.documentElement).appendChild(mst);
  }
  navGroup.addEventListener("pointerleave",e=>{ if(e.pointerType!=="mouse" || !canHover()) return; const a=navGroup._active; if(a) moveIndicator(a); else { indicator.style.opacity=0; navGroup._links.forEach(n=>n.classList.remove("hot")); } });
  navGroup.addEventListener("focusout",()=>{ if(!canHover()) return; const a=navGroup._active; if(a) moveIndicator(a); });
  const place=()=>{ if(document.documentElement.classList.contains("p23-kb-open")) return; setTimeout(()=>navGroup._active?moveIndicator(navGroup._active):(indicator.style.opacity=0),30); };
  let pt; addEventListener("resize",()=>{ clearTimeout(pt); pt=setTimeout(place,120); }); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(place); setTimeout(place,500);

  const mq=matchMedia("(max-width:760px)");
  const dock=()=>{ closeMenu(true); renderNav(); };
  mq.addEventListener("change",dock);

  const isEditable = el=>{
    if(!el || el.nodeType!==1) return false;
    if(el.isContentEditable) return true;
    const tag = el.tagName;
    if(tag==="TEXTAREA" || tag==="SELECT") return true;
    if(tag==="INPUT"){
      const t = (el.type||"text").toLowerCase();
      return !["checkbox","radio","range","color","file","button","submit","reset","image","hidden"].includes(t);
    }
    return false;
  };
  let kbTimer=null, kbMaxH=window.innerHeight;
  const setKbOpen = on=>{
    const next = Boolean(on && isPhone());
    const was = document.documentElement.classList.contains("p23-kb-open");
    if(next === was) return;
    document.documentElement.classList.toggle("p23-kb-open", next);
    if(next){
      closeMenu();
      if(panel && !panel.hidden) panel.hidden = true;
    } else {
      place();
    }
  };
  document.addEventListener("focusin",e=>{
    if(!isPhone()) return;
    if(isEditable(e.target)){
      clearTimeout(kbTimer);
      setKbOpen(true);
    }
  }, true);
  document.addEventListener("focusout",()=>{
    if(!isPhone()) return;
    clearTimeout(kbTimer);
    kbTimer = setTimeout(()=>{
      const vv = window.visualViewport;
      const vvShrunk = vv ? (vv.height < kbMaxH * 0.78) : false;
      if(!isEditable(document.activeElement) && !vvShrunk) setKbOpen(false);
    }, 150);
  }, true);
  if(window.visualViewport){
    const onVvResize = ()=>{
      if(!isPhone()){ setKbOpen(false); return; }
      const vh = window.visualViewport.height;
      if(vh > kbMaxH) kbMaxH = vh;
      const shrunk = vh < kbMaxH * 0.78;
      if(shrunk){
        clearTimeout(kbTimer);
        setKbOpen(true);
      } else if(!isEditable(document.activeElement)){
        clearTimeout(kbTimer);
        kbTimer = setTimeout(()=>setKbOpen(false), 120);
      }
    };
    window.visualViewport.addEventListener("resize", onVvResize);
    addEventListener("orientationchange", ()=>{ kbMaxH = Math.max(window.innerHeight, window.innerWidth); setKbOpen(false); });
  }

  const spot=$(".tb-spot",bar); let sx=0,sy=0,sraf=0;
  if(!reduceMotion && matchMedia("(hover:hover)").matches){
    bar.addEventListener("pointermove",e=>{ const r=bar.getBoundingClientRect(); sx=e.clientX-r.left; sy=e.clientY-r.top; if(!sraf) sraf=requestAnimationFrame(()=>{ spot.style.transform=`translate3d(${sx}px,${sy}px,0)`; sraf=0; }); },{passive:true});
  }
  if(!document.getElementById("p23HeaderScrollStyle")){
    const hst = document.createElement("style");
    hst.id = "p23HeaderScrollStyle";
    hst.textContent = `#topbar.topbar.tb-ready{animation:none!important;transform:translate3d(0,0,0) scale(1);opacity:1;transform-origin:top center;transition:transform .42s cubic-bezier(.22,1,.36,1),opacity .28s cubic-bezier(.22,1,.36,1),padding .25s ease,box-shadow .25s ease,background-color .25s ease;will-change:transform,opacity}#topbar.topbar.tb-ready.tb-hidden{transform:translate3d(0,calc(-100% - 18px),0) scale(.97);opacity:0;pointer-events:none;transition:transform .34s cubic-bezier(.4,0,.2,1),opacity .22s cubic-bezier(.4,0,.2,1),padding .25s ease,box-shadow .25s ease,background-color .25s ease}@media (prefers-reduced-motion:reduce){#topbar.topbar.tb-ready,#topbar.topbar.tb-ready.tb-hidden{transform:none;transition:opacity .18s ease}}`;
    (document.head || document.documentElement).appendChild(hst);
  }
  const markHeaderReady = ()=>{ if(!bar.classList.contains("tb-ready")) bar.classList.add("tb-ready"); };
  bar.addEventListener("animationend", e=>{ if(e.target === bar) markHeaderReady(); }, {once:true});
  setTimeout(markHeaderReady, 760);
  const setHeaderHidden = hidden=>{
    if(hidden){
      if(!bar.classList.contains("tb-ready")){ bar.classList.add("tb-ready"); void bar.offsetHeight; }
      bar.classList.add("tb-hidden");
    } else {
      bar.classList.remove("tb-hidden");
    }
  };
  bar.addEventListener("focusin", ()=>setHeaderHidden(false));
  let st=0, lastScrollY=Math.max(0, window.scrollY || 0), scrollAcc=0;
  addEventListener("scroll",()=>{
    if(st) return;
    st=requestAnimationFrame(()=>{
      const maxScroll = Math.max(0, (document.documentElement.scrollHeight || 0) - window.innerHeight);
      const y = Math.min(maxScroll, Math.max(0, window.scrollY || 0));
      bar.classList.toggle("scrolled", y > 10);
      const panelOpen = Boolean(panel && !panel.hidden);
      const modalOpen = Boolean(document.querySelector(".overlay"));
      const focusedInside = Boolean(document.activeElement && bar.contains(document.activeElement));
      const delta = y - lastScrollY;
      lastScrollY = y;
      if(y <= 48 || panelOpen || modalOpen || focusedInside){
        setHeaderHidden(false);
        scrollAcc = 0;
      } else if(Math.abs(delta) >= 0.5 && !(maxScroll > 120 && y >= maxScroll - 4 && delta < 0)){
        if((delta > 0 && scrollAcc < 0) || (delta < 0 && scrollAcc > 0)) scrollAcc = 0;
        scrollAcc += delta;
        if(scrollAcc >= 28 && y > 72){
          setHeaderHidden(true);
          scrollAcc = 0;
        } else if(scrollAcc <= -14){
          setHeaderHidden(false);
          scrollAcc = 0;
        }
      }
      st=0;
    });
  },{passive:true});

  const logo=$(".logo",bar);
  logo.addEventListener("click",e=>navClick(e,logo));
  bellBtn.onclick = togglePanel;
  $("#gearBtn").onclick = ()=>openSettings("appearance"); $("#meBtn").onclick = ()=>openSettings("account"); $("#signBtn").onclick = ()=>DB.requireAuth();
  initSysStats();
  setSync(DB.syncState || "off");
  refreshBell();
  setTimeout(()=>document.documentElement.classList.add("rolled"),2400);
}

function openSettings(initialTab="appearance"){
  const startTab = (typeof initialTab==="string" && ["account","appearance","notifications","sound","location"].includes(initialTab)) ? initialTab : "appearance";
  if(!uid){ DB.requireAuth().then(ok=>{ if(ok) openSettings(startTab); }); return; }
  const el=document.createElement("div"); el.className="apple-settings";
  const sw=(id,ic,tone,label,sub,on)=>`<div class="setrow"><div class="setrow-l"><span class="set-ic" data-tone="${tone}">${DB.icon(ic)}</span><div><b>${label}</b><div class="muted">${sub}</div></div></div><button class="switch" id="${id}" role="switch" aria-checked="${on}" aria-label="${label}"></button></div>`;
  const nOn=DB.settings.notifyOn, nStyle=DB.settings.notifStyle==="classic"?"classic":"glass";
  const curSync = DB.syncState || "off";
  const curSyncLbl = SYNC_LABELS[curSync] || "Offline";
  el.innerHTML=`<div class="set-grabber" aria-hidden="true"></div>
    <div class="set-head">
      <div><h2>Settings</h2><p class="set-sub">Project 23 preferences</p></div>
      <button type="button" class="iconbtn set-x" id="setClose" aria-label="Close settings">${DB.icon("x")}</button>
    </div>
    <div class="set-layout">
      <nav class="set-nav" role="tablist" aria-label="Settings sections">
        <button type="button" class="set-tab active" role="tab" aria-selected="true" data-tab="account">
          <span class="set-ic" data-tone="blue">${DB.icon("user")}</span>
          <span class="set-tab-meta"><b>Account</b><span>Profile & sync</span></span>
        </button>
        <button type="button" class="set-tab" role="tab" aria-selected="false" data-tab="appearance">
          <span class="set-ic" data-tone="purple">${DB.icon("sparkle")}</span>
          <span class="set-tab-meta"><b>Appearance</b><span>Themes & motion</span></span>
        </button>
        <button type="button" class="set-tab" role="tab" aria-selected="false" data-tab="notifications">
          <span class="set-ic" data-tone="red">${DB.icon("bell")}</span>
          <span class="set-tab-meta"><b>Notifications</b><span>Style & alerts</span></span>
        </button>
        <button type="button" class="set-tab" role="tab" aria-selected="false" data-tab="sound">
          <span class="set-ic" data-tone="pink">${DB.icon("volume")}</span>
          <span class="set-tab-meta"><b>Sound</b><span>Audio & chimes</span></span>
        </button>
        <button type="button" class="set-tab" role="tab" aria-selected="false" data-tab="location">
          <span class="set-ic" data-tone="teal">${DB.icon("pin")}</span>
          <span class="set-tab-meta"><b>Location</b><span>Weather & cities</span></span>
        </button>
      </nav>
      <div class="set-scroll">
        <div class="set-pane active" data-pane="account" role="tabpanel">
          <h3 class="set-pane-title">Account & Sync</h3>
          <div class="ios-group acct-group">
            <div class="acct">
              <div class="avatar">${avatarHTML()}</div>
              <div class="who">
                <div class="acct-name-row"><b id="uDispName">${DB.esc(DB.profile.username)}</b><span class="acct-badge">Google</span></div>
                <div class="muted acct-email">${DB.esc(DB.profile.email)}</div>
              </div>
              <button class="danger acct-out" id="uOut">Sign Out</button>
            </div>
            <div class="setrow acct-edit-row">
              <label for="uName" class="set-lbl">Display Name</label>
              <div class="acct-input-wrap"><input id="uName" maxlength="30" value="${DB.esc(DB.profile.username)}" placeholder="Your name"><button id="uSave" class="primary">Save</button></div>
            </div>
            <div class="setrow">
              <div><b>Cloud Sync</b><div class="muted">Live status indicator is shown on your profile icon</div></div>
              <span class="sync-pill-set ${curSync}" id="setSyncPill"><i></i><span>${curSyncLbl}</span></span>
            </div>
            <div class="setrow">
              <div><b>Last Login</b><div class="muted">${DB.esc(fmtLoginTime(DB.profile.prevLoginAt || DB.profile.lastLoginAt))}</div></div>
              <span class="muted" style="font-size:.76rem;white-space:nowrap;">${DB.profile.prevLoginAt ? "Previous session" : "Current session"}</span>
            </div>
            <div class="setrow">
              <div><b>User ID</b><div class="copy" id="uid">${DB.esc(uid)}</div></div>
              <button id="uCopy" class="set-pill-btn">Copy</button>
            </div>
          </div>
        </div>
        <div class="set-pane" data-pane="appearance" role="tabpanel">
          <h3 class="set-pane-title">Appearance</h3>
          <div class="themes" role="group" aria-label="Theme">
            ${THEME_OPTIONS.map(([t,label,desc])=>`<button type="button" class="theme" data-pick="${t}" aria-pressed="${DB.settings.theme===t}">
              <div class="prev ${t}"><span class="prev-win" aria-hidden="true"><i></i><i></i><i></i></span><span class="prev-card" aria-hidden="true"></span><span class="theme-chk">${DB.icon("check")}</span></div>
              <div class="theme-meta"><b>${label}</b><span>${desc}</span></div>
            </button>`).join("")}
          </div>
          <div class="ios-group">
            ${sw("swLite","sparkle","purple","Reduce Motion","Smoother performance and lower power usage",DB.settings.lite)}
          </div>
        </div>
        <div class="set-pane" data-pane="notifications" role="tabpanel">
          <h3 class="set-pane-title">Notifications</h3>
          <div class="nstyles" role="group" aria-label="Notification style">
            <button type="button" class="nstyle" data-nstyle="glass" aria-pressed="${nStyle==="glass"}">
              <div class="nprev glass">
                <div class="np-mini"><i class="np-m-ic"></i><div class="np-m-lines"><b></b><span></span></div></div>
                <span class="theme-chk">${DB.icon("check")}</span>
              </div>
              <div class="theme-meta"><b>Glassmorphism</b><span>Frosted translucent blur</span></div>
            </button>
            <button type="button" class="nstyle" data-nstyle="classic" aria-pressed="${nStyle==="classic"}">
              <div class="nprev classic">
                <div class="np-mini"><i class="np-m-ic"></i><div class="np-m-lines"><b></b><span></span></div><u class="np-m-bar"></u></div>
                <span class="theme-chk">${DB.icon("check")}</span>
              </div>
              <div class="theme-meta"><b>Classic</b><span>Solid high-contrast banner</span></div>
            </button>
          </div>
          <div class="ios-group">
            <div class="setrow">
              <div class="setrow-l"><span class="set-ic" data-tone="red">${DB.icon("bell")}</span><div><b>Status: <span id="notifState"></span></b><div class="muted">Alerts appear while Project 23 is open or in the background.</div></div></div>
              <div class="btnrow"><button class="primary" id="setToggle">${nOn?"Disable":"Enable"}</button><button id="setTest" class="set-pill-btn">Test</button></div>
            </div>
            <div id="nSubs" class="${nOn?"":"dim"}">
              ${sw("swEv","cal","orange","Calendar Events","Alert when an event is about to start",DB.settings.notifyEvents)}
              ${sw("swTd","todo","blue","To-Do Reminders","Alert when a scheduled task is due",DB.settings.notifyTodos)}
              ${sw("swCd","timer","pink","Time Until Countdowns","Alert when a countdown milestone arrives",DB.settings.notifyCountdowns)}
              ${sw("swFl","plane","indigo","Focus Landing","Alert when your focus flight lands",DB.settings.notifyFlight)}
              ${sw("swGl","target","green","Goal Reminders","Remind you at your chosen hour if a goal isn't done yet",DB.settings.notifyGoals!==false)}
            </div>
          </div>
        </div>
        <div class="set-pane" data-pane="sound" role="tabpanel">
          <h3 class="set-pane-title">Sound & Haptics</h3>
          <div class="ios-group">
            <div class="volrow"><span class="set-ic" data-tone="pink">${DB.icon("volume")}</span><input type="range" id="vol" min="0" max="100" step="5" value="${Math.round(DB.settings.volume*100)}" style="--val:${Math.round(DB.settings.volume*100)}%" aria-label="Volume"><output id="volOut">${Math.round(DB.settings.volume*100)}%</output></div>
            ${sw("swSnd","plane","teal","Cabin & Flight Audio","Engine hum and cabin chimes during a Focus flight",DB.settings.sound)}
            ${sw("swNs","bell","green","Notification Chime","Play a gentle chime when an alert arrives",DB.settings.notifSound)}
          </div>
        </div>
        <div class="set-pane" data-pane="location" role="tabpanel">
          <h3 class="set-pane-title">Location & Weather</h3>
          <div class="ios-group">
            <div class="setrow">
              <div class="setrow-l"><span class="set-ic" data-tone="teal">${DB.icon("thermo")}</span><div><b>Temperature Units</b><div class="muted">Used across Weather page and Home widgets</div></div></div>
              <div class="set-seg" id="wxSetUnits" role="group" aria-label="Temperature units">
                <button type="button" data-wxu="metric">°C</button>
                <button type="button" data-wxu="imperial">°F</button>
              </div>
            </div>
            <div class="setrow">
              <div class="setrow-l"><span class="set-ic" data-tone="blue">${DB.icon("locate")}</span><div><b>Current Location</b><div class="muted" id="wxGeoNote">Use GPS to detect your city automatically</div></div></div>
              <button type="button" class="primary" id="wxUseHereBtn" style="height:34px;padding:0 .85rem;font-size:.78rem;">Use Location</button>
            </div>
          </div>
          <div class="ios-group" style="margin-top:.75rem;padding:.8rem .9rem;display:flex;flex-direction:column;gap:.6rem;">
            <b style="font-size:.84rem;">Add a City</b>
            <div class="set-loc-search">
              <input type="search" id="wxSetSearch" placeholder="Search city or airport…" autocomplete="off" style="width:100%;">
              <div class="set-loc-res" id="wxSetRes" hidden></div>
            </div>
            <div class="set-loc-list" id="wxSetList"></div>
          </div>
        </div>
      </div>
    </div>
    <div class="set-foot"><button class="primary" id="setDone">Done</button></div>`;
  if(!document.getElementById("p23SettingsBlurStyle")){
    const sbs = document.createElement("style");
    sbs.id = "p23SettingsBlurStyle";
    sbs.textContent = `.overlay.settings-overlay{backdrop-filter:blur(20px) saturate(160%)!important;-webkit-backdrop-filter:blur(20px) saturate(160%)!important;background:rgba(4,6,14,.6)!important}[data-theme="light"] .overlay.settings-overlay{background:rgba(16,20,34,.38)!important}`;
    (document.head || document.documentElement).appendChild(sbs);
  }
  const close=DB.modal(el, ()=>{ settingsCloseRef = null; });
  settingsCloseRef = close;
  if(el.parentElement){
    el.parentElement.classList.add("settings-modal");
    if(el.parentElement.parentElement) el.parentElement.parentElement.classList.add("settings-overlay");
  }
  refreshBell();
  const activateTab = target=>{
    el.querySelectorAll(".set-tab").forEach(t=>{
      const on = t.dataset.tab === target;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", String(on));
    });
    el.querySelectorAll(".set-pane").forEach(p=>{
      p.classList.toggle("active", p.dataset.pane === target);
    });
    const sc = $(".set-scroll", el);
    if(sc) sc.scrollTop = 0;
  };
  el.querySelectorAll(".set-tab").forEach(tab=>{
    tab.onclick = ()=>activateTab(tab.dataset.tab);
  });
  activateTab(startTab);
  el.querySelectorAll(".theme").forEach(b=>b.onclick=()=>{ DB.setTheme(b.dataset.pick); });
  el.querySelectorAll(".nstyle").forEach(b=>b.onclick=()=>{
    const st=b.dataset.nstyle;
    DB.setNotifStyle(st);
    DB.toast(st==="glass"?"Glassmorphism Notifications":"Classic Notifications","Your notification style has been updated.",3200,"test");
  });
  const bind=(id,key,after)=>{ const b=$("#"+id,el); b.onclick=()=>{ DB.settings[key]=!DB.settings[key]; b.setAttribute("aria-checked",DB.settings[key]); DB.saveSettings(); if(after) after(); }; };
  bind("swEv","notifyEvents"); bind("swTd","notifyTodos"); bind("swCd","notifyCountdowns"); bind("swFl","notifyFlight"); bind("swGl","notifyGoals",()=>syncScheduleToSW());
  bind("swLite","lite",()=>{ applyLite(); document.dispatchEvent(new CustomEvent("p23lite")); });
  bind("swSnd","sound",audioChanged); bind("swNs","notifSound");
  const vol=$("#vol",el), out=$("#volOut",el);
  vol.oninput=()=>{ vol.style.setProperty("--val", vol.value+"%"); DB.settings.volume=vol.value/100; out.textContent=vol.value+"%"; DB.saveSettings(); audioChanged(); };
  vol.onchange=()=>DB.chime(true);
  const syncNotifUI=()=>{ $("#setToggle",el).textContent=DB.settings.notifyOn?"Disable":"Enable"; $("#nSubs",el).classList.toggle("dim",!DB.settings.notifyOn); refreshBell(); };
  $("#setToggle",el).onclick=async()=>{ if(DB.settings.notifyOn) DB.notif.disable(); else await DB.notif.enable(); syncNotifUI(); };
  $("#setTest",el).onclick=()=>DB.fire("Settings",`Test Notification\n${fmtNotifWhen(Date.now(), true)}`,{tag:"test",force:true});
  $("#uSave",el).onclick=async()=>{ const v=$("#uName",el).value.trim(); if(!v) return; DB.profile.username=v; const dn=$("#uDispName",el); if(dn) dn.textContent=v; const me=$("#meBtn"); if(me) me.innerHTML=avatarHTML() + `<span class="sync-dot ${DB.syncState||"off"}" aria-hidden="true"></span>`; try{ await baseRef.set({username:v},{merge:true}); DB.toast("Username saved",v,2500); }catch(e){ dbg(e); DB.toast("Couldn't save your username","Please try again.",3000); } };
  $("#uCopy",el).onclick=()=>{ navigator.clipboard&&navigator.clipboard.writeText(uid); DB.toast("User ID copied","",2000); };
  $("#uOut",el).onclick=()=>DB.signOut();

  if(!document.getElementById("p23LocSetStyle")){
    const lst = document.createElement("style");
    lst.id = "p23LocSetStyle";
    lst.textContent = `
      .set-seg{display:inline-flex;padding:2px;border-radius:999px;background:color-mix(in srgb,var(--text) 8%,var(--card-solid));border:1px solid var(--line);gap:2px;}
      .set-seg button{height:28px;min-height:28px;padding:0 .72rem;border-radius:999px;border:0;background:transparent;color:var(--muted);font-family:var(--mono);font-size:.76rem;font-weight:700;cursor:pointer;transition:background-color .16s,color .16s;}
      .set-seg button.on{background:linear-gradient(135deg,var(--accent),var(--accent2));color:var(--on-accent,#fff);}
      .set-loc-search{position:relative;}
      .set-loc-res{margin-top:.38rem;border-radius:13px;background:var(--card-solid);border:1px solid var(--line);overflow:hidden;max-height:190px;overflow-y:auto;}
      .set-loc-res[hidden]{display:none!important;}
      .set-loc-res button{width:100%;display:flex;align-items:center;justify-content:space-between;gap:.5rem;padding:.52rem .75rem;border:0;border-bottom:1px solid var(--line);background:transparent;color:var(--text);font-size:.82rem;cursor:pointer;text-align:left;}
      .set-loc-res button:last-child{border-bottom:0;}
      .set-loc-res button:hover:not(:disabled){background:color-mix(in srgb,var(--accent) 14%,transparent);transform:none;}
      .set-loc-list{display:flex;flex-direction:column;gap:.38rem;}
      .set-loc-item{display:flex;align-items:center;justify-content:space-between;gap:.55rem;padding:.5rem .68rem;border-radius:13px;background:color-mix(in srgb,var(--text) 4.5%,var(--card-solid));border:1px solid var(--line);transition:border-color .16s;}
      .set-loc-item.active{border-color:color-mix(in srgb,var(--accent) 55%,var(--line));background:color-mix(in srgb,var(--accent) 11%,var(--card-solid));}
      .set-loc-pick{flex:1;min-width:0;border:0;background:transparent;color:var(--text);display:flex;flex-direction:column;align-items:flex-start;gap:.05rem;cursor:pointer;padding:0;text-align:left;}
      .set-loc-pick:hover{transform:none;}
      .set-loc-pick b{font-size:.84rem;display:inline-flex;align-items:center;gap:.36rem;}
      .set-loc-pick span{font-size:.72rem;color:var(--muted);}
      .set-loc-badge{font-size:.64rem;font-weight:700;padding:.08rem .42rem;border-radius:999px;background:color-mix(in srgb,var(--accent) 20%,transparent);color:var(--accent);}
      .set-loc-del{width:28px;height:28px;min-width:28px;min-height:28px;padding:0;border-radius:8px;border:0;background:transparent;color:var(--muted);display:grid;place-items:center;cursor:pointer;}
      .set-loc-del:hover{color:#ff453a;background:rgba(255,69,58,.12);transform:none;}
      .set-loc-del svg{width:14px;height:14px;}
    `;
    (document.head || document.documentElement).appendChild(lst);
  }
  const getWxState = ()=>{
    const cur = DB.get("p23.weather", null) || { locations:[], active:"", units:"metric" };
    if(!Array.isArray(cur.locations)) cur.locations = [];
    return cur;
  };
  const saveWxState = next=>{
    DB.set("p23.weather", next);
    document.dispatchEvent(new CustomEvent("p23weather"));
  };
  const renderWxSettings = ()=>{
    const wst = getWxState();
    el.querySelectorAll("#wxSetUnits [data-wxu]").forEach(b=>{
      b.classList.toggle("on", (wst.units==="imperial" ? "imperial" : "metric") === b.dataset.wxu);
    });
    const listBox = $("#wxSetList", el);
    if(!listBox) return;
    if(!wst.locations.length){
      listBox.innerHTML = `<div class="muted" style="font-size:.78rem;padding:.2rem 0;">No saved cities yet. Search above or tap Use Location.</div>`;
      return;
    }
    listBox.innerHTML = wst.locations.map(loc=>{
      const isAct = loc.id === wst.active;
      const sub = [loc.region, loc.country].filter(Boolean).join(", ");
      return `<div class="set-loc-item${isAct?" active":""}">
        <button type="button" class="set-loc-pick" data-wx-pick="${DB.esc(loc.id)}">
          <b>${DB.esc(loc.name)}${loc.geo?' <span class="set-loc-badge">GPS</span>':""}${isAct?' <span class="set-loc-badge">Active</span>':""}</b>
          ${sub?`<span>${DB.esc(sub)}</span>`:""}
        </button>
        <button type="button" class="set-loc-del" data-wx-del="${DB.esc(loc.id)}" title="Remove city" aria-label="Remove ${DB.esc(loc.name)}">${DB.icon("trash")}</button>
      </div>`;
    }).join("");
    listBox.querySelectorAll("[data-wx-pick]").forEach(b=>b.onclick=()=>{
      const next = getWxState();
      next.active = b.dataset.wxPick;
      saveWxState(next);
      renderWxSettings();
    });
    listBox.querySelectorAll("[data-wx-del]").forEach(b=>b.onclick=()=>{
      const next = getWxState();
      next.locations = next.locations.filter(x=>x.id !== b.dataset.wxDel);
      if(next.active === b.dataset.wxDel) next.active = next.locations[0] ? next.locations[0].id : "";
      saveWxState(next);
      renderWxSettings();
    });
  };
  el.querySelectorAll("#wxSetUnits [data-wxu]").forEach(b=>b.onclick=()=>{
    const next = getWxState();
    next.units = b.dataset.wxu;
    saveWxState(next);
    renderWxSettings();
  });
  const useHereBtn = $("#wxUseHereBtn", el);
  if(useHereBtn) useHereBtn.onclick = async ()=>{
    const gNote = $("#wxGeoNote", el);
    if(gNote) gNote.textContent = "Finding your location…";
    try{
      const pos = await new Promise((res, rej)=>navigator.geolocation.getCurrentPosition(p=>res({ lat:p.coords.latitude, lon:p.coords.longitude }), rej, { timeout:10000 }));
      let name = "Current Location", region = "", country = "";
      try{
        if(window.P23W && typeof window.P23W.reverse === "function"){
          const rv = await window.P23W.reverse(pos.lat, pos.lon);
          if(rv && rv.name){ name = rv.name; region = rv.region || ""; country = rv.country || ""; }
        }
      }catch{}
      if(name === "Current Location"){
        try{
          const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${pos.lat}&longitude=${pos.lon}&localityLanguage=en`);
          const j = await r.json();
          if(j && (j.city || j.locality)){ name = j.city || j.locality; region = j.principalSubdivision || ""; country = j.countryName || ""; }
        }catch{}
      }
      const next = getWxState();
      const item = { id:"geo", name, region, country, lat:pos.lat, lon:pos.lon, geo:true };
      const ex = next.locations.find(x=>x.id==="geo");
      if(ex) Object.assign(ex, item); else next.locations.unshift(item);
      next.active = "geo";
      saveWxState(next);
      renderWxSettings();
      if(gNote) gNote.textContent = `Updated to ${name}`;
      DB.toast("Location Updated", `${name} set as your active weather city.`, 2400);
    }catch(e){
      if(gNote) gNote.textContent = (e && e.code===1) ? "Location blocked in browser settings." : "Could not detect location. Search below instead.";
    }
  };
  let wxSearchT = null;
  const wxInp = $("#wxSetSearch", el), wxRes = $("#wxSetRes", el);
  if(wxInp && wxRes){
    wxInp.addEventListener("input", ()=>{
      clearTimeout(wxSearchT);
      const q = wxInp.value.trim();
      if(q.length < 2){ wxRes.hidden = true; return; }
      wxSearchT = setTimeout(async ()=>{
        try{
          const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`);
          const j = await r.json();
          const hits = (j.results || []).map(x=>({ name:x.name, region:x.admin1||"", country:x.country||"", lat:x.latitude, lon:x.longitude, tz:x.timezone }));
          wxRes.innerHTML = "";
          wxRes.hidden = false;
          if(!hits.length){ wxRes.innerHTML = '<button type="button" disabled>No cities found</button>'; return; }
          hits.forEach(p=>{
            const b = document.createElement("button");
            b.type = "button";
            b.innerHTML = `<span><b>${DB.esc(p.name)}</b> <span class="muted">${DB.esc([p.region, p.country].filter(Boolean).join(", "))}</span></span><span style="color:var(--accent);font-weight:700;font-size:.74rem;">+ Add</span>`;
            b.onclick = ()=>{
              wxRes.hidden = true;
              wxInp.value = "";
              const next = getWxState();
              const id = p.lat.toFixed(2) + "," + p.lon.toFixed(2);
              const ex = next.locations.find(x=>x.id===id);
              const loc = { id, name:p.name, region:p.region, country:p.country, lat:p.lat, lon:p.lon, tz:p.tz };
              if(ex) Object.assign(ex, loc); else next.locations.push(loc);
              next.active = id;
              saveWxState(next);
              renderWxSettings();
              DB.toast("City Added", `${p.name} is now active.`, 2200);
            };
            wxRes.appendChild(b);
          });
        }catch{
          wxRes.hidden = false;
          wxRes.innerHTML = '<button type="button" disabled>Search unavailable</button>';
        }
      }, 280);
    });
  }
  renderWxSettings();
  $("#setDone",el).onclick=close;
  $("#setClose",el).onclick=close;
  refreshBell();
}
DB.openSettings = openSettings;

let settingsCloseRef = null;
document.addEventListener("keydown", e=>{
  if(termsLocked) return;
  const mod = e.metaKey || e.ctrlKey;
  if(mod && !e.altKey && !e.shiftKey && e.key === ","){
    e.preventDefault();
    if(settingsCloseRef){ settingsCloseRef(); return; }
    openSettings("appearance");
    return;
  }
  if(mod && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "j"){
    e.preventDefault();
    if(typeof DB.togglePico === "function") DB.togglePico();
    return;
  }
  if(e.key === "Escape" && typeof DB.closePico === "function"){
    const pop = $(".pico-pop");
    if(pop && !pop.hidden && !document.querySelector(".overlay")) DB.closePico();
  }
});


const PICO_BOT_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M3 7l3.5 2M17.5 15L21 17M21 7l-3.5 2M6.5 15L3 17"/></svg>';
const PICO_MODELS = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"];
let picoMasterKey = null, picoModelIdx = 0;
DB.getPicoKey = async function(){
  if(picoMasterKey) return picoMasterKey;
  try{
    const snap = await firebase.firestore().collection("config").doc("gemini").get();
    if(snap.exists){
      const d = snap.data() || {};
      let raw = String(d.apiKey || d.key || d.geminiKey || d.api_key || d.token || d.value || "").trim();
      if(raw.startsWith("AIza")){
        picoMasterKey = raw;
      } else if(raw){
        try{
          const dec = atob(raw).trim();
          if(dec && /^[\x21-\x7E]+$/.test(dec)) picoMasterKey = dec;
          else picoMasterKey = raw;
        }catch{
          picoMasterKey = raw;
        }
      }
    }
  }catch(e){ dbg("pico key", e); }
  return picoMasterKey;
};
DB.formatPicoMD = function(text){
  if(!text) return "";
  const codeBlocks = [];
  let src = String(text).replace(/\r\n/g, "\n");
  src = src.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const idx = codeBlocks.length;
    const escCode = code.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").trim();
    const badge = lang ? `<div class="pico-code-lang">${DB.esc(lang)}</div>` : "";
    codeBlocks.push(`<div class="pico-pre-wrap">${badge}<pre class="pico-pre"><code>${escCode}</code></pre></div>`);
    return `\n@@PICO_CODE_${idx}@@\n`;
  });

  const formatInline = str => {
    const inlineCodes = [];
    let s = String(str).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
    s = s.replace(/`([^`\n]+)`/g, (_, c) => {
      const id = inlineCodes.length;
      inlineCodes.push(`<code class="pico-code">${c}</code>`);
      return `@@PICO_IC_${id}@@`;
    });
    s = s.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="bluelink">$1</a>');
    s = s.replace(/\*\*\*([^*\n]+?)\*\*\*/g, "<strong><em>$1</em></strong>");
    s = s.replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/__([^_\n]+?)__/g, "<strong>$1</strong>");
    s = s.replace(/(^|[\s(\[{"'])\*(?!\s)([^*\n]+?)(?<!\s)\*(?=$|[\s)\].,!?:;'"}\-])/g, "$1<em>$2</em>");
    s = s.replace(/@@PICO_IC_(\d+)@@/g, (_, id) => inlineCodes[+id] || "");
    return s;
  };

  const lines = src.split("\n");
  const out = [];
  let inUl = false;
  let inOl = false;
  let paraBuf = [];

  const flushPara = () => {
    if (!paraBuf.length) return;
    out.push(`<p class="pico-p">${paraBuf.join("<br>")}</p>`);
    paraBuf = [];
  };
  const closeLists = () => {
    if (inUl) { out.push("</ul>"); inUl = false; }
    if (inOl) { out.push("</ol>"); inOl = false; }
  };

  for (let rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushPara();
      closeLists();
      continue;
    }
    const codeMatch = trimmed.match(/^@@PICO_CODE_(\d+)@@$/);
    if (codeMatch) {
      flushPara();
      closeLists();
      out.push(codeBlocks[+codeMatch[1]] || "");
      continue;
    }
    if (/^(?:---|\*\*\*|___)\s*$/.test(trimmed)) {
      flushPara();
      closeLists();
      out.push('<hr class="pico-hr">');
      continue;
    }
    const hMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (hMatch) {
      flushPara();
      closeLists();
      const lvl = hMatch[1].length;
      out.push(`<div class="pico-h pico-h${lvl}">${formatInline(hMatch[2].trim())}</div>`);
      continue;
    }
    const ulMatch = rawLine.match(/^(\s*)[*\-•]\s+(.*)$/);
    if (ulMatch) {
      flushPara();
      if (inOl) { out.push("</ol>"); inOl = false; }
      if (!inUl) { out.push('<ul class="pico-ul">'); inUl = true; }
      const isSub = (ulMatch[1] || "").length >= 2;
      out.push(`<li class="pico-li${isSub ? " sub" : ""}">${formatInline(ulMatch[2].trim())}</li>`);
      continue;
    }
    const olMatch = rawLine.match(/^(\s*)(\d+)[.)]\s+(.*)$/);
    if (olMatch) {
      flushPara();
      if (inUl) { out.push("</ul>"); inUl = false; }
      if (!inOl) { out.push('<ol class="pico-ol">'); inOl = true; }
      out.push(`<li class="pico-oli"><span class="pico-num">${olMatch[2]}.</span><span>${formatInline(olMatch[3].trim())}</span></li>`);
      continue;
    }
    const bqMatch = trimmed.match(/^>\s?(.*)$/);
    if (bqMatch) {
      flushPara();
      closeLists();
      out.push(`<blockquote class="pico-quote">${formatInline(bqMatch[1])}</blockquote>`);
      continue;
    }
    closeLists();
    paraBuf.push(formatInline(trimmed));
  }
  flushPara();
  closeLists();
  return out.join("");
};
DB.sanitizePicoChats = function(list){
  if(!Array.isArray(list)) return [];
  return list.map(c=>({
    id: c.id || DB.uid(),
    title: c.title || "New Conversation",
    updated: c.updated || Date.now(),
    messages: (c.messages||[]).filter(m=>m.text || (m.attachments&&m.attachments.length)).map(m=>({
      role: m.role || "user",
      text: m.text || "",
      error: m.error || false,
      sources: m.sources || null,
      attachments: m.attachments ? m.attachments.map(a=>({
        name: a.name || "file",
        mimeType: a.mimeType || "text/plain",
        preview: (a.preview && a.preview.length < 90000) ? a.preview : null
      })) : null
    }))
  }));
};
let picoPageCtx = null;
DB.registerPicoPage = function(cfg){
  picoPageCtx = cfg || null;
  document.dispatchEvent(new CustomEvent("p23picoctx"));
};

const PICO_GLOBAL_FIN_MODELS = ["gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-3.8-flash", "gemini-2.5-flash"];
const PICO_FIN_BANKS = ["RBC", "CIBC", "HSBC", "TD", "BMO", "Scotiabank", "Amex", "Cash"];
const PICO_MONTH_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function picoFmtCurrency(val){
  const n = Number(val) || 0;
  return (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits:2, maximumFractionDigits:2 });
}
function picoParseAmt(val){
  if(typeof val === "number") return Number.isFinite(val) ? Number(val.toFixed(2)) : NaN;
  const s = String(val ?? "").trim();
  if(!s) return NaN;
  const neg = /^\(.*\)$/.test(s) || /[-−]/.test(s);
  const numStr = s.replace(/[^0-9.]/g, "");
  if(!numStr) return NaN;
  const n = parseFloat(numStr);
  return Number.isFinite(n) ? Number((neg ? -Math.abs(n) : n).toFixed(2)) : NaN;
}
function picoMakeDate(y, m, d){
  const yy = String(y).slice(-2);
  const mdyShort = `${String(m).padStart(2,"0")}/${String(d).padStart(2,"0")}/${yy}`;
  return {
    iso: `${y}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`,
    mdyShort,
    ts: new Date(y, m - 1, d, 12, 0, 0).getTime()
  };
}
function picoParseDate(str){
  const s = String(str || "").trim();
  if(!s) return null;
  const ymd = s.match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/);
  if(ymd) return picoMakeDate(+ymd[1], +ymd[2], +ymd[3]);
  const mdy = s.match(/^(\d{1,2})[.\/\s-](\d{1,2})(?:[.\/\s-](\d{2,4}))?$/);
  if(mdy){
    let y = mdy[3] !== undefined ? +mdy[3] : new Date().getFullYear();
    if(y < 100) y = y >= 70 ? 1900 + y : 2000 + y;
    if(+mdy[1] >= 1 && +mdy[1] <= 12 && +mdy[2] >= 1 && +mdy[2] <= 31) return picoMakeDate(y, +mdy[1], +mdy[2]);
  }
  return null;
}
function picoLooksLikeGlobalExpense(text){
  const t = String(text || "").trim();
  if(!t) return false;
  if(/^\/(add|log|spend|expense)\b/i.test(t)) return true;
  if(/^(how|what|why|when|where|who|can|could|should|is|are|do|does|tell|explain|summarize|compare|write|help|debug)\b/i.test(t) || /\?\s*$/.test(t)) return false;
  const hasVerb = /\b(?:spent|paid|bought|add|log|logged|expense|refund|refunded|purchase|purchased)\b/i.test(t);
  const hasAmt = /(?:\$\s*\d+(?:\.\d{1,2})?|\b\d+(?:\.\d{1,2})?\s*(?:dollars?|bucks?|cad|usd)\b|\b\d+\.\d{2}\b|\b\d+(?:\.\d{1,2})?\b)/i.test(t);
  const hasBank = /\b(?:rbc|cibc|hsbc|td|bmo|scotiabank|scotia|amex|cash)\b/i.test(t);
  if(hasVerb && hasAmt) return true;
  if(hasBank && /(?:\$\s*\d+|\b\d+\.\d{2}\b|\b\d+(?:\.\d{1,2})?\b)/.test(t) && t.split(/\s+/).length <= 10) return true;
  return false;
}
function picoParseExpenseLocally(promptText){
  const now = new Date();
  const mkIso = dt => DB.toInputDate(dt.getTime());
  const parts = String(promptText || "").split(/(?:\s*;\s*|\s+and\s+(?=[^,]*\d))/i).map(s=>s.trim()).filter(Boolean);
  const banks = [...PICO_FIN_BANKS, "Scotia", "Visa", "Mastercard"].sort((a,b)=>b.length - a.length);
  const out = [];
  for(const seg of parts){
    const isRefund = /\b(refund|refunded|credit|cashback|returned|reimburse(?:d|ment)?)\b/i.test(seg);
    let rest = seg, dateIso = mkIso(now);
    if(/\byesterday\b/i.test(rest)){
      const d = new Date(now); d.setDate(d.getDate() - 1); dateIso = mkIso(d);
      rest = rest.replace(/\byesterday\b/ig, " ");
    } else if(/\btoday\b/i.test(rest)){
      rest = rest.replace(/\btoday\b/ig, " ");
    } else {
      const da = rest.match(/\b(\d{1,2})\s+days?\s+ago\b/i);
      if(da){
        const d = new Date(now); d.setDate(d.getDate() - parseInt(da[1],10)); dateIso = mkIso(d);
        rest = rest.replace(da[0], " ");
      } else {
        const nd = rest.match(/\b(\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?)\b/);
        if(nd){
          const p = picoParseDate(nd[1]);
          if(p){ dateIso = p.iso; rest = rest.replace(nd[0], " "); }
        } else {
          const monM = rest.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s*(\d{2,4}))?\b/i);
          if(monM){
            const mIdx = PICO_MONTH_SHORT.findIndex(m=>monM[1].toLowerCase().startsWith(m.toLowerCase()));
            if(mIdx >= 0){
              let yr = monM[3] ? +monM[3] : now.getFullYear();
              if(yr < 100) yr += 2000;
              dateIso = picoMakeDate(yr, mIdx + 1, +monM[2]).iso;
              rest = rest.replace(monM[0], " ");
            }
          }
        }
      }
    }
    let bank = "RBC";
    for(const b of banks){
      const escB = b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const reB = new RegExp(`(?:\\b(?:on|via|with|using|by)\\s+)?\\b${escB}\\b`, "i");
      if(reB.test(rest)){
        bank = /^scotia$/i.test(b) ? "Scotiabank" : b;
        rest = rest.replace(reB, " ");
        break;
      }
    }
    let amount = NaN;
    const amtM = rest.match(/(-\s*\$\s*\d+(?:,\d{3})*(?:\.\d{1,2})?|\$\s*\d+(?:,\d{3})*(?:\.\d{1,2})?|\b-?\d+(?:\.\d{1,2})?\s*(?:dollars?|bucks?|cad|usd)\b|-?\b\d+\.\d{1,2}\b|\b\d+(?:\.\d{1,2})?\b)/i);
    if(amtM){
      amount = picoParseAmt(amtM[0]);
      if(isRefund && Number.isFinite(amount) && amount > 0) amount = -amount;
      rest = rest.replace(amtM[0], " ");
    }
    let merchant = rest
      .replace(/\b(?:i|spent|paid|bought|got|add|log|logged|expense|purchase|purchased|for|at|on|via|with|from|to|refund|refunded|credit|dollars?|bucks?|cad|usd)\b/ig, " ")
      .replace(/[^a-zA-Z0-9&'’\-\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if(merchant) merchant = merchant.split(" ").map(w=>w ? w[0].toUpperCase() + w.slice(1) : "").join(" ");
    if(merchant || (Number.isFinite(amount) && amount !== 0)){
      out.push({ date:dateIso, merchant:merchant || null, payment:bank, amount:Number.isFinite(amount) ? amount : null });
    }
  }
  return out;
}
function picoSheetJsonp(scriptUrl, paramsObj){
  return new Promise((resolve, reject)=>{
    const cbName = "p23pico_gs_" + Date.now() + "_" + Math.random().toString(36).slice(2,6);
    const s = document.createElement("script");
    let done = false;
    const clean = ()=>{ try{ delete window[cbName]; }catch{ window[cbName] = undefined; } if(s.parentNode) s.remove(); };
    const t = setTimeout(()=>{ if(done) return; done = true; clean(); reject(new Error("timeout")); }, 12000);
    window[cbName] = d=>{ if(done) return; done = true; clearTimeout(t); clean(); resolve(d || {}); };
    s.onerror = ()=>{ if(done) return; done = true; clearTimeout(t); clean(); reject(new Error("jsonp")); };
    const qs = new URLSearchParams();
    Object.entries(paramsObj).forEach(([k,v])=>{ if(v !== undefined && v !== null) qs.set(k, String(v)); });
    qs.set("callback", cbName); qs.set("_t", String(Date.now()));
    s.src = scriptUrl + (scriptUrl.includes("?") ? "&" : "?") + qs.toString();
    document.head.appendChild(s);
  });
}
async function handleGlobalPicoFinance(rawText, apiKey){
  if(!picoLooksLikeGlobalExpense(rawText)) return { handled:false };
  const cleanPrompt = rawText.replace(/^\/(add|log|spend|expense)\s*/i, "").trim();
  if(!cleanPrompt){
    return { handled:true, reply:'Tell me what you spent—for example: **Starbucks 7.45 on Amex yesterday** or **Uber 18.20**.' };
  }
  const now = new Date();
  const todayIso = DB.toInputDate(now.getTime());
  const weekday = now.toLocaleDateString("en-US", { weekday:"long" });
  const sysPrompt = `Today is ${todayIso} (${weekday}). Default payment bank: RBC. Known banks: ${PICO_FIN_BANKS.join(", ")}. ` +
    `Parse the user's spending note into JSON matching {"items":[{"date":"YYYY-MM-DD","merchant":"string","payment":"string","amount":number}]}. ` +
    `Resolve relative dates like today/yesterday/last Friday. Use negative amount only for refunds/credits. ` +
    `If multiple purchases are mentioned, include each in items. If merchant or amount is missing, set it to null. Return JSON only.`;
  const body = {
    systemInstruction: { parts: [{ text: sysPrompt }] },
    contents: [{ role:"user", parts: [{ text: cleanPrompt }] }],
    generationConfig: { temperature:0, maxOutputTokens:220, responseMimeType:"application/json" }
  };
  let items = [], usedFallback = false;
  for(const model of PICO_GLOBAL_FIN_MODELS){
    let got = false;
    for(let attempt = 0; attempt < 2; attempt++){
      try{
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, {
          method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body)
        });
        if(!res.ok){
          if(res.status === 503 && attempt === 0){ await sleep(450); continue; }
          break;
        }
        const data = await res.json();
        const rawOut = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const cleaned = rawOut.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
        const parsed = JSON.parse(cleaned);
        items = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.items) ? parsed.items : (parsed && typeof parsed === "object" ? [parsed] : []));
        got = true;
        break;
      }catch{ break; }
    }
    if(got) break;
  }
  if(!items.length){
    items = picoParseExpenseLocally(cleanPrompt);
    usedFallback = items.length > 0;
  }
  const ready = [];
  for(const it of items){
    if(!it || typeof it !== "object") continue;
    const dObj = picoParseDate(it.date || todayIso) || picoParseDate(todayIso);
    const merch = String(it.merchant || "").trim();
    const bank = String(it.payment || "RBC").trim() || "RBC";
    const amt = picoParseAmt(it.amount);
    if(dObj && merch && Number.isFinite(amt) && amt !== 0) ready.push({ dObj, merch, bank, amt });
  }
  if(!ready.length){
    return { handled:true, reply:'I couldn\'t spot both a merchant and amount. Try something like **/add Starbucks 7.45 on Amex yesterday**.' };
  }

  let localList = [];
  try{ const r = localStorage.getItem("p23.finance"); if(r) localList = JSON.parse(r) || []; }catch{}
  if(!Array.isArray(localList)) localList = [];

  const added = [];
  for(const item of ready){
    const newTx = {
      id: DB.uid(),
      date: item.dObj.iso,
      rawDateCell: item.dObj.mdyShort,
      merchant: item.merch,
      payment: item.bank,
      amount: item.amt,
      sheetOrder: 1e9 + Date.now() + added.length,
      createdAt: Date.now() + added.length
    };
    localList.push(newTx);
    added.push({ tx:newTx, dObj:item.dObj });
    if(baseRef){
      try{ await baseRef.collection("finance").doc(String(newTx.id)).set(newTx); }catch(e){ dbg("pico fin write", e); }
    }
  }
  try{ localStorage.setItem("p23.finance", JSON.stringify(localList)); }catch{}
  document.dispatchEvent(new CustomEvent("p23finance"));

  let meta = null;
  try{ const rm = localStorage.getItem("p23.financeMeta"); if(rm) meta = JSON.parse(rm); }catch{}
  if((!meta || !meta.scriptUrl) && baseRef){
    try{
      const snap = await baseRef.collection("state").doc("financeMeta").get();
      if(snap && snap.exists){ meta = snap.data() || {}; try{ localStorage.setItem("p23.financeMeta", JSON.stringify(meta)); }catch{} }
    }catch{}
  }
  let syncedSheet = false;
  if(meta && meta.scriptUrl){
    syncedSheet = true;
    for(const { tx, dObj } of added){
      try{
        const resp = await picoSheetJsonp(meta.scriptUrl, {
          action:"addTx",
          spreadsheetId: meta.spreadsheetId || "",
          date: dObj.mdyShort,
          merchant: tx.merchant,
          payment: tx.payment,
          amount: Number(tx.amount).toFixed(2)
        });
        if(!resp || resp.ok === false) syncedSheet = false;
      }catch{ syncedSheet = false; }
    }
  }

  const lines = added.map(({ tx, dObj }) => `- **${tx.merchant}** — ${picoFmtCurrency(tx.amount)} · ${tx.payment} · ${dObj.mdyShort}`).join("\n");
  const syncNote = syncedSheet ? "Synced to Spending Tracker and your Google Sheet." : "Saved to your Spending Tracker.";
  const fbNote = usedFallback ? " *(Parsed locally while Gemini was busy)*" : "";
  return {
    handled:true,
    reply: `**Logged ${added.length === 1 ? "Transaction" : added.length + " Transactions"}**\n${lines}\n\n${syncNote}${fbNote}`
  };
}

function buildPicoFloat(){
  const pg = document.body && document.body.dataset ? document.body.dataset.page : "";
  if(pg==="pico" || pg==="chat" || $(".pico-fab")) return;

  const loadPicoFonts = ()=>{
    if(document.getElementById("p23TacFonts")) return;
    const fl = document.createElement("link");
    fl.id = "p23TacFonts";
    fl.rel = "stylesheet";
    fl.href = "https://fonts.googleapis.com/css2?family=Rajdhani:wght@600;700&family=Space+Mono:wght@400;700&display=swap";
    (document.head || document.documentElement).appendChild(fl);
  };
  if(typeof requestIdleCallback === "function") requestIdleCallback(loadPicoFonts, { timeout: 2500 });
  else setTimeout(loadPicoFonts, 1200);

  const HUD_THEME_KEY = "p23.pico_hud_theme";
  let curTheme = "valorant";
  try{
    const st = localStorage.getItem(HUD_THEME_KEY);
    if(st) curTheme = st;
  }catch{}

  const fab = document.createElement("button");
  fab.type = "button";
  fab.className = "pico-fab";
  fab.dataset.hudTheme = curTheme;
  fab.setAttribute("aria-label", "Open Agent PICO Tactical Comms");
  fab.title = "Agent PICO (⌘J / Ctrl+J)";
  fab.innerHTML = `<span class="pf-ic">${PICO_BOT_SVG}</span><span class="pf-lbl">PICO<i class="pf-dot"></i></span>`;

  const pop = document.createElement("section");
  pop.className = "pico-pop";
  pop.dataset.hudTheme = curTheme;
  pop.hidden = true;
  pop.setAttribute("aria-label", "Agent PICO Tactical Comms");
  pop.innerHTML = `
    <div class="pp-head">
      <div class="pp-head-top">
        <div class="pp-brand">
          <span class="pp-logo">${PICO_BOT_SVG}</span>
          <div class="pp-picker" id="ppPicker">
            <button type="button" class="pp-pick-btn" id="ppPickBtn" aria-haspopup="listbox" aria-expanded="false">
              <span class="pp-pick-lbl" id="ppPickLbl">New Conversation</span>
              ${DB.icon("chevron")}
            </button>
            <span class="pp-sub"><i class="pp-sub-dot"></i><span id="ppModelSub">Agent PICO · Gemini</span></span>
            <div class="pp-pick-menu" id="ppPickMenu" role="listbox" hidden></div>
          </div>
        </div>
        <div class="pp-actions">
          <button type="button" class="pp-btn" id="ppNewBtn" title="New Conversation" aria-label="New Conversation">${DB.icon("plus")}</button>
          <button type="button" class="pp-btn" id="ppWebBtn" title="Toggle Web Search" aria-label="Toggle Web Search">${DB.icon("globe")}</button>
          <a href="pages/pico.html" class="pp-btn" id="ppFullBtn" title="Open Full PICO" aria-label="Open Full PICO">${DB.icon("external")}</a>
        </div>
      </div>
    </div>
    <div class="pp-msgs" id="ppMsgs"></div>
    <div class="pp-foot">
      <div class="pp-qd-row">
        <div class="pp-qd-chips">
          <button type="button" class="pp-qd-chip" data-pp-qd="/debug ">Debug</button>
          <button type="button" class="pp-qd-chip" data-pp-qd="/explain ">Explain</button>
          <button type="button" class="pp-qd-chip" data-pp-qd="/summarize ">Summarize</button>
        </div>
        <span class="pp-char-cnt" id="ppCharCnt"></span>
      </div>
      <div class="pp-input-wrap">
        <textarea id="ppInput" rows="1" placeholder="Ask Agent PICO…"></textarea>
        <button type="button" class="pp-send primary" id="ppSend" aria-label="Send message">${DB.icon("send")}</button>
      </div>
    </div>`;
  if(!document.getElementById("p23PicoCtxStyle")){
    const cst = document.createElement("style");
    cst.id = "p23PicoCtxStyle";
    cst.textContent = `
      .pp-ctx-banner{
        display:flex;align-items:center;gap:.55rem;margin:.55rem .75rem 0;padding:.52rem .72rem;
        border-radius:13px;
        background:color-mix(in srgb,var(--accent,#38bdf8) 10%,var(--card-2,rgba(255,255,255,.04)));
        border:1px solid color-mix(in srgb,var(--accent,#38bdf8) 28%,var(--line,rgba(255,255,255,.1)));
        font-size:.75rem;line-height:1.35;color:var(--text);
      }
      .pp-ctx-banner[hidden]{display:none!important;}
      .pp-ctx-dot{width:7px;height:7px;border-radius:50%;background:#30d158;flex:none;box-shadow:0 0 8px rgba(48,209,88,.6);}
      .pp-ctx-copy{min-width:0;flex:1;font-size:12px;}
      .pp-ctx-copy b{font-weight:700;color:var(--text);}
      .pp-ctx-copy span{color:var(--muted);}
      .pp-input-wrap{align-items:center!important;padding:.34rem .36rem .34rem .82rem!important;}
      .pp-input-wrap textarea{
        padding:.32rem 0!important;margin:0!important;min-height:1.95rem!important;
        line-height:1.36!important;box-sizing:border-box!important;align-self:center!important;
      }
      .pp-send{flex:none!important;align-self:center!important;}
      .pp-send:disabled{opacity:.55;cursor:wait;}
      .pp-typing{display:inline-flex;align-items:center;gap:.52rem;padding:.15rem 0;}
      .pp-typing-dots{display:inline-flex;align-items:center;gap:4px;}
      .pp-typing-dots i{
        width:6px;height:6px;border-radius:50%;background:var(--accent,#38bdf8);
        animation:ppDotBounce 1.1s infinite ease-in-out;
      }
      .pp-typing-dots i:nth-child(2){animation-delay:.16s;}
      .pp-typing-dots i:nth-child(3){animation-delay:.32s;}
      .pp-typing-lbl{font-size:.78rem;font-weight:600;color:var(--muted);}
      @keyframes ppDotBounce{0%,80%,100%{transform:translateY(0);opacity:.35;}40%{transform:translateY(-3.5px);opacity:1;}}
    `;
    (document.head || document.documentElement).appendChild(cst);
  }

  const ctxBanner = document.createElement("div");
  ctxBanner.className = "pp-ctx-banner";
  ctxBanner.id = "ppCtxBanner";
  ctxBanner.hidden = true;
  const msgsEl = $("#ppMsgs", pop);
  if(msgsEl) msgsEl.parentNode.insertBefore(ctxBanner, msgsEl);

  document.body.append(fab, pop);

  function applyPicoPageContext(){
    const chipsBox = $(".pp-qd-chips", pop);
    const inp = $("#ppInput", pop);
    if(picoPageCtx){
      if(picoPageCtx.placeholder && inp) inp.placeholder = picoPageCtx.placeholder;
      if(ctxBanner){
        ctxBanner.hidden = false;
        ctxBanner.innerHTML = `<span class="pp-ctx-dot" aria-hidden="true"></span><div class="pp-ctx-copy"><b>${DB.esc(picoPageCtx.title || "Page Connected")}</b> <span>${DB.esc(picoPageCtx.bannerText || "")}</span></div>`;
      }
      if(chipsBox && Array.isArray(picoPageCtx.chips) && picoPageCtx.chips.length){
        chipsBox.innerHTML = picoPageCtx.chips.map(ch =>
          `<button type="button" class="pp-qd-chip" data-pp-qd="${DB.esc(ch.prefix || "")}">${DB.esc(ch.label)}</button>`
        ).join("");
        chipsBox.querySelectorAll("[data-pp-qd]").forEach(chip=>{
          chip.onclick = ()=>{
            const pfx = chip.dataset.ppQd || "";
            if(pfx && !inp.value.startsWith(pfx)) inp.value = pfx + inp.value;
            inp.focus();
            inp.dispatchEvent(new Event("input"));
          };
        });
      }
    } else {
      if(ctxBanner) ctxBanner.hidden = true;
    }
  }
  document.addEventListener("p23picoctx", applyPicoPageContext);
  applyPicoPageContext();

  pop.querySelectorAll("[data-pp-hud]").forEach(btn=>{
    btn.onclick = e=>{
      e.stopPropagation();
      const t = btn.dataset.ppHud;
      curTheme = t;
      pop.dataset.hudTheme = t;
      fab.dataset.hudTheme = t;
      pop.querySelectorAll("[data-pp-hud]").forEach(b=>b.classList.toggle("active", b===btn));
      try{ localStorage.setItem(HUD_THEME_KEY, t); }catch{}
    };
  });

  pop.querySelectorAll("[data-pp-qd]").forEach(chip=>{
    chip.onclick = ()=>{
      const inp = $("#ppInput", pop);
      const pfx = chip.dataset.ppQd || "";
      if(!inp.value.startsWith(pfx)) inp.value = pfx + inp.value;
      inp.focus();
      inp.dispatchEvent(new Event("input"));
    };
  });

  $("#ppFullBtn", pop).addEventListener("click", e=>navClick(e, $("#ppFullBtn", pop)));
  let webOn = false, busy = false, curId = null, pendingChatId = null, pendingText = "";
  const pickBtn = $("#ppPickBtn", pop), pickMenu = $("#ppPickMenu", pop), pickWrap = $("#ppPicker", pop);
  const closePickMenu = ()=>{
    pickMenu.hidden = true;
    pickWrap.classList.remove("open");
    pickBtn.setAttribute("aria-expanded", "false");
  };
  const loadList = ()=>DB.get("p23.pico_chats", []);
  const saveList = list=>{
    const clean = DB.sanitizePicoChats(list);
    DB.set("p23.pico_chats", clean);
  };
  const ensureChat = ()=>{
    let list = loadList();
    if(!list.length){
      const nc = { id:DB.uid(), title:"New Conversation", updated:Date.now(), messages:[] };
      list = [nc];
      saveList(list);
    }
    if(!curId || !list.some(c=>c.id===curId)) curId = list[0].id;
    return list;
  };
  const renderPop = ()=>{
    if(pop.hidden) return;
    const list = ensureChat();
    const chat = list.find(c=>c.id===curId) || list[0];
    $("#ppPickLbl", pop).textContent = chat ? (chat.title || "New Conversation") : "New Conversation";
    pickMenu.innerHTML = list.map((c, idx)=>{
      const cnt = (c.messages||[]).filter(m=>m.text).length;
      const isSel = c.id===curId;
      const logCode = "LOG-" + String(idx + 1).padStart(2, "0");
      return `<div class="pp-pick-row${isSel?" sel":""}">
        <button type="button" class="pp-pick-opt" role="option" aria-selected="${isSel}" data-id="${DB.esc(c.id)}">
          <span class="pp-opt-main">
            <span class="pp-opt-t">${DB.esc(c.title||"New Conversation")}</span>
            <span class="pp-opt-m">${cnt} message${cnt===1?"":"s"}</span>
          </span>
          ${isSel ? DB.icon("check") : ""}
        </button>
        ${list.length > 1 ? `<button type="button" class="pp-pick-del" data-del="${DB.esc(c.id)}" title="Purge log" aria-label="Delete chat">${DB.icon("trash")}</button>` : ""}
      </div>`;
    }).join("");
    pickMenu.querySelectorAll(".pp-pick-opt").forEach(b=>b.onclick=e=>{
      e.stopPropagation();
      curId = b.dataset.id;
      closePickMenu();
      renderPop();
    });
    pickMenu.querySelectorAll(".pp-pick-del").forEach(b=>b.onclick=async e=>{
      e.stopPropagation();
      if(DB.isGuest() && !(await DB.requireAuth())) return;
      const delId = b.dataset.del;
      const next = loadList().filter(c=>c.id!==delId);
      if(curId===delId) curId = next[0]?.id || null;
      saveList(next);
      renderPop();
    });
    const box = $("#ppMsgs", pop);
    if(!chat || !chat.messages || !chat.messages.length){
      box.innerHTML = `<div class="pp-empty">
        <div class="pp-emp-wrap">
          <div class="pp-emp-glow"></div>
          <div class="pp-emp-ic">${PICO_BOT_SVG}</div>
        </div>
        <b>Agent PICO</b>
        <span class="pp-emp-sub">${picoPageCtx && picoPageCtx.emptyText ? DB.esc(picoPageCtx.emptyText) : "Your Gemini AI companion across Project 23. Ask anything."}</span>
      </div>`;
      return;
    }
    const displayMsgs = chat.messages.slice();
    if(busy && pendingChatId === chat.id){
      const last = displayMsgs[displayMsgs.length - 1];
      if(!last || last.role !== "assistant"){
        displayMsgs.push({ role:"assistant", text: pendingText || "", _pending: true });
      }
    }
    box.innerHTML = displayMsgs.map((m, idx)=>{
      const isUser = m.role === "user";
      const isErr = m.role==="assistant" && (m.error || String(m.text||"").startsWith("⚠️"));
      const senderLbl = isUser ? "YOU" : "AGENT PICO";
      const seqLbl = "#" + String(idx + 1).padStart(2, "0");
      return `<div class="pp-msg ${m.role}">
        <div class="pp-msg-hdr">
          <span class="pp-sender">${senderLbl}</span>
          <span class="pp-seq">${seqLbl}</span>
        </div>
        <div class="pp-bub">${m.text==="" && m.role==="assistant" ? `<div class="pp-typing"><span class="pp-typing-dots"><i></i><i></i><i></i></span><span class="pp-typing-lbl">PICO is thinking…</span></div>` : DB.formatPicoMD(m.text)}</div>
        ${m.sources && m.sources.length ? `<div class="pp-srcs">${m.sources.map(s=>`<a href="${DB.esc(s.uri)}" target="_blank" rel="noopener">// ${DB.esc(s.title||s.uri)}</a>`).join("")}</div>` : ""}
        ${m.role==="assistant" && m.text ? `<div class="pp-meta-bar">
          ${isErr ? `<button type="button" class="pp-act-btn" data-pp-retry="${idx}" style="color:var(--val-primary);border-color:color-mix(in srgb,var(--val-primary) 45%,var(--line));">${DB.icon("refresh")}<span>Retry</span></button>` : ""}
          <button type="button" class="pp-act-btn" data-pp-copy="${idx}">${DB.icon("note")}<span>Copy</span></button>
        </div>` : ""}
      </div>`;
    }).join("");
    box.querySelectorAll("button[data-pp-copy]").forEach(btn=>{
      btn.onclick = ()=>{
        const msg = chat.messages[+btn.dataset.ppCopy];
        if(msg && msg.text){
          navigator.clipboard && navigator.clipboard.writeText(msg.text);
          DB.toast("Transmission copied", "", 1800);
        }
      };
    });
    box.querySelectorAll("button[data-pp-retry]").forEach(btn=>{
      btn.onclick = ()=>{
        if(busy) return;
        const errIdx = +btn.dataset.ppRetry;
        let promptTxt = "";
        for(let i = errIdx - 1; i >= 0; i--){
          if(chat.messages[i] && chat.messages[i].role === "user"){
            promptTxt = chat.messages[i].text || "";
            chat.messages.splice(i, errIdx - i + 1);
            break;
          }
        }
        if(!promptTxt && chat.messages[errIdx]){
          chat.messages.splice(errIdx, 1);
        }
        saveList(list);
        if(promptTxt){
          $("#ppInput", pop).value = promptTxt;
          sendPop();
        } else {
          renderPop();
        }
      };
    });
    box.scrollTop = box.scrollHeight;
  };
  pickBtn.onclick = e=>{
    e.stopPropagation();
    const opening = pickMenu.hidden;
    pickMenu.hidden = !opening;
    pickWrap.classList.toggle("open", opening);
    pickBtn.setAttribute("aria-expanded", String(opening));
  };
  pop.addEventListener("pointerdown", e=>{
    if(!pickMenu.hidden && !pickWrap.contains(e.target)) closePickMenu();
  });
  $("#ppWebBtn", pop).onclick = ()=>{
    webOn = !webOn;
    $("#ppWebBtn", pop).classList.toggle("on", webOn);
    DB.toast(webOn ? "Recon Web Search Enabled" : "Recon Web Search Disabled", "", 1800);
  };
  $("#ppNewBtn", pop).onclick = async ()=>{
    if(DB.isGuest() && !(await DB.requireAuth())) return;
    const list = loadList();
    if(list[0] && (!list[0].messages || !list[0].messages.length)){ curId = list[0].id; renderPop(); return; }
    const nc = { id:DB.uid(), title:"New Conversation", updated:Date.now(), messages:[] };
    list.unshift(nc);
    curId = nc.id;
    saveList(list);
    renderPop();
  };
  const closePop = ()=>{
    if(pop.hidden || pop.classList.contains("closing")) return;
    fab.classList.remove("open");
    if(reduceMotion || DB.settings.lite){ pop.hidden = true; return; }
    pop.classList.add("closing");
    setTimeout(()=>{ pop.classList.remove("closing"); pop.hidden = true; }, 165);
  };
  const togglePico = ()=>{
    try{
      const latestTheme = localStorage.getItem(HUD_THEME_KEY);
      if(latestTheme){
        curTheme = latestTheme;
        pop.dataset.hudTheme = latestTheme;
        fab.dataset.hudTheme = latestTheme;
      }
    }catch{}
    if(!pop.hidden && !pop.classList.contains("closing")){ closePop(); return; }
    pop.classList.remove("closing");
    pop.hidden = false;
    fab.classList.add("open");
    renderPop();
    setTimeout(()=>$("#ppInput", pop).focus(), 80);
  };
  DB.togglePico = togglePico;
  DB.closePico = closePop;
  fab.onclick = togglePico;
  document.addEventListener("p23pico", ()=>{ if(!pop.hidden) renderPop(); });
  async function sendPop(){
    if(busy) return;
    const inp = $("#ppInput", pop), txt = inp.value.trim();
    if(!txt) return;
    if(DB.isGuest() && !(await DB.requireAuth())) return;
    const apiKey = await DB.getPicoKey();
    if(!apiKey){ DB.toast("API Key Missing", "Please check your Firebase config/gemini key.", 4000); return; }
    busy = true;
    const sendBtn = $("#ppSend", pop);
    if(sendBtn) sendBtn.disabled = true;
    const charEl = $("#ppCharCnt", pop);
    if(charEl) charEl.textContent = "0 CHARS // TRANSMITTING";
    const list = ensureChat();
    const chat = list.find(c=>c.id===curId) || list[0];
    pendingChatId = chat.id;
    pendingText = "";
    if(chat.title === "New Conversation"){
      let clean = txt.replace(/^(\/[a-z]+\s+|how to do|how do i|what is|can you|please|explain|write a)\s*/i, "").trim();
      if(clean.length > 26) clean = clean.slice(0,26) + "…";
      if(clean) chat.title = clean.charAt(0).toUpperCase() + clean.slice(1);
    }
    chat.messages.push({ role:"user", text:txt });
    chat.updated = Date.now();
    inp.value = ""; inp.style.height = "auto";
    saveList(list);
    const aiMsg = { role:"assistant", text:"" };
    chat.messages.push(aiMsg);
    renderPop();
    const box = $("#ppMsgs", pop);
    const lastBub = box.lastElementChild ? box.lastElementChild.querySelector(".pp-bub") : null;
    const pageHandler = (picoPageCtx && typeof picoPageCtx.handleMessage === "function")
      ? picoPageCtx.handleMessage
      : handleGlobalPicoFinance;
    if(pageHandler){
      try{
        const handled = await pageHandler(txt, apiKey);
        if(handled && handled.handled){
          aiMsg.text = handled.reply || "Done!";
          if(handled.error) aiMsg.error = true;
          busy = false;
          pendingChatId = null;
          pendingText = "";
          if(sendBtn) sendBtn.disabled = false;
          saveList(list);
          renderPop();
          if(charEl) charEl.textContent = "0 CHARS // READY";
          return;
        }
      }catch(pageErr){
        aiMsg.error = true;
        aiMsg.text = "⚠️ " + (pageErr && pageErr.message ? pageErr.message : "Could not complete that action.");
        busy = false;
        pendingChatId = null;
        pendingText = "";
        if(sendBtn) sendBtn.disabled = false;
        saveList(list);
        renderPop();
        if(charEl) charEl.textContent = "0 CHARS // READY";
        return;
      }
    }
    const contents = chat.messages.slice(0,-1).map(m=>({
      role: m.role==="assistant" ? "model" : "user",
      parts: [{ text: m.text || "" }]
    }));
    const payload = {
      systemInstruction: { parts: [{ text: "You are PICO (Project 23 Integrated Chat Operator), a friendly, witty, concise, and highly knowledgeable AI companion integrated across Project 23." }] },
      contents
    };
    if(webOn) payload.tools = [{ googleSearch: {} }];
    let ok = false, tries = 0;
    while(!ok && tries < PICO_MODELS.length){
      const model = PICO_MODELS[tries];
      const mSub = $("#ppModelSub", pop); if(mSub) mSub.textContent = model.toUpperCase();
      try{
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`, {
          method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload)
        });
        if(!res.ok){
          const errJson = await res.json().catch(()=>({}));
          const errMsg = (errJson && errJson.error && errJson.error.message) ? errJson.error.message : ("HTTP " + res.status);
          throw new Error(errMsg);
        }
        const reader = res.body.getReader(), dec = new TextDecoder();
        let buf = "";
        while(true){
          const { done, value } = await reader.read();
          if(done) break;
          buf += dec.decode(value, { stream:true });
          const lines = buf.split("\n");
          buf = lines.pop();
          for(const ln of lines){
            if(!ln.startsWith("data: ")) continue;
            const jsStr = ln.slice(6).trim();
            if(jsStr === "[DONE]") continue;
            try{
              const d = JSON.parse(jsStr);
              const chunk = d.candidates?.[0]?.content?.parts?.[0]?.text || "";
              if(chunk){
                aiMsg.text += chunk; pendingText = aiMsg.text;
                if(lastBub) lastBub.innerHTML = DB.formatPicoMD(aiMsg.text);
                box.scrollTop = box.scrollHeight;
              }
              const gm = d.candidates?.[0]?.groundingMetadata;
              if(gm && gm.groundingChunks){
                const srcs = gm.groundingChunks.filter(c=>c.web).map(c=>({ title:c.web.title, uri:c.web.uri }));
                if(srcs.length) aiMsg.sources = srcs;
              }
            }catch{}
          }
        }
        ok = true;
        saveList(list);
        renderPop();
      }catch(err){
        tries++;
        if(tries >= PICO_MODELS.length){
          aiMsg.error = true;
          aiMsg.text = "⚠️ Unable to reach PICO right now (" + (err && err.message ? err.message : "Request failed") + ").";
          saveList(list);
          renderPop();
        } else {
          await sleep(600);
        }
      }
    }
    busy = false;
    pendingChatId = null;
    pendingText = "";
    if(sendBtn) sendBtn.disabled = false;
    if(charEl) charEl.textContent = "0 CHARS // READY";
  }
  $("#ppSend", pop).onclick = sendPop;
  $("#ppInput", pop).onkeydown = e=>{ if(e.key==="Enter" && !e.shiftKey){ e.preventDefault(); sendPop(); } };
  $("#ppInput", pop).oninput = function(){
    this.style.height="auto";
    this.style.height=Math.min(96, this.scrollHeight)+"px";
    const charEl = $("#ppCharCnt", pop);
    if(charEl){
      const len = this.value.length;
      charEl.textContent = `${len} CHAR${len===1?"":"S"} // ${len>0?"LOCKED":"READY"}`;
    }
  };
}


let updateNotifiedVer = "";
function checkAppUpdate(){
  const SEEN_VER_KEY = "p23.seen_version";
  const curVer = (CFG && CFG.version) ? CFG.version : "v1.0";
  if(updateNotifiedVer === curVer) return;
  const lastSeen = localStorage.getItem(SEEN_VER_KEY);
  if(lastSeen && lastSeen !== curVer){
    updateNotifiedVer = curVer;
    localStorage.setItem(SEEN_VER_KEY, curVer);
    setTimeout(()=>{
      DB.fire("Project 23 Updated to " + curVer, "A new update has been released! Tap to see the latest changes.", {
        tag: "update|" + curVer,
        url: "pages/about.html#patchNotesSection",
        force: true
      });
    }, 1800);
  } else if(!lastSeen){
    localStorage.setItem(SEEN_VER_KEY, curVer);
  }
}

const LOCKED_PAGE_IDS = ["so-thats-how", "project", "library"];
function isCurrentPageLocked(){
  const pg = normPageId(document.body && document.body.dataset ? document.body.dataset.page : "");
  if(LOCKED_PAGE_IDS.includes(pg)) return true;
  const pth = location.pathname.toLowerCase();
  return pth.includes("so-thats-how.html") || pth.includes("project.html") || pth.includes("projectnotes.html") || pth.includes("projectmedley.html") || pth.includes("projectweb.html");
}

(function injectLockShield(){
  const st = document.createElement("style");
  st.id = "p23LockShield";
  st.textContent = `body[data-page="so-thats-how"]:not([data-p23-unlocked="1"]) > main:not([data-vault-placeholder="1"]),body[data-page="project"]:not([data-p23-unlocked="1"]) > main:not([data-vault-placeholder="1"]),body[data-page="library"]:not([data-p23-unlocked="1"]) > main:not([data-vault-placeholder="1"]),body[data-page="so-thats-how"]:not([data-p23-unlocked="1"]) > .topic-modal-backdrop,body[data-page="project"]:not([data-p23-unlocked="1"]) > .pdf-lightbox-backdrop{display:none!important;visibility:hidden!important}`;
  (document.head || document.documentElement).appendChild(st);
})();

const vaultedNodes = [];
let vaultPlaceholder = null;
let gateObserver = null;
let gateGuardBusy = false;

function lockMainVault(){
  if(!isCurrentPageLocked() || uid || !document.body) return;
  document.body.removeAttribute("data-p23-unlocked");
  const targets = document.body.querySelectorAll("main:not([data-vault-placeholder='1']), .news-reader-overlay, .topic-modal-backdrop, .pdf-lightbox-backdrop, .reading-progress-container");
  if(!targets.length) return;
  if(!vaultPlaceholder){
    vaultPlaceholder = document.createElement("main");
    vaultPlaceholder.className = "wrap";
    vaultPlaceholder.setAttribute("data-vault-placeholder", "1");
    vaultPlaceholder.style.minHeight = "65vh";
  }
  const firstMain = document.body.querySelector("main:not([data-vault-placeholder='1'])");
  if(firstMain && firstMain.parentNode === document.body){
    document.body.insertBefore(vaultPlaceholder, firstMain);
  } else if(!vaultPlaceholder.parentNode){
    document.body.appendChild(vaultPlaceholder);
  }
  targets.forEach(node => {
    vaultedNodes.push(node);
    node.remove();
  });
}

function unlockMainVault(){
  if(!uid || !document.body) return;
  document.body.setAttribute("data-p23-unlocked", "1");
  if(!vaultedNodes.length) return;
  const anchor = (vaultPlaceholder && vaultPlaceholder.parentNode === document.body) ? vaultPlaceholder : $(".sitefoot");
  while(vaultedNodes.length){
    const node = vaultedNodes.shift();
    if(anchor && anchor.parentNode === document.body){
      document.body.insertBefore(node, anchor);
    } else {
      document.body.appendChild(node);
    }
  }
  if(vaultPlaceholder && vaultPlaceholder.parentNode){
    vaultPlaceholder.remove();
  }
}

function startGateGuard(){
  if(gateObserver || !isCurrentPageLocked() || uid || !document.body) return;
  const restoreGate = () => {
    if(gateGuardBusy || uid || !isCurrentPageLocked()) return;
    gateGuardBusy = true;
    try{
      lockMainVault();
      const shield = document.getElementById("p23LockShield");
      if(!shield){
        const st = document.createElement("style");
        st.id = "p23LockShield";
        st.textContent = `body:not([data-p23-unlocked="1"]) > main:not([data-vault-placeholder="1"]){display:none!important}`;
        (document.head || document.documentElement).appendChild(st);
      }
      if(!gateEl || !document.body.contains(gateEl)){
        gateEl = null;
        enforcePageAccess();
      } else {
        if(gateEl.classList.contains("hide")) gateEl.classList.remove("hide");
        if(gateEl.getAttribute("style")) gateEl.removeAttribute("style");
        if(gateEl.hasAttribute("hidden")) gateEl.removeAttribute("hidden");
        const cs = getComputedStyle(gateEl);
        if(cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.2){
          gateEl.style.setProperty("display", "grid", "important");
          gateEl.style.setProperty("visibility", "visible", "important");
          gateEl.style.setProperty("opacity", "1", "important");
          gateEl.style.setProperty("pointer-events", "auto", "important");
        }
      }
    }finally{
      setTimeout(()=>{ gateGuardBusy = false; }, 20);
    }
  };
  gateObserver = new MutationObserver(restoreGate);
  gateObserver.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "hidden", "data-p23-unlocked"] });
}

function stopGateGuard(){
  if(gateObserver){
    gateObserver.disconnect();
    gateObserver = null;
  }
}

function enforcePageAccess(){
  if(isCurrentPageLocked() && !uid){
    lockMainVault();
    gate("signin", {
      text: "This section is reserved for Project 23 accounts. Sign in with Google to access Daily News, So That's How, and Project Library.",
      dismiss: () => {
        location.href = resolveBaseHref("index.html");
      }
    });
    startGateGuard();
  }
}

const TERMS_VERSION = "2026-11-24";
let termsLocked = false;
let termsGateEl = null;
let termsObserver = null;
let termsWatchdog = null;
let termsGuardBusy = false;
const termsVaulted = [];

function isTermsPage(){
  const pg = normPageId(document.body && document.body.dataset ? document.body.dataset.page : "");
  if(pg === "terms") return true;
  return location.pathname.toLowerCase().includes("terms.html");
}

function ensureTermsStyles(){
  if(document.getElementById("p23TermsShield")) return;
  const st = document.createElement("style");
  st.id = "p23TermsShield";
  st.textContent = `html.p23-terms-locked,html.p23-terms-locked body{overflow:hidden!important;touch-action:none!important}html.p23-terms-locked body>:not(#p23TermsGate):not(.bg){display:none!important;visibility:hidden!important;pointer-events:none!important}#p23TermsGate{position:fixed!important;inset:0!important;z-index:2147483647!important;display:grid!important;place-items:center!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important}`;
  (document.head || document.documentElement).appendChild(st);
}

function vaultPageForTerms(){
  if(!termsLocked || !document.body) return;
  [...document.body.children].forEach(node=>{
    if(node.id === "p23TermsGate" || node.classList.contains("bg")) return;
    termsVaulted.push(node);
    node.remove();
  });
}

function restorePageFromTerms(){
  if(!document.body || !termsVaulted.length) return;
  while(termsVaulted.length){
    const node = termsVaulted.shift();
    document.body.appendChild(node);
  }
}

function mountTermsGate(){
  if(!termsLocked || !document.body) return;
  ensureTermsStyles();
  document.documentElement.classList.add("p23-terms-locked");
  vaultPageForTerms();
  if(termsGateEl && document.body.contains(termsGateEl)) return;
  const ov = document.createElement("div");
  ov.id = "p23TermsGate";
  ov.setAttribute("role", "alertdialog");
  ov.setAttribute("aria-modal", "true");
  ov.setAttribute("aria-labelledby", "tgTitle");
  ov.innerHTML = `<div class="tg-card">
    <div class="tg-head">
      <div class="tg-ic">${DB.icon("shield")}</div>
      <div>
        <h2 id="tgTitle">Accept Terms &amp; Conditions</h2>
        <p class="tg-sub">Required to continue using Project 23</p>
      </div>
    </div>
    <div class="tg-box">
      <b>Before using your account, you must agree to our rules:</b>
      <ul class="tg-rules">
        <li><b>No copying or cloning</b> Project 23's code, design, or assets.</li>
        <li><b>No unauthorized data access</b>, API probing, or bypassing security controls.</li>
        <li><b>No extensions, scripts, bots, cheats, or hacks</b> on Downforce, Between Us, or any game.</li>
      </ul>
      <a class="tg-link" href="pages/terms.html" target="_blank" rel="noopener">Read full Terms &amp; Conditions ${DB.icon("external")}</a>
    </div>
    <label class="tg-chk" for="tgAgreeChk">
      <input type="checkbox" id="tgAgreeChk" class="tg-native">
      <span class="tg-chkbox" aria-hidden="true">${DB.icon("check")}</span>
      <span>I have read and agree to the Project 23 Terms &amp; Conditions.</span>
    </label>
    <div class="tg-err" id="tgErr"></div>
    <div class="tg-acts">
      <button type="button" class="tg-btn" id="tgOutBtn">Sign Out</button>
      <button type="button" class="tg-btn primary" id="tgAcceptBtn" disabled>Accept &amp; Continue</button>
    </div>
  </div>`;
  document.body.appendChild(ov);
  termsGateEl = ov;

  const chk = ov.querySelector("#tgAgreeChk");
  const accBtn = ov.querySelector("#tgAcceptBtn");
  const outBtn = ov.querySelector("#tgOutBtn");
  const errEl = ov.querySelector("#tgErr");

  chk.onchange = ()=>{ accBtn.disabled = !chk.checked; errEl.textContent = ""; };
  outBtn.onclick = ()=>DB.signOut();
  accBtn.onclick = async ()=>{
    if(!chk.checked || !baseRef) return;
    accBtn.disabled = true;
    accBtn.textContent = "Saving…";
    errEl.textContent = "";
    try{
      await baseRef.set({
        termsAccepted: true,
        termsAcceptedAt: firebase.firestore.FieldValue.serverTimestamp(),
        termsVersion: TERMS_VERSION
      }, { merge: true });
      markTermsCachedForUid(uid, true);
      if(DB.profile){
        DB.profile.termsAccepted = true;
        try{ localStorage.setItem(CACHED_USER_KEY, JSON.stringify(DB.profile)); }catch{}
      }
      unlockTermsGate();
      DB.toast("Terms Accepted", "Thank you for agreeing to the Project 23 Terms & Conditions.", 2600);
    }catch(e){
      dbg("terms accept error", e);
      errEl.textContent = "Could not save your acceptance. Check your connection and try again.";
      accBtn.disabled = false;
      accBtn.textContent = "Accept & Continue";
    }
  };
}

function blockTermsBypassKeys(e){
  if(!termsLocked) return;
  if(e.key === "Escape"){ e.preventDefault(); e.stopPropagation(); }
}

function verifyTermsGateIntegrity(){
  if(!termsLocked || termsGuardBusy) return;
  termsGuardBusy = true;
  try{
    ensureTermsStyles();
    if(!document.documentElement.classList.contains("p23-terms-locked")){
      document.documentElement.classList.add("p23-terms-locked");
    }
    vaultPageForTerms();
    if(!termsGateEl || !document.body.contains(termsGateEl)){
      termsGateEl = null;
      mountTermsGate();
    } else {
      if(termsGateEl.hasAttribute("hidden")) termsGateEl.removeAttribute("hidden");
      if(termsGateEl.getAttribute("style")) termsGateEl.removeAttribute("style");
      const cs = getComputedStyle(termsGateEl);
      const card = termsGateEl.querySelector(".tg-card");
      const cardCs = card ? getComputedStyle(card) : null;
      if(cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.9 || cs.pointerEvents === "none" || !card || (cardCs && (cardCs.display === "none" || cardCs.visibility === "hidden" || parseFloat(cardCs.opacity) < 0.9))){
        termsGateEl.remove();
        termsGateEl = null;
        mountTermsGate();
      }
    }
  }finally{
    setTimeout(()=>{ termsGuardBusy = false; }, 25);
  }
}

function enforceTermsGate(){
  if(!uid || isTermsPage()) return;
  termsLocked = true;
  if(menuEl) closeMenu();
  if(panel && !panel.hidden) panel.hidden = true;
  mountTermsGate();
  if(!termsObserver){
    termsObserver = new MutationObserver(verifyTermsGateIntegrity);
    termsObserver.observe(document.documentElement, { childList:true, subtree:true, attributes:true, attributeFilter:["class","style","hidden","id"] });
  }
  if(!termsWatchdog){
    termsWatchdog = setInterval(verifyTermsGateIntegrity, 500);
  }
  document.addEventListener("keydown", blockTermsBypassKeys, true);
}

function unlockTermsGate(){
  termsLocked = false;
  if(termsObserver){ termsObserver.disconnect(); termsObserver = null; }
  if(termsWatchdog){ clearInterval(termsWatchdog); termsWatchdog = null; }
  document.removeEventListener("keydown", blockTermsBypassKeys, true);
  document.documentElement.classList.remove("p23-terms-locked");
  if(termsGateEl){ termsGateEl.remove(); termsGateEl = null; }
  restorePageFromTerms();
}

function syncTermsEnforcement(accepted){
  if(!uid || isTermsPage()){
    if(termsLocked) unlockTermsGate();
    return;
  }
  if(accepted === true){
    if(termsLocked) unlockTermsGate();
  } else {
    enforceTermsGate();
  }
}

function buildFooter(){
  if($(".sitefoot")) return;
  const f=document.createElement("footer"); f.className="sitefoot";
  f.innerHTML=`<div class="meta"><b>${DB.esc(CFG.name)}</b><span class="dot">•</span><span>${DB.esc(CFG.code)} ${DB.esc(CFG.version)}</span></div><div class="foot-links" style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap"><a href="pages/about.html" title="About this website" aria-label="About this website">${DB.icon("info")}<span class="fl-txt">About this website</span></a><a href="pages/terms.html" title="Terms & Conditions" aria-label="Terms & Conditions">${DB.icon("shield")}<span class="fl-txt">Terms &amp; Conditions</span></a></div>`;
  document.body.appendChild(f);
}
let afterLoginDone = false;
function afterLogin(){
  const bar=$("#topbar"); if(bar) bar.classList.remove("guest");
  const me=$("#meBtn"); if(me) me.innerHTML=avatarHTML() + `<span class="sync-dot ${DB.syncState||"off"}" aria-hidden="true"></span>`;
  setSync("saved"); buildBanner(); refreshBell();
  document.querySelectorAll("main > .panel").forEach((p,i)=>{ if(!p.style.getPropertyValue("--i")) p.style.setProperty("--i", i+1); });
  if(afterLoginDone) return;
  afterLoginDone = true;
  setTimeout(DB.checkDue,2500); setInterval(DB.checkDue,60000);
  document.addEventListener("visibilitychange",()=>{ if(!document.hidden) DB.checkDue(); else syncScheduleToSW(); });
  document.addEventListener("p23tracker", ()=>{ syncScheduleToSW(); DB.checkDue(); });
}
function ensureSafeAreaSetup(){
  let vp = document.querySelector('meta[name="viewport"]');
  if(!vp){
    vp = document.createElement("meta");
    vp.name = "viewport";
    vp.content = "width=device-width, initial-scale=1, viewport-fit=cover";
    (document.head || document.documentElement).appendChild(vp);
  } else if(!/viewport-fit\s*=\s*cover/i.test(vp.content || "")){
    vp.content = (vp.content ? vp.content.replace(/;\s*$/, "") + ", " : "width=device-width, initial-scale=1, ") + "viewport-fit=cover";
  }
  const iosPwa = isIOS && window.navigator.standalone === true;
  document.documentElement.classList.toggle("ios-pwa", iosPwa);
}
ensureSafeAreaSetup();
addEventListener("pageshow", ensureSafeAreaSetup);


function buildGlobalVinylMiniPlayer(){
  const pg = normPageId(document.body && document.body.dataset ? document.body.dataset.page : "");
  if(pg === "vinyl" || $("#p23GlobalMiniPlayer")) return;

  const NOW_KEY = "p23.vinyl.nowPlaying";
  const LIST_KEY = "p23.vinyl";
  const YTMAP_KEY = "p23.vinyl.ytmap.v2";
  let snap = null;
  try{ snap = JSON.parse(localStorage.getItem(NOW_KEY) || "null"); }catch{}
  if(!snap || !snap.title || !snap.isPlaying) return;
  if(Date.now() - (snap.updatedAt || 0) > 30 * 60000) return;

  const extractYtId = raw=>{
    const s = String(raw || "").trim();
    if(/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
    const m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
    return m ? m[1] : "";
  };

  // Hydrate fullAudioUrl / ytVideoId from local ytmap cache if missing on snap
  const hydrateTrack = tr=>{
    if(!tr) return tr;
    if(tr.fullAudioUrl || extractYtId(tr.ytVideoId)) return tr;
    try{
      const map = JSON.parse(localStorage.getItem(YTMAP_KEY) || "{}") || {};
      const key = `${String(tr.title||"").toLowerCase().trim()}|${String(tr.artist||"").toLowerCase().trim()}`;
      const hit = map[tr.id] || map[key];
      if(hit){
        if(typeof hit === "string"){ const id = extractYtId(hit); if(id) tr.ytVideoId = id; }
        else if(typeof hit === "object"){
          if(hit.fullAudioUrl) tr.fullAudioUrl = hit.fullAudioUrl;
          if(hit.ytVideoId) tr.ytVideoId = extractYtId(hit.ytVideoId);
        }
      }
    }catch{}
    return tr;
  };
  hydrateTrack(snap);

  const initYtId = extractYtId(snap.ytVideoId || "");
  if(!snap.fullAudioUrl && !initYtId && !snap.previewUrl) return;

  if(!document.getElementById("p23GlobalMiniStyle")){
    const st = document.createElement("style");
    st.id = "p23GlobalMiniStyle";
    st.textContent = `
      .p23-gmini{
        position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 5.15rem);
        transform:translate(-50%,0);width:min(600px,calc(100vw - 1.4rem));
        background:color-mix(in srgb,var(--card-solid) 96%,#0b0c14);
        border:1px solid color-mix(in srgb,var(--text) 14%,var(--line));
        box-shadow:0 20px 44px -10px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.08);
        border-radius:18px;padding:.46rem .6rem;display:flex;align-items:center;gap:.68rem;
        z-index:410;cursor:pointer;overflow:hidden;
        transition:transform .36s cubic-bezier(.32,.72,0,1),opacity .26s ease;
      }
      .p23-gmini.hiding{transform:translate(-50%,140%);opacity:0;pointer-events:none;}
      html.p23-kb-open .p23-gmini{transform:translate(-50%,140%)!important;opacity:0!important;pointer-events:none!important;}
      .p23-gmini-art{width:42px;height:42px;border-radius:10px;overflow:hidden;flex-shrink:0;background:#14151f;box-shadow:0 4px 12px rgba(0,0,0,.35);}
      .p23-gmini-art img{width:100%;height:100%;object-fit:cover;display:block;}
      .p23-gmini-meta{flex:1;min-width:0;display:flex;flex-direction:column;gap:.05rem;}
      .p23-gmini-meta b{font-size:.84rem;font-weight:700;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
      .p23-gmini-meta span{font-size:.72rem;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
      .p23-gmini-acts{display:flex;align-items:center;gap:.24rem;flex-shrink:0;}
      .p23-gmini-btn{
        width:34px!important;height:34px!important;min-width:34px!important;min-height:34px!important;
        padding:0!important;margin:0!important;line-height:0!important;border-radius:50%!important;
        border:0!important;background:transparent!important;color:var(--text)!important;
        display:inline-flex!important;align-items:center!important;justify-content:center!important;
        cursor:pointer;box-sizing:border-box!important;transition:background .15s,transform .15s;
      }
      .p23-gmini-btn:hover{background:color-mix(in srgb,var(--text) 10%,transparent)!important;transform:scale(1.08);}
      .p23-gmini-btn svg{width:16px;height:16px;display:block!important;margin:0!important;}
      .p23-gmini-prog{position:absolute;left:0;right:0;bottom:0;height:2.5px;background:color-mix(in srgb,var(--text) 10%,transparent);pointer-events:none;}
      .p23-gmini-prog i{display:block;height:100%;width:0%;background:linear-gradient(90deg,var(--accent),var(--accent2));transition:width .25s linear;}
      .p23-gmini-yt-hidden{position:fixed;left:-9999px;top:-9999px;width:2px;height:2px;opacity:0;pointer-events:none;overflow:hidden;}
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  const bar = document.createElement("div");
  bar.id = "p23GlobalMiniPlayer";
  bar.className = "p23-gmini";
  bar.setAttribute("role", "region");
  bar.setAttribute("aria-label", "Now Playing");
  bar.innerHTML = `
    <div class="p23-gmini-art"><img id="gminiCover" src="${DB.esc(snap.cover || "assets/logo.png")}" alt=""></div>
    <div class="p23-gmini-meta"><b id="gminiTitle">${DB.esc(snap.title)}</b><span id="gminiArtist">${DB.esc(snap.artist || "")}</span></div>
    <div class="p23-gmini-acts">
      <button type="button" class="p23-gmini-btn" id="gminiPlay" title="Play / Pause" aria-label="Play or pause">
        <svg id="gminiPlayIc" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
      </button>
      <button type="button" class="p23-gmini-btn" id="gminiNext" title="Next track" aria-label="Next track">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>
      </button>
      <button type="button" class="p23-gmini-btn" id="gminiClose" title="Stop & close" aria-label="Close mini player">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="p23-gmini-prog"><i id="gminiProg"></i></div>
  `;
  document.body.appendChild(bar);

  const audio = new Audio();
  audio.preload = "auto";
  const vol = typeof snap.volume === "number" ? Math.max(0, Math.min(1, snap.volume)) : 0.85;
  audio.volume = vol;

  let engine = "audio"; // "audio" | "yt"
  let ytPlayer = null, ytReady = false, ytPending = null;
  let playing = false;
  let pendingSeek = Math.max(0, Number(snap.currentTime) || 0);
  let pendingBaseTs = Number(snap.updatedAt) || Date.now();
  let hasSeeked = pendingSeek <= 0.25;
  let userPaused = false;
  const getTargetSeek = ()=>{
    if(!(pendingSeek > 0)) return 0;
    const drift = pendingBaseTs ? Math.min(3.5, Math.max(0, (Date.now() - pendingBaseTs) / 1000)) : 0;
    return pendingSeek + drift;
  };

  const updateProgBar = (cur, dur)=>{
    const p = $("#gminiProg", bar);
    if(p && dur > 0) p.style.width = Math.min(100, (cur / dur) * 100).toFixed(1) + "%";
  };
  if((Number(snap.duration) || 0) > 0 && pendingSeek > 0) updateProgBar(pendingSeek, Number(snap.duration));

  const setPlayIcon = on=>{
    playing = Boolean(on);
    const ic = $("#gminiPlayIc", bar);
    if(ic) ic.innerHTML = playing ? '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>' : '<polygon points="6 4 20 12 6 20 6 4"/>';
  };

  const applyPendingSeek = ()=>{
    if(engine !== "audio" || hasSeeked || !(pendingSeek > 0) || audio.readyState < 1) return;
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
    const rawTarget = getTargetSeek();
    const target = dur > 1 ? Math.min(rawTarget, dur - 0.5) : rawTarget;
    hasSeeked = true;
    pendingSeek = 0;
    if(target > 0.2 && Math.abs((audio.currentTime || 0) - target) > 0.4){
      try{ audio.currentTime = target; }catch{ audio.muted = false; }
      setTimeout(()=>{ audio.muted = false; }, 350);
    } else {
      audio.muted = false;
    }
  };

  const getEffectiveTime = ()=>{
    if(engine === "yt"){
      const t = (ytReady && ytPlayer && typeof ytPlayer.getCurrentTime === "function") ? (Number(ytPlayer.getCurrentTime()) || 0) : 0;
      if(!hasSeeked && pendingSeek > 0 && t < 0.5) return pendingSeek;
      return t;
    }
    if(!hasSeeked && pendingSeek > 0 && (audio.currentTime || 0) < 0.5) return pendingSeek;
    return Number(audio.currentTime) || 0;
  };
  const getEffectiveDur = ()=>{
    if(engine === "yt" && ytReady && ytPlayer && typeof ytPlayer.getDuration === "function"){
      const d = Number(ytPlayer.getDuration()) || 0;
      if(d > 0) return d;
    }
    if(engine === "audio" && Number.isFinite(audio.duration) && audio.duration > 0) return audio.duration;
    return Number(snap.duration) || 0;
  };

  const saveSnap = (forcePlaying)=>{
    try{
      snap.isPlaying = typeof forcePlaying === "boolean" ? forcePlaying : (playing || (!userPaused && !hasSeeked));
      snap.currentTime = getEffectiveTime();
      snap.duration = getEffectiveDur() || snap.duration || 0;
      snap.updatedAt = Date.now();
      localStorage.setItem(NOW_KEY, JSON.stringify(snap));
    }catch{}
  };

  const ensureYtMiniPlayer = (videoId, startSec)=>{
    engine = "yt";
    try{ audio.pause(); audio.removeAttribute("src"); }catch{}
    let host = $("#p23GlobalYtHost");
    if(!host){
      host = document.createElement("div");
      host.id = "p23GlobalYtHost";
      host.className = "p23-gmini-yt-hidden";
      host.innerHTML = '<div id="p23GlobalYtMount"></div>';
      document.body.appendChild(host);
    }
    const startAt = Math.max(0, Math.floor(Number(startSec) || 0));
    const loadNow = ()=>{
      if(!ytReady || !ytPlayer || typeof ytPlayer.loadVideoById !== "function"){
        ytPending = { videoId, startAt };
        return;
      }
      try{
        if(typeof ytPlayer.unMute === "function") ytPlayer.unMute();
        ytPlayer.setVolume(Math.round(vol * 100));
        ytPlayer.loadVideoById({ videoId, startSeconds: startAt });
        ytPlayer.playVideo();
      }catch{}
    };
    const initInst = ()=>{
      if(ytPlayer || !window.YT || !window.YT.Player) return;
      ytPlayer = new window.YT.Player("p23GlobalYtMount", {
        width: "200", height: "200",
        videoId,
        playerVars: { autoplay: 1, start: startAt, controls: 0, rel: 0, playsinline: 1, enablejsapi: 1 },
        events: {
          onReady: ev=>{
            ytReady = true;
            try{
              ev.target.unMute();
              ev.target.setVolume(Math.round(vol * 100));
              if(typeof ev.target.setPlaybackQuality === "function") ev.target.setPlaybackQuality("small");
              if(ytPending){
                const p = ytPending; ytPending = null;
                ev.target.loadVideoById({ videoId: p.videoId, startSeconds: p.startAt });
              } else if(startAt > 0){
                ev.target.seekTo(startAt, true);
              }
              ev.target.playVideo();
            }catch{}
          },
          onStateChange: ev=>{
            if(engine !== "yt") return;
            if(ev.data === window.YT.PlayerState.PLAYING){
              hasSeeked = true; pendingSeek = 0;
              setPlayIcon(true);
            } else if(ev.data === window.YT.PlayerState.PAUSED){
              setPlayIcon(false); if(userPaused) saveSnap(false);
            } else if(ev.data === window.YT.PlayerState.ENDED){
              stepTrack();
            }
          }
        }
      });
    };

    if(ytPlayer && ytReady){ loadNow(); return; }
    ytPending = { videoId, startAt };
    if(window.YT && window.YT.Player){ initInst(); return; }
    if(!document.getElementById("p23GlobalYtApi")){
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = ()=>{ if(typeof prev === "function") prev(); initInst(); };
      const s = document.createElement("script");
      s.id = "p23GlobalYtApi";
      s.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(s);
    }
  };

  audio.addEventListener("loadedmetadata", applyPendingSeek);
  audio.addEventListener("loadeddata", applyPendingSeek);
  audio.addEventListener("canplay", applyPendingSeek);
  audio.addEventListener("seeked", ()=>{ audio.muted = false; });
  audio.addEventListener("playing", ()=>{ applyPendingSeek(); audio.muted = false; setPlayIcon(true); saveSnap(true); });
  audio.addEventListener("timeupdate", ()=>{
    if(engine !== "audio") return;
    if(!hasSeeked && pendingSeek > 0) applyPendingSeek();
    updateProgBar(getEffectiveTime(), getEffectiveDur());
  });
  audio.addEventListener("play", ()=>{ if(engine === "audio") setPlayIcon(true); });
  audio.addEventListener("pause", ()=>{ if(engine === "audio"){ setPlayIcon(false); if(userPaused) saveSnap(false); } });

  const startPlaybackForSnap = (seekSec)=>{
    pendingSeek = Math.max(0, Number(seekSec) || 0);
    hasSeeked = pendingSeek <= 0.25;
    userPaused = false;
    const ytId = extractYtId(snap.ytVideoId || "");
    if(snap.fullAudioUrl){
      engine = "audio";
      if(ytReady && ytPlayer && typeof ytPlayer.pauseVideo === "function") try{ ytPlayer.pauseVideo(); }catch{}
      audio.muted = !hasSeeked;
      audio.src = snap.fullAudioUrl;
      audio.play().then(()=>{ applyPendingSeek(); setPlayIcon(true); }).catch(()=>{ audio.muted = false; setPlayIcon(false); });
    } else if(ytId){
      ensureYtMiniPlayer(ytId, getTargetSeek() + 0.5);
    } else if(snap.previewUrl){
      engine = "audio";
      if(ytReady && ytPlayer && typeof ytPlayer.pauseVideo === "function") try{ ytPlayer.pauseVideo(); }catch{}
      audio.muted = !hasSeeked;
      audio.src = snap.previewUrl;
      audio.play().then(()=>{ applyPendingSeek(); setPlayIcon(true); }).catch(()=>{ audio.muted = false; setPlayIcon(false); });
    }
  };

  const loadTrackObj = tr=>{
    if(!tr) return;
    hydrateTrack(tr);
    const ytId = extractYtId(tr.ytVideoId || "");
    if(!tr.fullAudioUrl && !ytId && !tr.previewUrl) return;
    snap = {
      id: tr.id, title: tr.title, artist: tr.artist, album: tr.album || "",
      cover: tr.cover || "assets/logo.png", fullAudioUrl: tr.fullAudioUrl || "",
      previewUrl: tr.previewUrl || "", ytVideoId: ytId,
      favorite: Boolean(tr.favorite), isPlaying: true, currentTime: 0,
      duration: tr.fullDurationSec || Math.round((tr.durationMs || 210000)/1000),
      volume: vol, updatedAt: Date.now()
    };
    $("#gminiCover", bar).src = snap.cover;
    $("#gminiTitle", bar).textContent = snap.title;
    $("#gminiArtist", bar).textContent = snap.artist;
    updateProgBar(0, snap.duration || 1);
    startPlaybackForSnap(0);
    saveSnap(true);
  };

  const stepTrack = ()=>{
    let list = [];
    try{ list = JSON.parse(localStorage.getItem(LIST_KEY) || "[]") || []; }catch{}
    const playable = list.map(x => hydrateTrack(Object.assign({}, x))).filter(x => x && (x.fullAudioUrl || extractYtId(x.ytVideoId) || x.previewUrl));
    if(!playable.length) return;
    const idx = playable.findIndex(x => x.id === snap.id);
    loadTrackObj(playable[(idx + 1) % playable.length]);
  };
  audio.addEventListener("ended", ()=>{ if(engine === "audio") stepTrack(); });

  startPlaybackForSnap(pendingSeek);

  const syncTimer = setInterval(()=>{
    if(engine === "yt" && playing && !document.hidden) updateProgBar(getEffectiveTime(), getEffectiveDur());
  }, 1000);

  bar.onclick = e=>{
    if(e.target.closest("button")) return;
    saveSnap(playing || !userPaused);
    location.href = resolveBaseHref("pages/vinyl.html?expand=1");
  };
  $("#gminiPlay", bar).onclick = e=>{
    e.stopPropagation();
    if(playing){
      userPaused = true;
      if(engine === "yt" && ytReady && ytPlayer) try{ ytPlayer.pauseVideo(); }catch{}
      else audio.pause();
      setPlayIcon(false); saveSnap(false);
    } else {
      userPaused = false;
      if(engine === "yt"){
        if(ytReady && ytPlayer && typeof ytPlayer.playVideo === "function"){
          if(!hasSeeked && pendingSeek > 0) try{ ytPlayer.seekTo(pendingSeek, true); }catch{}
          try{ ytPlayer.playVideo(); }catch{}
        } else {
          ensureYtMiniPlayer(extractYtId(snap.ytVideoId || ""), pendingSeek);
        }
      } else {
        applyPendingSeek();
        audio.play().then(()=>{ applyPendingSeek(); setPlayIcon(true); saveSnap(true); }).catch(()=>{});
      }
    }
  };
  $("#gminiNext", bar).onclick = e=>{ e.stopPropagation(); stepTrack(); };
  $("#gminiClose", bar).onclick = e=>{
    e.stopPropagation();
    userPaused = true;
    try{ audio.pause(); }catch{}
    if(ytReady && ytPlayer && typeof ytPlayer.pauseVideo === "function") try{ ytPlayer.pauseVideo(); }catch{}
    setPlayIcon(false);
    saveSnap(false);
    clearInterval(syncTimer);
    bar.classList.add("hiding");
    setTimeout(()=>bar.remove(), 360);
  };
  addEventListener("pagehide", ()=>saveSnap());
  addEventListener("beforeunload", ()=>saveSnap());
  document.addEventListener("visibilitychange", ()=>{ if(document.hidden) saveSnap(); });
}
function boot(){
  ensureSafeAreaSetup();
  if(isCurrentPageLocked() && !uid) lockMainVault();
  buildGlobalVinylMiniPlayer(); buildBackground(); buildHeader(); buildFooter(); buildPicoFloat();
  const deferWork = ()=>{ registerSW(); checkAppUpdate(); };
  if(typeof requestIdleCallback === "function") requestIdleCallback(deferWork, { timeout: 1500 });
  else setTimeout(deferWork, 600);
  if(document.body.dataset.public){ resolveReady(); readyDone=true; dismissStage(); return; }
  if(firstSessionVisit){ showLoader(); setTimeout(hideLoader, 4000); }
  initFirebase();
}
document.readyState==="loading" ? document.addEventListener("DOMContentLoaded",boot) : boot();
})();
