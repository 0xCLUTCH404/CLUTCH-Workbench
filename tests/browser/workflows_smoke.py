from playwright.sync_api import sync_playwright
import hashlib, json, os
with sync_playwright() as p:
 b=p.chromium.launch()
 ctx=b.new_context(viewport={'width':1440,'height':1000})
 page=ctx.new_page();errors=[];requests=[];page.on('pageerror',lambda e: errors.append(str(e)));page.on('request',lambda r: requests.append((r.url,r.post_data)))
 page.goto(os.getenv('WORKBENCH_URL','http://127.0.0.1:4173')+'/#workflows');page.wait_for_selector('h1:text-is("Workflows")')
 page.get_by_role('button',name='Example',exact=True).click();page.get_by_role('button',name='Run workflow').click();page.wait_for_selector('.status.success')
 out=page.get_by_label('Final output',exact=True).input_value();assert out==hashlib.sha256(b'{"project":"CLUTCH","local":true,"tools":["JSON","Hash"]}').hexdigest(),out
 page.get_by_role('button',name='Save workflow',exact=True).click();assert json.loads(page.evaluate('localStorage.getItem("clutch:workflows")'))==[[{'tool':'json','option':'minify'},{'tool':'sha','option':'SHA-256'}]]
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
 page.evaluate('navigator.serviceWorker.ready');page.wait_for_function('navigator.serviceWorker.controller !== null');ctx.set_offline(True);page.reload();page.wait_for_selector('h1:text-is("Workflows")');page.get_by_role('button',name='Example',exact=True).click();page.get_by_role('button',name='Run workflow').click();page.wait_for_selector('.status.success')
 assert not errors,errors
 assert all('PRIVATE' not in url and not data for url,data in requests)
 assert not any('PRIVATE' in v for v in page.evaluate('Object.values(localStorage)'))
 print('Browser smoke passed: data flow, persistence, reorder, removal, validation, mobile layout, light mode, offline execution.');b.close()
