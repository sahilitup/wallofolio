(() => {
const sb = getSupabase();
const D = Object.fromEntries(DOMAINS.map(d => [d.id, d]));
let ITEMS = [];
let loaded = false;
const state = {domains:new Set(), q:"", industry:"", exp:"", sort:"recent", otw:false};
const $ = s => document.querySelector(s);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Line icons for each domain (24×24, stroked)
const GLYPH = {
  "sales":"<path d='M3 17l6-6 4 4 8-8'/><path d='M15 7h6v6'/>",
  "marketing":"<path d='M3 10v4a1 1 0 0 0 1 1h3l6 4V5L7 9H4a1 1 0 0 0-1 1z'/><path d='M17 9a4 4 0 0 1 0 6'/>",
  "founders-office":"<path d='M12 3l2.6 5.6L20 9.5l-4 4 1 5.5-5-2.8L7 19l1-5.5-4-4 5.4-.9z'/>",
  "chief-of-staff":"<path d='M12 3l9 5-9 5-9-5 9-5z'/><path d='M3 13l9 5 9-5'/>",
  "finance":"<path d='M4 20V10'/><path d='M10 20V4'/><path d='M16 20v-7'/><path d='M22 20H2'/>",
  "consulting":"<path d='M12 3a9 9 0 1 0 9 9h-9z'/><path d='M15 3.5A9 9 0 0 1 20.5 9H15z'/>",
  "supply-chain":"<path d='M2 7h11v9H2z'/><path d='M13 10h4l4 3v3h-8'/><circle cx='6' cy='18' r='2'/><circle cx='17' cy='18' r='2'/>",
  "hr":"<circle cx='9' cy='8' r='3.5'/><path d='M2.5 20a6.5 6.5 0 0 1 13 0'/><circle cx='17' cy='9' r='2.5'/><path d='M17 14.5a4.5 4.5 0 0 1 4.5 4.5'/>",
  "design":"<path d='M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10z'/><path d='M13.5 7.5l3 3'/><path d='M14 20h6'/>",
  "others":"<circle cx='6' cy='6' r='1.6'/><circle cx='12' cy='6' r='1.6'/><circle cx='18' cy='6' r='1.6'/><circle cx='6' cy='12' r='1.6'/><circle cx='12' cy='12' r='1.6'/><circle cx='18' cy='12' r='1.6'/><circle cx='6' cy='18' r='1.6'/><circle cx='12' cy='18' r='1.6'/><circle cx='18' cy='18' r='1.6'/>",
};
const icon = id => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${GLYPH[id]||GLYPH.others}</svg>`;

function fromRow(r){
  return {name:r.name, role:r.title, co:r.company || "Independent", domains:(r.domains||[]).filter(id => D[id]),
    exp:r.years||0, country:r.country||"—", otw:!!r.open_to_work, industry:r.industry||"—",
    url:safeUrl(r.url), added:Date.parse(r.created_at)||0, featured:!!r.featured};
}

async function load(){
  if(!sb){
    $("#demoBanner").hidden = false;
    ITEMS = DEMO_DATA.map((d,i) => ({name:d[0],role:d[1],co:d[2],domains:d[3],exp:d[4],country:d[5],otw:d[6],industry:d[7],url:"#",added:DEMO_DATA.length-i}));
    ITEMS.forEach((it,i)=>it.vt="c"+i);
    loaded = true; buildMarquee(); return render();
  }
  const {data, error} = await sb.from("portfolios")
    .select("name,title,company,domains,years,country,open_to_work,industry,url,created_at,featured")
    .eq("status","approved").order("created_at",{ascending:false}).limit(1000);
  if(error){
    $("#grid").innerHTML = `<div class="empty"><h3>Couldn't load portfolios.</h3><p>Check your connection and refresh the page.</p></div>`;
    console.error(error);
    return;
  }
  ITEMS = data.map(fromRow).filter(it => it.domains.length);
  ITEMS.forEach((it,i)=>it.vt="c"+i);
  loaded = true; buildMarquee(); render();
}

