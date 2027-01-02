from playwright.sync_api import sync_playwright, expect
import hashlib, json, os
from pathlib import Path
with sync_playwright() as p:
 executable=os.getenv("WORKBENCH_CHROMIUM_PATH")
 b=p.chromium.launch(**({"executable_path":executable} if executable else {}))
 ctx=b.new_context(viewport={'width':1440,'height':1000})
 page=ctx.new_page();errors=[];requests=[];page.on('pageerror',lambda e: errors.append(str(e)));page.on('request',lambda r: requests.append((r.url,r.post_data)))
 page.goto(os.getenv('WORKBENCH_URL','http://127.0.0.1:4173')+'/#workflows');page.wait_for_selector('h1:text-is("Workflows")')
 page.get_by_role('button',name='Example',exact=True).click();page.get_by_role('button',name='Run workflow').click();page.wait_for_selector('.status.success')
 out=page.get_by_label('Final output',exact=True).input_value();assert out==hashlib.sha256(b'{"project":"CLUTCH","local":true,"tools":["JSON","Hash"]}').hexdigest(),out
 page.get_by_role('button',name='Save workflow',exact=True).click();assert json.loads(page.evaluate('localStorage.getItem("clutch:workflows")'))==[[{'tool':'json','option':'minify'},{'tool':'sha','option':'SHA-256'}]]
 with page.expect_download() as downloaded:
  page.get_by_role('button',name='Export recipe').click()
 recipe=json.loads(Path(downloaded.value.path()).read_text())
 assert recipe=={'format':'clutch-workbench-workflow','version':1,'steps':[{'tool':'json','option':'minify'},{'tool':'sha','option':'SHA-256'}]}
 imported={**recipe,'steps':[{'tool':'lines','option':'nonempty'},{'tool':'lines','option':'unique'},{'tool':'lines','option':'sort'}]}
 def import_recipe(value):
  page.locator('.recipe-exchange input[type=file]').set_input_files({'name':'recipe.json','mimeType':'application/json','buffer':json.dumps(value).encode()})
 import_recipe(imported);expect(page.locator(".workflow-step")).to_have_count(3)
 assert page.get_by_label('Final output',exact=True).input_value()==''
 assert json.loads(page.evaluate('localStorage.getItem("clutch:workflows")'))==[recipe['steps']]
 import_recipe({**recipe,'input':'PRIVATE'});expect(page.locator("#toast")).to_contain_text("Unsupported recipe")
 assert page.locator('.workflow-step').count()==3
 import_recipe(recipe);expect(page.locator(".workflow-step")).to_have_count(2)
 page.get_by_role('button',name='＋ Add step').click();assert page.locator('.workflow-step').count()==3
 page.get_by_role('button',name='Move step 3 up').click();assert page.locator('.workflow-step select').nth(2).input_value()=='base64'
 page.get_by_role('button',name='Remove step 2').click();assert page.locator('.workflow-step').count()==2
 page.get_by_label('Start from a preset').select_option('2');page.locator('.workflow-select-group').first.get_by_role('button',name='Load').click()
 page.get_by_label('Input',exact=True).fill('pear\napple\npear\n');page.get_by_role('button',name='Run workflow').click();page.wait_for_selector('.status.success');assert page.get_by_label('Final output',exact=True).input_value()=='apple\npear'
 page.reload();page.wait_for_selector('.workflow-step');assert page.get_by_label('Input',exact=True).input_value()=='';assert page.get_by_label('Final output',exact=True).input_value()==''
 page.locator('.workflow-select-group').last.get_by_role('button',name='Load').click();assert page.locator('.workflow-step').count()==2
 page.get_by_label('Input',exact=True).fill('PRIVATE INVALID');page.get_by_role('button',name='Run workflow').click();page.wait_for_selector('.status.error');assert 'PRIVATE' not in page.locator('.status').text_content();assert page.get_by_label('Final output',exact=True).input_value()==''
 page.locator('.workflow-select-group').last.get_by_role('button',name='Delete').click();assert json.loads(page.evaluate('localStorage.getItem("clutch:workflows")'))==[]
 page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(300);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),page.evaluate('document.documentElement.scrollWidth')
 page.set_viewport_size({'width':1440,'height':1000});page.get_by_role('button',name='Switch to light theme').click();assert page.locator('html').get_attribute('data-theme')=='light'
 base=os.getenv('WORKBENCH_URL','http://127.0.0.1:4173')
 page.goto(base+'/#tool/sha');page.wait_for_selector('h1:text-is("Hash generator")')
 page.get_by_label('Input',exact=True).fill('abc')
 page.get_by_role('button',name='Run tool').click();page.wait_for_selector('.status.success')
 assert page.get_by_label('Output',exact=True).input_value()==hashlib.sha256(b'abc').hexdigest()
 page.locator('.tool-controls select').select_option('SHA-512')
 assert page.get_by_label('Output',exact=True).input_value()==''
 page.get_by_role('button',name='Run tool').click();page.wait_for_selector('.status.success')
 page.get_by_label('Input',exact=True).fill('new text')
 assert page.get_by_label('Output',exact=True).input_value()==''
 page.locator('input[type=file]').set_input_files({'name':'sample.txt','mimeType':'text/plain','buffer':b'file only'})
 assert page.get_by_label('Input',exact=True).input_value()==''
 page.get_by_label('Input',exact=True).fill('text replaces file')
 assert page.locator('input[type=file]').evaluate('(el)=>el.files.length')==0
 page.evaluate("""() => {
  const digest=crypto.subtle.digest.bind(crypto.subtle);
  crypto.subtle.digest=(...args)=>new Promise(resolve=>{window.finishDigest=()=>digest(...args).then(resolve)});
  window.restoreDigest=()=>{crypto.subtle.digest=digest};
 }""")
 page.get_by_role('button',name='Run tool').click();page.wait_for_function('() => typeof window.finishDigest==="function"')
 page.get_by_label('Input',exact=True).fill('changed during digest');page.evaluate('window.finishDigest()');page.evaluate('window.restoreDigest()')
 assert page.get_by_label('Output',exact=True).input_value()==''
 assert page.get_by_role('button',name='Run tool').is_enabled()
 page.goto(base+'/#studio');page.wait_for_selector('h1:text-is("Studio reports")')
 def studio_fixture(rows):
  return {'schema':'clutch-report/v1','title':'Example Studio report','columns':['id','value'],'rows':rows,'metrics':{},'chart':{},'notes':[],'edges':[],'metadata':{}}
 def upload_studio(label,rows):
  raw=json.dumps(studio_fixture(rows)).encode()
  page.get_by_label(label,exact=True).set_input_files({'name':'report.json','mimeType':'application/json','buffer':raw})
  return hashlib.sha256(raw).hexdigest()
 digest=upload_studio('Baseline report',[{'id':1,'value':'PRIVATE <img src=bad>'},{'id':2,'value':'removed'}])
 expect(page.locator('.studio-hash').first).to_contain_text(digest)
 upload_studio('Current report',[{'id':1,'value':'changed'},{'id':3,'value':'added'}])
 expect(page.locator('.studio-hash')).to_have_count(2)
 assert page.locator('.studio-table img').count()==0
 page.get_by_label('Key column 1').select_option(label='id')
 page.get_by_role('button',name='Compare reports').click()
 expect(page.locator('.studio-counts')).to_contain_text('Modified')
 assert page.locator('.studio-count strong').all_text_contents()==['1','1','1','0']
 page.get_by_label('Change filter').select_option('Modified')
 expect(page.locator('.studio-panel').last.locator('tbody tr')).to_have_count(1)
 page.get_by_role('button',name='View details').click()
 detail=page.locator('.studio-change-details')
 expect(detail.get_by_role('heading',name='Row details — Modified')).to_be_visible()
 expect(detail).to_contain_text('PRIVATE <img src=bad>')
 expect(detail).to_contain_text('"changed"')
 assert detail.locator('img').count()==0
 page.get_by_role('button',name='Close details').click()
 expect(detail).to_be_hidden()
 expect(page.get_by_role('button',name='View details')).to_be_focused()
 page.get_by_role('button',name='View details').click()
 page.get_by_label('Change filter').select_option('Added')
 expect(detail).to_be_hidden()
 page.get_by_role('button',name='View details').click()
 expect(detail).to_contain_text('(not present)')
 expect(detail).to_contain_text('"added"')
 page.get_by_label('Change filter').select_option('Modified')
 expect(detail).to_be_hidden()
 with page.expect_download() as downloaded:
  page.get_by_role('button',name='Export comparison JSON').click()
 comparison=json.loads(Path(downloaded.value.path()).read_text())
 assert comparison['schema']=='clutch-report-comparison/v1'
 assert 'PRIVATE <img src=bad>' not in json.dumps(comparison)
 assert comparison['counts']=={'Added':1,'Removed':1,'Modified':1,'Unchanged':0}
 assert comparison['baseline']['sha256']==digest
 page.get_by_label('Search report rows').fill('removed')
 expect(page.locator('.studio-panel').filter(has=page.get_by_role('heading',name='Report preview',exact=True)).locator('tbody tr')).to_have_count(1)
 page.get_by_label('Expected SHA-256 — Baseline (optional)').fill('0'*64)
 expect(page.get_by_text('SHA-256 mismatch; comparison blocked.',exact=True)).to_be_visible()
 expect(page.get_by_role('button',name='Compare reports')).to_have_count(0)
 page.get_by_label('Expected SHA-256 — Baseline (optional)').fill(digest)
 expect(page.get_by_text('SHA-256 matches the expected digest.',exact=True)).to_be_visible()
 upload_studio('Follow-up report (optional)',[{'id':1,'value':'PRIVATE <img src=bad>'},{'id':2,'value':'removed'}])
 expect(page.get_by_text('Identical report bytes detected:',exact=False)).to_be_visible()
 page.get_by_label('Key column 1').select_option(label='id')
 page.get_by_role('button',name='Compare reports').click()
 page.get_by_label('Comparison interval').select_option('2')
 assert page.locator('.studio-count strong').all_text_contents()==['0','0','0','2']
 page.get_by_label('Comparison interval').select_option('1')
 expect(page.locator('.studio-counts')).to_contain_text('Modified')
 page.get_by_label('Search comparison rows').fill('[1]')
 expect(page.locator('.studio-panel').last.locator('tbody tr')).to_have_count(1)
 with page.expect_download() as downloaded:
  page.get_by_role('button',name='Export comparison JSON').click()
 series=json.loads(Path(downloaded.value.path()).read_text())
 assert series['schema']=='clutch-report-comparison/v2'
 assert len(series['reports'])==3 and len(series['intervals'])==3
 assert series['intervals'][2]['counts']=={'Added':0,'Removed':0,'Modified':0,'Unchanged':2}

 for width in (320,390,768):
  page.set_viewport_size({'width':width,'height':844});page.wait_for_timeout(300)
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),page.evaluate('({viewport:innerWidth,document:document.documentElement.scrollWidth})')
  assert page.locator('.studio-table-wrap').count()>0
  assert page.evaluate("Array.from(document.querySelectorAll('.studio-table-wrap')).every(e=>e.getBoundingClientRect().right<=innerWidth+1)")
 page.set_viewport_size({'width':1440,'height':1000})
 page.get_by_role('button',name='Clear current report').click();expect(page.locator('.studio-counts')).to_have_count(0)
 page.reload();expect(page.locator('.studio-hash')).to_have_count(0)
 page.evaluate("""() => {localStorage.setItem('clutch:favorites','{}');localStorage.setItem('clutch:recent','true')}""")
 page.goto(base+'/#workflows');page.reload();page.wait_for_selector('h1:text-is("Workflows")')
 page.evaluate('navigator.serviceWorker.ready');page.wait_for_function('() => navigator.serviceWorker.controller !== null');ctx.set_offline(True);page.reload();page.wait_for_selector('h1:text-is("Workflows")');page.get_by_role('button',name='Example',exact=True).click();page.get_by_role('button',name='Run workflow').click();page.wait_for_selector('.status.success')
 page.goto(base+'/#studio');page.reload();page.wait_for_selector('h1:text-is("Studio reports")');digest=upload_studio('Baseline report',[{'id':1,'value':'offline'}]);expect(page.locator('.studio-hash')).to_contain_text(digest)
 upload_studio('Current report',[{'id':1,'value':None}]);expect(page.locator('.studio-hash')).to_have_count(2)
 page.get_by_label('Key column 1').select_option(label='id');page.get_by_role('button',name='Compare reports').click()
 page.get_by_role('button',name='View details').click()
 expect(page.locator('.studio-change-details tbody td')).to_have_text(['value','"offline"','null'])
 assert not errors,errors
 assert all('PRIVATE' not in url and not data for url,data in requests)
 assert not any('PRIVATE' in v for v in page.evaluate('Object.values(localStorage)'))
 print('Browser smoke passed: data flow, persistence, reorder, removal, validation, recipe exchange, stale results, corrupted preferences, mobile layout, light mode, offline execution.');b.close()
