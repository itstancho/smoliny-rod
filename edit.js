// Редактирование древа семьёй: включено всегда (сайт и офлайн-версия).
// Добавления хранятся в браузере (localStorage), их можно сохранить в файл-копию и выгрузить в .ged.
// Подключается после people.js и до основного скрипта: сначала вливает добавления в BIO и T.
(function(){
const ON = true; // 01.12.2026: дополнение древа включено всегда — и на сайте, и в офлайн-версии
window.FAM_EDIT_ON = ON;
if(!ON) return;

const KEY = "smoliny-rod-family-v1";
const ROOTS = ["alexander_d","nikita_d"];
let storeOk = true;
function load(){ try{ const j = JSON.parse(localStorage.getItem(KEY)||"null"); if(j && j.people) return j; }catch(e){ storeOk=false; } return {people:{}, rels:[], notes:{}}; }
function save(){ D.updated = new Date().toISOString(); try{ localStorage.setItem(KEY, JSON.stringify(D)); if(localStorage.getItem(KEY)) return true; }catch(e){} storeOk=false; alert("Браузер не дал сохранить запись (так бывает в режиме «инкогнито», во встроенном браузере Telegram/WhatsApp или если сайт открыт прямо с Google Диска). Откройте сайт в обычном окне Google Chrome или Safari и попробуйте ещё раз."); return false; }
const D = load();
window.FAM_DATA = D;

const clean = s => String(s||"").replace(/[<>&"]/g,"").trim();
const isF = c => (D.people[c]||{}).sx==="F";

/* другие родственники: код, подпись, пол («Кем приходится» к человеку, из карточки которого добавляют) */
const RELX = [["grandson","Внук","M"],["granddaughter","Внучка","F"],["grandfather","Дедушка","M"],["grandmother","Бабушка","F"],
  ["nephew","Племянник","M"],["niece","Племянница","F"],["uncle","Дядя","M"],["aunt","Тётя","F"],
  ["cousin_m","Двоюродный брат","M"],["cousin_f","Двоюродная сестра","F"],
  ["son_in_law","Зять (муж дочери или сестры)","M"],["daughter_in_law","Невестка (жена сына или брата)","F"],
  ["father_in_law","Тесть или свёкор","M"],["mother_in_law","Тёща или свекровь","F"],
  ["brother_in_law","Шурин, деверь, свояк","M"],["sister_in_law","Золовка, свояченица","F"],
  ["godfather","Крёстный","M"],["godmother","Крёстная","F"],
  ["other_m","Другой родственник","M"],["other_f","Другая родственница","F"]];
/* ── вливаем добавления в данные сайта ── */
const NODE = {}; T.nodes.forEach(n=>NODE[n.c]=n);
const parentsOf = c => T.links.filter(l=>l[0]===c && !l[2]).map(l=>l[1]);
for(const [c,p] of Object.entries(D.people)){
  const by=p.by||"", dy=p.dy||"";
  const l=[];
  if(by) l.push(by+" — "+(p.sx==="F"?"родилась":"родился")+"."+(p.place?" Место рождения: "+p.place+".":""));
  else if(p.place) l.push("Место рождения: "+p.place+".");
  if(p.note) l.push(p.note);
  BIO[c] = {t:p.t, y: by&&dy ? by+" — "+dy : (by||(dy?"? — "+dy:"")), l, sx:p.sx, fam:1, s:"Добавлено семьёй", u:1};
}
for(const r of D.rels){
  if(!BIO[r.a]||!BIO[r.b]) continue;
  if(r.k==="child") T.links.push([r.a, r.b, 0]);            // a — ребёнок, b — родитель
  else if(r.k==="spouse") T.pairs.push([r.a, r.b]);
  else if(r.k==="rel"){                                     // b — другой родственник человека a (племянник, внук, тётя…)
    const lb=(RELX.find(x=>x[0]===r.r)||[0,r.lab||"родственник"])[1];
    const L=BIO[r.b].l=(BIO[r.b].l||[]); L.push("Приходится: "+lb.toLowerCase()+" — "+BIO[r.a].t+".");
  }
  else if(r.k==="sib"){                                      // b — новый брат/сестра человека a
    const n=NODE[r.a];
    if(n){ n.sib = n.sib && !n.sib.q ? n.sib : {c:[]}; if(!n.sib.c.includes(r.b)) n.sib.c.push(r.b); }
    parentsOf(r.a).forEach(p=>T.links.push([r.b, p, 0]));
  }
}
/* исправления семьи у существующих людей: ФИО, годы, основные сведения */
D.over = D.over || {};
const ORIG = {};
for(const [c,o] of Object.entries(D.over)){
  if(!BIO[c] || D.people[c]) continue;
  ORIG[c] = {t:BIO[c].t, y:BIO[c].y, l:(BIO[c].l||[]).slice()};
  if(o.t) BIO[c].t = o.t;
  if(o.y!==undefined) BIO[c].y = o.y;
  if(Array.isArray(o.l)) BIO[c].l = o.l.slice();
}
const BASEL = {}; Object.keys(BIO).forEach(c=>BASEL[c]=(BIO[c].l||[]).slice());
for(const [c,arr] of Object.entries(D.notes||{})){
  if(!BIO[c]) continue;
  BIO[c].l = (BIO[c].l||[]).concat(arr.map(x=>"Записано семьёй: "+x.text));
}

/* ── стили ── */
const css = `
.fe-bar{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 4px}
.fe-btn{font:inherit;font-size:15px;border:1.5px solid var(--accent);background:#fff;color:var(--accent);border-radius:10px;padding:7px 14px;cursor:pointer}
.fe-btn.main{background:var(--accent);color:#fff}
.fe-btn.del{border-color:#b9ada0;color:var(--muted)}
.fe-form label{display:block;font-size:14px;color:var(--muted);margin:12px 0 4px}
.fe-form input,.fe-form select,.fe-form textarea{font:inherit;font-size:16px;width:100%;padding:8px 10px;border:1.5px solid var(--line);border-radius:10px;background:#fff;color:var(--ink)}
.fe-form textarea{min-height:90px}
.fe-form .row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.fe-tag{display:inline-block;font-size:13px;background:var(--qbg);border:1px solid var(--qline);border-radius:8px;padding:1px 8px;margin-left:6px;vertical-align:middle}
#newgen{margin:4px 0 18px}
#newgen .ng{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin-bottom:10px}
#newgen h4{font-size:17px;margin-bottom:6px}
#newgen ul{list-style:none;padding-left:18px;border-left:2px solid var(--line);margin:4px 0 4px 4px}
#newgen li{margin:3px 0}
#newgen a,.fe-list a{color:var(--g);cursor:pointer;text-decoration:underline}
.fe-list{list-style:none;margin:10px 0 20px}
.fe-list li{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;padding:8px 0;border-bottom:1px solid var(--line)}
.fe-list li span.m{color:var(--muted);font-size:14px}
.fe-warn{background:var(--qbg);border:1px solid var(--qline);border-radius:12px;padding:12px 16px;margin:14px 0}
`;
const st=document.createElement("style"); st.textContent=css; document.head.appendChild(st);

/* ── формы ── */
const REL = [["son","Сын","M"],["daughter","Дочь","F"],["wife","Жена","F"],["husband","Муж","M"],
             ["father","Отец","M"],["mother","Мать","F"],["brother","Брат","M"],["sister","Сестра","F"]];
let seq = Date.now();
const newCode = () => "u"+(seq++).toString(36);

function form(title, sub, p, withRel, spouses){
  const opts = `<optgroup label="Ближайшие — встают в древо">`+REL.map(([v,t])=>`<option value="${v}">${t}</option>`).join("")+`</optgroup>`+
    `<optgroup label="Другие родственники — отмечаются в карточке">`+RELX.map(([v,t])=>`<option value="${v}">${t}</option>`).join("")+`</optgroup>`;
  const sp = (spouses||[]).map(c=>`<option value="${c}">${BIO[c].t}</option>`).join("");
  return `<h3>${title}</h3><div class="dmeta">${sub}</div><div class="fe-form">
   ${withRel?`<label>Кем приходится</label><select id="fe-rel" onchange="var x=document.getElementById('fe-sp-w');if(x)x.style.display=/son|daughter/.test(this.value)?'':'none'">${opts}</select>`:""}
   ${withRel?`<p style="font-size:13.5px;color:var(--muted);margin-top:6px">Детей брата или сестры удобнее добавлять из карточки самого брата или сестры: «＋ Родственник» → «Сын» или «Дочь» — тогда связь будет полной. Внуков — так же, из карточки сына или дочери.</p>`:""}
   ${withRel&&sp?`<div id="fe-sp-w"><label>Второй родитель</label><select id="fe-sp">${sp}<option value="">не указывать</option></select></div>`:""}
   <label>Фамилия, имя, отчество</label><input id="fe-t" value="${p.t||""}" placeholder="например, Анна Сергеевна Смолина">
   <div class="row2"><div><label>Год рождения</label><input id="fe-by" value="${p.by||""}" placeholder="1990"></div>
   <div><label>Год смерти</label><input id="fe-dy" value="${p.dy||""}" placeholder="если есть"></div></div>
   <label>Где родился(-ась)</label><input id="fe-pl" value="${p.place||""}" placeholder="город или село">
   <label>Что хочется сохранить</label><textarea id="fe-nt" placeholder="профессия, где жил, памятные события">${p.note||""}</textarea>
   ${withRel?"":`<label>Пол</label><select id="fe-sx"><option value="M"${p.sx==="M"?" selected":""}>мужской</option><option value="F"${p.sx==="F"?" selected":""}>женский</option></select>`}
   <div class="fe-bar"><button class="fe-btn main" id="fe-ok">Сохранить</button><button class="fe-btn del" onclick="closeDr()">Отмена</button></div></div>`;
}
const val = id => clean((document.getElementById(id)||{}).value);
function show(h){ document.getElementById("drin").innerHTML=h; document.getElementById("dr").classList.add("on"); }
function reloadTo(code){ try{ sessionStorage.setItem("fe-reopen", code||""); }catch(e){} location.reload(); }

window.feAdd = function(anchor){
  const spouses=T.pairs.filter(p=>p.includes(anchor)).map(p=>p[0]===anchor?p[1]:p[0]).filter(c=>BIO[c]);
  show(form("Добавить родственника", "к человеку: "+BIO[anchor].t, {}, true, spouses));
  document.getElementById("fe-ok").onclick = ()=>{
    const t=val("fe-t"); if(!t){ alert("Впишите имя."); return; }
    const rel=val("fe-rel"), rx=REL.find(r=>r[0]===rel)||RELX.find(r=>r[0]===rel), sx=rx[2], c=newCode();
    D.people[c]={t, by:val("fe-by"), dy:val("fe-dy"), place:val("fe-pl"), note:val("fe-nt"), sx};
    if(rel==="son"||rel==="daughter"){
      D.rels.push({k:"child",a:c,b:anchor});
      const sp2=val("fe-sp"); if(sp2&&BIO[sp2]) D.rels.push({k:"child",a:c,b:sp2});
    }
    else if(rel==="wife"||rel==="husband") D.rels.push({k:"spouse",a:anchor,b:c});
    else if(rel==="father"||rel==="mother") D.rels.push({k:"child",a:anchor,b:c});
    else if(rel==="brother"||rel==="sister") D.rels.push({k:"sib",a:anchor,b:c});
    else D.rels.push({k:"rel",a:anchor,b:c,r:rel,lab:rx[1]});
    if(save()) reloadTo(c);
  };
};
window.feEdit = function(c){
  const p=D.people[c]; if(!p) return;
  show(form("Изменить запись", "добавлено семьёй", p, false));
  document.getElementById("fe-ok").onclick = ()=>{
    const t=val("fe-t"); if(!t){ alert("Впишите имя."); return; }
    Object.assign(p,{t, by:val("fe-by"), dy:val("fe-dy"), place:val("fe-pl"), note:val("fe-nt"), sx:val("fe-sx")||p.sx});
    if(save()) reloadTo(c);
  };
};
const esc = s => String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const cleanML = s => String(s||"").split(/\r?\n/).map(x=>x.replace(/[<>]/g,"").trim()).filter(Boolean);
function splitY(y){ y=String(y||"").trim(); if(y==="—") return ["",""]; const m=y.match(/^(.*?)\s*—\s*(.*)$/); return m?[m[1].trim(),m[2].trim()]:[y,""]; }
function joinY(a,b){ return a&&b ? a+" — "+b : a ? a+" —" : b ? "— "+b : ""; }
window.feFix = function(c){
  const b=BIO[c]; if(!b) return;
  const [by,dy]=splitY(b.y);
  show(`<h3>Исправить сведения</h3><div class="dmeta">${esc(b.t)}</div><div class="fe-form">
   <label>Фамилия, имя, отчество</label><input id="fe-t" value="${esc(b.t)}">
   <div class="row2"><div><label>Рождение (год или дата)</label><input id="fe-by" value="${esc(by)}" placeholder="1902 или ок. 1850"></div>
   <div><label>Смерть</label><input id="fe-dy" value="${esc(dy)}" placeholder="если есть"></div></div>
   <label>Основные сведения — каждый факт с новой строки</label>
   <textarea id="fe-l" style="min-height:220px">${esc((BASEL[c]||[]).join("\n"))}</textarea>
   <p style="font-size:14px;color:var(--muted);margin-top:6px">Чтобы год встал слева, начните строку с года и тире: «1925 — переехали в Дубну».${D.over[c]?"":" Исходный текст исследования сохранится — его можно будет вернуть кнопкой «Вернуть как было»."}</p>
   <div class="fe-bar"><button class="fe-btn main" id="fe-ok">Сохранить</button><button class="fe-btn del" onclick="closeDr()">Отмена</button></div></div>`);
  document.getElementById("fe-ok").onclick = ()=>{
    const t=val("fe-t"); if(!t){ alert("Впишите имя."); return; }
    const o0=ORIG[c]||{t:b.t,y:b.y,l:BASEL[c]||[]};
    const o={t, y:joinY(val("fe-by"),val("fe-dy")), l:cleanML((document.getElementById("fe-l")||{}).value), d:today()};
    if(o.t===o0.t && o.y===(o0.y||"") && JSON.stringify(o.l)===JSON.stringify(o0.l)){ if(D.over[c]){ delete D.over[c]; if(save()) reloadTo(c); } else closeDr(); return; }
    D.over[c]=o; if(save()) reloadTo(c);
  };
};
window.feRevert = function(c){
  if(!D.over[c]) return;
  if(!confirm("Вернуть сведения о «"+BIO[c].t+"» к тексту исследования? Ваши исправления у этого человека будут удалены.")) return;
  delete D.over[c]; if(save()) reloadTo(c);
};
window.feDel = function(c){
  const p=D.people[c]; if(!p) return;
  if(!confirm("Удалить «"+p.t+"» из древа? Это действие нельзя отменить.")) return;
  delete D.people[c]; D.rels=D.rels.filter(r=>r.a!==c&&r.b!==c); delete D.notes[c];
  if(save()) reloadTo("");
};
window.feNote = function(c){
  show(`<h3>Добавить заметку</h3><div class="dmeta">${BIO[c].t}</div><div class="fe-form">
    <label>Что вы знаете об этом человеке</label><textarea id="fe-nt" placeholder="семейный рассказ, воспоминание, уточнение"></textarea>
    <div class="fe-bar"><button class="fe-btn main" id="fe-ok">Сохранить</button><button class="fe-btn del" onclick="closeDr()">Отмена</button></div></div>`);
  document.getElementById("fe-ok").onclick = ()=>{
    const text=val("fe-nt"); if(!text) return;
    (D.notes[c]=D.notes[c]||[]).push({text, d:new Date().toISOString().slice(0,10)});
    if(save()) reloadTo(c);
  };
};
window.feDelNote = function(c,i){
  if(!confirm("Удалить заметку?")) return;
  D.notes[c].splice(i,1); if(!D.notes[c].length) delete D.notes[c]; if(save()) reloadTo("");
};

/* ── файлы: .ged, копия, загрузка копии ── */
function download(name, text, type){
  const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([text],{type}));
  a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href); a.remove();},500);
}
const today = () => new Date().toISOString().slice(0,10);
window.feGed = function(){
  if(typeof makeGedcom!=="function"){ alert("Не найден модуль выгрузки."); return; }
  download("Род_Вожовых_Кольцовых_Смолиных_"+today()+".ged", makeGedcom(BIO,T,CONF).text, "text/plain;charset=utf-8");
};
window.feBackup = function(){
  download("Наше_древо_копия_"+today()+".json", JSON.stringify(D,null,1), "application/json");
};
window.feRestore = function(inp){
  const f=inp.files&&inp.files[0]; if(!f) return;
  const r=new FileReader();
  r.onload=()=>{ try{
      const j=JSON.parse(r.result); if(!j||!j.people||!Array.isArray(j.rels)) throw 0;
      if(!confirm("Заменить текущие записи записями из копии ("+Object.keys(j.people).length+" чел.)?")) return;
      localStorage.setItem(KEY, JSON.stringify(j)); reloadTo("");
    }catch(e){ alert("Это не файл копии древа."); } };
  r.readAsText(f);
};

