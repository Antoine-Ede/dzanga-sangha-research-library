const GROUP_ID = "6701789";
const API = `https://api.zotero.org/groups/${GROUP_ID}`;
const state = { items: [], collections: new Map(), filtered: [], selected: {}, optionValues: {}, authorLabels: new Map(), ready: false, section:'library', analysisView:'overview' };
const FILTERS = {
  categoryFilter: {param:'category',label:'Catégorie'},
  collectionFilter: {param:'theme',label:'Thème',multi:true},
  scopeFilter: {param:'scope',label:'Portée'},
  siteFilter: {param:'site',label:'Site',multi:true},
  taxonFilter: {param:'taxon',label:'Taxon',multi:true},
  methodFilter: {param:'method',label:'Méthode',multi:true},
  accessFilter: {param:'access',label:'Accès'},
  yearFilter: {param:'year',label:'Année'},
  authorFilter: {param:'author',label:'Auteur'},
  typeFilter: {param:'type',label:'Type'}
};
const TYPE_LABELS = {journalArticle:'Article de revue',book:'Livre',bookSection:'Chapitre de livre',thesis:'Thèse ou mémoire',report:'Rapport',manuscript:'Manuscrit ou projet de recherche',conferencePaper:'Communication ou résumé de congrès',preprint:'Préprint',dataset:'Jeu de données',webpage:'Page web',document:'Document'};
const UNKNOWN = '__unspecified__';
Object.assign(TYPE_LABELS,{newspaperArticle:'Article de presse',magazineArticle:'Article de magazine',film:'Documentaire ou film',videoRecording:'Vidéo',tvBroadcast:'Reportage ou émission TV',radioBroadcast:'Émission radio',podcast:'Podcast'});
const COMMUNICATION_FILTERS = {communicationFormat:'media_format',communicationYear:'media_year',communicationSource:'media_source',communicationOrigin:'media_origin'};

const $ = (id) => document.getElementById(id);
const esc = (s="") => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = (s="") => String(s).normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase();
const normalizedDoi = (s="") => String(s).trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, "").replace(/^doi:\s*/i, "").toLowerCase();
function safeUrl(value) {
  try { const url = new URL(value); return ["https:", "http:"].includes(url.protocol) ? url.href : ""; }
  catch { return ""; }
}
function doiOf(item) {
  return normalizedDoi(item.data.DOI || String(item.data.extra || "").match(/^DOI:\s*(\S+)/im)?.[1] || "");
}

async function fetchAll(endpoint) {
  const out = [];
  let libraryVersion=null;
  async function pageAt(start){
    const sep=endpoint.includes('?')?'&':'?';
    const response=await fetch(`${endpoint}${sep}limit=100&start=${start}`,{headers:{'Zotero-API-Version':'3'},signal:AbortSignal.timeout(30000)});
    if(!response.ok)throw new Error(`Zotero API ${response.status}`);
    const version=response.headers.get('Last-Modified-Version');
    if(libraryVersion&&version&&libraryVersion!==version)throw new Error('Le catalogue a changé pendant le chargement. Rechargez la page.');
    if(version)libraryVersion=version;
    const page=await response.json();
    if(!Array.isArray(page))throw new Error('Réponse Zotero inattendue');
    return {page,total:Number(response.headers.get('Total-Results'))};
  }
  for (let start=0;;start+=100) {
    const {page,total}=await pageAt(start);
    out.push(...page);
    if(start===0&&Number.isInteger(total)&&total>=100&&total<=100000){
      for(let next=100;next<total;next+=300){
        const offsets=[next,next+100,next+200].filter(n=>n<total);
        const pages=await Promise.all(offsets.map(pageAt));
        pages.forEach(p=>out.push(...p.page));
      }
      if(out.length!==total)throw new Error('Catalogue incomplet : rechargez la page.');
      return out;
    }
    if (page.length < 100) break;
  }
  return out;
}

