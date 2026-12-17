// All indicators derive from public Zotero records; no stored corpus or private key.
function researchMetrics(items) {
  const documents=items.filter(i=>i.data.itemType!=='dataset');
  const countValues=(records,get)=>{
    const counts=new Map();for(const item of records)for(const value of new Set(get(item).filter(Boolean)))counts.set(value,(counts.get(value)||0)+1);
    return [...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fr'));
  };
  const years=documents.map(yearOf).filter(Boolean).map(Number);
  const allYears=items.map(yearOf).filter(Boolean).map(Number);
  const yearly=countValues(documents,i=>[yearOf(i)]),yearCounts=new Map(yearly);
  const timeline=years.length?Array.from({length:Math.max(...years)-Math.min(...years)+1},(_,n)=>{const y=String(Math.min(...years)+n);return [y,yearCounts.get(y)||0];}):[];
  const core=items.filter(i=>tagsOf(i).includes('SCOPE:DSPA-Core')).length;
  const open=items.filter(i=>accessStatus(i)==='Ouvert').length;
  return {total:items.length,documents:documents.length,datasets:items.length-documents.length,undated:documents.length-years.length,dated:years.length,core,open,timeline,
    themes:countValues(documents,i=>collectionNames(i).filter(v=>!/^00 |^99 /.test(v))),
    authors:countValues(documents,i=>(i.data.creators||[]).filter(c=>c.creatorType==='author').map(LibraryModel.authorKey)),
    authorLabels:Object.fromEntries(documents.flatMap(i=>(i.data.creators||[]).filter(c=>c.creatorType==='author').map(c=>[LibraryModel.authorKey(c),c.name||[c.firstName,c.lastName].filter(Boolean).join(' ')]))),
    categories:countValues(items,i=>[LibraryModel.labels[LibraryModel.category(i)]]),
    yearCategories:allYears.length?Array.from({length:Math.max(...allYears)-Math.min(...allYears)+1},(_,n)=>String(Math.min(...allYears)+n)).map(year=>[year,...['research','reports','datasets','other'].map(cat=>items.filter(i=>yearOf(i)===year&&LibraryModel.category(i)===cat).length)]):[],
    types:countValues(items,i=>[TYPE_LABELS[i.data.itemType]||i.data.itemType]),
    scope:countValues(items,i=>tagValues(tagsOf(i),'SCOPE:').length?tagValues(tagsOf(i),'SCOPE:'):['Non renseignée']),
    access:countValues(items,i=>[accessStatus(i)]),
    controlled:items.filter(i=>tagsOf(i).includes('ACCESS:Restricted-Original')).length,
    sites:countValues(items,i=>tagValues(tagsOf(i),'SITE:')),
    metadata:[['Titre',items.filter(i=>String(i.data.title||'').trim()).length],['Année',items.filter(yearOf).length],['Auteur',items.filter(i=>(i.data.creators||[]).some(c=>c.creatorType==='author'&&(c.lastName||c.name))).length],['DOI',items.filter(doiOf).length],['Site',items.filter(i=>tagValues(tagsOf(i),'SITE:').length).length]]};
}
function analysisInsight(m) {
  const observed=m.timeline.filter(([,count])=>count>0);
  if(!observed.length)return 'Aucune tendance chronologique ne peut être calculée tant que le corpus sélectionné ne contient pas de document daté.';
  const [peakYear,peakCount]=observed.reduce((best,row)=>row[1]>best[1]?row:best,observed[0]);
  const latestYear=observed[observed.length-1][0];
  const coreShare=m.total?Math.round(m.core/m.total*100):0;
  return `Pic documentaire : ${peakYear} (${peakCount} document${peakCount>1?'s':''}). Dernière année renseignée : ${latestYear}. ${m.core} notice${m.core>1?'s':''} DSPA-Core (${coreShare} % du corpus sélectionné).`;
}
function analysisBars(rows,total,label=v=>v) {
  if(!rows.length)return '<p class="analysis-empty">Aucune valeur renseignée dans cette sélection.</p>';
  return '<ul class="analysis-bars">'+rows.map(([value,count])=>{
    const percent=total?Math.round(count/total*100):0;
    return `<li><div class="bar-label"><span>${esc(label(value))}</span><strong>${count} <small>· ${percent} %</small></strong></div><div class="bar-track" aria-hidden="true"><span style="width:${Math.min(percent,100)}%"></span></div></li>`;
  }).join('')+'</ul>';
}
function renderAnalytics(items) {
  const from=$('analysisFrom').value, to=$('analysisTo').value;
  const category=$('analysisCategory').value;
  const missing=state.items.filter(i=>(!category||LibraryModel.category(i)===category)&&!yearOf(i)).length;
  $('periodNotice').textContent=from&&to&&from>to?'Période invalide. Choisissez une fin postérieure ou égale au début.':
    (from||to)?'Notices sans année exclues de la période : '+missing+'.':'Notices sans année incluses : '+missing+'.';
  const m=researchMetrics(items);
  selections.clear();
  renderAccessTrend(items);
  renderMatrix(items);
  $('analysisCount').textContent=`${m.total} références sélectionnées sur ${state.items.length}. ${ $('analysisCategory').selectedOptions[0].textContent }.`;
  $('analysisInsight').textContent=analysisInsight(m);
  $('analysisSummary').innerHTML=[['Documents',m.documents],['Jeux de données',m.datasets],['DSPA-Core',m.core],['Avec année',m.dated]].map(([label,n])=>`<div><strong>${n}</strong><span>${label}</span></div>`).join('');
  $('themeAnalysis').innerHTML=analysisBars(m.themes,m.documents,v=>v.replace(/^\d+ - /,''));
  $('authorAnalysis').innerHTML=analysisBars(m.authors.slice(0,10),m.documents,v=>m.authorLabels[v]||v);
  $('typeAnalysis').innerHTML=analysisBars(m.types,m.total);
  $('scopeAnalysis').innerHTML=analysisBars(m.scope,m.total);
  $('accessAnalysis').innerHTML=analysisBars(m.access,m.total);
  $('controlledCount').textContent='Originaux en consultation encadrée : '+m.controlled+'. Une copie ouverte peut aussi exister.';
  $('siteAnalysis').innerHTML=analysisBars(m.sites,m.total);
  $('metadataAnalysis').innerHTML=analysisBars(m.metadata,m.total);
  renderStackedTimeline(items);
  renderPublisherAnalysis(items.filter(LibraryModel.isCommunication));
}
const CHART_COLORS=['#0072b2','#009e73','#d55e00'];
const TIMELINE_CLASSES=['research','communication','reports'];
const TIMELINE_LABELS={research:'Publications scientifiques',communication:'Communication',reports:'Rapports'};
function renderStackedTimeline(items) {
  const excluded=items.filter(i=>!TIMELINE_CLASSES.includes(LibraryModel.category(i))).length;
  items=items.filter(i=>TIMELINE_CLASSES.includes(LibraryModel.category(i)));
  const types=TIMELINE_CLASSES;
  const years=items.map(yearOf).filter(Boolean).map(Number);
  if(!years.length){$('publicationTimeline').innerHTML='<p>Aucune référence datée.</p>';return;}
  const rows=Array.from({length:Math.max(...years)-Math.min(...years)+1},(_,n)=>{
    const year=String(Math.min(...years)+n);
    const counts=types.map(type=>items.filter(i=>yearOf(i)===year&&LibraryModel.category(i)===type).length);
    return {year,counts,total:counts.reduce((a,b)=>a+b,0)};
  });
  const peak=Math.max(1,...rows.map(r=>r.total));
  const label=type=>TIMELINE_LABELS[type];
  $('publicationTimeline').innerHTML=
    '<p>Total annuel des trois classes : publications scientifiques, communication et rapports. '+excluded+' notices hors de ces classes (dont données et documents non classés) exclues ; les notices sans année ne sont pas représentées.</p>'+
    '<ul class="chart-legend">'+types.map((type,n)=>'<li><span style="background:'+CHART_COLORS[n%CHART_COLORS.length]+'"></span>'+esc(label(type))+'</li>').join('')+'</ul>'+
    '<div class="timeline-scroll"><div class="timeline" style="--year-count:'+rows.length+'">'+rows.map(({year,counts,total},n)=>{
      const detail=counts.map((count,k)=>count?label(types[k])+': '+count:'').filter(Boolean).join(', ');
      return '<button class="year-bar" type="button" '+(total?'data-analysis-year="'+year+'"':'disabled')+' aria-label="'+esc(year+' : '+total+' références. '+detail)+'" title="'+esc(year+' — '+detail)+'"><span class="bar-count">'+total+'</span><span class="year-column stacked" style="height:'+total/peak*145+'px" aria-hidden="true">'+counts.map((count,k)=>count?'<span style="height:'+count/total*100+'%;background:'+CHART_COLORS[k%CHART_COLORS.length]+'"></span>':'').join('')+'</span><span class="year-tick">'+(n===0||n===rows.length-1||Number(year)%5===0?year:'·')+'</span></button>';
    }).join('')+'</div></div><details class="chart-data"><summary>Valeurs par année, par classe et total</summary><div class="table-scroll"><table><caption>Nombre de notices datées</caption><thead><tr><th>Année</th>'+types.map(t=>'<th>'+esc(label(t))+'</th>').join('')+'<th>Total</th></tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row">'+r.year+'</th>'+r.counts.map(n=>'<td>'+n+'</td>').join('')+'<td>'+r.total+'</td></tr>').join('')+'</tbody></table></div></details>';
}
function renderPublisherAnalysis(items) {
  const sources = new Map();
  let missing = 0;
  for (const item of items) {
    const source = mediaSource(item).trim();
    if (!source) {
      missing++;
      continue;
    }
    sources.set(source, (sources.get(source) || 0) + 1);
  }
  const ranked = [...sources].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'fr'));
  $('publisherAnalysis').innerHTML = analysisBars(ranked.slice(0, 15), items.length);
  $('publisherCoverage').textContent = items.length
    ? `${items.length - missing} contenus avec source renseignée sur ${items.length}.`
    : 'Aucun contenu Communication dans cette sélection.';
}

