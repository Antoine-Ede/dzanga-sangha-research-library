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
  fileFilter: {param:'file',label:'Document'},
  languageFilter: {param:'language',label:'Langue'},
  journalFilter: {param:'journal',label:'Revue'},
  institutionFilter: {param:'institution',label:'Organisme'},
  reportFilter: {param:'report_type',label:'Nature du rapport'},
  projectFilter: {param:'project',label:'Projet'},
  typeFilter: {param:'type',label:'Type'}
};
const TYPE_LABELS = {journalArticle:'Article de revue',book:'Livre',bookSection:'Chapitre de livre',thesis:'Thèse ou mémoire',report:'Rapport',manuscript:'Manuscrit ou projet de recherche',conferencePaper:'Communication ou résumé de congrès',preprint:'Préprint',dataset:'Jeu de données',webpage:'Page web',document:'Document'};
const UNKNOWN = '__unspecified__';
Object.assign(TYPE_LABELS,{newspaperArticle:'Article de presse',magazineArticle:'Article de magazine',film:'Documentaire ou film',videoRecording:'Vidéo',tvBroadcast:'Reportage ou émission TV',radioBroadcast:'Émission radio',podcast:'Podcast'});
const COMMUNICATION_FILTERS = {communicationFormat:'media_format',communicationYear:'media_year',communicationSource:'media_source',communicationOrigin:'media_origin',communicationLanguage:'media_language'};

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