function tagsOf(item) {
  return LibraryModel.tags(item);
}
function yearOf(item) {
  const m = String(item.data.date || "").match(/\b(18|19|20)\d{2}\b/);
  return m ? m[0] : "";
}
function authorNames(item) {
  const cs = (item.data.creators || []).filter(c => ["author","editor"].includes(c.creatorType));
  return cs.map(c => c.name || [c.firstName,c.lastName].filter(Boolean).join(" ")).filter(Boolean);
}
function authorsOf(item) {
  const names = authorNames(item);
  if (names.length <= 4) return names.join(", ");
  return `${names.slice(0,3).join(", ")} et al.`;
}
function authorSurnames(item) {
  return (item.data.creators||[]).filter(c=>['author','editor'].includes(c.creatorType)).map(c=>c.name||c.lastName).filter(Boolean);
}
function sourceOf(item) {
  return item.data.publicationTitle || item.data.bookTitle || item.data.proceedingsTitle ||
         item.data.websiteTitle || item.data.publisher || item.data.institution || item.data.university || item.data.repository || item.data.network || item.data.studio || item.data.label || "";
}
function collectionNames(item) {
  return (item.data.collections || []).map(k => state.collections.get(k)).filter(Boolean);
}
function tagValues(tags,prefix) {
  return tags.filter(t => t.startsWith(prefix)).map(t => t.slice(prefix.length));
}
function canonicalUrl(item) {
  return safeUrl(item.links?.alternate?.href) || `https://www.zotero.org/groups/${GROUP_ID}/items/${encodeURIComponent(item.key)}`;
}
function articleUrl(item) {
  const pdf=pdfUrl(item);
  if (pdf) return pdf;
  const doi=doiOf(item);
  const url=safeUrl(item.data.url);
  if (url) {
    const parsed=new URL(url);
    // With a DOI, a HAL/PubMed record stays a secondary bibliographic link.
    const recordOnly=parsed.hostname==='hal.science'||parsed.hostname.endsWith('.hal.science')||parsed.hostname==='pubmed.ncbi.nlm.nih.gov';
    if (!parsed.username && !parsed.password && (!doi || !recordOnly)) return url;
  }
  return doi ? `https://doi.org/${encodeURIComponent(doi)}` : '';
}
function titleLink(item) {
  const title=esc(item.data.title || '(Sans titre)'),url=articleUrl(item);
  return url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${title}</a>` : title;
}
// A curated document URL identifies a PDF link, not its redistribution rights.
function pdfUrl(item) {
  const value = safeUrl(item.data.url);
  if (!value) return '';
  const url = new URL(value);
  return !url.username && !url.password && /\.pdf$/i.test(url.pathname) ? value : '';
}
function pdfLink(item) {
  const url = pdfUrl(item);
  return url ? `<a class="document-pdf" href="${esc(url)}" target="_blank" rel="noopener">Consulter le PDF</a>` : '';
}
// A repository record is a useful source link even when no full text is available.
function sourceLink(item) {
  const pdf = pdfLink(item);
  if (pdf) return pdf;
  const url = safeUrl(item.data.url);
  if (!url) return '';
  const parsed = new URL(url);
  if (parsed.username || parsed.password || ['doi.org', 'dx.doi.org'].includes(parsed.hostname)) return '';
  const label = parsed.hostname === 'hal.science' || parsed.hostname.endsWith('.hal.science') ? 'Notice HAL' : 'Source en ligne';
  return `<a class="document-source" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`;
}

function archiveLibrary() {
  const library = globalThis.reservedArchives?.library;
  if (typeof library !== 'string') return '';
  const root = library.replace(/\/Forms\/AllItems\.aspx$/i, '');
  return /^https:\/\/[a-z0-9-]+\.sharepoint\.com\/sites\/[a-z0-9_-]+\/[a-z0-9_-]+(?:%20[a-z0-9_-]+)*$/i.test(root) ? root : '';
}

let privateScans = new Map();

function readScanIndex(rows, items) {
  if (!Array.isArray(rows) || !rows.length) throw Error();
  const locations = new Map(items.map(i => [i.key, i.data.archiveLocation]));
  const scans = new Map();
  for (const row of rows) {
    if (!Array.isArray(row) || row.length !== 3) throw Error();
    const [key, location, path] = row;
    if (typeof key !== 'string' || scans.has(key) || typeof location !== 'string' ||
        !/^APDS-\d{3}$/.test(location) || typeof path !== 'string' ||
        !/\.pdf$/i.test(path) || /[\\%?#\x00-\x1f]/.test(path) ||
        path.split('/').some(s => !s || s === '.' || s === '..')) throw Error();
    if (locations.get(key) === location) scans.set(key, path);
  }
  return scans;
}

// Version 1 binds the encrypted index to this catalogue and library.
async function scanCipher(phrase, scope, stored, rows) {
  const encode = value => new TextEncoder().encode(value);
  const bytes = value => Uint8Array.from(atob(value), c => c.charCodeAt(0));
  const base64 = value => {
    let text = '';
    for (const byte of new Uint8Array(value)) text += String.fromCharCode(byte);
    return btoa(text);
  };
  const random = length => crypto.getRandomValues(new Uint8Array(length));
  const salt = stored ? bytes(stored.salt) : random(16);
  const iv = stored ? bytes(stored.iv) : random(12);
  if (salt.length !== 16 || iv.length !== 12) throw Error();
  const material = await crypto.subtle.importKey('raw', encode(phrase), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    {name:'PBKDF2', salt, iterations:600000, hash:'SHA-256'}, material,
    {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
  const params = {name:'AES-GCM', iv, additionalData:encode(scope)};
  if (stored) {
    const plain = await crypto.subtle.decrypt(params, key, bytes(stored.data));
    return JSON.parse(new TextDecoder().decode(plain));
  }
  const data = await crypto.subtle.encrypt(params, key, encode(JSON.stringify(rows)));
  return {salt:base64(salt), iv:base64(iv), data:base64(data)};
}

function setupScanIndex() {
  const input = $('scanIndex'), forget = $('forgetScans'), status = $('scanStatus');
  const phrase = $('scanPhrase'), save = $('saveIndex'), unlock = $('unlockIndex'), erase = $('eraseIndex');
  const scope = 'apds-index-v1:' + archiveLibrary();
  let rows = null, saved = false, pending = false;
  const controls = () => {
    let available = false;
    try {
      saved = localStorage.getItem(scope) !== null;
      available = !!window.crypto?.subtle;
    } catch { saved = false; }
    $('scanVault').hidden = !saved && !(available && rows);
    save.hidden = saved || !available || !rows;
    unlock.hidden = !saved || !!rows || !available;
    erase.hidden = !saved;
    phrase.disabled = pending || (save.hidden && unlock.hidden);
    forget.hidden = !rows;
    forget.textContent = saved ? 'Retirer les liens de cet onglet' : 'Retirer les liens privés';
    for (const el of [input, forget, save, unlock, erase]) el.disabled = pending;
  };
  const update = (data, message) => {
    const scans = data ? readScanIndex(data, state.items) : new Map();
    privateScans = scans;
    rows = scans.size ? data.filter(([key]) => scans.has(key)) : null;
    input.value = phrase.value = '';
    status.textContent = message || scans.size + ' notice(s) reliée(s) sur ' + data.length + ' entrées.';
    render();
    renderCommunication();
    controls();
  };
  const run = async (action, failure) => {
    if (pending) return;
    pending = true;
    const value = phrase.value;
    phrase.value = '';
    controls();
    try { await action(value); }
    catch { status.textContent = failure; }
    finally { pending = false; controls(); }
  };
  input.onchange = () => {
    const file = input.files[0];
    if (!file) return;
    run(async () => {
      update(null, 'Lecture de l’index…');
      if (file.size > 1000000) throw Error();
      update(JSON.parse(await file.text()));
    }, 'Index invalide. Aucun lien privé chargé.');
  };
  save.onclick = () => run(async value => {
    if (value.trim().length < 16) {
      status.textContent = 'Choisissez une phrase de 16 caractères minimum.';
      return;
    }
    const encrypted = await scanCipher(value, scope, null, rows);
    if (!rows || localStorage.getItem(scope) !== null) throw Error();
    localStorage.setItem(scope, JSON.stringify(encrypted));
    status.textContent = 'Copie chiffrée enregistrée dans ce navigateur.';
  }, 'Enregistrement impossible. Les liens restent disponibles dans cet onglet.');
  unlock.onclick = () => run(async value => {
    const stored = localStorage.getItem(scope);
    if (!stored) throw Error();
    const data = await scanCipher(value, scope, JSON.parse(stored));
    if (stored !== localStorage.getItem(scope)) throw Error();
    update(data);
  }, 'Déverrouillage impossible. Vérifiez la phrase ou rechargez le fichier.');
  forget.onclick = () => update(null, 'Liens privés retirés.');
  erase.onclick = () => run(() => {
    localStorage.removeItem(scope);
    update(null, 'Copie chiffrée et liens privés retirés.');
  }, 'Effacement impossible. Vérifiez les paramètres du navigateur.');
  window.addEventListener('storage', event => {
    if (event.key === scope || event.key === null) update(null, 'Stockage modifié dans un autre onglet.');
  });
  window.addEventListener('pagehide', () => {
    phrase.value = '';
    if (rows) update(null, 'Liens privés retirés.');
  });
  controls();
}

function reservedScanLink(item) {
  const library = archiveLibrary();
  if (library && privateScans.has(item.key)) {
    const path = decodeURIComponent(new URL(library).pathname) + '/' + privateScans.get(item.key);
    const href = library + '/Forms/AllItems.aspx?id=' + encodeURIComponent(path) +
      '&parent=' + encodeURIComponent(path.slice(0, path.lastIndexOf('/')));
    return `<a class="document-source" href="${esc(href)}" target="_blank" rel="noopener noreferrer">Consulter le scan réservé</a>`;
  }
  const documents = globalThis.reservedArchives?.documents;
  if (!library || !documents || !Object.hasOwn(documents, item.key)) return '';
  const id = documents[item.key];
  if (typeof id !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return '';
  return `<a class="document-source" href="${esc(library)}/${esc(id)}.pdf?web=1" target="_blank" rel="noopener noreferrer">Consulter le scan réservé</a>`;
}

function valuesOf(item, id) {
  let values;
  if (id === 'categoryFilter') values = [LibraryModel.category(item)];
  else if (id === 'collectionFilter') values = collectionNames(item).filter(v=>!/^00 |^99 /.test(v));
  else if (id === 'yearFilter') values = [yearOf(item)].filter(Boolean);
  else if (id === 'authorFilter') values = authorSurnames(item).map(v=>norm(v).trim());
  else if (id === 'typeFilter') values = [item.data.itemType].filter(Boolean);
  else values = tagValues(tagsOf(item), {scopeFilter:'SCOPE:',siteFilter:'SITE:',taxonFilter:'TAXON:',methodFilter:'METHOD:',accessFilter:'ACCESS:'}[id]);
  return values.length ? [...new Set(values)] : [UNKNOWN];
}
function optionLabel(id, value) {
  if (value === UNKNOWN) return 'Non renseigné';
  if (id === 'categoryFilter') return LibraryModel.labels[value]||value;
  if (id === 'collectionFilter') return value.replace(/^\d+ - /,'');
  if (id === 'scopeFilter') return {'DSPA-Core':'Données DSPA · Core','DSPA-Relevant':'Contexte et gestion · Relevant'}[value] || value;
  if (id === 'accessFilter') return {Open:'Accès ouvert',Restricted:'Accès restreint','Restricted-Original':'Original en consultation encadrée'}[value] || value;
  if (id === 'typeFilter') return TYPE_LABELS[value] || value;
  if (id === 'authorFilter') return state.authorLabels.get(value)||value;
  return value;
}
function populateFilters() {
  for(const item of state.items)for(const name of authorSurnames(item)){
    const key=norm(name).trim();
    if(!state.authorLabels.has(key))state.authorLabels.set(key,name);
  }
  for (const [id, config] of Object.entries(FILTERS)) {
    state.selected[id] = [];
    const values = [...new Set([...state.items.flatMap(i=>valuesOf(i,id)),...(id==='categoryFilter'?Object.keys(LibraryModel.labels):id==='typeFilter'?['dataset']:[])])];
    values.sort((a,b)=>a===UNKNOWN?1:b===UNKNOWN?-1:id==='yearFilter'?Number(b)-Number(a):optionLabel(id,a).localeCompare(optionLabel(id,b),'fr',{numeric:true}));
    state.optionValues[id] = values;
    for (const value of values) {
      const option=document.createElement('option'); option.value=value; option.textContent=optionLabel(id,value); $(id).appendChild(option);
    }
  }
  const years=state.items.map(yearOf).filter(Boolean).map(Number);
  if(years.length){$('yearFrom').placeholder=String(Math.min(...years));$('yearTo').placeholder=String(Math.max(...years));}
}
function currentCriteria() {
  const corpus = FIXED_CORPORA[state.section];
  if (corpus) $('categoryFilter').value = corpus;
  for (const [id,config] of Object.entries(FILTERS)) {
    const value=$(id).value;
    if(config.multi){if(value&&!state.selected[id].includes(value))state.selected[id].push(value);$(id).value='';}
    else state.selected[id]=value?[value]:[];
  }
  const from=$('yearFrom').value, to=$('yearTo').value;
  const invalid = (from && (!/^\d{4}$/.test(from)||Number(from)<1800||Number(from)>2100)) ||
    (to && (!/^\d{4}$/.test(to)||Number(to)<1800||Number(to)>2100)) || (from&&to&&Number(from)>Number(to));
  return {words:norm($('search').value.trim()).split(/\s+/).filter(Boolean),from,to,invalid,selected:state.selected};
}
function matches(item, criteria, ignore='') {
  if(criteria.invalid)return false;
  const corpus = FIXED_CORPORA[state.section];
  if (corpus && LibraryModel.category(item) !== corpus) return false;
  const year=yearOf(item);
  if(criteria.from&&(!year||Number(year)<Number(criteria.from)))return false;
  if(criteria.to&&(!year||Number(year)>Number(criteria.to)))return false;
  const hay=norm([item.data.title,...authorNames(item),sourceOf(item),doiOf(item),item.data.url,item.data.abstractNote,...tagsOf(item),...collectionNames(item)].join(' '));
  if(!criteria.words.every(w=>hay.includes(w)))return false;
  for(const [id,selected] of Object.entries(criteria.selected)){
    if(id!==ignore&&selected.length&&!selected.some(v=>valuesOf(item,id).includes(v)))return false;
  }
  return true;
}
function updateFacets(criteria) {
  for(const [id,config] of Object.entries(FILTERS)){
    const counts=new Map();
    for(const item of state.items.filter(i=>matches(i,criteria,id)))for(const value of valuesOf(item,id))counts.set(value,(counts.get(value)||0)+1);
    for(const option of Array.from($(id).options)){
      if(!option.value)continue;
      const n=counts.get(option.value)||0, selected=state.selected[id].includes(option.value);
      option.textContent=`${optionLabel(id,option.value)} (${n})`;
      option.disabled=config.multi&&selected || n===0&&!selected;
    }
  }
}
function searchUrl() {
  const url=new URL(location.href);url.search='';url.hash='';
  if($('search').value.trim())url.searchParams.set('q',$('search').value.trim());
  for(const [id,config] of Object.entries(FILTERS))for(const value of state.selected[id])url.searchParams.append(config.param,value);
  if($('yearFrom').value)url.searchParams.set('from',$('yearFrom').value);
  if($('yearTo').value)url.searchParams.set('to',$('yearTo').value);
  if($('sortOrder').value!=='newest')url.searchParams.set('sort',$('sortOrder').value);
  if($('resultView').value!=='table')url.searchParams.set('view',$('resultView').value);
  if($('groupYears').checked)url.searchParams.set('group','year');
  if(state.section!=='library')url.searchParams.set('section',state.section);
  if(state.section==='analysis'&&$('analysisCategory').value)url.searchParams.set('analysis_category',$('analysisCategory').value);
  if(state.section==='communication'){
    if($('communicationSearch').value.trim())url.searchParams.set('media_q',$('communicationSearch').value.trim());
    for(const [id,param] of Object.entries(COMMUNICATION_FILTERS))if($(id).value)url.searchParams.set(param,$(id).value);
  }
  return url.href;
}
function restoreSearch() {
  const params=new URL(location.href).searchParams;
  $('search').value=params.get('q')||'';
  for(const [id,config] of Object.entries(FILTERS)){
    const selected=params.getAll(config.param).map(v=>['taxonFilter','methodFilter','siteFilter'].includes(id)?LibraryModel.canonicalTag(({taxonFilter:'TAXON:',methodFilter:'METHOD:',siteFilter:'SITE:'}[id])+v).split(':').slice(1).join(':'):v).filter(v=>state.optionValues[id].includes(v));
    state.selected[id]=[...new Set(config.multi?selected:selected.slice(0,1))];
    if(!config.multi)$(id).value=state.selected[id][0]||'';
  }
  for(const [id,param] of [['yearFrom','from'],['yearTo','to']])$(''+id).value=/^\d{4}$/.test(params.get(param)||'')?params.get(param):'';
  $('sortOrder').value=['newest','oldest','title','author'].includes(params.get('sort'))?params.get('sort'):'newest';
  $('resultView').value=['cards','list','table'].includes(params.get('view'))?params.get('view'):'table';
  $('groupYears').checked=params.get('group')==='year';
  $('analysisCategory').value=['research','reports','datasets','communication','other'].includes(params.get('analysis_category'))?params.get('analysis_category'):'';
  $('communicationSearch').value=params.get('media_q')||'';
  for(const [id,param] of Object.entries(COMMUNICATION_FILTERS)){
    const value=params.get(param)||'';
    $(id).value=Array.from($(id).options||[]).some(o=>o.value===value)?value:'';
  }
  const section = params.get('section'), category = params.get('category');
  const legacySections = new Map([['reports','reports'],['communication','communication'],['datasets','browse'],['other','browse']]);
  setSection(['browse','reports','analysis','communication','quality','help'].includes(section)
    ? section : (legacySections.get(category) || 'library'));
  setAnalysisView(['overview','corpus','coverage'].includes(params.get('analysis_view'))?params.get('analysis_view'):'overview');
  if(params.get('section')==='quality')setSection('quality');
}
function renderActiveFilters() {
  const buttons=[];
  const chip=(id,value,label)=>`<button type="button" class="filter-chip" data-filter="${esc(id)}" data-value="${esc(value)}" aria-label="${esc('Retirer '+label)}">${esc(label)} <span aria-hidden="true">×</span></button>`;
  if($('search').value.trim())buttons.push(chip('search','',`Recherche : ${$('search').value.trim()}`));
  for(const [id,config] of Object.entries(FILTERS)){
    if(id==='categoryFilter'&&FIXED_CORPORA[state.section])continue;
    for(const value of state.selected[id])buttons.push(chip(id,value,`${config.label} : ${optionLabel(id,value)}`));
  }
  if($('yearFrom').value)buttons.push(chip('yearFrom','','Depuis '+$('yearFrom').value));
  if($('yearTo').value)buttons.push(chip('yearTo','','Jusqu’à '+$('yearTo').value));
  $('activeFilters').innerHTML=buttons.join('');
}
function clearFilter(id, value='') {
  if(FILTERS[id]?.multi)state.selected[id]=state.selected[id].filter(v=>v!==value);
  else if(FILTERS[id]||['search','yearFrom','yearTo'].includes(id))$(id).value='';
  else return;
  applyFilters();
}

function updateStats() {
  const years = state.items.map(yearOf).filter(Boolean).map(Number);
  $("statTotal").textContent = state.items.length;
  $("statCore").textContent = state.items.filter(i=>tagsOf(i).includes("SCOPE:DSPA-Core")).length;
  $("statOpen").textContent = state.items.filter(i=>tagsOf(i).includes("ACCESS:Open")).length;
  $("statYears").textContent = years.length ? `${Math.min(...years)}–${Math.max(...years)}` : "—";
}

function applyFilters() {
  if(!state.ready)return;
  const criteria=currentCriteria(), sort=$('sortOrder').value;
  $('filterWarning').textContent=criteria.invalid?'Choisissez des années entre 1800 et 2100, avec un début antérieur ou égal à la fin.':'';
  state.filtered=state.items.filter(i=>matches(i,criteria)).sort((a,b)=>{
    const title=String(a.data.title).localeCompare(String(b.data.title),'fr');
    if(sort==='title')return title;
    if(sort==='author')return (authorSurnames(a)[0]||'').localeCompare(authorSurnames(b)[0]||'','fr')||title;
    const ya=yearOf(a),yb=yearOf(b);
    if(!ya||!yb)return ya?-1:yb?1:title;
    return (sort==='oldest'?Number(ya)-Number(yb):Number(yb)-Number(ya))||title;
  });
  updateFacets(criteria);renderActiveFilters();
  const url=searchUrl();$('searchLink').href=url;history.replaceState(null,'',url);
  $('shareStatus').textContent='';
  $('exportCsv').disabled=!(state.section==='communication'?communicationSelection():isCatalogueSection(state.section)?state.filtered:state.items).length;
  $('exportCsv').textContent=state.section==='communication'?'Exporter les médias en CSV':isCatalogueSection(state.section)?'Exporter les résultats en CSV':'Exporter la bibliothèque en CSV';
  if(isCatalogueSection(state.section))render();
  if(state.section==='communication')renderCommunication();
  if(state.section==='analysis'&&typeof renderAnalytics==='function')renderAnalytics(state.items);
  if(['analysis','quality'].includes(state.section)&&typeof renderQuality==='function')renderQuality(state.items);
}

const FIXED_CORPORA = {library:'research', reports:'reports'};
function isCatalogueSection(section) {
  return ['library','reports','browse'].includes(section);
}
function setSection(section) {
  const reports=section==='reports', catalogue=isCatalogueSection(section);
  if(section==='quality')section='analysis';
  state.section=section;
  for(const name of ['library','analysis','communication','quality','help']){
    $(name+'Panel').hidden=name!==section;
    $(name+'Tab').setAttribute('aria-pressed',String(name===section));
  }
  $('libraryPanel').hidden=!catalogue;
  $('browseHeading').hidden=section!=='browse';
  $('searchPanel').hidden=!catalogue;
  $('statsPanel').hidden=['help','communication'].includes(section);
  $('exportCsv').hidden=section==='help';
  $('qualityPanel').hidden=section!=='analysis';
  if(section==='analysis')for(const name of ['overview','corpus','coverage'])$('analysis'+name[0].toUpperCase()+name.slice(1)).hidden=false;
  $('reportsTab').setAttribute('aria-pressed',String(reports));
  if(reports)$('libraryTab').setAttribute('aria-pressed','false');
  const corpus = FIXED_CORPORA[section];
  if (corpus) $('categoryFilter').value = corpus;
  $('categoryFilter').disabled=Boolean(corpus);
}

function setAnalysisView(view) {
  state.analysisView='overview';
  for(const name of ['overview','corpus','coverage']){
    $('analysis'+name[0].toUpperCase()+name.slice(1)).hidden=false;
  }
  if(state.ready)applyFilters();
}

function mediaSource(item) {
  return item.data.publicationTitle||item.data.websiteTitle||item.data.studio||item.data.network||item.data.label||item.data.publisher||item.data.institution||'';
}
function mediaCreators(item) {
  return (item.data.creators||[]).map(c=>c.name||[c.firstName,c.lastName].filter(Boolean).join(' ')).filter(Boolean).join(', ');
}
function mediaValue(item,id) {
  return ({communicationFormat:()=>LibraryModel.mediaFormat(item),communicationYear:()=>yearOf(item)||UNKNOWN,communicationSource:()=>mediaSource(item)||UNKNOWN,communicationOrigin:()=>LibraryModel.mediaOrigin(item)})[id]();
}
function communicationItems() {
  return state.items.filter(LibraryModel.isCommunication).sort((a,b)=>Number(yearOf(b))-Number(yearOf(a))||String(a.data.title||'').localeCompare(String(b.data.title||''),'fr'));
}
function populateCommunicationFilters() {
  const items=communicationItems();
  for(const id of Object.keys(COMMUNICATION_FILTERS)){
    const first=$(id).options[0].text;
    const values=[...new Set(items.map(item=>mediaValue(item,id)))].sort((a,b)=>a===UNKNOWN?1:b===UNKNOWN?-1:id==='communicationYear'?Number(b)-Number(a):a.localeCompare(b,'fr'));
    $(id).innerHTML=`<option value="">${esc(first)}</option>`+values.map(v=>`<option value="${esc(v)}">${esc(v===UNKNOWN?'Non renseigné':v)}</option>`).join('');
  }
}
function communicationSelection() {
  const query=norm($('communicationSearch').value.trim());
  return communicationItems().filter(item=>Object.keys(COMMUNICATION_FILTERS).every(id=>!$(id).value||$(id).value===mediaValue(item,id))&&(!query||norm([item.data.title,mediaCreators(item),mediaSource(item),item.data.abstractNote,item.data.language,...tagsOf(item)].join(' ')).includes(query)));
}
function renderCommunication() {
  const all=communicationItems(),items=communicationSelection(),years=items.map(yearOf).filter(Boolean).map(Number),sources=new Set(items.map(mediaSource).filter(Boolean));
  const period=years.length?`${Math.min(...years)}–${Math.max(...years)}`:'Non renseignée';
  $('communicationStats').innerHTML=[[items.length,'contenus dans la sélection'],[sources.size,'médias ou diffuseurs renseignés'],[period,'période couverte']].map(([n,label])=>`<div><dt>${esc(label)}</dt><dd>${esc(n)}</dd></div>`).join('');
  $('communicationCount').textContent=`${items.length} contenu${items.length===1?'':'s'} sur ${all.length} dans cette rubrique. ${items.length-years.length} sans année renseignée.`;
  if(!items.length){$('communicationResults').innerHTML=`<div class="empty panel"><h3>${all.length?'Aucun contenu ne correspond à ces filtres.':'Aucun média référencé pour le moment.'}</h3><p>${all.length?'Effacez ces filtres pour retrouver les médias recensés.':'Les contenus apparaîtront après leur référencement dans Zotero. Consultez les consignes ci-dessous pour proposer une référence.'}</p></div>`;return;}
  $('communicationResults').innerHTML=`<div class="table-scroll" role="region" tabindex="0" aria-label="Tableau des médias, défilement horizontal"><table class="reference-table"><caption>Médias et communication recensés dans Zotero</caption><thead><tr><th scope="col">Titre et source</th><th scope="col">Année</th><th scope="col">Auteurs ou réalisation</th><th scope="col">Format</th><th scope="col">Média ou diffuseur</th><th scope="col">Nature</th></tr></thead><tbody>${items.map(item=>`<tr><th scope="row">${titleLink(item)}${sourceLink(item)}${reservedScanLink(item)}<a class="table-zotero" href="${esc(canonicalUrl(item))}" target="_blank" rel="noopener">Notice Zotero</a></th><td>${esc(yearOf(item)||'Non renseignée')}</td><td>${esc(mediaCreators(item)||'Non renseignés')}</td><td>${esc(LibraryModel.mediaFormat(item))}</td><td>${esc(mediaSource(item)||'Non renseigné')}</td><td>${esc(LibraryModel.mediaOrigin(item))}</td></tr>`).join('')}</tbody></table></div>`;
}

function archiveInfo(item) {
  const data=item.data;
  if (!data.archive) return '';
  const info=LibraryModel.archiveSummary(item);
  const provenance=[data.archive,data.archiveLocation].filter(Boolean).join(' · ');
  const access=info.sensitive?'Original sensible : consultation encadrée aux APDS.'
    :info.controlled?'Original : consultation encadrée aux APDS.'
    :info.restricted?'Accès restreint signalé dans Zotero.':'';
  return `<div class="archive-info"><p>${esc(provenance)}</p>
    ${info.gaps.length?`<p class="archive-gaps"><strong>À préciser :</strong> ${esc(info.gaps.join(' '))}</p>`
      :info.incomplete?'<p class="archive-gaps">Notice incomplète : consulter les précisions dans Zotero.</p>':''}
    ${access?`<p${info.sensitive?' class="archive-warning"':''}>${access}</p>`:''}
    ${info.publicCopy?'<p>Copie publique expurgée signalée dans la notice.</p>':''}
    ${info.details?`<details><summary>Détails de la notice Zotero</summary><p class="archive-details">${esc(info.details).replace(/\r?\n/g,'<br>')}</p></details>`:''}</div>`;
}

function render() {
  const corpus = FIXED_CORPORA[state.section];
  const total = corpus ? state.items.filter(item=>LibraryModel.category(item)===corpus).length : state.items.length;
  $("resultCount").textContent = `${state.filtered.length} résultat${state.filtered.length!==1?"s":""} sur ${total}`;
  const el=$("results");
  const view=$('resultView').value;
  el.className=`results view-${view}`;
  if (!state.filtered.length) {
    el.innerHTML='<div class="empty panel"><h2>Aucune référence ne correspond à ces critères.</h2><p>Retirez un filtre actif ci-dessus ou élargissez la période.</p></div>';
    return;
  }
  function card(item) {
    const tags=tagsOf(item);
    const doi=doiOf(item);
    const displayTags = tags.filter(t => view==='list'?t.startsWith('SCOPE:')||t.startsWith('ACCESS:'):!t.startsWith("STATUS:") && !t.startsWith("SYSTEM:"));
    const badges = displayTags.map(t => {
      const cls=t.startsWith("SCOPE:")?"scope":t==="ACCESS:Open"?"open":"";
      return `<span class="badge ${cls}">${esc(t)}</span>`;
    }).join("");
    return `<article class="card">
      <div class="card-top">
        <h2>${titleLink(item)}</h2>
        <div class="year">${esc(yearOf(item))}</div>
      </div>
      <p class="authors">${esc(authorsOf(item)||'Auteur non renseigné')}</p>
      <p class="source">${esc(sourceOf(item))}</p>
      <p class="document-type">${esc(TYPE_LABELS[item.data.itemType]||item.data.itemType)}</p>
      ${archiveInfo(item)}
      <div class="badges">${badges}</div>
      <div class="links">
        <a href="${esc(canonicalUrl(item))}" target="_blank" rel="noopener">Notice Zotero</a>
        ${doi ? `<a href="https://doi.org/${encodeURIComponent(doi)}" target="_blank" rel="noopener">DOI</a>` : ""}
        ${sourceLink(item)} ${reservedScanLink(item)}
      </div>
    </article>`;
  }
  function table(items) {
    const rows=items.map(item=>{
      const tags=tagsOf(item);
      return `<tr><th scope="row">${titleLink(item)}${sourceLink(item)}${reservedScanLink(item)}<a class="table-zotero" href="${esc(canonicalUrl(item))}" target="_blank" rel="noopener">Notice Zotero</a>${archiveInfo(item)}</th><td>${esc(yearOf(item)||'Non renseignée')}</td><td>${esc(authorsOf(item)||'Non renseignés')}</td><td>${esc(TYPE_LABELS[item.data.itemType]||item.data.itemType)}</td><td>${esc(tagValues(tags,'SCOPE:').join(', ')||'Non renseignée')}</td><td>${esc(tagValues(tags,'ACCESS:').map(v=>({Open:'Ouvert',Restricted:'Restreint','Restricted-Original':'Original en consultation encadrée'}[v]||v)).join(', ')||'Non renseigné')}</td></tr>`;
    }).join('');
    return `<div class="table-scroll" tabindex="0" role="region" aria-label="Tableau des références, défilement horizontal"><table class="reference-table"><caption>Comparaison des références · le titre ouvre la publication lorsqu'un DOI ou un lien est disponible.</caption><thead><tr><th scope="col">Titre · publication</th><th scope="col">Année</th><th scope="col">Auteurs</th><th scope="col">Type</th><th scope="col">Portée</th><th scope="col">Accès</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  const content=items=>view==='table'?table(items):items.map(card).join('');
  if(!$('groupYears').checked){el.innerHTML=content(state.filtered);return;}
  const groups=new Map();
  for(const item of state.filtered){const year=yearOf(item)||'Non renseignée';if(!groups.has(year))groups.set(year,[]);groups.get(year).push(item);}
  const years=[...groups.keys()].sort((a,b)=>a==='Non renseignée'?1:b==='Non renseignée'?-1:$('sortOrder').value==='oldest'?Number(a)-Number(b):Number(b)-Number(a));
  el.innerHTML=years.map(year=>`<section class="year-group" aria-label="${esc('Année '+year)}"><h2 class="year-heading">${esc(year)} <span>${groups.get(year).length} référence${groups.get(year).length>1?'s':''}</span></h2><div class="year-results">${content(groups.get(year))}</div></section>`).join('');
}