function hash(str){let h=0;for(const ch of str)h=(h*31+ch.charCodeAt(0))>>>0;return h}
function thumb(it){
  const c=D[it.domains[0]].c, h=hash(it.name), layout=h%3;
  const t0=`color-mix(in oklab, ${c} 34%, var(--surface))`;
  const t1=`color-mix(in oklab, ${c} 12%, var(--surface))`;
  const t2=`color-mix(in oklab, ${c} ${layout===1?26:16}%, var(--surface))`;
  const t3=`color-mix(in oklab, ${c} 70%, var(--ink))`;
  let blocks="";
  if(layout===0) blocks=`<div class="blk" style="left:7%;top:48%;width:27%;height:40%"></div><div class="blk" style="left:37%;top:48%;width:27%;height:40%"></div><div class="blk" style="left:67%;top:48%;width:26%;height:40%"></div>`;
  else if(layout===1) blocks=`<div class="blk" style="left:62%;top:18%;width:31%;height:70%;border-radius:12px"></div><div class="blk" style="left:7%;top:48%;width:22%;height:9%;border-radius:20px;background:var(--t3)"></div>`;
  else blocks=`<div class="blk" style="left:7%;top:48%;width:54%;height:40%"></div><div class="blk" style="left:64%;top:48%;width:29%;height:18%"></div><div class="blk" style="left:64%;top:70%;width:29%;height:18%"></div>`;
  return `<div class="thumb" style="--t0:${t0};--t1:${t1};--t2:${t2};--t3:${t3}">
    ${it.otw?'<span class="badge">Open to work</span>':''}
    <div class="win"><div class="tl"><i></i><i></i><i></i></div><div class="h"></div><div class="h2"></div>${blocks}${shotImg(it.url)}</div></div>`;
}