function filterPeriod(items,from,to) {
  if(!from&&!to)return items;
  return items.filter(item=>{
    const year=yearOf(item);
    return year&&(!from||year>=from)&&(!to||year<=to);
  });
}

const selections=new Map();
function countButton(records,label,display=records.length) {
  if(!records.length)return '<span class="no-record">0</span>';
  const key=String(selections.size);
  selections.set(key,{records,label});
  return '<button type="button" class="metric" data-records="'+key+'" aria-label="'+
    esc(label+' · '+records.length+' notices')+'">'+esc(display)+'</button>';
}

const statuses=['Ouvert','Restreint','Non renseigné','À vérifier'];
function accessRow(label,records,columns) {
  const groups=columns.map(status=>records.filter(i=>accessStatus(i)===status));
  const rate=100*groups[0].length/records.length;
  const band=groups.map((group,k)=>'<span style="width:'+100*group.length/records.length+'%;background:'+accessColors[columns[k]]+'"></span>').join('');
  return '<tr><th scope="row">'+esc(label)+'</th><td>'+countButton(records,label+' · tous les articles')+
    '</td><td><div class="access-band" aria-hidden="true">'+band+'</div></td><td><strong>'+
    rate.toLocaleString('fr-FR',{maximumFractionDigits:1})+' %</strong></td>'+
    groups.map((group,k)=>'<td>'+countButton(group,label+' · '+columns[k])+'</td>').join('')+'</tr>';
}
const accessColors={'Ouvert':'#246446','Restreint':'#a95420','Non renseigné':'#bcc6c0','À vérifier':'#65539d'};
function renderAccessTrend(items) {
  const articles=items.filter(i=>i.data.itemType==='journalArticle');
  const el=$('accessTrend');
  if(!articles.length){
    el.innerHTML='<p>Aucun article de revue dans cette sélection.</p>';
    return;
  }
  const columns=statuses.filter(status=>articles.some(i=>accessStatus(i)===status)||status==='Ouvert');
  const years=[...new Set(articles.map(yearOf).filter(Boolean))].sort().reverse();
  const rows=years.map(year=>accessRow(year,articles.filter(i=>yearOf(i)===year),columns));
  const undated=articles.filter(i=>!yearOf(i));
  if(undated.length)rows.push(accessRow('Sans année',undated,columns));
  const open=articles.filter(i=>accessStatus(i)==='Ouvert').length;
  el.innerHTML='<p class="access-lead"><strong>'+open+' sur '+articles.length+'</strong> articles signalés en accès ouvert. Les années sans article sont omises.</p>'+
    '<div class="matrix-scroll" role="region" aria-label="Accès par année" tabindex="0"><table class="cross-table"><thead><tr><th>Année</th><th>Total</th><th>Répartition</th><th>Part ouverte</th>'+
    columns.map(status=>'<th><i aria-hidden="true" style="background:'+accessColors[status]+'"></i>'+status+'</th>').join('')+
    '</tr></thead><tbody>'+accessRow('Ensemble',articles,columns)+rows.join('')+'</tbody></table></div>';
}