function csvCell(v) {
  let s=String(v??"");
  if (/^[\s]*[=+@-]/.test(s)) s="'"+s;
  return `"${s.replace(/"/g,'""')}"`;
}
function exportCsv() {
  const media=state.section==='communication';
  const rows=[media?['Title','Creators','Year','Format','Media','Origin','Language','Document URL','Zotero URL']:["Title","Authors","Year","Document type","Source","DOI","Collections","Tags","Zotero URL"]];
  for (const i of media?communicationSelection():isCatalogueSection(state.section)?state.filtered:state.items) rows.push(media?[
    i.data.title,mediaCreators(i),yearOf(i),LibraryModel.mediaFormat(i),mediaSource(i),LibraryModel.mediaOrigin(i),i.data.language||'',articleUrl(i),canonicalUrl(i)
  ]:[
    i.data.title,authorNames(i).join('; '),yearOf(i),TYPE_LABELS[i.data.itemType]||i.data.itemType,sourceOf(i),doiOf(i),
    collectionNames(i).join("; "),tagsOf(i).join("; "),canonicalUrl(i)
  ]);
  const csv="\ufeff"+rows.map(r=>r.map(csvCell).join(",")).join("\r\n");
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
  a.download=media?'dzanga_sangha_communication.csv':"dzanga_sangha_research_library.csv"; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}

