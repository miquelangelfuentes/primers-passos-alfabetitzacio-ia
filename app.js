"use strict";

const get = id => document.getElementById(id);
const cerca = get("query");
const etapa = get("stage");
const tema = get("theme");
const modalitat = get("mode");
const form = get("filters");
const results = get("entries");
const collation = new Intl.Collator("ca");
const normalized = text => String(text).normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const indexed = activitats.map(item => ({
  ...item,
  search: normalized([
    item.id, item.nom, item.autor, item.resum, item.objectiu, item.materials,
    item.passos.join(" "), item.evidencies, item.suport, item.marc,
    item.proteccio || "", itineraris[item.tram], temes[item.tema][0],
  ].join(" ")),
}));
const terms = [...glossari].sort((a, b) => collation.compare(a[0], b[0]));
let view = "activitats";

function element(tag, value = "", className = "") {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

function link(label, href) {
  const node = element("a", label);
  node.href = href;
  return node;
}

function source(page, lastPage = page) {
  const range = lastPage === page ? `pàgina ${page}` : `pàgines ${page}–${lastPage}`;
  const pdf = link(`PDF original en anglès, ${range}`, `assets/AI_Literacy_Early_Learning_Classroom.pdf#page=${page}`);
  pdf.hreflang = "en";
  pdf.target = "_blank";
  pdf.rel = "noopener noreferrer";
  return pdf;
}

function options(select, initial, entries) {
  select.add(new Option(initial, ""));
  entries.forEach(([value, name]) => select.add(new Option(name, value)));
}

function field(list, label, value, ordered = false) {
  const content = element("dd");
  if (Array.isArray(value)) {
    const items = element(ordered ? "ol" : "ul");
    value.forEach(text => items.append(element("li", text)));
    content.append(items);
  } else if (typeof value === "string") {
    content.textContent = value;
  } else {
    content.append(value);
  }
  list.append(element("dt", label), content);
}

function card(item, material = false) {
  const key = material ? `${item.id}-M` : item.id;
  const entry = element("details", "", "entry");
  entry.id = key;
  entry.style.setProperty("--accent", temes[item.tema][1]);
  const summary = element("summary");
  summary.append(element("span", item.nom, "entry-title"));
  const metadata = element("span", "", "entry-meta");
  for (const text of [itineraris[item.tram], temes[item.tema][0], key]) metadata.append(element("span", text));
  summary.append(metadata);
  const body = element("div", "", "entry-body");
  const list = element("dl");
  if (material) {
    field(list, "Proposta de fitxa", item.material);
    field(list, "Proposta relacionada", link(`Obriu ${item.id}`, `#fitxa=${item.id}`));
  } else {
    body.append(element("p", item.resum));
    field(list, "Durada", item.durada);
    field(list, "Modalitat", item.mode);
    if (item.proteccio) field(list, "Edat, protecció de dades i alternativa", item.proteccio);
    field(list, "Objectiu d’aprenentatge", item.objectiu);
    field(list, "Preparació i materials", item.materials);
    field(list, "Seqüència d’aula", item.passos, true);
    field(list, "Evidència d’aprenentatge", item.evidencies);
    field(list, "Suports i adaptacions", item.suport);
    field(list, "Encaix curricular orientatiu", item.marc);
    field(list, "Correspondències curriculars", link("Consulteu l’encaix de l’etapa", `correspondencies.html#tram-${item.tram}`));
    field(list, "Material de suport", link("Obriu la proposta de fitxa", `#fitxa=${key}-M`));
  }
  const position = Number(item.id.slice(-2));
  field(list, "Autoria de la proposta original", `${item.autor} - ${item.tram === "inici" ? "K–2" : "3–5"}, proposta ${position}`);
  field(list, "Font", source(item.inici, item.fi));
  field(list, "Enllaç directe", link(`Obriu ${key}`, `#fitxa=${key}`));
  body.append(list);
  entry.append(summary, body);
  return entry;
}

function render(requested = 1, targetId = '') {
  function pageOf(items) {
    const size = 8;
    const max = Math.max(1, Math.ceil(items.length / size));
    const index = targetId ? items.findIndex(row => row.id === targetId) : -1;
    const current = index < 0 ? Math.max(1, Math.min(requested,max)) : Math.floor(index / size) + 1;
    results.dataset.current = current;
    results.dataset.pages = max;
    results.dispatchEvent(new CustomEvent('catalog-page',{detail:{current,max}}));
    return items.slice((current-1)*size,current*size);
  }
  const words = normalized(cerca.value).trim().split(/\s+/).filter(Boolean);
  const visible = haystack => words.every(word => haystack.includes(word));
  for (const id of ["field-stage", "field-theme", "field-mode"]) get(id).hidden = view === "glossari";
  if (view === "glossari") {
    const filtered = terms.filter(term => visible(normalized(term.slice(0, 3).join(" "))));
    const list = element("dl", "", "glossary");
    for (const [ca, en, description, page] of pageOf(filtered)) {
      const term = element("dt", ca);
      const original = element("span", ` - ${en}`);
      original.lang = "en";
      term.append(original);
      const meaning = element("dd", description);
      meaning.append(document.createTextNode(" "), source(page));
      const pair = document.createElement("div");
      pair.append(term, meaning);
      list.append(pair);
    }
    results.replaceChildren(...(filtered.length ? [list] : []));
    get("status").textContent = filtered.length ? `${filtered.length} ${filtered.length === 1 ? "terme" : "termes"}` : "Cap terme. Proveu una altra cerca.";
    return;
  }
  const material = view === "materials";
  const shown = indexed.filter(item => (!etapa.value || item.tram === etapa.value)
    && (!tema.value || item.tema === tema.value) && (!modalitat.value || item.mode === modalitat.value)
    && visible(`${item.search} ${normalized(item.id)}-m ${normalized(item.material.join(" "))}`));
  results.replaceChildren(...pageOf(shown).map(item => card(item, material)));
  const label = material ? (shown.length === 1 ? "material" : "materials") : (shown.length === 1 ? "proposta didàctica" : "propostes didàctiques");
  get("status").textContent = shown.length ? `${shown.length} ${label}` : "Cap resultat. Proveu una altra cerca o esborreu els filtres.";
}

function reset() {
  for (const control of [cerca, etapa, tema, modalitat]) control.value = "";
}

function navigate() {
  const match = /^#fitxa=((?:INI|PRI)-A\d\d)(-M)?$/.exec(location.hash);
  if (!match || !indexed.some(item => item.id === match[1])) return;
  view = match[2] ? "materials" : "activitats";
  get("views").querySelector(`[value="${view}"]`).checked = true;
  reset();
  render(1, match[1]);
  const entry = get(match[1] + (match[2] || ""));
  entry.open = true;
  entry.querySelector("summary").focus();
}

function refresh() {
  if (location.hash.startsWith("#fitxa=")) history.replaceState(null, "", "#cataleg");
  render();
}

options(etapa, "Tots els trams", Object.entries(itineraris));
options(tema, "Tots els temes", Object.entries(temes).map(([id, [label]]) => [id, label]));
options(modalitat, "Totes les opcions", [...new Set(activitats.map(item => item.mode))].map(mode => [mode, mode]));

get("count-activitats").textContent = activitats.length;
get("count-materials").textContent = activitats.length;
get("count-glossari").textContent = terms.length;

form.addEventListener("submit", event => event.preventDefault());
form.addEventListener("input", refresh);
form.addEventListener("reset", event => {
  event.preventDefault();
  reset();
  refresh();
  cerca.focus();
});
get("views").addEventListener("change", event => {
  view = event.target.value;
  refresh();
});
window.addEventListener("hashchange", navigate);
render();
navigate();


// Cerca global
;(() => {
  const main = document.querySelector('main');
  if (!main) return;
  const host = document.createElement('div');
  const menu = document.querySelector('header .controls-group, header nav');
  if (!menu) return;
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.className = 'search-toggle';
  // Lucide Search — https://lucide.dev/icons/search
  trigger.innerHTML = '<svg class="lucide lucide-search" aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg>Cercar';
  menu.append(trigger);
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `<style>
    @media print { :host {display:none!important} }
    dialog{margin:10vh auto auto;border:0;border-radius:1rem;padding:1rem;width:min(38rem,calc(100vw - 3.5rem));color:CanvasText;background:Canvas;color-scheme:light dark;box-shadow:0 12px 50px #0003}
    dialog::backdrop{background:#10203066}
    form{display:flex;align-items:center;border:1px solid currentColor;border-radius:.75rem;padding:0 .9rem;gap:.7rem}
    input,button{background:transparent;color:inherit;font:inherit;border:none;min-height:46px}
    input{flex:1;min-width:0;width:100%;font-size:1rem}
    input::placeholder{color:inherit;opacity:.8}
    button{cursor:pointer}form:focus-within{outline:2px solid currentColor;outline-offset:2px}
    input:focus{outline:none}
    section{max-height:50vh;overflow:auto}
    a,button.result{display:block;text-align:left;width:100%;box-sizing:border-box;color:inherit;text-decoration:none;padding:.75rem;border-bottom:1px solid #8886}
    :is(a,button):hover strong{text-decoration:underline}
    small{display:block;overflow-wrap:anywhere;line-height:1.5}
    output:not(:empty){display:block;padding:.6rem;font-size:.9rem}
  </style><dialog aria-label="Cercar"><form role="search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>
  <input type="search" aria-label="Cerca a tot el catàleg" placeholder="Cerca a tot el catàleg…" autocomplete="off" autofocus><button type="button" aria-label="Tanca" style="font-size:1.5rem">×</button></form>
  <output aria-live="polite"></output><section aria-label="Resultats"></section></dialog>`;
  document.body.append(host);
  const dialog = root.querySelector('dialog');
  trigger.onclick = () => { dialog.showModal(); input.focus(); input.select(); };
  root.querySelector('button').onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  const input = root.querySelector('input'), status = root.querySelector('output'), list = root.querySelector('section');
  const norm = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/’/g,"'");
  const data = [];
  function add(title, body, target) {
    body = body.replace(/\s+/g,' ').trim();
    data.push({title,body,target,key:norm(title+' '+body)});
  }
  let pending = false, failed = false;
  function prepare() {}
  function glossary(term) {
    reset();
    view = 'glossari';
    get('views').querySelector('[value="glossari"]').checked = true;
    get('query').value = term;
    refresh();
    results.tabIndex = -1;
    results.focus();
    results.scrollIntoView({block:'center'});
  }
  for (const x of indexed) {
    add('Activitat · '+x.id+' · '+x.nom, x.resum+' '+x.search, '#fitxa='+x.id);
    add('Material · '+x.id+'-M · '+x.nom, x.material.join(' '), '#fitxa='+x.id+'-M');
  }
  for(const [ca,en,description] of terms) add('Glossari · '+ca, en+' '+description, ()=>glossary(ca));
  function search() {
    list.replaceChildren();
    const q = norm(input.value.trim());
    if (!q) { status.textContent = ''; return; }
    prepare();
    const words = q.split(/\s+/);
    const hits = data.filter(x => words.every(w => x.key.includes(w)))
      .sort((a,b) => Number(norm(b.title).includes(q))-Number(norm(a.title).includes(q)));
    status.textContent = pending ? 'Cercant…' : (hits.length === 1 ? '1 resultat' : hits.length ? hits.length+' resultats' : 'Cap resultat. Proveu altres paraules.') + (failed ? ' No s’han pogut consultar totes les pàgines.' : '');
    for (const {title,body,target} of hits) {
      const link = document.createElement(typeof target === 'string' ? 'a' : 'button');
      if (typeof target === 'string') link.href = target;
      link.className = 'result';
      const label = document.createElement('strong'), snippet = document.createElement('small');
      label.textContent = title;
      const start = Math.max(0,norm(body).indexOf(words[0])-45);
      snippet.textContent = (start?'…':'')+body.slice(start,start+155)+(body.length>start+155?'…':'');
      link.append(label,snippet);
      link.onclick = e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        dialog.close();
        input.value = '';
        search();
        if (typeof target === 'function') target();
        else if (target === location.hash) navigate();
      };
      list.append(link);
    }
    list.scrollTop = 0;
  }
  function openFromMenu() {
    if (location.hash !== '#cercar') return;
    history.replaceState(null, '', location.pathname + location.search);
    trigger.click();
  }
  window.addEventListener('hashchange', openFromMenu);
  openFromMenu();
  input.oninput = search;
  root.querySelector('form').onsubmit = e => { e.preventDefault(); list.firstChild?.click(); };

})();