/* ── после отрисовки сайта ── */
document.addEventListener("DOMContentLoaded", ()=>{
  // кнопки в карточке человека
  const base = window.open;
  window.open = function(code){
    base(code);
    if(!BIO[code]) return;
    const drin=document.getElementById("drin");
    const mine=!!D.people[code];
    const fixed=!mine && !!D.over[code];
    if(mine||fixed){ const h=drin.querySelector("h3"); if(h) h.insertAdjacentHTML("beforeend",`<span class="fe-tag">${mine?"добавлено семьёй":"исправлено семьёй"}</span>`); }
    let notes="";
    (D.notes[code]||[]).forEach((n,i)=>{ notes+=`<div class="dsrc">Заметка семьи (${n.d}): ${n.text} <a onclick="feDelNote('${code}',${i})">удалить</a></div>`; });
    const sibs=D.rels.filter(r=>r.k==="sib"&&r.a===code&&!NODE[code]).map(r=>r.b).filter(c=>BIO[c]);
    const oth=D.rels.filter(r=>r.k==="rel"&&r.a===code&&BIO[r.b]);
    const othH=oth.length?`<div class="fam"><div><b>Другие родственники:</b> ${oth.map(r=>`${((RELX.find(x=>x[0]===r.r)||[0,r.lab||""])[1]).replace(/ \(.*\)$/,"").toLowerCase()} — <a onclick="open('${r.b}')">${BIO[r.b].t}</a>`).join("; ")}</div></div>`:"";
    const sibH=(sibs.length?`<div class="fam"><div><b>Братья и сёстры:</b> ${sibs.map(c=>`<a onclick="open('${c}')">${BIO[c].t}</a>`).join(", ")}</div></div>`:"")+othH;
    drin.insertAdjacentHTML("beforeend", sibH+notes+`<div class="fe-bar">
      <button class="fe-btn main" onclick="feAdd('${code}')">＋ Родственник</button>
      ${mine?`<button class="fe-btn" onclick="feEdit('${code}')">Изменить</button><button class="fe-btn del" onclick="feDel('${code}')">Удалить</button>`
            :`<button class="fe-btn" onclick="feFix('${code}')">✎ Исправить</button><button class="fe-btn" onclick="feNote('${code}')">＋ Заметка</button>${fixed?`<button class="fe-btn del" onclick="feRevert('${code}')">Вернуть как было</button>`:""}`}</div>`);
  };

  // вкладка «Дополнить древо»
  const tabs=document.querySelector(".tabs");
  if(tabs){ const b=document.createElement("button"); b.className="tab"; b.dataset.p="fam"; b.textContent="Дополнить древо"; tabs.appendChild(b); }
  const pane=document.createElement("section"); pane.className="pane"; pane.id="p-fam";
  const list=Object.entries(D.people).map(([c,p])=>`<li><a onclick="open('${c}')">${p.t}</a><span class="m">${BIO[c]?BIO[c].y:""}</span>
     <button class="fe-btn" onclick="feEdit('${c}')">Изменить</button><button class="fe-btn del" onclick="feDel('${c}')">Удалить</button></li>`).join("");
  const nlist=Object.entries(D.notes).flatMap(([c,arr])=>arr.map((n,i)=>`<li><a onclick="open('${c}')">${BIO[c]?BIO[c].t:c}</a><span class="m">${n.text}</span>
     <button class="fe-btn del" onclick="feDelNote('${c}',${i})">Удалить</button></li>`)).join("");
  const olist=Object.entries(D.over).filter(([c])=>BIO[c]&&!D.people[c]).map(([c,o])=>`<li><a onclick="open('${c}')">${BIO[c].t}</a><span class="m">${BIO[c].y||""}${o.d?" · исправлено "+o.d:""}</span>
     <button class="fe-btn" onclick="feFix('${c}')">Изменить</button><button class="fe-btn del" onclick="feRevert('${c}')">Вернуть как было</button></li>`).join("");
  pane.innerHTML=`<div class="lead" style="max-width:820px">
    <h2 style="margin-bottom:10px">Дополнить древо</h2>
    <p>Сюда можно вписать новых родственников: жён и мужей, детей, внуков, братьев, сестёр и родителей любого человека в древе, а также других родственников: племянников, внуков, дядь и тёть, двоюродных, зятьёв и невесток, крёстных. Откройте карточку человека (на вкладке «Древо» нажмите на его имя) и нажмите <b>«＋ Родственник»</b>. К любому человеку можно добавить и <b>заметку</b> — семейный рассказ или уточнение.</p>
    <p>Сведения о людях, которые уже есть в древе, можно <b>исправить</b>: в карточке нажмите <b>«✎ Исправить»</b> — поменяйте ФИО, годы жизни и основные сведения. Текст исследования не теряется: кнопка <b>«Вернуть как было»</b> восстановит его.</p>
    <p>Жёны, мужья, дети и внуки Александра и Никиты появляются в блоке <b>«Новое поколение»</b> над древом. Остальные — в карточках и в кружках «братья и сёстры» у людей на древе. Другие родственники (племянник, тётя и т. д.) отмечаются в карточке того, к кому их добавили.</p>
    <p>Если человек добавлен дважды (например, его уже вписал кто-то из родных), откройте лишнюю запись и нажмите <b>«Удалить»</b> — или удалите её из списка ниже.</p>
    <div class="fe-warn"><b>Важно.</b> Записи хранятся только в этом браузере на этом компьютере. Чтобы их не потерять, после изменений нажимайте <b>«Сохранить копию записей»</b> и храните файл, например, на флешке или в облаке. На другом компьютере копию можно загрузить кнопкой «Загрузить копию».${storeOk?"":" <br><b>Сейчас браузер не даёт сохранять записи</b> — откройте сайт в Google Chrome или сохраните копию сразу после изменений."}</div>
    <div class="fe-bar">
      <button class="fe-btn main" onclick="feBackup()">Сохранить копию записей</button>
      <label class="fe-btn" style="display:inline-block">Загрузить копию<input type="file" accept=".json" style="display:none" onchange="feRestore(this)"></label>
      <button class="fe-btn" onclick="feGed()">Скачать файл древа (.ged)</button>
    </div>
    <p style="font-size:14px;color:var(--muted)">Файл древа (.ged) содержит всё древо вместе с вашими добавлениями. Его открывают программы-родословные («Древо Жизни», Gramps, MacFamilyTree) и его можно отправить родственникам.</p>
    <h3 style="margin-top:22px">Добавленные люди ${Object.keys(D.people).length?"("+Object.keys(D.people).length+")":""}</h3>
    ${list?`<ul class="fe-list">${list}</ul>`:`<p style="color:var(--muted)">Пока никого. Начните с карточки Александра или Никиты.</p>
      <div class="fe-bar"><button class="fe-btn main" onclick="open('alexander_d')">Карточка Александра</button><button class="fe-btn main" onclick="open('nikita_d')">Карточка Никиты</button></div>`}
    ${olist?`<h3 style="margin-top:18px">Исправленные сведения (${Object.keys(D.over).length})</h3><ul class="fe-list">${olist}</ul>`:""}
    ${nlist?`<h3 style="margin-top:18px">Заметки семьи</h3><ul class="fe-list">${nlist}</ul>`:""}
  </div>`;
  const last=document.querySelector(".pane:last-of-type"); (last||document.body).insertAdjacentElement("afterend",pane);

  // блок «Новое поколение» над древом
  const kidsOf = c => D.rels.filter(r=>r.k==="child"&&r.b===c).map(r=>r.a);
  const spOf = c => D.rels.filter(r=>r.k==="spouse"&&(r.a===c||r.b===c)).map(r=>r.a===c?r.b:r.a);
  const lnk = c => `<a onclick="open('${c}')">${BIO[c].t}</a>${BIO[c].y?` <span style="color:var(--muted)">${BIO[c].y}</span>`:""}`;
  function branch(c, seen){
    if(seen.has(c)) return ""; seen.add(c);
    const sp=spOf(c).filter(x=>BIO[x]);
    const kids=[...new Set(kidsOf(c).concat(...sp.map(kidsOf)))].filter(x=>BIO[x]);
    let h="";
    sp.forEach(s=>{ seen.add(s); h+=`<li>${isF(s)?"жена":"муж"}: ${lnk(s)}</li>`; });
    kids.forEach(k=>{ h+=`<li>${isF(k)?"дочь":"сын"}: ${lnk(k)}${branch(k,seen)}</li>`; });
    return h?`<ul>${h}</ul>`:"";
  }
  const ng=ROOTS.filter(r=>BIO[r]).map(r=>{ const b=branch(r,new Set()); return b?`<div class="ng"><h4>${lnk(r)}</h4>${b}</div>`:""; }).join("");
  const tb=document.querySelector("#p-tree .orient")||document.getElementById("treebox1");
  if(tb){ const d=document.createElement("div"); d.id="newgen";
    d.innerHTML=(ng?`<h3 style="margin:6px 0 10px">Новое поколение</h3>${ng}`:"")+
      `<div class="fe-bar" style="margin:0 0 10px"><button class="fe-btn" onclick="showPane('fam')">✎ Дополнить древо</button></div>`;
    tb.insertAdjacentElement("beforebegin",d); }

  // вернуться к карточке после сохранения
  let re=""; try{ re=sessionStorage.getItem("fe-reopen")||""; sessionStorage.removeItem("fe-reopen"); }catch(e){}
  if(re){ showPane("tree"); setTimeout(()=>open(re),50); }
});
})();