// The catalogue and validated scan links are immutable after initial loading.
const facets=new WeakMap();
function valuesOf(item,id) {
  if(!facets.has(item))facets.set(item,new Map());
  const cached=facets.get(item);
  if(!cached.has(id))cached.set(id,facetValues(item,id));
  return cached.get(id);
}
function facetValues(item, id) {
  let values;
  if (id === 'categoryFilter') values = [LibraryModel.category(item)];
  else if (id === 'collectionFilter') values = collectionNames(item).filter(v=>!/^00 |^99 /.test(v));
  else if (id === 'yearFilter') values = [yearOf(item)].filter(Boolean);
  else if (id === 'authorFilter') values = authorSurnames(item).map(v=>norm(v).trim());
  else if (id === 'fileFilter') {
    values=[];
    if(pdfUrl(item))values.push('pdf');
    if(privateScans.has(item.key))values.push('scan');
    if(/^APDS-\d{3}$/.test(item.data.archiveLocation))values.push('apds');
    if(!values.length)values.push('none');
  }
  else if (id === 'accessFilter') {
    values=[{Ouvert:'Open',Restreint:'Restricted','À vérifier':'Conflict'}[accessStatus(item)]||UNKNOWN];
    if(tagsOf(item).includes('ACCESS:Restricted-Original'))values.push('Restricted-Original');
  }
  else if (id === 'languageFilter') values=[item.data.language].filter(Boolean);
  else if (id === 'journalFilter') values=[item.data.itemType==='journalArticle' && item.data.publicationTitle].filter(Boolean);
  else if (id === 'institutionFilter') values=[item.data.institution,item.data.university].filter(Boolean);
  else if (id === 'reportFilter') values=[item.data.reportType].filter(Boolean);
  else if (id === 'projectFilter') values=tagValues(tagsOf(item),'PROJECT:');
  else if (id === 'typeFilter') values = [item.data.itemType].filter(Boolean);
  else values = tagValues(tagsOf(item), {scopeFilter:'SCOPE:',siteFilter:'SITE:',taxonFilter:'TAXON:',methodFilter:'METHOD:'}[id]);
  return values.length ? [...new Set(values)] : [UNKNOWN];
}
function optionLabel(id, value) {
  if (value === UNKNOWN) return 'Non renseigné';
  if (id === 'fileFilter') return {pdf:'Lien PDF direct',scan:'Scan réservé sur SharePoint',apds:'Notice du fonds APDS',none:'Sans lien PDF ni cote APDS'}[value];
  if (id === 'categoryFilter') return LibraryModel.labels[value]||value;
  if (id === 'collectionFilter') return value.replace(/^\d+ - /,'');
  if (id === 'scopeFilter') return {'DSPA-Core':'Données DSPA · Core','DSPA-Relevant':'Contexte et gestion · Relevant'}[value] || value;
  if (id === 'accessFilter') return {Open:'Accès ouvert',Conflict:'À vérifier',Restricted:'Accès restreint','Restricted-Original':'Original en consultation encadrée'}[value] || value;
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
    if(id==='authorFilter')continue;
    for (const value of values) {
      const option=document.createElement('option'); option.value=value; option.textContent=optionLabel(id,value); $(id).appendChild(option);
    }
  }
}
function currentCriteria() {
  const corpus = FIXED_CORPORA[state.section];
  if (corpus) $('categoryFilter').value = corpus;
  for (const [id,config] of Object.entries(FILTERS)) {
    const value=id==='authorFilter'?norm($(id).value).trim():$(id).value;
    if(config.multi){if(value&&!state.selected[id].includes(value))state.selected[id].push(value);$(id).value='';}
    else state.selected[id]=value?[value]:[];
  }
  const from=$('yearFrom').value, to=$('yearTo').value;
  const invalid = (from && (!/^\d{4}$/.test(from)||Number(from)<1800||Number(from)>2100)) ||
    (to && (!/^\d{4}$/.test(to)||Number(to)<1800||Number(to)>2100)) || (from&&to&&Number(from)>Number(to));
  return {words:norm($('search').value.trim()).split(/\s+/).filter(Boolean),from,to,invalid,selected:state.selected};
}
const searchTexts=new WeakMap();
function matches(item, criteria, ignore='') {
  if(criteria.invalid)return false;
  const corpus = FIXED_CORPORA[state.section];
  if (corpus && LibraryModel.category(item) !== corpus) return false;
  const year=yearOf(item);
  if(criteria.from&&(!year||Number(year)<Number(criteria.from)))return false;
  if(criteria.to&&(!year||Number(year)>Number(criteria.to)))return false;
  if(criteria.words.length){
    if(!searchTexts.has(item))searchTexts.set(item,norm([item.data.title,item.data.archiveLocation,item.data.institution,item.data.university,...authorNames(item),sourceOf(item),doiOf(item),item.data.url,item.data.abstractNote,...tagsOf(item),...collectionNames(item)].join(' ')));
    if(!criteria.words.every(w=>searchTexts.get(item).includes(w)))return false;
  }
  for(const [id,selected] of Object.entries(criteria.selected)){
    if(id==='authorFilter' && id!==ignore && selected.length && !state.authorLabels.has(selected[0]) && selected[0]!==UNKNOWN){
      if(!valuesOf(item,id).some(name=>name!==UNKNOWN&&name.includes(selected[0])))return false;
      continue;
    }
    if(id!==ignore&&selected.length&&!selected.some(v=>valuesOf(item,id).includes(v)))return false;
  }
  return true;
}
function updateFacets(criteria) {
  const category=FIXED_CORPORA[state.section]||$('categoryFilter').value;
  const corpus=category?state.items.filter(i=>LibraryModel.category(i)===category):state.items;
  const years=corpus.map(yearOf).filter(Boolean).map(Number);
  $('yearFrom').placeholder=years.length?String(Math.min(...years)):'Début';
  $('yearTo').placeholder=years.length?String(Math.max(...years)):'Fin';
  for(const [id,config] of Object.entries(FILTERS)){
    const counts=new Map();
    for(const item of state.items.filter(i=>matches(i,criteria,id)))for(const value of valuesOf(item,id))counts.set(value,(counts.get(value)||0)+1);
    const active=state.selected[id].length>0;
    const hidden = id==='categoryFilter' ? Boolean(FIXED_CORPORA[state.section]) :
      !active && (id==='methodFilter' && state.section==='reports' ||
        id==='reportFilter' && state.section==='library' ||
        !corpus.some(i=>valuesOf(i,id).some(v=>v!==UNKNOWN && v!=='none')));
    $(id).closest('label').hidden=hidden;
    if(id==='authorFilter'){
      const list=$('authorNames');
      const options=state.optionValues[id].filter(v=>v!==UNKNOWN&&counts.has(v));
      const signature=JSON.stringify(options);
      if(signature!==state.authorOptions){
        list.replaceChildren(...options.map(v=>new Option('',optionLabel(id,v))));
        state.authorOptions=signature;
      }
      continue;
    }
    for(const option of Array.from($(id).options)){
      if(!option.value)continue;
      const n=counts.get(option.value)||0, selected=state.selected[id].includes(option.value);
      const caption=`${optionLabel(id,option.value)} (${n})`;
      if(option.textContent!==caption)option.textContent=caption;
      option.hidden=n===0&&!selected;
      option.disabled=config.multi&&selected || n===0&&!selected;
    }
  }
}
function searchUrl() {
  const url=new URL(location.href);url.search='';url.hash='';
  if(isCatalogueSection(state.section)){
    if($('search').value.trim())url.searchParams.set('q',$('search').value.trim());
    for(const [id,config] of Object.entries(FILTERS))for(const value of state.selected[id])url.searchParams.append(config.param,value);
    if($('yearFrom').value)url.searchParams.set('from',$('yearFrom').value);
    if($('yearTo').value)url.searchParams.set('to',$('yearTo').value);
    if($('sortOrder').value!=='newest')url.searchParams.set('sort',$('sortOrder').value);
    if($('resultView').value!=='table')url.searchParams.set('view',$('resultView').value);
    if($('groupYears').checked)url.searchParams.set('group','year');
  }
  if(state.section!=='library')url.searchParams.set('section',state.section);
  if(state.section==='analysis'){
    for(const [id,param] of Object.entries(analysisParams))if($(id).selectedIndex>0)url.searchParams.set(param,$(id).value);
  }
  if(state.section==='analysis'&&$('analysisCategory').value)url.searchParams.set('analysis_category',$('analysisCategory').value);
  if(state.section==='communication'){
    if($('communicationSearch').value.trim())url.searchParams.set('media_q',$('communicationSearch').value.trim());
    for(const [id,param] of Object.entries(COMMUNICATION_FILTERS))if($(id).value)url.searchParams.set(param,$(id).value);
  }
  return url.href;
}
const savedSearches=new Map();
function restoreCatalogue(params) {
  $('search').value=params.get('q')||'';
  for(const [id,config] of Object.entries(FILTERS)){
    if(id==='authorFilter'){
      const value=params.get('author')||'';
      $(id).value=state.authorLabels.get(value)||value;
      continue;
    }
    const selected=params.getAll(config.param).map(v=>['taxonFilter','methodFilter','siteFilter'].includes(id)?LibraryModel.canonicalTag(({taxonFilter:'TAXON:',methodFilter:'METHOD:',siteFilter:'SITE:'}[id])+v).split(':').slice(1).join(':'):v).filter(v=>state.optionValues[id].includes(v));
    state.selected[id]=[...new Set(config.multi?selected:selected.slice(0,1))];
    if(!config.multi)$(id).value=state.selected[id][0]||'';
  }
  for(const [id,param] of [['yearFrom','from'],['yearTo','to']])$(''+id).value=/^\d{4}$/.test(params.get(param)||'')?params.get(param):'';
  $('sortOrder').value=['newest','oldest','title','author'].includes(params.get('sort'))?params.get('sort'):'newest';
  $('resultView').value=['cards','list','table'].includes(params.get('view'))?params.get('view'):'table';
  $('groupYears').checked=params.get('group')==='year';
}
function restoreSearch() {
  const params=new URL(location.href).searchParams;
  restoreCatalogue(params);
  $('analysisCategory').value=['research','reports','datasets','communication','other'].includes(params.get('analysis_category'))?params.get('analysis_category'):'';
  for(const [id,param] of Object.entries(analysisParams)){
    $(id).value=Array.from($(id).options).some(o=>o.value===params.get(param))?params.get(param):$(id).options[0].value;
  }
  $('communicationSearch').value=params.get('media_q')||'';
  for(const [id,param] of Object.entries(COMMUNICATION_FILTERS)){
    const value=params.get(param)||'';
    $(id).value=Array.from($(id).options||[]).some(o=>o.value===value)?value:'';
  }
  const section = params.get('section'), category = params.get('category');
  const legacySections = new Map([['reports','reports'],['communication','communication'],['datasets','browse'],['other','browse']]);
  setSection(['browse','reports','analysis','communication','quality','help'].includes(section)
    ? section : (legacySections.get(category) || 'library'),true);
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

function analysisItems() {
  const category=$('analysisCategory').value;
  return filterPeriod(state.items.filter(i=>!category||LibraryModel.category(i)===category),
    $('analysisFrom').value,$('analysisTo').value);
}

function selectedItems() {
  if(state.section==='communication')return communicationSelection();
  if(state.section==='analysis')return analysisItems();
  return state.filtered;
}

function accessStatus(item) {
  const tags=tagsOf(item);
  const open=tags.includes('ACCESS:Open'), restricted=tags.includes('ACCESS:Restricted');
  if(open && restricted)return 'À vérifier';
  return open?'Ouvert':restricted?'Restreint':'Non renseigné';
}

function updateStats(items) {
  const years = items.map(yearOf).filter(Boolean).map(Number);
  $("statTotal").textContent = items.length;
  $("statCore").textContent = items.filter(i=>tagsOf(i).includes("SCOPE:DSPA-Core")).length;
  $("statOpen").textContent = items.filter(i=>accessStatus(i)==='Ouvert').length;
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
  if(isCatalogueSection(state.section)){
    updateFacets(criteria);
    const advanced=$('advancedFilters');
    advanced.hidden=!advanced.querySelector('label:not([hidden])');
    renderActiveFilters();
  }
  if($('axis').value===$('columnAxis').value)$('columnAxis').value='decade';
  const url=searchUrl();$('searchLink').href=url;history.replaceState(null,'',url);
  if(isCatalogueSection(state.section))savedSearches.set(state.section,new URL(url).searchParams);
  $('shareStatus').textContent='';
  const items=selectedItems();
  updateStats(items);
  $('exportCsv').disabled=!items.length;
  $('exportCsv').textContent=state.section==='communication'?'Exporter les médias en CSV':isCatalogueSection(state.section)?'Exporter les résultats en CSV':'Exporter le corpus analysé en CSV';
  if(isCatalogueSection(state.section))render();
  if(state.section==='communication')renderCommunication();
  if(state.section==='analysis'&&typeof renderAnalytics==='function')renderAnalytics(items);
  if(['analysis','quality'].includes(state.section)&&typeof renderQuality==='function')renderQuality(analysisItems());
}

const FIXED_CORPORA = {library:'research', reports:'reports'};
function isCatalogueSection(section) {
  return ['library','reports','browse'].includes(section);
}
function setSection(section,fromUrl=false) {
  const reports=section==='reports', catalogue=isCatalogueSection(section);
  if(section==='quality')section='analysis';
  if(state.ready && catalogue && state.section!==section && !fromUrl)
    restoreCatalogue(savedSearches.get(section)||new URLSearchParams());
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
  return ({communicationLanguage:()=>item.data.language||UNKNOWN,communicationFormat:()=>LibraryModel.mediaFormat(item),communicationYear:()=>yearOf(item)||UNKNOWN,communicationSource:()=>mediaSource(item)||UNKNOWN,communicationOrigin:()=>LibraryModel.mediaOrigin(item)})[id]();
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
  for(const id of Object.keys(COMMUNICATION_FILTERS)){
    const possible=new Set(all.filter(item=>Object.keys(COMMUNICATION_FILTERS).every(other=>other===id||!$(other).value||$(other).value===mediaValue(item,other))).map(item=>mediaValue(item,id)));
    for(const option of $(id).options)option.hidden=!!option.value&&!option.selected&&!possible.has(option.value);
    $(id).closest('label').hidden=!$(id).value&&id==='communicationLanguage'&&![...possible].some(v=>v!==UNKNOWN);
  }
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
  exportRecords(selectedItems(),state.section==='communication');
}
function exportRecords(records,media=false) {
  const rows=[media?['Title','Creators','Year','Format','Media','Origin','Language','Document URL','Zotero URL']:["Title","Authors","Year","Document type","Source","DOI","Collections","Tags","Zotero URL"]];
  for (const i of records) rows.push(media?[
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

    if (library && globalThis.reservedArchives?.paths) {
      try { privateScans = readScanIndex(globalThis.reservedArchives.paths, state.items); }
      catch { console.warn('Liens APDS invalides. Catalogue disponible sans les scans.'); }
    }
    const dates=[...new Set(state.items.map(yearOf).filter(Boolean))].sort();
    for(const id of ['analysisFrom','analysisTo'])for(const year of dates)$(id).add(new Option(year,year));
    populateFilters();populateCommunicationFilters();restoreSearch();state.ready=true;
    for(const section of ['library','reports','analysis','communication','quality'])$(section+'Tab').disabled=false;
    applyFilters();
    $("status").style.display="none";
  } catch (e) {
    console.error(e);
    $("status").innerHTML=`Impossible de charger la bibliothèque publique Zotero. L'administrateur doit autoriser la lecture publique du groupe dans Zotero. <small>${esc(e.message)}</small>`;
  }
}
["search",...Object.keys(FILTERS),"yearFrom","yearTo","sortOrder","resultView","groupYears"]
  .forEach(id=>$(id).addEventListener(["search","authorFilter","yearFrom","yearTo"].includes(id)?"input":"change",applyFilters));
$("resetFilters").addEventListener("click",()=>{
  $("search").value="";
  Object.keys(FILTERS).forEach(id=>{$(id).value="";state.selected[id]=[];});
  $('yearFrom').value='';$('yearTo').value='';$('sortOrder').value='newest';
  applyFilters();
});
$('activeFilters').addEventListener('click',e=>{const button=e.target.closest('button[data-filter]');if(button){const id=button.dataset.filter;clearFilter(id,button.dataset.value);if($(id).closest('#advancedFilters')&&!$('advancedFilters').hidden)$('advancedFilters').open=true;
  ($(id).closest('[hidden]')?$('search'):$(id)).focus();}});
$('copySearch').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(searchUrl());$('shareStatus').textContent='Lien copié. Il conserve tous vos critères.';}
  catch{$('shareStatus').textContent='Copie indisponible : utilisez le lien de cette recherche pour copier son adresse.';}
});
window.addEventListener('popstate',()=>{if(state.ready){restoreSearch();applyFilters();}});
$("exportCsv").addEventListener("click",exportCsv);
$('libraryTab').addEventListener('click',()=>{setSection('library');applyFilters();});
$('reportsTab').addEventListener('click',()=>{setSection('reports');applyFilters();});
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
$('qualityIssue').addEventListener('change',()=>renderQuality(analysisItems()));
$('qualityExport').addEventListener('click',exportQualityCsv);
const analysisParams={analysisFrom:'since',analysisTo:'until',axis:'rows',columnAxis:'columns'};
for(const id of ['analysisCategory',...Object.keys(analysisParams)])$(id).addEventListener('change',()=>{
  if($('axis').value===$('columnAxis').value)$('columnAxis').value='decade';
  applyFilters();
});
$('analysisReset').addEventListener('click',()=>{
  for(const id of ['analysisCategory',...Object.keys(analysisParams)])$(id).selectedIndex=0;
  $('qualityIssue').value='';
  applyFilters();
});
$('browseDatasets').addEventListener('click',()=>{
  setSection('browse');$('resetFilters').click();$('categoryFilter').value='datasets';$('typeFilter').value='dataset';applyFilters();
  $('results').scrollIntoView({behavior:'smooth',block:'start'});
});
for(const section of ['library','reports','analysis','communication','quality'])$(section+'Tab').disabled=true;
const initialSection=new URL(location.href).searchParams.get('section');
setSection(['browse','reports','analysis','communication','quality','help'].includes(initialSection)?initialSection:'library');
init();
