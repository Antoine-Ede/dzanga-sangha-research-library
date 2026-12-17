// Ported from the existing private verify_archive_ui.cjs; only fictitious metadata.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const boundary = src.indexOf('["search",...Object.keys(FILTERS)');
assert(boundary > 0);
const nodes = new Map();
const document = {getElementById(id){if(!nodes.has(id)) nodes.set(id,{options:[],closest:()=>({}),value:'',checked:false,innerHTML:'',textContent:''}); return nodes.get(id);}};
const LibraryModel = require('../library-model.js');
const sampleBook={data:{itemType:'book',tags:[]}};
assert.equal(LibraryModel.category(sampleBook),'research');
assert.equal(LibraryModel.category({...sampleBook,key:'XW29ZRPQ'}),'other');
assert.equal(LibraryModel.category({...sampleBook,key:'W7CXSPNG'}),'reports');
assert.equal(LibraryModel.category({...sampleBook,key:'6CBS4WBB',data:{...sampleBook.data,itemType:'bookSection'}}),'reports');
assert.equal(LibraryModel.category({...sampleBook,key:'6FYKKIWS'}),'other');
assert.equal(LibraryModel.category({...sampleBook,key:'NC8HZD28'}),'communication');
assert.equal(LibraryModel.isCommunication({...sampleBook,key:'NC8HZD28'}),true);
const context = vm.createContext({document, URL, console, assert, LibraryModel, require});
vm.runInContext(src.slice(0,boundary), context);
const analytics=fs.readFileSync(path.join(root,'analytics.js'),'utf8');
vm.runInContext(analytics.slice(0,analytics.indexOf("document.getElementById('publicationTimeline')")),context);
vm.runInContext(`
const testItem={key:'SYNTHETIC',data:{title:'Synthetic archive',itemType:'manuscript',creators:[],date:'',archive:'Bibliothèque <img src=x onerror=alert(1)>',archiveLocation:'APDS-SYNTHETIC',extra:'Copie conservée dans la Bibliothèque des APDS.\\nInformations manquantes : auteur, date.\\nOriginal contenant des éléments sensibles <script>alert(1)</script>',tags:[{tag:'STATUS:Metadata-Incomplete'},{tag:'ACCESS:Restricted-Original'}],collections:[]}};
state.items=[testItem];state.filtered=[testItem];
for(const view of ['table','cards','list']) {
  $('resultView').value=view;render();const html=$('results').innerHTML;
  assert(!html.includes('<img'));assert(!html.includes('<script>'));
  assert(html.includes('&lt;img'));assert(html.includes('&lt;script&gt;'));
  assert(html.includes('À préciser :'));
  assert(html.includes('Détails de la notice Zotero'));
  assert(html.includes('consultation encadrée aux APDS'));
  assert(html.includes('Manuscrit ou projet de recherche'));
  assert(html.includes(view==='table'?'Non renseignés':'Auteur non renseigné'));
}
const dual={...testItem,data:{...testItem.data,tags:[{tag:'ACCESS:Open'},{tag:'ACCESS:Restricted-Original'}]}};
const measured=researchMetrics([testItem,dual]);
assert.equal(measured.controlled,2);
assert.equal(measured.open,1);
assert.equal(measured.access.reduce((n,row)=>n+row[1],0),2);
assert.equal(accessStatus({data:{tags:[{tag:'ACCESS:Open'},{tag:'ACCESS:Restricted'}]}}),'À vérifier');
assert.equal(archiveInfo({data:{}}),'');
const fixtureLibrary = 'https://tenant-demo.sharepoint.com/sites/Pilot/Archives';
const fixtureId = '00000000-0000-4000-8000-000000000001';
for (const library of ['', 'http://tenant-demo.sharepoint.com/sites/Pilot/Archives',
    fixtureLibrary + '?sharing=demo', fixtureLibrary + '#fragment', fixtureLibrary.replace('.com/', '.com.example.org/'),
    fixtureLibrary + '/Forms/AllItems.aspx?id=private', fixtureLibrary + '%2fsecret']) {
  globalThis.reservedArchives = {library, documents:{SYNTHETIC:fixtureId}};
  assert.equal(archiveLibrary(),'');
  assert.equal(reservedScanLink(testItem),'');
}
globalThis.reservedArchives = {library:fixtureLibrary, documents:{SYNTHETIC:'private-title.pdf'}};
assert.equal(reservedScanLink(testItem),'');
globalThis.reservedArchives.documents.SYNTHETIC = fixtureId;
assert(reservedScanLink(testItem).includes(fixtureLibrary + '/' + fixtureId + '.pdf?web=1'));
assert.equal(reservedScanLink({...testItem,key:'toString'}),'');
delete globalThis.reservedArchives;
assert.equal(safeUrl('javascript:alert(1)'),'');
for (const url of ['', 'https://example.org/article', 'javascript:alert(1)', 'https://user:pass@example.org/file.pdf', 'https://example.org/file.pdf/page']) {
  assert.equal(pdfUrl({data:{url}}),'');
}
const pdfItem={...testItem,data:{...testItem.data,url:'https://example.org/copy.PDF?download=1&label=%22',DOI:'10.1234/example'}};
const unchanged=JSON.stringify(pdfItem);
assert(pdfUrl(pdfItem));
assert.equal(articleUrl(pdfItem),pdfUrl(pdfItem));
assert.equal(articleUrl({data:{DOI:'10.1234/example',url:'https://hal.science/synthetic-record'}}),'https://doi.org/10.1234%2Fexample');
assert.equal(articleUrl({data:{DOI:'10.1234/example',url:'https://example.org/official-article'}}),'https://example.org/official-article');
assert.equal(articleUrl({data:{DOI:'10.1234/example',url:'https://example.org/pdf-download?id=1'}}),'https://example.org/pdf-download?id=1');
assert.equal(articleUrl({data:{DOI:'10.1234/example',url:'https://user:pass@example.org/article'}}),'https://doi.org/10.1234%2Fexample');
assert.equal(articleUrl({data:{url:'https://example.org/official-article'}}),'https://example.org/official-article');
state.items=[pdfItem];state.filtered=[pdfItem];
for(const view of ['table','cards','list']) {
  $('resultView').value=view;render();const html=$('results').innerHTML;
  assert.equal((html.match(/Consulter le PDF/g)||[]).length,1);
  assert(html.includes('Notice Zotero'));
  assert(html.includes('consultation encadrée aux APDS'));
  assert(html.includes('&amp;label='));
  assert(titleLink(pdfItem).includes('https://example.org/copy.PDF?download=1&amp;label=%22'));
}
assert.equal(JSON.stringify(pdfItem),unchanged);
const repositoryItem={...testItem,data:{...testItem.data,url:'https://hal.science/synthetic-record',DOI:'10.1234/synthetic'}};
state.items=[repositoryItem];state.filtered=[repositoryItem];
for(const view of ['table','cards','list']) {
  $('resultView').value=view;render();const html=$('results').innerHTML;
  assert.equal((html.match(/Notice HAL/g)||[]).length,1);
  assert(html.includes('https://hal.science/synthetic-record'));
  assert(html.includes('https://doi.org/10.1234%2Fsynthetic'));
  assert(!html.includes('Consulter le PDF'));
  assert(html.includes('Notice Zotero'));
}
for(const url of ['', 'javascript:alert(1)', 'https://user:pass@example.org/record', 'https://doi.org/10.1234/synthetic'])assert.equal(sourceLink({data:{url}}),'');
assert.equal(LibraryModel.category({data:{itemType:'report'}}),'reports');
assert.equal(LibraryModel.category({data:{itemType:'dataset'}}),'datasets');
for(const itemType of ['newspaperArticle','magazineArticle','film','videoRecording','tvBroadcast','radioBroadcast','podcast'])assert.equal(LibraryModel.category({data:{itemType}}),'communication');
assert.equal(LibraryModel.isCommunication({data:{itemType:'webpage',tags:[]}}),false);
assert.equal(LibraryModel.isCommunication({data:{itemType:'webpage',tags:[{tag:'CORPUS:Communication'}]}}),true);
assert.equal(LibraryModel.isCommunication({data:{itemType:'interview',tags:[]}}),false);
assert.equal(LibraryModel.mediaOrigin({data:{itemType:'film',tags:[]}}),'À préciser');
assert.equal(LibraryModel.mediaOrigin({data:{tags:[{tag:'COMMUNICATION:Journalistic'},{tag:'COMMUNICATION:Institutional'}]}}),'À préciser');
const institutionalPage={data:{itemType:'webpage',websiteTitle:'Site fictif',creators:[{creatorType:'author',name:'Organisme fictif'}],tags:[{tag:'CORPUS:Communication'}]}};
assert.equal(sourceOf(institutionalPage),'Site fictif');
assert.equal(mediaSource(institutionalPage),'Site fictif');
assert(!LibraryModel.issues(institutionalPage).includes('Source bibliographique manquante'));
for(const itemType of ['radioBroadcast','film']){
  const broadcast={data:{itemType,...(itemType==='film'?{studio:'Studio fictif'}:{network:'Diffuseur fictif'}),creators:[{creatorType:'producer',name:'Production fictive'}],tags:[]}};
  assert(!LibraryModel.issues(broadcast).includes('Source bibliographique manquante'));
  assert(!LibraryModel.issues(broadcast).includes('Auteur ou responsable manquant'));
  broadcast.data.creators=[{creatorType:'guest',name:'Invité fictif'}];
  assert(LibraryModel.issues(broadcast).includes('Auteur ou responsable manquant'));
}
const mediaFixtures=JSON.parse(require('node:fs').readFileSync('tests/fixtures/communication-items.json','utf8'));
assert.equal(mediaFixtures.filter(LibraryModel.isCommunication).length,3);
assert.equal(researchMetrics(mediaFixtures).total,4);
const timelineFixtures=['journalArticle','thesis','report','newspaperArticle','dataset','manuscript'].map(itemType=>({data:{itemType,date:'2020',tags:[]}}));
const multi={data:{date:'2015',tags:['SITE:A','SITE:B','SITE:A','TAXON:X','TAXON:Y'].map(tag=>({tag}))}};
const matrix=crossTab([multi,testItem],'siteFilter','taxonFilter');
assert.equal(matrix.rows.length,3);
assert.equal(matrix.rows[0].cells.get('X').length,1);
assert.equal(matrix.rows[0].all.length,1);
assert.equal(matrix.rows[2].cells.get(UNKNOWN).length,1);
assert.equal(filterPeriod([multi,testItem],'2015','2015').length,1);
assert.equal(filterPeriod([multi,testItem],'','').length,2);
assert.equal(filterPeriod([multi,testItem],'2016','2012').length,0);
assert.equal(axisValues(multi,'decade')[0],'2010–2019');
renderStackedTimeline(timelineFixtures);
assert.equal(($('publicationTimeline').innerHTML.match(/<li>/g)||[]).length,3);
assert($('publicationTimeline').innerHTML.includes('<td>2</td><td>1</td><td>1</td><td>4</td>'));
renderPublisherAnalysis(['Journal fictif','Diffuseur fictif','Journal fictif',''].map(publicationTitle=>({data:{publicationTitle}})));
assert($('publisherAnalysis').innerHTML.indexOf('Journal fictif')<$('publisherAnalysis').innerHTML.indexOf('Diffuseur fictif'));
assert.equal($('publisherCoverage').textContent,'3 contenus avec source renseignée sur 4.');
state.items=mediaFixtures;renderCommunication();
assert($('communicationCount').textContent.includes('3 contenus sur 3'));
assert(!$('communicationResults').innerHTML.includes('<img'));
$('communicationOrigin').value='Institutionnelle';renderCommunication();
assert($('communicationCount').textContent.includes('1 contenu sur 3'));
assert($('communicationResults').innerHTML.includes('Lou Exemple'));
$('communicationSearch').value='absent';renderCommunication();
assert($('communicationResults').innerHTML.includes('Aucun contenu ne correspond'));
$('communicationOrigin').value='';$('communicationSearch').value='';state.items=[];renderCommunication();
assert($('communicationResults').innerHTML.includes('Aucun média référencé'));
assert(!LibraryModel.issues(testItem).some(x=>/DOI/.test(x)));
assert.equal(LibraryModel.authorNeedsReview({creatorType:'author',firstName:'Martin',lastName:'A'}),true);
for(const c of [{firstName:'A',lastName:'Martin'},{firstName:'Wei',lastName:'Li'},
  {name:'Institut ABC',firstName:'Martin',lastName:'A'},{firstName:'Martin',lastName:'A',creatorType:'translator'}]){
  assert.equal(LibraryModel.authorNeedsReview({creatorType:'author',...c}),false);
}
const retained={data:{creators:[{creatorType:'author',firstName:'Martin',lastName:'A'}],extra:'Texte libre sans marqueur APDS',tags:[]}};
const saved=JSON.stringify(retained);
assert(LibraryModel.issues(retained).includes('Nom/prénom à vérifier : nom réduit à des initiales'));
assert.equal(JSON.stringify(retained),saved);
assert.equal(LibraryModel.archiveSummary(retained).details,'Texte libre sans marqueur APDS');
assert.equal(LibraryModel.archiveSummary(retained).publicCopy,false);
const oneLine={data:{extra:'Informations manquantes ou à confirmer : auteur, date. Original contenant des éléments sensibles ; consultation encadrée.',tags:[]}};
assert.equal(JSON.stringify(LibraryModel.archiveSummary(oneLine).gaps),JSON.stringify(['auteur, date.']));
assert.equal(LibraryModel.archiveSummary(oneLine).sensitive,true);
console.log('PASS: synthetic rendering, escaping, missing metadata, controlled originals and categories');
`, context);