function axisValues(item,id) {
  if(id!=='decade')return valuesOf(item,id);
  const year=yearOf(item);
  if(!year)return [UNKNOWN];
  const start=Math.floor(Number(year)/10)*10;
  return [start+'–'+(start+9)];
}
function crossTab(items,rowId,colId) {
  const rows=new Map(),columns=new Set();
  for(const item of items){
    const keys=axisValues(item,colId);
    for(const value of axisValues(item,rowId)){
      if(!rows.has(value))rows.set(value,{value,all:[],cells:new Map()});
      const row=rows.get(value);
      row.all.push(item);
      for(const key of keys){
        columns.add(key);
        if(!row.cells.has(key))row.cells.set(key,[]);
        row.cells.get(key).push(item);
      }
    }
  }
  const unknownLast=(a,b)=>Number(a===UNKNOWN)-Number(b===UNKNOWN);
  return {
    rows:[...rows.values()].sort((a,b)=>unknownLast(a.value,b.value)||b.all.length-a.all.length||a.value.localeCompare(b.value,'fr')),
    columns:[...columns].sort((a,b)=>unknownLast(a,b)||a.localeCompare(b,'fr'))
  };
}
function renderMatrix(items) {
  const rowId=$('axis').value,colId=$('columnAxis').value;
  for(const option of $('columnAxis').options)option.disabled=option.value===rowId;
  const {rows,columns}=crossTab(items,rowId,colId);
  const withBoth=items.filter(item=>![rowId,colId].some(id=>axisValues(item,id).includes(UNKNOWN))).length;
  $('matrixSummary').textContent=withBoth+' sur '+items.length+' notices avec les deux informations. Une teinte plus foncée indique plus de notices.';
  const label=(id,value)=>value===UNKNOWN?(id==='decade'?'Sans année':'Non renseigné'):optionLabel(id,value);
  const peak=Math.max(1,...rows.flatMap(r=>[...r.cells.values()].map(v=>v.length)));
  const header=columns.map(c=>'<th scope="col">'+esc(label(colId,c))+'</th>').join('');
  const body=rows.map(row=>{
    const title=label(rowId,row.value);
    const cells=columns.map(c=>{
      const group=row.cells.get(c)||[];
      const tint=group.length?0.08+0.35*Math.sqrt(group.length/peak):0;
      return '<td style="background:rgba(54,142,95,'+tint+')">'+countButton(group,title+' · '+label(colId,c))+'</td>';
    }).join('');
    return '<tr><th scope="row">'+esc(title)+'</th><td>'+countButton(row.all,title+' · total')+'</td>'+cells+'</tr>';
  }).join('');
  $('matrix').innerHTML=items.length?'<div class="matrix-scroll" tabindex="0" role="region" aria-label="Tableau croisé des notices"><table class="cross-table"><thead><tr><th>'+
    esc($('axis').selectedOptions[0].textContent)+'</th><th>Total</th>'+header+'</tr></thead><tbody>'+body+'</tbody></table></div>':'<p>Aucune notice à comparer.</p>';
}

let displayedRecords=[];
function showRecords(records,label){
  displayedRecords=records;
  $('recordsTitle').textContent=label;
  $('recordsCount').textContent=records.length+(records.length===1?' notice':' notices');
  $('recordsList').innerHTML=records.map(item=>'<li>'+esc(yearOf(item)||'Sans année')+' · '+esc(item.data.title||'Sans titre')+
    ' <a target="_blank" rel="noopener noreferrer" href="'+esc(canonicalUrl(item))+'">Notice Zotero</a></li>').join('');
  $('recordsDialog').showModal();
  $('recordsDialog').scrollTop=0;
}

document.getElementById('publicationTimeline').addEventListener('click',event=>{
  const year=event.target.closest('[data-analysis-year]')?.dataset.analysisYear;
  if(year)showRecords(analysisItems().filter(i=>yearOf(i)===year&&TIMELINE_CLASSES.includes(LibraryModel.category(i))),year+' · production documentée');
});
document.getElementById('analysisPanel').addEventListener('click',event=>{
  const group=selections.get(event.target.closest('[data-records]')?.dataset.records);
  if(group)showRecords(group.records,group.label);
});
document.getElementById('recordsExport').addEventListener('click',()=>exportRecords(displayedRecords));