async function init() {
  const library = archiveLibrary();
  if (library) {
    $('reservedArchiveHome').href = library + '/Forms/AllItems.aspx';
    $('reservedArchiveHome').hidden = false;
    $('reservedArchiveHelp').hidden = false;
  }
  try {
    $("status").textContent="Chargement des collections…";
    const [cols,raw]=await Promise.all([fetchAll(`${API}/collections`),fetchAll(`${API}/items/top?format=json`)]);
    cols.forEach(c=>state.collections.set(c.key,c.data.name));

    $("status").textContent="Chargement des références…";
    state.items=raw.filter(i=>!["note","attachment","annotation"].includes(i.data.itemType));

    updateStats(); populateFilters();populateCommunicationFilters();restoreSearch();state.ready=true;
    if (library) setupScanIndex();
    for(const section of ['library','reports','analysis','communication','quality'])$(section+'Tab').disabled=false;
    applyFilters();
    $("status").style.display="none";
  } catch (e) {
    console.error(e);
    $("status").innerHTML=`Impossible de charger la bibliothèque publique Zotero. L'administrateur doit autoriser la lecture publique du groupe dans Zotero. <small>${esc(e.message)}</small>`;
  }
}
["search",...Object.keys(FILTERS),"yearFrom","yearTo","sortOrder","resultView","groupYears"]
  .forEach(id=>$(id).addEventListener(["search","yearFrom","yearTo"].includes(id)?"input":"change",applyFilters));
