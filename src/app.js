import { tools, categories, hashBytes } from './tools.js?v=0.3.1';
import { workflowTools, defaultStep, validateWorkflow, readSavedWorkflows, runWorkflow, exportRecipe, importRecipe, presets, MAX_STEPS, MAX_SAVED, MAX_RECIPE_BYTES } from './workflows.js?v=0.3.1';
import { inspectStudioReport,compareStudioTimeline,describeStudioChange,searchStudioRows,verifyStudioDigest,STUDIO_MAX_BYTES } from './studio.js?v=0.3.1-studio.3';
import { iconPath } from './icons.js?v=0.3.1';
const $=s=>document.querySelector(s);
const el=(tag,cls='',txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
function artwork(id,cls='card-icon') {const box=el('div',cls),img=el('img');img.src=iconPath(id);img.alt='';img.width=192;img.height=192;img.decoding='async';box.setAttribute('aria-hidden','true');box.append(img);return box}
function brandArtwork(){const img=el('img','brand-mark');img.src='icon-192.png?v=0.3.1';img.alt='';img.width=192;img.height=192;img.decoding='async';img.setAttribute('aria-hidden','true');return img}
const btn=(label,cls,fn)=>{const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b};
const getPref=(k,fallback)=>{try{return JSON.parse(localStorage.getItem('clutch:'+k))??fallback}catch{return fallback}};
const savePref=(k,v)=>{try{localStorage.setItem('clutch:'+k,JSON.stringify(v))}catch{}};
const knownToolIds=value=>Array.isArray(value)?[...new Set(value.filter(id=>typeof id==='string'&&tools.some(t=>t.id===id)))]:[];
let favorites=new Set(knownToolIds(getPref('favorites',[]))),recent=knownToolIds(getPref('recent',[])).slice(0,20),theme=getPref('theme','dark'),toastTimer,chainInput=null,activeTask=0,searchIndex=0;
if(!['dark','light'].includes(theme))theme='dark';
document.documentElement.dataset.theme=theme;
const categoryName=id=>categories.find(c=>c.id===id)?.label||'Tools';
const find=id=>tools.find(t=>t.id===id);
const getRoute=()=>location.hash.slice(1)||'home';
const navigate=route=>{if(route===getRoute()){render();return}location.hash=route;};
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2400)}
function toggleFavorite(id,b){if(favorites.delete(id)){toast('Removed from favorites')}else{favorites.add(id);toast('Added to favorites')}savePref('favorites',[...favorites]);if(getRoute()==='favorites'){render();return}b.classList.toggle('marked',favorites.has(id));b.textContent=favorites.has(id)?'★':'☆';b.setAttribute('aria-pressed',String(favorites.has(id)));renderNav()}
function favoriteButton(id,cls='favorite'){const b=btn(favorites.has(id)?'★':'☆',cls+(favorites.has(id)?' marked':''),()=>toggleFavorite(id,b));b.setAttribute('aria-label','Favorite '+find(id).name);b.setAttribute('aria-pressed',String(favorites.has(id)));return b}
function navItem(icon,label,route,count){const a=el('a','nav-item'+(getRoute()===route?' active':''));a.href='#'+route;if(getRoute()===route)a.setAttribute('aria-current','page');a.append(icon.startsWith('category-')?artwork(icon,'nav-artwork'):el('span','nav-icon',icon),el('span','',label));if(count!==undefined)a.append(el('span','nav-count',String(count)));return a}
function renderNav(){$('#nav-primary').replaceChildren(navItem('⌂','Overview','home'),navItem('▦','All tools','all',tools.length),navItem('↳','Workflows','workflows'),navItem('▧','Studio reports','studio'),navItem('☆','Favorites','favorites',favorites.size),navItem('◷','Recently used','recent'));$('#nav-categories').replaceChildren(...categories.map(c=>navItem('category-'+c.id,c.label,c.id,tools.filter(t=>t.category===c.id).length)))}
function card(t){const c=el('article','tool-card'),open=btn('', 'card-open',()=>navigate('tool/'+t.id));open.setAttribute('aria-label','Open '+t.name);c.append(open,favoriteButton(t.id),artwork(t.id),el('h3','',t.name),el('p','',t.description));const bot=el('div','card-bottom');bot.append(el('span','',categoryName(t.category)),el('span','','↗'));c.append(bot);return c}
function grid(list){const g=el('div','tool-grid');if(!list.length){const empty=el('div','empty','Nothing here yet. Explore the toolbox and save the tools you use most.');return empty}g.append(...list.map(card));return g}
function section(title,subtitle,action){const s=el('div','section-header'),l=el('div');l.append(el('h2','',title));if(subtitle)l.append(el('p','',subtitle));s.append(l);if(action)s.append(action);return s}
function home(){const main=$('#main');const h=el('section','hero'),copy=el('div','hero-copy');copy.append(el('div','eyebrow','LOCAL-FIRST TOOLKIT'));const headline=el('h1','','Your data.');headline.append(el('span','','Your rules.'));copy.append(headline,el('p','','A practical workspace for everyday digital tasks. Format, convert, inspect and protect data — right inside your browser.'));const actions=el('div','hero-actions');actions.append(btn('Explore all tools  ↗','primary',()=>navigate('all')),btn('Search tools','secondary',openSearch));copy.append(actions);h.append(copy);const art=el('div','hero-art');art.setAttribute('aria-hidden','true');for(const style of ['orbit','orbit two','orbit three'])art.append(el('div',style));const core=el('div','core');core.append(brandArtwork());art.append(core,artwork('json','satellite a'),artwork('sha','satellite b'),artwork('category-convert','satellite c'));h.append(art);main.append(h);
const stats=el('div','stat-strip');for(const [symbol,value,label] of [['category-data',String(tools.length),'Built-in utilities'],['category-security','Local','Processing on device'],['uuid','Zero','Accounts required']]){const a=el('div','stat'),info=el('div');info.append(el('strong','',value),el('small','',label));a.append(artwork(symbol,'stat-symbol'),info);stats.append(a)}main.append(stats);
const workflowBanner=el('section','workflow-banner'),workflowCopy=el('div');workflowCopy.append(el('h2','','Automate your next task'),el('p','','Combine tools into reusable local workflows.'));workflowBanner.append(artwork('category-convert','stat-symbol'),workflowCopy,btn('Build a workflow ↗','secondary',()=>navigate('workflows')));main.append(workflowBanner);
if(favorites.size){main.append(section('Your favorites',null,btn('View all →','text-button',()=>navigate('favorites'))),grid(tools.filter(t=>favorites.has(t.id)).slice(0,3)))}
main.append(section('Popular essentials','A quick start for your next task.',btn('View all →','text-button',()=>navigate('all'))),grid(['json','sha','base64','redact','password','diff'].map(find)));
main.append(section('Browse by category','Find the right tool for what you’re working on.'));const cats=el('div','tool-grid');for(const c of categories){const card=el('article','tool-card'),open=btn('','card-open',()=>navigate(c.id));open.setAttribute('aria-label','Browse '+c.label);card.append(open,artwork('category-'+c.id),el('h3','',c.label),el('p','',tools.filter(t=>t.category===c.id).length+' tools'));cats.append(card)}main.append(cats)}
function listPage(route){const main=$('#main'),title=el('div','category-title');let list,heading,desc;if(route==='all'){list=tools;heading='All tools';desc='Everything you need, in one local workspace.'}else if(route==='favorites'){list=tools.filter(t=>favorites.has(t.id));heading='Favorites';desc='Your frequently used tools, one click away.'}else if(route==='recent'){list=recent.map(find).filter(Boolean);heading='Recently used';desc='Quickly return to your recent tools. Input values are never stored.'}else{list=tools.filter(t=>t.category===route);heading=categoryName(route);desc=list.length+' tools available in this category.'}title.append(el('h1','',heading),el('p','',desc));main.append(title);if(route==='all'||categories.some(c=>c.id===route)){const filters=el('div','filters');for(const [id,label] of [['all','All tools'],...categories.map(c=>[c.id,c.label])])filters.append(btn(label,'chip'+(route===id?' active':''),()=>navigate(id)));main.append(filters)}main.append(grid(list))}
function field(label,input,cls='control'){const w=el('label',cls);w.append(el('span','',label),input);return w}
function select(values){const s=el('select');for(const [val,label] of values){const o=el('option','',label);o.value=val;s.append(o)}return s}
function editor(label,placeholder,readonly=false){const wrap=el('div','editor'+(readonly?' output':'')),header=el('div','editor-header'),text=el('textarea');text.placeholder=placeholder;text.readOnly=readonly;text.spellcheck=false;text.setAttribute('aria-label',label);text.maxLength=readonly?1000000:250000;const actions=el('div','btn-row'),footer=el('div','editor-footer','0 characters');header.append(el('span','',label),actions);wrap.append(header,text,footer);const count=()=>footer.textContent=text.value.length.toLocaleString()+' characters';text.addEventListener('input',count);return {wrap,text,actions,count}}
async function copyText(text){if(!text){toast('Nothing to copy');return}try{await navigator.clipboard.writeText(text);toast('Copied to clipboard')}catch{toast('Clipboard unavailable — select and copy manually.')}}
function downloadText(text,id){if(!text){toast('Nothing to export');return}const ext=['json','csv','urlinspect','jwt','stats','regex','color','timestamp','workflow-recipe'].includes(id)?'json':id==='jsoncsv'?'csv':'txt';const url=URL.createObjectURL(new Blob([text],{type:ext==='json'?'application/json;charset=utf-8':ext==='csv'?'text/csv;charset=utf-8':'text/plain;charset=utf-8'}));const a=el('a');a.href=url;a.download='workbench-'+id+'.'+ext;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Download prepared')}
function runRegex(pattern,flags,text){return new Promise((resolve,reject)=>{const worker=new Worker(new URL('./regex-worker.js?v=0.3.1',import.meta.url));const timer=setTimeout(()=>{worker.terminate();reject(new Error('Regex exceeded the time limit. Try a simpler pattern.'))},600);const finish=()=>{clearTimeout(timer);worker.terminate()};worker.onmessage=e=>{finish();e.data.error?reject(new Error(e.data.error)):resolve(e.data.result)};worker.onerror=()=>{finish();reject(new Error('Regex worker failed.'))};worker.postMessage({pattern,flags,text})})}
function toolPage(t){
  const main=$('#main'),back=el('a','back','← All tools');back.href='#all';main.append(back);
  const title=el('div','tool-title'),head=el('div');
  head.append(el('div','eyebrow',categoryName(t.category)),el('h1','',t.name),el('p','',t.description));
  title.append(artwork(t.id),head,favoriteButton(t.id,'icon-btn'));main.append(title);
  if(t.warning)main.append(el('div','warning','⚠ '+t.warning));
  const w=el('section','workspace'),controls=el('div','tool-controls');
  let option,num,secondary,file,input;
  if(t.option){option=select(t.option.values);controls.append(field(t.option.label,option))}
  if(t.number){num=el('input');num.type='number';Object.assign(num,{min:String(t.number.min),max:String(t.number.max),value:String(t.number.value)});controls.append(field(t.number.label,num))}
  if(t.file){file=el('input');file.type='file';controls.append(field('Optional local file (≤ 50 MiB)',file,'control wide'))}
  if(controls.children.length)w.append(controls);
  if(t.secondary){secondary=el(t.worker?'input':'textarea');secondary.spellcheck=false;secondary.placeholder=t.secondary.example;secondary.maxLength=t.worker?1000:250000;w.append(field(t.secondary.label,secondary,'control secondary-input'))}

  const editors=el('div','editor-grid'+(t.noInput?' generator-grid':''));
  const output=editor('Output','Your result appears here…',true);
  output.actions.append(btn('Copy','mini',()=>copyText(output.text.value)),btn('Save','mini',()=>downloadText(output.text.value,t.id)));
  if(!t.noInput){
    input=editor('Input','Paste or type here…');
    input.actions.append(btn('Example','mini',()=>{
      input.text.value=t.examples?.[option?.value]??t.example??'';input.count();
      if(secondary)secondary.value=t.secondary.example;
      if(file)file.value='';
      invalidate('Example loaded.');
    }),btn('Clear','mini',()=>{
      input.text.value='';input.count();if(secondary)secondary.value='';if(file)file.value='';
      invalidate();
    }));
    input.text.addEventListener('input',()=>{
      if(file)file.value='';
      invalidate();
    });
    editors.append(input.wrap);
    if(chainInput?.target===t.id){input.text.value=chainInput.value;input.count();chainInput=null}
  }
  editors.append(output.wrap);w.append(editors);
  const actions=el('div','action-row'),status=el('div','status','Ready · processing locally');status.setAttribute('role','status');
  const run=btn(t.noInput?'Generate ↗':'Run tool ↗','primary',async()=>{
    const token=++activeTask;run.disabled=true;status.className='status';status.textContent='Processing…';
    output.text.value='';output.count();const start=performance.now();
    try{
      let result;const value=input?.text.value||'',o=option?.value||'',n=num?Number(num.value):secondary?.value||'';
      if(file?.files.length){const f=file.files[0];if(f.size>50*1024*1024)throw new Error('File limit is 50 MiB.');result=await hashBytes(await f.arrayBuffer(),o)}
      else if(t.worker){if(!n)throw new Error('Enter a regular expression.');result=await runRegex(n,o,value)}
      else result=await t.run(value,o,n);
      if(token!==activeTask)return;
      output.text.value=result;output.count();status.className='status success';
      status.textContent='Done · '+Math.max(1,Math.round(performance.now()-start))+' ms';
      recent=[t.id,...recent.filter(id=>id!==t.id)].slice(0,20);savePref('recent',recent);
    }catch(err){
      if(token!==activeTask)return;
      status.className='status error';status.textContent=err.message||'Unexpected error.';
    }finally{if(token===activeTask)run.disabled=false}
  });
  function invalidate(message='Ready · processing locally'){
    activeTask++;output.text.value='';output.count();run.disabled=false;
    status.className='status';status.textContent=message;
  }
  option?.addEventListener('change',()=>invalidate());
  num?.addEventListener('input',()=>invalidate());
  secondary?.addEventListener('input',()=>invalidate());
  file?.addEventListener('change',()=>{
    if(file.files.length){input.text.value='';input.count();}
    invalidate(file.files.length?'File selected · processing locally':undefined);
  });
  actions.append(status,run);w.append(actions);
  const chain=el('div','chain'),sel=select(tools.filter(x=>!x.noInput&&x.id!==t.id).map(x=>[x.id,x.name]));
  sel.id='chain-target';sel.className='chain-select';const label=el('label','','Send result to');label.htmlFor=sel.id;
  chain.append(label,sel,btn('Use output →','secondary',()=>{
    if(!output.text.value){toast('Run the tool first');return}
    if(output.text.value.length>250000){toast('Output exceeds the next tool’s input limit');return}
    chainInput={target:sel.value,value:output.text.value};navigate('tool/'+sel.value);
  }));
  w.append(chain);main.append(w,el('p','note','Inputs and results are held in memory only. Navigating away clears the workspace unless you explicitly send a result to another tool. Clipboard and downloads are under your control.'));
  if(t.noInput)run.click();
}
function workflowPage(){
  const main=$('#main'), title=el('div','tool-title'), head=el('div');
  head.append(el('div','eyebrow','WORKSPACE'),el('h1','','Workflows'),el('p','','Chain tools, repeat tasks and keep your data on this device.'));
  title.append(artwork('category-convert'),head);main.append(title);
  let steps=validateWorkflow(presets[0].steps),saved=readSavedWorkflows(getPref('workflows',[]));
  const panel=el('section','workspace workflow-panel'), toolbar=el('div','workflow-toolbar');
  const presetSelect=select(presets.map((p,i)=>[String(i),p.name]));
  const savedSelect=select([]);
  const presetGroup=el('div','workflow-select-group'),savedGroup=el('div','workflow-select-group');
  const saveButton=btn('Save workflow','secondary',()=>{
    const recipe=validateWorkflow(steps);
    if(saved.some(value=>JSON.stringify(value)===JSON.stringify(recipe))){toast('This workflow is already saved');return}
    if(saved.length>=MAX_SAVED){toast('Delete a saved workflow first');return}
    if(persist([...saved,recipe])){savedSelect.value=String(saved.length-1);toast('Workflow saved — configuration only')}
  });
  const loadSaved=btn('Load','mini',()=>{if(saved[Number(savedSelect.value)])load(saved[Number(savedSelect.value)])});
  const deleteSaved=btn('Delete','mini',()=>{
    if(!saved.length)return;
    if(persist(saved.filter((_,i)=>i!==Number(savedSelect.value))))toast('Saved workflow deleted')
  });
  function updateSaved(){
    const list=saved.map((recipe,i)=>[String(i),`${i+1}. ${recipe.map(step=>find(step.tool).name).join(' → ')}`]);
    savedSelect.replaceChildren(...Array.from(select(list.length?list:[['','No saved workflows']]).children));
    savedSelect.disabled=loadSaved.disabled=deleteSaved.disabled=!saved.length;
    saveButton.disabled=saved.length>=MAX_SAVED;
  }
  function persist(next){
    try{localStorage.setItem('clutch:workflows',JSON.stringify(readSavedWorkflows(next)));saved=readSavedWorkflows(next);updateSaved();return true}
    catch{toast('Unable to access local storage. Workflow remains in this session.');return false}
  }
  function load(recipe){steps=validateWorkflow(recipe);invalidate();drawSteps();toast('Workflow loaded')}
  presetGroup.append(field('Start from a preset',presetSelect),btn('Load','mini',()=>load(presets[Number(presetSelect.value)].steps)));
  savedGroup.append(field('Saved workflows',savedSelect),loadSaved,deleteSaved);
  toolbar.append(presetGroup,savedGroup);panel.append(toolbar);
  const exchange=el('div','recipe-exchange'),exchangeNote=el('p','note','Share only tool choices and settings. Recipes never include input or output.');
  const recipeFile=el('input');recipeFile.type='file';recipeFile.accept='.json,application/json';recipeFile.hidden=true;
  let importSequence=0;
  const importButton=btn('Import recipe','secondary',()=>recipeFile.click());
  const exportButton=btn('Export recipe','secondary',()=>downloadText(exportRecipe(steps),'workflow-recipe'));
  recipeFile.addEventListener('change',async()=>{
    const file=recipeFile.files[0];recipeFile.value='';if(!file)return;
    const token=activeTask,sequence=++importSequence;
    const current=()=>token===activeTask&&sequence===importSequence&&panel.isConnected;
    try{
      if(file.size>MAX_RECIPE_BYTES)throw new Error('Recipe files are limited to 16 KiB.');
      const recipe=importRecipe(await file.text());
      if(!current())return;
      load(recipe);toast('Recipe imported — review and run when ready');
    }catch(error){if(current())toast(error instanceof Error?error.message:'Unable to import recipe.')}
  });
  exchange.append(exchangeNote,el('div','btn-row'),recipeFile);
  exchange.querySelector('.btn-row').append(importButton,exportButton);panel.append(exchange);

  const heading=el('div','workflow-heading'),headingText=el('div');
  headingText.append(el('h2','','Transformation steps'),el('p','','Output from each step becomes input for the next.'));
  const actions=el('div','btn-row'),addButton=btn('＋ Add step','secondary',()=>{if(steps.length<MAX_STEPS){steps.push(defaultStep('base64'));invalidate();drawSteps();rows.lastElementChild?.querySelector('select')?.focus()}});
  actions.append(addButton,saveButton);heading.append(headingText,actions);panel.append(heading);
  const rows=el('div','workflow-steps');panel.append(rows);
  const warning=el('div','warning');warning.hidden=true;panel.append(warning);
  const input=editor('Input','Paste the original data…'),output=editor('Final output','Your workflow result appears here…',true);
  input.actions.append(btn('Example','mini',()=>{const t=find(steps[0].tool);input.text.value=t.examples?.[steps[0].option]??t.example??'';input.count();invalidate()}),btn('Clear','mini',()=>{input.text.value='';input.count();invalidate();input.text.focus()}));
  output.actions.append(btn('Copy','mini',()=>copyText(output.text.value)),btn('Save','mini',()=>downloadText(output.text.value,'workflow')));
  input.text.addEventListener('input',()=>invalidate());
  const editors=el('div','editor-grid');editors.append(input.wrap,output.wrap);panel.append(editors);
  const bottom=el('div','action-row'),status=el('div','status','Ready · processing locally');status.setAttribute('role','status');
  const cancel=btn('Cancel','secondary',()=>{invalidate();status.textContent='Cancelled'});cancel.disabled=true;
  const run=btn('Run workflow ↗','primary',async()=>{
    const token=++activeTask;run.disabled=true;cancel.disabled=false;output.text.value='';output.count();
    status.className='status';status.textContent='Starting…';const start=performance.now();
    try{
      const value=await runWorkflow(input.text.value,steps,{cancelled:()=>token!==activeTask,onStep:(i,name)=>{
        if(token!==activeTask)return;markStep(i);status.textContent=`Step ${i+1}/${steps.length} · ${name}`;
      }});
      if(token!==activeTask)return;
      output.text.value=value;output.count();status.className='status success';status.textContent=`${steps.length} steps completed · ${Math.max(1,Math.round(performance.now()-start))} ms`;
    }catch(error){if(token!==activeTask)return;status.className='status error';status.textContent=error.message}
    finally{if(token===activeTask){run.disabled=false;cancel.disabled=true;markStep(-1)}}
  });
  bottom.append(status,cancel,run);panel.append(bottom);
  function markStep(index){Array.from(rows.children).forEach((row,i)=>row.classList.toggle('running',i===index))}
  function invalidate(){
    activeTask++;output.text.value='';output.count();run.disabled=false;cancel.disabled=true;markStep(-1);status.className='status';status.textContent='Ready · processing locally';
  }
  function move(i,offset){const j=i+offset;if(j<0||j>=steps.length)return;[steps[i],steps[j]]=[steps[j],steps[i]];invalidate();drawSteps();rows.children[j]?.querySelector('select')?.focus()}
  function drawSteps(){
    rows.replaceChildren();
    for(const [i,step] of steps.entries()){
      const tool=find(step.tool),row=el('article','workflow-step'),num=el('span','workflow-index',String(i+1).padStart(2,'0'));
      const toolSelect=select(workflowTools.map(t=>[t.id,t.name]));toolSelect.value=step.tool;
      toolSelect.addEventListener('change',()=>{steps[i]=defaultStep(toolSelect.value);invalidate();drawSteps();rows.children[i].querySelector('select').focus()});
      row.append(num,artwork(tool.id,'workflow-art'),field('Tool',toolSelect,'control workflow-tool'));
      if(tool.option){const optionSelect=select(tool.option.values);optionSelect.value=step.option;optionSelect.addEventListener('change',()=>{steps[i]={tool:step.tool,option:optionSelect.value};invalidate()});row.append(field(tool.option.label,optionSelect,'control workflow-option'))}
      else row.append(el('span','workflow-no-option','No settings'));
      const controls=el('div','workflow-step-actions');
      for(const [label,aria,disabled,fn] of [['↑','Move step '+(i+1)+' up',i===0,()=>move(i,-1)],['↓','Move step '+(i+1)+' down',i===steps.length-1,()=>move(i,1)],['×','Remove step '+(i+1),steps.length===1,()=>{steps.splice(i,1);invalidate();drawSteps();rows.children[Math.min(i,steps.length-1)]?.querySelector('select')?.focus()}]]){
        const b=btn(label,'icon-btn',fn);b.title=aria;b.setAttribute('aria-label',aria);b.disabled=disabled;controls.append(b)
      }
      row.append(controls);rows.append(row);
    }
    addButton.disabled=steps.length>=MAX_STEPS;
    const warnings=[...new Set(steps.map(step=>find(step.tool).warning).filter(Boolean))];warning.hidden=!warnings.length;warning.textContent=warnings.join(' ');
  }
  updateSaved();drawSteps();main.append(panel,el('p','note',`Up to ${MAX_STEPS} steps and ${MAX_SAVED} saved configurations. Each step uses at most 250,000 characters, including its result. File inputs, generators, regex and text comparison are available separately. Only tool IDs and option choices are saved; inputs and outputs are never saved.`));
}

function studioPage(){
  const root=el('section','studio-root'),main=$('#main'),heading=el('div','category-title');
  heading.append(el('h1','','Studio reports'),el('p','','Inspect, verify and compare up to three CLUTCH Studio JSON exports locally, before importing them into an audit case.'));
  main.append(heading,root);
  const titles=['Baseline report','Current report','Follow-up report (optional)'],short=['Baseline','Current','Follow-up'];
  const state=[null,null,null],generation=[0,0,0],summaries=[],expected=[];
  const files=el('div','studio-files'),preview=el('section','studio-panel'),comparison=el('section','studio-panel'),duplicate=el('p','studio-notice');
  duplicate.setAttribute('role','status');
  const notice=el('p','studio-notice','Reports remain in memory until you leave this page or clear them. Comparison uses decoded JSON values and explicitly selected keys, not a vulnerability assessment or proof of authenticity. Review exports before sharing.');
  function panel(title){const p=el('section','studio-panel');p.append(el('h2','',title));return p}
  function selectOptions(s,options){s.replaceChildren(...options.map(([value,label])=>{const o=el('option','',label);o.value=value;return o}))}
  function clipped(value){const s=typeof value==='string'?value:JSON.stringify(value)??'—';return s.length>200?s.slice(0,200)+'… (truncated)':s}
  function table(headers,rows){const wrap=el('div','studio-table-wrap'),t=el('table','studio-table'),thead=el('thead'),tr=el('tr'),tbody=el('tbody');for(const h of headers){const th=el('th','',h);th.scope='col';tr.append(th)}thead.append(tr);for(const row of rows){const r=el('tr');for(const v of row)r.append(el('td','',String(v)));tbody.append(r)}t.append(thead,tbody);wrap.append(t);return wrap}
  function pagination(container,items,renderPage){let page=0,limit=25;const body=el('div'),bar=el('div','studio-toolbar'),status=el('span','studio-subtle'),prev=btn('Previous','secondary',()=>{page--;draw()}),next=btn('Next','secondary',()=>{page++;draw()});status.setAttribute('aria-live','polite');bar.append(prev,status,next);container.append(body,bar);function draw(){const start=page*limit;body.replaceChildren(renderPage(items.slice(start,start+limit),start));status.textContent=items.length?(start+1)+'–'+Math.min(start+limit,items.length)+' of '+items.length:'No rows';prev.disabled=page===0;next.disabled=start+limit>=items.length}draw()}
  function search(label){const input=el('input');input.type='search';input.maxLength=120;return [input,field(label,input)]}
  function digestStatus(i){
    const value=expected[i]?.value.trim()||'';
    if(!value)return {valid:true,text:'No expected digest supplied.'};
    try{return verifyStudioDigest(state[i].sha256,value)?{valid:true,text:'SHA-256 matches the expected digest.'}:{valid:false,text:'SHA-256 mismatch; comparison blocked.'}}
    catch{return {valid:false,text:'Expected SHA-256 must be 64 hexadecimal characters.'}}
  }
  function drawSummary(i){
    const summary=summaries[i],entry=state[i];summary.replaceChildren();
    if(!entry){summary.append(el('p','studio-subtle','No report loaded.'));return}
    const {report,sha256,bytes}=entry,verification=digestStatus(i);
    summary.append(el('h3','',report.title),el('p','studio-subtle',entry.filename+' · '+bytes.toLocaleString()+' bytes'),el('p','',report.rows.length.toLocaleString()+' rows · '+report.columns.length+' columns · '+report.edges.length+' relationships'),el('p','studio-hash','SHA-256: '+sha256),el('p',verification.valid?'studio-subtle':'status error',verification.text));
    if(report.metadata.module==='CTFLab'&&report.metadata.synthetic===true)summary.append(el('p','studio-notice','Synthetic training data, not evidence of an operational incident.'));
    if(Object.keys(report.metrics).length||report.notes.length||Object.keys(report.metadata).length){
      const details=el('details');details.append(el('summary','','Metrics, notes and metadata'));
      const json=JSON.stringify({metrics:report.metrics,notes:report.notes,metadata:report.metadata},null,2);
      details.append(el('pre','studio-report-details',json.slice(0,16000)));
      if(json.length>16000)details.append(el('p','studio-subtle','Preview truncated; consult the original report.'));
      summary.append(details);
    }
  }
  function drawPreview(){
    preview.replaceChildren(el('h2','','Report preview'));
    if(!state.some(Boolean)){preview.append(el('p','studio-subtle','Load a report to browse its original rows.'));return}
    const choice=el('select');selectOptions(choice,state.flatMap((x,i)=>x?[[String(i),titles[i]]]:[]));
    const contents=el('div'),[query,queryField]=search('Search report rows');
    preview.append(field('Preview report',choice),queryField,el('p','studio-subtle','Original row numbers are one-based; long cells are shortened only in this preview.'),contents);
    function draw(){const doc=state[Number(choice.value)]?.report;if(!doc)return;contents.replaceChildren();pagination(contents,searchStudioRows(doc,query.value),(rows)=>table(['Row',...doc.columns],rows.map(({row,number})=>[number,...doc.columns.map(c=>Object.hasOwn(row,c)?clipped(row[c]):'—')])));if(doc.edges.length){const details=el('details');details.append(el('summary','','Relationships ('+doc.edges.length+')'));pagination(details,doc.edges,(rows,start)=>table(['Edge','Source','Target','Relationship'],rows.map((r,j)=>[start+j+1,...r.map(clipped)])));contents.append(details)}}
    choice.addEventListener('change',()=>{query.value='';draw()});query.addEventListener('input',draw);draw();
  }
  function drawComparison(){
    comparison.replaceChildren(el('h2','','Compare two or three reports'));
    if(!state[0]||!state[1]){comparison.append(el('p','studio-subtle','Load both a baseline and a current report. A follow-up report is optional.'));return}
    const entries=state.slice(0,state[2]?3:2);
    if(entries.some((_,i)=>!digestStatus(i).valid)){comparison.append(el('p','status error','Correct the expected SHA-256 mismatch or invalid digest before comparing.'));return}
    const shared=entries[0].report.columns.filter(c=>entries.every(e=>e.report.columns.includes(c))),keys=[],controls=el('div','studio-key-controls'),result=el('div'),status=el('p','studio-subtle');status.setAttribute('role','status');
    for(let i=0;i<3;i++){const select=el('select');selectOptions(select,[['',i===0?'Select a key':'Not used'],...shared.map((c,j)=>[String(j),c])]);keys.push(select);controls.append(field('Key column '+(i+1),select));select.addEventListener('change',()=>{result.replaceChildren();status.textContent=''})}
    comparison.append(el('p','studio-subtle','Choose one to three columns whose combined values uniquely identify each row in every report. Duplicate, missing and empty keys are rejected.'),controls,btn('Compare reports','primary',()=>{
      result.replaceChildren();status.textContent='';
      try{
        const chosen=keys.filter(k=>k.value!=='').map(k=>shared[Number(k.value)]);
        const intervals=compareStudioTimeline(entries.map(e=>e.report),chosen),interval=el('select');
        selectOptions(interval,intervals.map((diff,i)=>[String(i),short[diff.from]+' → '+short[diff.to]]));
        const [query,queryField]=search('Search comparison rows'),filter=el('select');selectOptions(filter,[['All','All changes'],...Object.keys(intervals[0].counts).map(k=>[k,k])]);
        const metrics=el('div'),sectionChanges=el('p','studio-subtle'),list=el('div'),details=el('section','studio-change-details'),bar=el('div','studio-toolbar');
        details.hidden=true;
        function clearDetails(){details.replaceChildren();details.hidden=true}
        function showDetails(diff,change,trigger){
          const cells=describeStudioChange(entries[diff.from].report,entries[diff.to].report,change);
          const format=cell=>{if(!cell.present)return '(not present)';const value=JSON.stringify(cell.value);return value.length>4096?value.slice(0,4096)+'… (truncated)':value};
          const heading=el('h3','','Row details — '+change.status);heading.tabIndex=-1;
          details.replaceChildren(heading,el('p','studio-subtle','Key: '+clipped(change.key)+' · Values shown as JSON; absent fields are distinct from null.'),
            table(['Column',short[diff.from],short[diff.to]],cells.map(c=>[c.column,format(c.before),format(c.after)])),btn('Close details','secondary',()=>{clearDetails();trigger.focus()}));
          details.hidden=false;heading.focus();
        }
        const exportButton=btn('Export comparison JSON','secondary',()=>{
          const snapshots=entries.map(({report,sha256})=>({title:report.title,sha256}));
          const payload=entries.length===2?{schema:'clutch-report-comparison/v1',baseline:snapshots[0],current:snapshots[1],keys:chosen,counts:intervals[0].counts,changes:intervals[0].changes,changed_sections:intervals[0].changed_sections}:{schema:'clutch-report-comparison/v2',reports:snapshots,keys:chosen,intervals};
          const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'})),a=el('a');a.href=url;a.download='clutch-studio-comparison.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
        });
        if(entries.length===3)result.append(field('Comparison interval',interval));
        result.append(metrics,sectionChanges);bar.append(field('Change filter',filter),queryField,exportButton);result.append(bar,list,details);
        function draw(){const diff=intervals[Number(interval.value)],q=query.value.trim().toLowerCase(),rows=diff.changes.filter(x=>(filter.value==='All'||x.status===filter.value)&&(!q||[x.key,x.status,x.changed_columns.join(' '),x.before,x.after].some(v=>v!==null&&String(v).toLowerCase().includes(q))));
          list.replaceChildren();pagination(list,rows,part=>{
            clearDetails();
            const grid=table(['Status','Key values',short[diff.from]+' row',short[diff.to]+' row','Changed columns','Inspect'],part.map(x=>[x.status,clipped(x.key),x.before??'—',x.after??'—',clipped(x.changed_columns.join(', ')),'']));
            grid.querySelectorAll('tbody tr').forEach((row,i)=>{const change=part[i];if(change.status!=='Unchanged'){const button=btn('View details','secondary',()=>showDetails(diff,change,button));row.lastElementChild.append(button)}});
            return grid;
          });
          const counts=el('div','studio-counts');for(const [label,count] of Object.entries(diff.counts)){const stat=el('div','studio-count');stat.append(el('strong','',String(count)),el('span','',label));counts.append(stat)}metrics.replaceChildren(counts);
          sectionChanges.textContent='Other changed sections: '+(diff.changed_sections.join(', ')||'none')+'. Section changes do not affect row counts.';
        }
        interval.addEventListener('change',draw);filter.addEventListener('change',draw);query.addEventListener('input',draw);draw();
        status.textContent='Comparison complete. '+(entries.length===3?'All three intervals are available.':'One interval is available.');
      }catch(error){status.textContent=error.message}
    }),status,result);
  }
  function refresh(){
    const same=[];for(let i=0;i<state.length;i++)for(let j=i+1;j<state.length;j++)if(state[i]&&state[j]&&state[i].sha256===state[j].sha256)same.push(short[i]+' / '+short[j]);
    duplicate.textContent=same.length?'Identical report bytes detected: '+same.join('; ')+'. Identical snapshots may still be compared.':'';
    drawPreview();drawComparison()
  }
  for(const [i,title] of titles.entries()){
    const p=panel(title),input=el('input');input.type='file';input.accept='.json,application/json';input.setAttribute('aria-label',title);
    const digestInput=el('input');digestInput.type='text';digestInput.maxLength=128;digestInput.autocomplete='off';digestInput.spellcheck=false;expected.push(digestInput);
    const summary=el('div','studio-summary');summary.setAttribute('aria-live','polite');summaries.push(summary);
    const clear=btn('Clear '+title.toLowerCase(),'secondary',()=>{generation[i]++;input.value='';digestInput.value='';state[i]=null;drawSummary(i);refresh()});
    digestInput.addEventListener('input',()=>{if(state[i]){drawSummary(i);refresh()}});
    input.addEventListener('change',async()=>{
      const rev=++generation[i],file=input.files[0];state[i]=null;drawSummary(i);refresh();
      if(!file)return;
      summary.textContent='Validating report…';
      try{
        if(file.size>STUDIO_MAX_BYTES)throw new Error('Choose a report of at most 8 MiB.');
        const inspected=await inspectStudioReport(new Uint8Array(await file.arrayBuffer()));
        if(rev!==generation[i]||!root.isConnected)return;
        state[i]={...inspected,filename:file.name};drawSummary(i);refresh()
      }catch(error){if(rev===generation[i]&&root.isConnected){summary.replaceChildren(el('p','status error',error.message));input.value=''}}
    });
    p.append(input,field('Expected SHA-256 — '+short[i]+' (optional)',digestInput),clear,summary);files.append(p);drawSummary(i);
  }
  root.append(notice,files,duplicate,preview,comparison);refresh();
}

function render(){activeTask++;renderNav();$('#sidebar').classList.remove('open');const route=getRoute(),main=$('#main');main.replaceChildren();let crumb='Overview';if(chainInput&&route!=='tool/'+chainInput.target)chainInput=null;if(route==='home')home();else if(route==='workflows'){crumb='Workflows';workflowPage()}else if(route==='studio'){crumb='Studio reports';studioPage()}else if(route.startsWith('tool/')&&find(route.split('/')[1])){const t=find(route.split('/')[1]);crumb=t.name;toolPage(t)}else if(['all','favorites','recent',...categories.map(c=>c.id)].includes(route)){crumb=route==='all'?'All tools':route==='favorites'?'Favorites':route==='recent'?'Recently used':categoryName(route);listPage(route)}else{navigate('home');return}$('#breadcrumb-current').textContent=crumb;document.title=crumb+' · CLUTCH Workbench';window.scrollTo(0,0)}
let searchResults=[];
function renderSearch(){const q=$('#search-input').value.trim().toLowerCase();searchResults=tools.filter(t=>[t.name,t.description,categoryName(t.category)].join(' ').toLowerCase().includes(q));searchIndex=Math.min(searchIndex,Math.max(0,searchResults.length-1));const root=$('#search-results');root.replaceChildren();if(!searchResults.length)root.append(el('div','empty','No tools match your search.'));for(const [i,t] of searchResults.entries()){const b=btn('','search-item'+(i===searchIndex?' selected':''),()=>{closeSearch();navigate('tool/'+t.id)});const label=el('div');label.append(el('strong','',t.name),el('small','',t.description));b.append(artwork(t.id),label,el('span','arrow','↗'));root.append(b)}}
function openSearch(){searchIndex=0;$('#search-input').value='';renderSearch();if(!$('#search-dialog').open)$('#search-dialog').showModal();$('#search-input').focus()}
function closeSearch(){if($('#search-dialog').open)$('#search-dialog').close()}
$('#search-button').addEventListener('click',openSearch);$('#close-search').addEventListener('click',closeSearch);$('#search-input').addEventListener('input',()=>{searchIndex=0;renderSearch()});$('#search-input').addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();searchIndex=Math.max(0,Math.min(searchResults.length-1,searchIndex+(e.key==='ArrowDown'?1:-1)));renderSearch();$('.search-item.selected')?.scrollIntoView({block:'nearest'})}if(e.key==='Enter'&&searchResults[searchIndex]){e.preventDefault();closeSearch();navigate('tool/'+searchResults[searchIndex].id)}});document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}if(e.key==='Escape')$('#sidebar').classList.remove('open')});
$('#menu-button').addEventListener('click',()=>{$('#sidebar').classList.toggle('open')});$('#main').addEventListener('click',()=>$('#sidebar').classList.remove('open'));
function themeLabel(){$('#theme-button').textContent=theme==='dark'?'☀':'☾';$('#theme-button').setAttribute('aria-label',theme==='dark'?'Switch to light theme':'Switch to dark theme')}themeLabel();$('#theme-button').addEventListener('click',()=>{theme=theme==='dark'?'light':'dark';document.documentElement.dataset.theme=theme;savePref('theme',theme);themeLabel()});
window.addEventListener('hashchange',render);render();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js?v=0.3.1',{updateViaCache:'none'}).catch(()=>{});