// Live screenshot of the portfolio, framed in the window. The sketch stays underneath
// as a fallback while the screenshot is generated or if it can't be taken.
const SHOT_W = 960, SHOT_H = 600;
const shotUrl = (url, attempt) => `https://s.wordpress.com/mshots/v1/${encodeURIComponent(url)}?w=${SHOT_W}&h=${SHOT_H}${attempt?`&a=${attempt}`:""}`;
function shotImg(url){
  if(!/^https:\/\//i.test(url)) return "";
  return `<img class="shot" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-url="${esc(url)}" data-try="0" src="${esc(shotUrl(url,0))}">`;
}
// The service returns a small "generating" placeholder until the screenshot is ready; retry a few times.
document.addEventListener("load", e => {
  const img = e.target;
  if(!(img instanceof HTMLImageElement) || !img.classList.contains("shot")) return;
  if(img.naturalWidth >= SHOT_W * .9){ img.classList.add("ready"); return; }
  const n = +img.dataset.try + 1;
  if(n > 6) return; // give up; the sketch stays
  img.dataset.try = n;
  setTimeout(() => { if(img.isConnected) img.src = shotUrl(img.dataset.url, n); }, 5000 + n * 2000);
}, true);
// Hover preview: on devices with a mouse, hovering a card scrolls through a full-page
// screenshot of the portfolio, so visitors get a feel for the design before clicking.
const TALL_W = 600, TALL_H = 1800;
const tallUrl = (url, attempt) => `https://s.wordpress.com/mshots/v1/${encodeURIComponent(url)}?w=${TALL_W}&h=${TALL_H}&vpw=1280&vph=3840${attempt?`&a=${attempt}`:""}`;
const canHover = matchMedia("(hover:hover) and (pointer:fine)").matches && !reduceMotion;
function addTall(card){
  const win = card.querySelector(".win"), shot = card.querySelector(".shot");
  if(!win || !shot || win.querySelector(".tall")) return;
  const img = new Image();
  img.className = "tall"; img.alt = ""; img.decoding = "async"; img.referrerPolicy = "no-referrer";
  img.dataset.url = shot.dataset.url; img.dataset.try = "0";
  img.src = tallUrl(img.dataset.url, 0);
  win.appendChild(img);
}
document.addEventListener("load", e => {
  const img = e.target;
  if(!(img instanceof HTMLImageElement) || !img.classList.contains("tall")) return;
  if(img.naturalHeight >= TALL_H * .9){ img.classList.add("ready"); return; }
  const n = +img.dataset.try + 1;
  if(n > 6) return;
  img.dataset.try = n;
  setTimeout(() => { if(img.isConnected) img.src = tallUrl(img.dataset.url, n); }, 6000 + n * 3000);
}, true);
// Warm up the tall screenshot once a card is on screen, so it's ready by the time you hover.
const warm = canHover && "IntersectionObserver" in window ? new IntersectionObserver(entries => {
  for(const e of entries) if(e.isIntersecting){ warm.unobserve(e.target); addTall(e.target); }
}, {rootMargin:"200px"}) : null;
if(canHover) document.addEventListener("mouseover", e => {
  const card = e.target.closest && e.target.closest("a.card"); if(!card) return;
  addTall(card);
  const img = card.querySelector(".tall.ready"), win = card.querySelector(".win");
  if(!img || !win) return;
  const dist = Math.max(0, img.clientHeight - win.clientHeight * .86);
  img.style.setProperty("--dist", `-${dist}px`);
  img.style.setProperty("--dur", `${Math.min(9, Math.max(2.5, dist / 110))}s`);
});
window.renderCardBody = (it) => {
  const c=D[it.domains[0]].c;
  const initials=it.name.split(/\s+/).map(w=>w[0]||"").slice(0,2).join("").toUpperCase();
  return `${thumb(it)}
    <div class="meta">
      <div class="who"><div class="av" style="background:linear-gradient(140deg,${c},color-mix(in oklab,${c} 60%,#000))">${esc(initials)}</div>
        <div style="min-width:0"><h3>${esc(it.name)}</h3><p>${esc(it.role)} · ${esc(it.co)}</p></div></div>
      <div class="tags">${it.domains.map(id=>`<span class="tag" style="--c:${D[id].c}">${esc(D[id].name)}</span>`).join("")}${it.featured?'<span class="tag web" title="Public portfolio featured from the web">From the web</span>':""}</div>
      <div class="foot"><span>${[it.industry, it.country, it.exp ? `${it.exp} yr${it.exp===1?"":"s"}` : ""].filter(v=>v && v!=="—").map(esc).join(" · ")}</span><span class="go">View ›</span></div>
    </div>`;
};
const seen = new Set();
function card(it){
  const key = it.name + "|" + it.url;
  const fresh = !seen.has(key) && !reduceMotion; seen.add(key);
  const vt = it.vt && !reduceMotion ? `;view-transition-name:${it.vt}` : "";
  return `<a class="card${fresh?" reveal":""}" style="--c:${D[it.domains[0]].c}${vt}" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">${renderCardBody(it)}</a>`;
}

function matchesNonDomain(it){
  const q=state.q.trim().toLowerCase();
  if(q && !(`${it.name} ${it.role} ${it.co} ${it.industry}`.toLowerCase().includes(q))) return false;
  if(state.industry && it.industry!==state.industry) return false;
  if(state.exp){const [a,b]=state.exp.split("-").map(Number); if(it.exp<a||it.exp>b) return false;}
  if(state.otw && !it.otw) return false;
  return true;
}
function matches(it){
  if(state.domains.size && !it.domains.some(d=>state.domains.has(d))) return false;
  return matchesNonDomain(it);
}

function renderTiles(){
  const count=id=>ITEMS.filter(it=>it.domains.includes(id)).length;
  $("#tiles").innerHTML = DOMAINS.map((d,i)=>{
    const n=count(d.id);
    return `<button class="tile" style="--c:${d.c};--i:${i}" data-id="${d.id}">
      <span class="glyph">${icon(d.id)}</span>
      <svg class="arrow" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 12L12 4M6 4h6v6"/></svg>
      <div><h3>${esc(d.name)}</h3><p>${loaded ? (n ? `${n} portfolio${n===1?"":"s"}` : esc(d.blurb||"")) : "&nbsp;"}</p></div>
    </button>`;
  }).join("");
}

function renderDomains(){
  const base=ITEMS.filter(matchesNonDomain);
  const count=id=>base.filter(it=>it.domains.includes(id)).length;
  const ct=n=>loaded&&n?` <span class="ct">${n}</span>`:"";
  const all=`<button class="dom all" aria-pressed="${state.domains.size===0}" data-id="">All${ct(base.length)}</button>`;
  $("#domains").innerHTML = all + DOMAINS.map(d=>`<button class="dom" style="--c:${d.c}" aria-pressed="${state.domains.has(d.id)}" data-id="${d.id}"><span class="d"></span>${esc(d.name)}${ct(count(d.id))}</button>`).join("");
}

function countUp(el, to){
  if(reduceMotion || to===0){ el.textContent = to; return; }
  const start=performance.now(), dur=900;
  const step=t=>{const p=Math.min(1,(t-start)/dur); el.textContent=Math.round(to*(1-Math.pow(1-p,3))); if(p<1) requestAnimationFrame(step);};
  requestAnimationFrame(step);
}
let statsDone=false;
function renderStats(){
  if(statsDone || !loaded) return; statsDone=true;
  // Until the wall has a few entries, show what's true about joining instead of zeros.
  const vals = ITEMS.length >= 3
    ? [[ITEMS.length,"Portfolios"],[DOMAINS.length,"Domains"],[ITEMS.filter(i=>i.otw).length,"Open to work"]]
    : [[DOMAINS.length,"Domains"],["Free","To submit"],["100%","Reviewed by hand"]];
  $("#stats").innerHTML = vals.map(([v,l])=>`<div class="stat"><b>${typeof v==="number"?0:esc(v)}</b><span>${l}</span></div>`).join("");
  $("#stats").querySelectorAll("b").forEach((b,i)=>{ if(typeof vals[i][0]==="number") countUp(b, vals[i][0]); });
}

const io = "IntersectionObserver" in window ? new IntersectionObserver(entries=>{
  let i=0;
  for(const e of entries){ if(!e.isIntersecting) continue;
    const el=e.target; io.unobserve(el);
    setTimeout(()=>el.classList.add("in"), Math.min(i++,6)*70);
  }
},{rootMargin:"0px 0px -40px 0px"}) : null;

function render(){
  renderTiles();
  renderDomains();
  renderStats();
  if(!loaded) return;
  let list=ITEMS.filter(matches);
  if(state.sort==="exp-desc") list.sort((a,b)=>b.exp-a.exp);
  else if(state.sort==="name") list.sort((a,b)=>a.name.localeCompare(b.name));
  else list.sort((a,b)=>b.added-a.added);
  const names=[...state.domains].map(id=>esc(D[id].name));
  $("#resultLine").innerHTML = ITEMS.length ? `<b>${list.length}</b> portfolio${list.length===1?"":"s"}` + (names.length?` in <b>${names.join(", ")}</b>`:"") : "";
  $("#grid").innerHTML = list.length ? list.map(card).join("") :
    (ITEMS.length ? `<div class="empty"><h3>Nothing here yet.</h3><p>Try another domain, or clear a filter.</p></div>`
                  : `<div class="empty"><div class="orb"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="7" height="16" rx="2"/><rect x="14" y="4" width="7" height="10" rx="2"/><path d="M17.5 17v4M15.5 19h4"/></svg></div>
                      <h3>The wall is waiting.</h3><p>Be one of the first portfolios people see. It takes a minute.</p>
                      <button class="btn btn-primary" data-submit>Submit your portfolio</button></div>`);
  if(warm) document.querySelectorAll("#grid a.card").forEach(el=>warm.observe(el));
  if(io) document.querySelectorAll(".reveal:not(.in)").forEach(el=>io.observe(el));
  else document.querySelectorAll(".reveal").forEach(el=>el.classList.add("in"));
  const h = state.domains.size===1 ? "#"+[...state.domains][0] : "";
  try{ if(h && location.hash!==h) history.replaceState(null,"",h); else if(!h && D[location.hash.slice(1)]) history.replaceState(null,"",location.pathname+location.search); }catch(_){}
}

// Filter changes morph the grid where the browser supports View Transitions.
const canMorph = !reduceMotion && typeof document.startViewTransition === "function";
function update(){
  if(!canMorph || !loaded) return render();
  const wall = $("#wall").getBoundingClientRect();
  if(wall.top > innerHeight || wall.bottom < 0) return render(); // grid off screen: nothing to animate
  document.startViewTransition(render);
}
const tick = () => { try{ if(navigator.vibrate && navigator.userActivation?.isActive) navigator.vibrate(6); }catch(_){} };
$("#domains").addEventListener("click",e=>{
  const b=e.target.closest(".dom"); if(!b) return;
  const id=b.dataset.id; tick();
  if(!id) state.domains.clear();
  else state.domains.has(id)?state.domains.delete(id):state.domains.add(id);
  update();
});
$("#tiles").addEventListener("click",e=>{
  const b=e.target.closest(".tile"); if(!b) return;
  state.domains=new Set([b.dataset.id]); tick();
  render();
  $("#wall").scrollIntoView({behavior:reduceMotion?"auto":"smooth"});
});
$("#q").oninput=e=>{state.q=e.target.value;render()};
$("#industry").innerHTML=`<option value="">Any industry</option>`+INDUSTRIES.map(r=>`<option>${esc(r)}</option>`).join("");
$("#industry").onchange=e=>{state.industry=e.target.value;update()};
$("#exp").onchange=e=>{state.exp=e.target.value;update()};
$("#sort").onchange=e=>{state.sort=e.target.value;update()};
$("#otw").onchange=e=>{state.otw=e.target.checked;tick();update()};

function fromHash(){const id=location.hash.slice(1); if(D[id]) state.domains=new Set([id]);}
window.addEventListener("hashchange",()=>{fromHash();render()});

// Nav hairline appears once you scroll
const nav=$("#nav");
const onScroll=()=>nav.classList.toggle("scrolled", scrollY>8);
addEventListener("scroll",onScroll,{passive:true}); onScroll();

// Hero globe: real portfolio screenshots on a sphere you can spin. The layout, intro and
// motion follow MotionSites' free "Photo Globe" prompt, rebuilt in CSS 3D because the
// screenshot service doesn't allow cross-origin WebGL textures.
function buildMarquee(){
  const host = $("#globe"), sphere = $("#sphere"); if(!host) return;
  const pool = ITEMS.filter(it => /^https:\/\//i.test(it.url));
  if(pool.length < 8){ $("#globeSec").remove(); return; }
  const visual = pool.filter(it => it.domains.includes("design")), rest = pool.filter(it => !it.domains.includes("design"));
  const pics = [...visual.slice(0,24), ...rest.slice(0,8)];
  const D2R = Math.PI/180;

  // Tile layout: nine latitude bands, tiles of varied width, seeded so it's the same every visit.
  let seed = 20261113; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const BANDS = [11,14,17,21,24,21,17,14,11], GAP = 2.1;
  const total = BANDS.reduce((a,b)=>a+b,0) + GAP*(BANDS.length-1);
  let top = (180 - total)/2; const tiles = [];
  BANDS.forEach((h, ring) => {
    const c = top + h/2, sc = Math.sin(c*D2R), ws = [];
    let sum = 0; const g = GAP/sc;
    while(sum < 360){ const w = h*(.82 + rnd()*.62)/sc; ws.push(w); sum += w + g; }
    if(ws.length > 2 && sum - 360 > (ws[ws.length-1]+g)/2){ sum -= ws.pop() + g; }
    const k = 360/sum; let lon = rnd()*360;
    ws.forEach((w0,i) => {
      const w = w0*k; let t0 = top, hh = h;
      if(rnd() < .45){ const cut = rnd()*.2*h; hh = h - cut; if(rnd() < .5) t0 += cut; }
      tiles.push({ring, idx:i, n:ws.length, lon:lon + w/2, theta:t0 + hh/2, w, h:hh});
      lon += w + g*k;
    });
    top += h + GAP;
  });
  sphere.innerHTML = tiles.map((t,i) => { const it = pics[i % pics.length];
    return `<a class="gt pre" tabindex="-1" draggable="false" title="${esc(it.name)}" style="--c:${D[it.domains[0]].c};--lon:${t.lon.toFixed(2)}deg;--lat:${(90-t.theta).toFixed(2)}deg" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">${shotImg(it.url)}</a>`; }).join("");
  const els = [...sphere.children];
  els.forEach(a => { const img = a.querySelector("img"); if(img) img.draggable = false; });

  // Size every tile for the current globe size.
  function layout(){
    const W = host.clientWidth, R = W*.467;
    host.style.perspective = `${(W*.467*3.7).toFixed(0)}px`;
    sphere.style.setProperty("--R", `${R.toFixed(1)}px`);
    els.forEach((a,i) => { const t = tiles[i];
      const hpx = R*t.h*D2R, wpx = R*Math.sin(t.theta*D2R)*t.w*D2R;
      a.style.width = `${wpx.toFixed(1)}px`; a.style.height = `${hpx.toFixed(1)}px`;
      a.style.margin = `${(-hpx/2).toFixed(1)}px 0 0 ${(-wpx/2).toFixed(1)}px`;
      a.style.setProperty("--gr", `${(hpx*.085).toFixed(1)}px`);
    });
  }
  layout();
  if("ResizeObserver" in window) new ResizeObserver(layout).observe(host);

  // Motion: rest tilt, scroll-coupled spin with coasting, drag with momentum.
  let rotY = -.6, tilt = .2, vel = 0, last = performance.now(), raf = 0, dragging = false, visible = true;
  const apply = () => { sphere.style.transform = `rotateX(${(-tilt).toFixed(4)}rad) rotateY(${rotY.toFixed(4)}rad)`; };
  const frame = now => {
    const dt = Math.min(.05, (now - last)/1000); last = now;
    if(!dragging){ rotY += vel*dt; vel *= Math.exp(-2.6*dt); tilt += (.2 - tilt)*(1 - Math.exp(-2.2*dt)); }
    apply();
    raf = (dragging || Math.abs(vel) > .002 || Math.abs(tilt - .2) > .0005) && visible ? requestAnimationFrame(frame) : 0;
  };
  const kick = () => { if(!raf){ last = performance.now(); raf = requestAnimationFrame(frame); } };
  apply();

  // Intro: the globe inflates from a squashed band while spinning in; tiles fill in from the bottom ring up.
  const intro = () => {
    host.classList.add("built");
    if(reduceMotion){ els.forEach(a => a.classList.remove("pre")); return; }
    vel = 2.6; kick();
    const rings = BANDS.length;
    els.forEach((a,i) => { const t = tiles[i];
      const d = (rings - 1 - t.ring)*.2 + (t.idx / t.n)*.42;
      a.style.transitionDelay = `${d.toFixed(2)}s`;
      a.classList.remove("pre");
      setTimeout(() => { a.style.transitionDelay = ""; }, (d + .6)*1000);
    });
  };
  if(reduceMotion) intro(); else setTimeout(intro, 250);

  if("IntersectionObserver" in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; if(visible) kick(); }, {rootMargin:"120px"}).observe(host);
  if(!reduceMotion){
    let lastY = scrollY;
    addEventListener("scroll", () => { const dy = scrollY - lastY; lastY = scrollY; if(!visible) return;
      vel = Math.max(-6, Math.min(6, vel + dy*.0042)); kick(); }, {passive:true});
  }
  let px = 0, py = 0, moved = 0, track = 0, lt = 0;
  host.addEventListener("pointerdown", e => {
    if(e.button !== 0) return;
    dragging = true; moved = 0; px = e.clientX; py = e.clientY; vel = 0; track = 0; lt = performance.now();
    kick();
  });
  host.addEventListener("pointermove", e => {
    if(!dragging) return;
    const k = 2.6/host.clientWidth, dx = e.clientX - px, dy = e.clientY - py, now = performance.now();
    px = e.clientX; py = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if(moved > 6 && !host.classList.contains("drag")){ host.classList.add("drag"); try{ host.setPointerCapture(e.pointerId); }catch(_){} }
    rotY += dx*k; tilt = Math.max(-.55, Math.min(.75, tilt + dy*k*.8));
    const dt = Math.max(.008, (now - lt)/1000); lt = now;
    track = track*.6 + (dx*k/dt)*.4;
  });
  const end = e => { if(!dragging) return; dragging = false; host.classList.remove("drag");
    try{ host.releasePointerCapture(e.pointerId); }catch(_){}
    vel = Math.max(-6, Math.min(6, track)); kick(); };
  host.addEventListener("pointerup", end); host.addEventListener("pointercancel", end);
  // A drag shouldn't count as a click on the tile under the pointer.
  host.addEventListener("click", e => { if(moved > 6){ e.preventDefault(); e.stopPropagation(); } }, true);
}

// Domain tiles cascade in the first time they're seen.
(() => {
  const t = $("#tiles");
  const show = () => { t.classList.add("shown"); setTimeout(() => t.classList.add("settled"), 1400); };
  if(reduceMotion || !("IntersectionObserver" in window)) return show();
  const o = new IntersectionObserver(es => { if(es.some(e => e.isIntersecting)){ o.disconnect(); show(); } }, {rootMargin:"0px 0px -60px 0px"});
  o.observe(t);
})();

// Mouse-only polish: light that follows the cursor, a gentle tilt, and a "Visit" bubble.
if(canHover){
  const cur = $("#cursor"); document.documentElement.classList.add("has-cursor");
  let last = null, tx = -100, ty = -100, x = -100, y = -100, raf = 0;
  const loop = () => { x += (tx - x) * .22; y += (ty - y) * .22; cur.style.transform = `translate3d(${x}px,${y}px,0)`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(loop) : 0; };
  const clear = el => { el.style.removeProperty("--rx"); el.style.removeProperty("--ry"); };
  document.addEventListener("pointermove", e => {
    if(e.pointerType !== "mouse") return;
    tx = e.clientX; ty = e.clientY; if(!raf) raf = requestAnimationFrame(loop);
    const el = e.target.closest && e.target.closest("a.card, .tile");
    if(last && last !== el) clear(last);
    last = el;
    cur.classList.toggle("on", !!el && !el.classList.contains("tile"));
    if(!el) return;
    const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${(px*100).toFixed(1)}%`); el.style.setProperty("--my", `${(py*100).toFixed(1)}%`);
    if(el.matches("a.card")){ el.style.setProperty("--rx", `${((.5-py)*4).toFixed(2)}deg`); el.style.setProperty("--ry", `${((px-.5)*5).toFixed(2)}deg`); }
  }, {passive:true});
  document.documentElement.addEventListener("mouseleave", () => { cur.classList.remove("on"); if(last){ clear(last); last = null; } });
  document.addEventListener("pointerdown", () => cur.classList.add("down"));
  document.addEventListener("pointerup", () => cur.classList.remove("down"));
  addEventListener("scroll", () => { if(last && !last.matches(":hover")){ clear(last); last = null; cur.classList.remove("on"); } }, {passive:true});
}

// Submit sheet
const dlg=$("#dlg"), picked=new Set();
$("#f-role").innerHTML=TITLES.map(r=>`<option>${esc(r)}</option>`).join("");
$("#f-ind").innerHTML=INDUSTRIES.map(r=>`<option>${esc(r)}</option>`).join("");
function renderPick(){
  $("#f-domains").innerHTML=DOMAINS.map(d=>`<button type="button" style="--c:${d.c}" data-id="${d.id}" aria-pressed="${picked.has(d.id)}">${esc(d.name)}</button>`).join("");
}
$("#f-domains").addEventListener("click",e=>{
  const b=e.target.closest("button"); if(!b) return; const id=b.dataset.id;
  if(picked.has(id)) picked.delete(id); else if(picked.size<3) picked.add(id);
  tick();
  renderPick();
});
function openSheet(){
  picked.clear();
  if(state.domains.size===1) picked.add([...state.domains][0]); // preselect the domain being browsed
  renderPick();$("#f-err").hidden=true;$("#form").hidden=false;$("#thanks").hidden=true;dlg.showModal();
}
document.addEventListener("click",e=>{ if(e.target.closest("[data-submit]")) openSheet(); });
$("#cancel").onclick=()=>dlg.close();
$("#thanksClose").onclick=()=>dlg.close();
dlg.addEventListener("click",e=>{ if(e.target===dlg) dlg.close(); }); // tap outside to dismiss

function showErr(msg){const err=$("#f-err");err.textContent=msg;err.hidden=false}
function showThanks(){$("#form").reset();$("#form").hidden=true;$("#thanks").hidden=false}

$("#form").addEventListener("submit",async e=>{
  e.preventDefault();
  $("#f-err").hidden=true;
  const name=$("#f-name").value.trim(), url=$("#f-url").value.trim();
  if(name.length<2) return showErr("Add your full name so people know whose work this is.");
  if(!/^https:\/\/\S+\.\S+/i.test(url)) return showErr("Add a portfolio link that starts with https://");
  if(!picked.size) return showErr("Pick at least one domain.");
  if($("#f-website").value) return showThanks(); // honeypot: bots fill hidden fields
  const row={name, title:$("#f-role").value, company:$("#f-co").value.trim()||null,
    industry:$("#f-ind").value, country:$("#f-country").value.trim()||null,
    years:Math.min(50,Math.max(0,parseInt($("#f-exp").value)||0)),
    domains:[...picked], url, open_to_work:$("#f-otw").checked, status:"pending"};
  if(!sb){ // demo mode: nothing is saved
    return showThanks();
  }
  const btn=$("#f-submit"); btn.disabled=true; btn.textContent="Submitting…";
  const {error}=await sb.from("portfolios").insert(row);
  btn.disabled=false; btn.textContent="Submit for review";
  if(error){console.error(error); return showErr("We couldn't save that. Check the link and try again in a minute.");}
  showThanks();
});

// Removal requests for featured portfolios
const rm=$("#rm");
document.addEventListener("click",e=>{ if(e.target.closest("[data-remove]")){ $("#rmForm").reset(); $("#rmForm").hidden=false; $("#rmDone").hidden=true; $("#rm-err").hidden=true; rm.showModal(); } });
$("#rmCancel").onclick=()=>rm.close();
$("#rmClose").onclick=()=>rm.close();
rm.addEventListener("click",e=>{ if(e.target===rm) rm.close(); });
$("#rmForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const url=$("#rm-url").value.trim(), note=$("#rm-note").value.trim().slice(0,500)||null, err=$("#rm-err");
  if(!/^https:\/\/\S+\.\S+/i.test(url)){ err.textContent="Paste the portfolio link exactly as it appears on the card."; err.hidden=false; return; }
  if(!sb){ $("#rmForm").hidden=true; $("#rmDone").hidden=false; return; }
  const btn=$("#rm-submit"); btn.disabled=true;
  const {error}=await sb.from("removal_requests").insert({url, note});
  btn.disabled=false;
  if(error){ console.error(error); err.textContent="We couldn't send that. Try again in a minute."; err.hidden=false; return; }
  $("#rmForm").hidden=true; $("#rmDone").hidden=false;
});

fromHash(); render(); load();
})();