$("resetFilters").addEventListener("click",()=>{
  $("search").value="";
  Object.keys(FILTERS).forEach(id=>{$(id).value="";state.selected[id]=[];});
  $('yearFrom').value='';$('yearTo').value='';$('sortOrder').value='newest';
  applyFilters();
});
$('activeFilters').addEventListener('click',e=>{const button=e.target.closest('button[data-filter]');if(button){const id=button.dataset.filter;clearFilter(id,button.dataset.value);$(id).focus();}});
$('copySearch').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(searchUrl());$('shareStatus').textContent='Lien copié. Il conserve tous vos critères.';}
  catch{$('shareStatus').textContent='Copie indisponible : utilisez le lien de cette recherche pour copier son adresse.';}
});
window.addEventListener('popstate',()=>{if(state.ready){restoreSearch();applyFilters();}});
$("exportCsv").addEventListener("click",exportCsv);
$('libraryTab').addEventListener('click',()=>{setSection('library');$('categoryFilter').value='research';$('typeFilter').value='';applyFilters();});
$('reportsTab').addEventListener('click',()=>{setSection('reports');$('typeFilter').value='';applyFilters();});
$('analysisTab').addEventListener('click',()=>{setSection('analysis');applyFilters();});
$('qualityTab').addEventListener('click',()=>{setSection('analysis');applyFilters();$('qualityPanel').scrollIntoView({behavior:'smooth'});});
$('communicationTab').addEventListener('click',()=>{setSection('communication');applyFilters();});
$('communicationSearch').addEventListener('input',applyFilters);
for(const id of Object.keys(COMMUNICATION_FILTERS))$(id).addEventListener('change',applyFilters);
$('communicationReset').addEventListener('click',()=>{$('communicationSearch').value='';for(const id of Object.keys(COMMUNICATION_FILTERS))$(id).value='';applyFilters();});
$('helpTab').addEventListener('click',()=>{
  setSection('help');
  if(state.ready)applyFilters();
  else{const url=new URL(location.href);url.searchParams.set('section','help');history.replaceState(null,'',url.href);}
});
$('qualityIssue').addEventListener('change',()=>renderQuality(state.items));
$('qualityExport').addEventListener('click',exportQualityCsv);
$('analysisCategory').addEventListener('change',applyFilters);
$('browseDatasets').addEventListener('click',()=>{
  setSection('browse');$('resetFilters').click();$('categoryFilter').value='datasets';$('typeFilter').value='dataset';applyFilters();
  $('results').scrollIntoView({behavior:'smooth',block:'start'});
});
for(const section of ['library','reports','analysis','communication','quality'])$(section+'Tab').disabled=true;
const initialSection=new URL(location.href).searchParams.get('section');
setSection(['browse','reports','analysis','communication','quality','help'].includes(initialSection)?initialSection:'library');
init();
