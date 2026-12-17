// Real headless browser; fictitious Zotero responses and no external traffic.
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const http=require('node:http');
const assert=require('node:assert/strict');
const {createRequire}=require('node:module');
const root=path.resolve(__dirname,'..');
function playwright(){
  try{return require('playwright');}catch(error){
    if(error.code!=='MODULE_NOT_FOUND')throw error;
    const bundled=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json');
    if(!fs.existsSync(bundled))throw new Error('Playwright required: install locally or use an existing Codex runtime. No automatic download.');
    return createRequire(bundled)('playwright');
  }
}
async function main(){
  const allowed=new Set(['index.html','app.js','library-model.js','reserved-archives.js','analytics.js','quality.js','styles.css','assets/ds-logo-transp-schwarz.png']);
  const fixtures=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/browser-items.json'),'utf8'));
  const server=http.createServer((req,res)=>{
    const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
    if(!allowed.has(name)){res.writeHead(404).end();return;}
    const type=name.endsWith('.js')?'text/javascript':name.endsWith('.css')?'text/css':name.endsWith('.png')?'image/png':'text/html';
    res.writeHead(200,{'Content-Type':type});res.end(fs.readFileSync(path.join(root,name)));
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try{
    const {chromium}=playwright();
    // Prefer an installed browser on Windows, otherwise Playwright's installed binary.
    const chrome=path.join(process.env.PROGRAMFILES||'', 'Google/Chrome/Application/chrome.exe');
    browser=await chromium.launch({headless:true,...(process.platform==='win32'&&fs.existsSync(chrome)?{executablePath:chrome}:{})});
    const context=await browser.newContext({viewport:{width:1440,height:1000},serviceWorkers:'block'});
    const origin=`http://127.0.0.1:${server.address().port}`;
    const errors=[],blocked=[];
    await context.route('**/*',async route=>{
      const request=route.request(),url=new URL(request.url());
      if(url.origin===origin)return route.continue();
      // Navigation contract only; the real public PDF is checked separately.
      if(request.url()==='https://example.org/public-copy.pdf')return route.fulfill({contentType:'text/html',body:'<p>Synthetic PDF destination</p>'});
      if(request.url()==='https://example.org/synthetic')return route.fulfill({contentType:'text/html',body:'<p>Synthetic repository record, no full text</p>'});
      if(url.origin==='https://api.zotero.org'&&request.method()==='GET'){
        const isItems=url.pathname==='/groups/6701789/items/top';
        const isCollections=url.pathname==='/groups/6701789/collections';
        if(isItems||isCollections)return route.fulfill({json:isItems?fixtures:[]});
      }
      blocked.push(url.origin);return route.abort();
    });
    const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
    page.on('dialog',async dialog=>{errors.push('Unexpected dialog');await dialog.dismiss();});
    await page.goto(origin+'/?section=browse');await page.waitForLoadState('networkidle');
    await page.locator('#libraryTab:enabled').waitFor();
    assert.match(await page.locator('#resultCount').innerText(),/3 résultats sur 3/);
    const out=path.join(root,'.local/browser');fs.mkdirSync(out,{recursive:true});
    // Exercise the optional links with synthetic configuration, independent of the live settings.
    const pilot=await context.newPage();
    pilot.on('pageerror',error=>errors.push(error.message));
    const library='https://tenant-demo.sharepoint.com/sites/Pilot/Archives%20pilote';
    const docId='00000000-0000-4000-8000-000000000001';
    let pilotConfig={library:'',documents:{}};
    await pilot.route('**/reserved-archives.js*',route=>route.fulfill({
      contentType:'text/javascript',body:'globalThis.reservedArchives = '+JSON.stringify(pilotConfig)
    }));
    await pilot.goto(origin+'/?section=browse');
    await pilot.locator('#results .card, #results tbody tr').first().waitFor();
    assert(await pilot.locator('#reservedArchiveHome').isHidden());
    assert.equal(await pilot.getByText('Consulter le scan réservé',{exact:true}).count(),0);
    pilotConfig={library:library+'/Forms/AllItems.aspx',documents:{}};
    await pilot.reload();
    await pilot.locator('#results .card, #results tbody tr').first().waitFor();
    assert.equal(await pilot.getByRole('link',{name:'Archives réservées'}).getAttribute('href'),library+'/Forms/AllItems.aspx');
    assert.equal(await pilot.getByRole('link',{name:'Consulter le scan réservé'}).count(),0);
    pilotConfig.documents.SYNTHARCH=docId;
    await pilot.reload();
    await pilot.locator('#libraryTab:enabled').waitFor();
    const destinationUrl=library+'/'+docId+'.pdf?web=1';
    // Intercept only this test destination. No tenant is contacted.
    await context.route(url=>url.href===destinationUrl,route=>route.fulfill({contentType:'text/plain',body:'Document fictif'}));
    for(const view of ['cards','list','table']){
      await pilot.locator('#resultView').selectOption(view);
      const link=pilot.getByRole('link',{name:'Consulter le scan réservé',exact:true});
      assert.equal(await link.count(),1);
      assert.equal(await link.getAttribute('href'),destinationUrl);
      assert.equal(await pilot.locator('#results .document-pdf').count(),1);
      assert.equal(await pilot.getByRole('link',{name:'Notice Zotero',exact:true}).count(),3);
    }
    const pilotPopup=pilot.waitForEvent('popup');
    await pilot.locator('#results tr').filter({hasText:'Consulter le scan réservé'}).screenshot({path:path.join(out,'reserved-scan-demo.png')});
    await pilot.getByRole('link',{name:'Consulter le scan réservé'}).press('Enter');
    const destination=await pilotPopup;await destination.waitForLoadState();
    assert.equal(destination.url(),destinationUrl);
    assert.match(await destination.locator('body').innerText(),/Document fictif/);
    await destination.close();
    pilotConfig.documents={};
    const scan=pilot.getByRole('link',{name:'Consulter le scan réservé'});
    for(const [id,file,expected] of [
      ['APDS-999','Étude A/test.pdf',1],
      ['APDS-998','Étude A/test.pdf',0],
      ['APDS-999','../test.pdf',0],
      ['APDS-999','test?share=abc.pdf',0]
    ]){
      pilotConfig.paths=[['SYNTHARCH',id,file]];
      await pilot.reload();
      await pilot.locator('#reportsTab:enabled').click();
      assert.equal(await scan.count(),expected);
      if(expected) {
        await pilot.locator('#fileFilter').selectOption('scan');
        assert.equal(new URL(pilot.url()).searchParams.get('file'),'scan');
        await pilot.reload();
        await pilot.locator('#reportsTab:enabled').waitFor();
        assert.equal(await pilot.locator('#fileFilter').inputValue(),'scan');
        await pilot.locator('#search').fill('APDS-999');
        assert.equal(await scan.count(),1);
        await pilot.locator('#resetFilters').click();
        assert.equal(await scan.getAttribute('href'),library+'/Forms/AllItems.aspx?id='+encodeURIComponent('/sites/Pilot/Archives pilote/Étude A/test.pdf')+'&parent='+encodeURIComponent('/sites/Pilot/Archives pilote/Étude A'));
        assert.equal(await pilot.locator('#scanIndex,#scanPhrase').count(),0);
      }
    }
    await pilot.close();
    for(const view of ['cards','list','table']){
      await page.locator('#resultView').selectOption(view);
      const pdf=page.locator('#results a.document-pdf');
      assert.equal(await pdf.count(),1);
      assert.equal(await pdf.getAttribute('href'),'https://example.org/public-copy.pdf');
      assert.equal(await page.getByRole('link',{name:'Notice Zotero',exact:true}).count(),3);
      const source=page.locator('#results a.document-source');
      assert.equal(await source.count(),1);
      assert.equal(await source.getAttribute('href'),'https://example.org/synthetic');
      assert.equal(await source.innerText(),'Source en ligne');
      assert.equal(await page.getByRole('link',{name:'Article synthétique — auteurs à vérifier',exact:true}).getAttribute('href'),'https://example.org/synthetic');
      await source.focus();
      const sourceOpened=page.waitForEvent('popup');await page.keyboard.press('Enter');
      const sourceDestination=await sourceOpened;await sourceDestination.waitForLoadState();
      assert.equal(await sourceDestination.locator('p').innerText(),'Synthetic repository record, no full text');
      await sourceDestination.close();
      const pdfTitle=page.getByRole('link',{name:'Rapport synthétique — archive de démonstration',exact:true});
      assert.equal(await pdfTitle.getAttribute('href'),'https://example.org/public-copy.pdf');
      await pdfTitle.focus();
      const opened=page.waitForEvent('popup');await page.keyboard.press('Enter');
      const destination=await opened;await destination.waitForLoadState();
      assert.equal(destination.url(),'https://example.org/public-copy.pdf');
      assert.equal(await destination.locator('p').innerText(),'Synthetic PDF destination');
      await destination.close();
      const archive=page.locator('#results .archive-info').filter({hasText:'APDS-999'});
      const summary=archive.locator('summary');
      assert.equal(await archive.locator('details').getAttribute('open'),null);
      let visible=await archive.innerText();
      assert(!visible.includes('Access verification'));
      assert(visible.includes('À préciser :'));
      assert(visible.includes('Original sensible : consultation encadrée aux APDS.'));
      assert.equal((visible.match(/APDS-999/g)||[]).length,1);
      await summary.focus();await page.keyboard.press('Enter');
      await page.locator('#results details[open]').waitFor();
      assert((await archive.innerText()).includes('Réserve spécifique : annexe absente.'));
      assert.equal(await archive.locator('img,script').count(),0);
      await page.keyboard.press('Enter');
      assert.equal(await archive.locator('details').getAttribute('open'),null);
      await page.locator('#results').screenshot({path:path.join(out,`${view}.png`)});
    }
    // Author values are preserved: suspicious data is signalled, not silently rewritten.
    await page.locator('#authorFilter').fill('a');
    assert.match(await page.locator('#resultCount').innerText(),/1 résultat sur 3/);
    assert((await page.locator('#results').innerText()).includes('auteurs à vérifier'));
    await page.locator('#resetFilters').click();
    await page.locator('#search').fill('texte libre');
    assert.match(await page.locator('#resultCount').innerText(),/1 résultat sur 3/);
    await page.locator('#results summary').click();
    assert((await page.locator('#results').innerText()).includes('annexe non retrouvée'));
    await page.locator('#resetFilters').click();
    await page.locator('#analysisTab').click();
    assert(await page.locator('#analysisPanel').isVisible());
    assert((await page.locator('#analysisSummary').innerText()).includes('Documents'));
    assert(await page.locator('#analysisOverview').isVisible());
    assert((await page.locator('#analysisInsight').innerText()).includes('Pic documentaire'));
    assert(await page.locator('#analysisCorpus').isVisible());
    assert(await page.locator('#analysisOverview').isVisible());
    assert(await page.locator('#analysisCoverage').isVisible());
    assert(await page.locator('#qualityPanel').isVisible());
    assert(await page.locator('#publisherAnalysis').isVisible());
    assert.equal(await page.locator('.chart-legend li').count(),3);
    assert(await page.locator('.year-column.stacked').count()>0);
    await page.screenshot({path:path.join(out,'analysis-desktop.png'),fullPage:true});
    assert.match(await page.locator('#accessTrend').innerText(),/1 sur 1/);
    const openCell=page.locator('#accessTrend button[aria-label^="2013 · Ouvert"]');
    await openCell.focus();await page.keyboard.press('Enter');
    assert(await page.locator('#recordsDialog').isVisible());
    assert.match(await page.locator('#recordsList').innerText(),/Article synthétique/);
    const exportCell=page.waitForEvent('download');
    await page.locator('#recordsExport').click();
    const cellCsv=fs.readFileSync(await (await exportCell).path(),'utf8');
    assert(cellCsv.includes('Article synthétique')&&!cellCsv.includes('Rapport synthétique'));
    await page.keyboard.press('Escape');
    assert(await openCell.evaluate(e=>e===document.activeElement));
    await page.locator('#analysisFrom').selectOption('2013');
    await page.locator('#analysisTo').selectOption('1999');
    assert.match(await page.locator('#periodNotice').innerText(),/invalide/);
    assert(await page.locator('#exportCsv').isDisabled());
    await page.locator('#analysisTo').selectOption('2013');
    await page.locator('#axis').selectOption('taxonFilter');
    await page.locator('#columnAxis').selectOption('siteFilter');
    await page.reload();await page.locator('#analysisTab:enabled').waitFor();
    assert.equal(await page.locator('#statTotal').innerText(),'1');
    assert.equal(await page.locator('#columnAxis').inputValue(),'siteFilter');
    await page.locator('#matrix button').first().click();
    assert.match(await page.locator('#recordsCount').innerText(),/1 notice/);
    await page.keyboard.press('Escape');
    await page.locator('#analysisReset').click();
    await page.locator('[data-analysis-year="1999"]').click();
    assert.match(await page.locator('#recordsList').innerText(),/Rapport synthétique/);
    await page.keyboard.press('Escape');
    await page.locator('#articles').screenshot({path:path.join(out,'articles.png')});
    await page.locator('#coverageGrid').screenshot({path:path.join(out,'coverage.png')});
    await page.locator('#analysisCategory').selectOption('reports');
    assert.match(await page.locator('#accessTrend').innerText(),/Aucun article/);
    assert.equal(await page.locator('#statTotal').innerText(),'1');
    assert.match(await page.locator('#qualityCount').innerText(),/sur 1\./);
    assert.match(await page.locator('#controlledCount').innerText(),/encadrée : 1/);
    assert.doesNotMatch(await page.locator('#analysisCount').innerText(),/Communication incluse/);
    for(const id of ['exportCsv','qualityExport']){
      const next=page.waitForEvent('download');
      await page.locator('#'+id).click();
      const csv=fs.readFileSync(await (await next).path(),'utf8');
      assert(csv.includes('Rapport synthétique')&&!csv.includes('Article synthétique'));
    }
    await page.locator('#analysisCategory').selectOption('');
    await page.locator('#qualityTab').click();
    await page.locator('#qualityIssue').selectOption({label:'Nom/prénom à vérifier : nom réduit à des initiales (1)'});
    assert.match(await page.locator('#qualityCount').innerText(),/1 notices à examiner sur 3/);
    assert((await page.locator('#qualityResults').innerText()).includes('auteurs à vérifier'));
    await page.locator('#libraryTab').click();
    await page.locator('#search').fill('texte libre');
    await page.locator('#helpTab').focus();await page.keyboard.press('Enter');
    assert(await page.locator('#helpPanel').isVisible());
    for(const id of ['searchPanel','statsPanel','libraryPanel','analysisPanel','communicationPanel','qualityPanel','exportCsv'])assert(await page.locator('#'+id).isHidden());
    assert.equal(await page.locator('#helpTab').getAttribute('aria-pressed'),'true');
    assert.equal(new URL(page.url()).searchParams.get('section'),'help');
    assert((await page.locator('#help-pdfs').innerText()).includes('Consulter le PDF'));
    await page.screenshot({path:path.join(out,'help-desktop.png'),fullPage:true});
    await page.setViewportSize({width:390,height:844});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    await page.screenshot({path:path.join(out,'help-mobile.png'),fullPage:true});
    await page.locator('#analysisTab').click();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    await page.screenshot({path:path.join(out,'analysis-mobile.png'),fullPage:true});
    await page.locator('#libraryTab').click();
    assert.equal(await page.locator('#search').inputValue(),'texte libre');
    assert.equal(await page.locator('#categoryFilter').inputValue(),'research');
    await page.locator('#resetFilters').click();
    assert.equal(await page.locator('#categoryFilter').inputValue(),'research');
    assert(!((await page.locator('#results').innerText()).includes('Rapport synthétique')));
    assert.match(await page.locator('#resultCount').innerText(),/1 résultat sur 1/);
    assert(await page.locator('#categoryFilter').isDisabled());
    await page.locator('#resultView').selectOption('list');
    await page.setViewportSize({width:390,height:844});
    await page.locator('#results').screenshot({path:path.join(out,'mobile-list.png')});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    const downloadPromise=page.waitForEvent('download');await page.locator('#exportCsv').click();
    const download=await downloadPromise;await download.saveAs(path.join(out,'synthetic-export.csv'));
    assert(fs.readFileSync(path.join(out,'synthetic-export.csv'),'utf8').includes('Durand A'));
    await page.locator('#reportsTab').click();
    assert.equal(new URL(page.url()).searchParams.get('section'),'reports');
    assert.equal(await page.locator('#categoryFilter').inputValue(),'reports');
    await page.locator('#resetFilters').click();
    assert.equal(await page.locator('#categoryFilter').inputValue(),'reports');
    await page.reload();await page.locator('#reportsTab:enabled').waitFor();
    assert.equal(await page.locator('#reportsTab').getAttribute('aria-pressed'),'true');
    await page.locator('#analysisTab').click();
    await page.locator('#browseDatasets').click();
    assert.equal(await page.locator('#categoryFilter').inputValue(),'datasets');
    assert.equal(await page.locator('#typeFilter').inputValue(),'dataset');
    assert.equal(await page.locator('#libraryTab').getAttribute('aria-pressed'),'false');
    assert(await page.locator('#browseHeading').isVisible());
    await page.locator('#reportsTab').click();
    assert.equal(await page.locator('#typeFilter').inputValue(),'');
    await page.locator('#search').fill('introuvable');
    assert(await page.locator('#authorFilter').isVisible());
    assert.equal(await page.locator('#statTotal').innerText(),'0');
    await page.locator('#resetFilters').click();
    await page.locator('#authorFilter').fill('mart');
    assert.equal(await page.locator('#statTotal').innerText(),'1');
    await page.locator('#advancedFilters summary').click();
    await page.locator('#institutionFilter').selectOption('Institut fictif');
    assert(await page.locator('#methodFilter').isHidden());
    await page.locator('#fileFilter').selectOption('pdf');
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    await page.locator('#searchPanel').screenshot({path:path.join(out,'reports-mobile.png')});
    await page.locator('#libraryTab').click();
    assert.equal(await page.locator('#authorFilter').inputValue(),'');
    assert.equal(await page.locator('#fileFilter').inputValue(),'');
    await page.locator('#journalFilter').selectOption('Revue fictive');
    await page.locator('#accessFilter').selectOption('Open');
    await page.locator('#reportsTab').click();
    assert.equal(await page.locator('#authorFilter').inputValue(),'mart');
    assert.equal(await page.locator('#accessFilter').inputValue(),'');
    assert.equal(await page.locator('#fileFilter').inputValue(),'pdf');
    assert.equal(await page.locator('#statTotal').innerText(),'1');
    await page.reload();await page.locator('#reportsTab:enabled').waitFor();
    assert.equal(await page.locator('#institutionFilter').inputValue(),'Institut fictif');
    assert.equal(await page.locator('#statTotal').innerText(),'1');
    // Communication uses its own filters and exports, with no invented audience.
    const mediaFixtures=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/communication-items.json'),'utf8'));
    await context.route('https://api.zotero.org/groups/6701789/items/top?**',route=>route.fulfill({json:[...fixtures,...mediaFixtures]}));
    const mediaPage=await context.newPage();mediaPage.on('pageerror',error=>errors.push(error.message));
    await mediaPage.goto(origin+'/?section=communication&media_origin=Institutionnelle');await mediaPage.locator('#communicationTab:enabled').waitFor();
    assert(await mediaPage.locator('#communicationPanel').isVisible());
    assert(await mediaPage.locator('#searchPanel').isHidden());assert(await mediaPage.locator('#statsPanel').isHidden());
    assert.match(await mediaPage.locator('#communicationCount').innerText(),/1 contenu sur 3/);
    assert((await mediaPage.locator('#communicationResults').innerText()).includes('Lou Exemple'));
    const mediaDownloadPromise=mediaPage.waitForEvent('download');await mediaPage.locator('#exportCsv').click();
    const mediaDownload=await mediaDownloadPromise;await mediaDownload.saveAs(path.join(out,'communication.csv'));
    const mediaCsv=fs.readFileSync(path.join(out,'communication.csv'),'utf8');assert(mediaCsv.includes('Documentaire fictif'));assert(!mediaCsv.includes('Presse fictive'));
    await mediaPage.locator('#communicationReset').click();assert.match(await mediaPage.locator('#communicationCount').innerText(),/3 contenus sur 3/);
    await mediaPage.locator('#communicationYear').selectOption('2024');assert.match(await mediaPage.locator('#communicationCount').innerText(),/1 contenu sur 3/);
    await mediaPage.locator('#communicationSource').selectOption('Journal fictif');assert.match(await mediaPage.locator('#communicationCount').innerText(),/1 contenu sur 3/);
    await mediaPage.locator('#communicationSearch').fill('foret');assert.match(await mediaPage.locator('#communicationCount').innerText(),/1 contenu sur 3/);
    await mediaPage.locator('#communicationReset').click();
    assert.equal(await mediaPage.locator('#communicationResults img, #communicationResults script').count(),0);
    assert((await mediaPage.locator('#communicationResults').innerText()).includes('À préciser'));
    await mediaPage.locator('#communicationFormat').selectOption({label:'Article de presse'});
    assert.match(await mediaPage.locator('#communicationCount').innerText(),/1 contenu sur 3/);
    const pressTitle=mediaPage.getByRole('link',{name:'Presse fictive sur la forêt',exact:true});await pressTitle.focus();
    const mediaPopupPromise=mediaPage.waitForEvent('popup');await mediaPage.keyboard.press('Enter');
    const mediaDestination=await mediaPopupPromise;await mediaDestination.waitForLoadState();assert.equal(mediaDestination.url(),'https://example.org/synthetic');await mediaDestination.close();
    await mediaPage.locator('#communicationSearch').fill('introuvable');assert(await mediaPage.getByRole('heading',{name:'Aucun contenu ne correspond à ces filtres.'}).isVisible());
    await mediaPage.locator('#communicationReset').click();await mediaPage.setViewportSize({width:1440,height:1000});
    await mediaPage.screenshot({path:path.join(out,'communication-desktop.png'),fullPage:true});
    await mediaPage.setViewportSize({width:390,height:844});assert(await mediaPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    await mediaPage.screenshot({path:path.join(out,'communication-mobile.png'),fullPage:true});
    await mediaPage.locator('#helpTab').click();assert(await mediaPage.locator('#communicationPanel').isHidden());
    await mediaPage.locator('#communicationTab').focus();await mediaPage.keyboard.press('Enter');assert(await mediaPage.locator('#communicationPanel').isVisible());
    await mediaPage.reload();await mediaPage.locator('#communicationTab:enabled').waitFor();assert(await mediaPage.locator('#communicationPanel').isVisible());
    await mediaPage.close();
    // The guide deep link and navigation remain usable when public Zotero fails.
    await context.route('https://api.zotero.org/**',route=>route.fulfill({status:403,json:{error:'Synthetic denied'}}));
    const unavailable=await context.newPage();unavailable.on('pageerror',error=>errors.push(error.message));
    await unavailable.goto(origin+'/?section=help&q=preserved');await unavailable.waitForLoadState('networkidle');
    assert(await unavailable.locator('#helpPanel').isVisible());
    assert(await unavailable.locator('#helpTab').isEnabled());
    assert(await unavailable.locator('#searchPanel').isHidden());
    assert(await unavailable.locator('#exportCsv').isHidden());
    await unavailable.locator('#helpTab').click();
    assert.equal(new URL(unavailable.url()).searchParams.get('section'),'help');
    await unavailable.screenshot({path:path.join(out,'help-api-unavailable.png'),fullPage:true});
    await unavailable.close();
    assert.deepEqual(errors,[]);assert.deepEqual(blocked,[]);
    fs.writeFileSync(path.join(out,'result.json'),JSON.stringify({passed:true,browser:browser.version(),data:'synthetic only',views:['cards','list','table'],keyboard:true,mobile:true,communication:true,communicationFilters:true,communicationDeepLink:true,communicationSelectionExport:true,help:true,helpDeepLink:true,helpWithApiFailure:true,externalTraffic:0,limits:['not a screen-reader audit','not scientific validation','user review pending']},null,2));
    console.log('PASS browser: three views, keyboard, filters, analysis, quality, mobile, CSV and guide with API failure; no external traffic');
  }finally{
    if(browser)await browser.close();
    await new Promise(resolve=>server.close(resolve));
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
