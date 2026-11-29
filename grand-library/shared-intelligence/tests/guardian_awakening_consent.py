'''Run with Python Playwright and Chromium installed. All network is intercepted. No keys/spend.'''
from pathlib import Path
from playwright.sync_api import sync_playwright
import re, os
root=Path(__file__).resolve().parents[2]
html=(root/'grand-library-awakening/index.html').read_text()
html=re.sub(r'<script src="([^"]+)"[^>]*></script>',lambda m:'<script>'+ (root/'grand-library-awakening'/m.group(1)).read_text().replace('</script>','<\\/script>')+'</script>',html)
mock='''window.calls=[];window.hold=false;window.release=null;window.fetch=async (u,o={})=>{let method=o.method||'GET';calls.push({url:String(u),method,body:o.body||''});if(method==='GET'){if(hold)await new Promise(r=>window.release=r);return new Response(JSON.stringify({data:[{id:'openrouter/free',pricing:{prompt:'0',completion:'0'}}]}),{status:200});}return new Response(JSON.stringify({choices:[{message:{content:'MOCK_ANSWER'}}],model:'openrouter/free'}),{status:200});};Object.defineProperty(window,'localStorage',{value:(()=>{let m=new Map;return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})()});'''
html=html.replace('<head>','<head><script>'+mock+'</script>',1)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 count=0
 def test(name,steps):
  global count
  pg=b.new_page(); pg.route('**/*',lambda r:r.abort()); errors=[]; pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.set_content(html,wait_until='domcontentloaded'); ev=pg.evaluate
  ev('''()=>{document.querySelector('#skipBtn').click();document.querySelector('#provGrid').children[0].click();document.querySelector('#keyInput').value='dummy-key';document.querySelector('#consentChk').click();document.querySelector('#activateBtn').click()}''')
  pg.wait_for_function("!document.querySelector('#askBtn').disabled")
  ev("()=>{calls=[];hold=true;document.querySelector('#askInput').value='DUMMY_PRIVATE_QUESTION';document.querySelector('#askBtn').click()}")
  pg.wait_for_function('window.release!==null')
  steps(pg,ev)
  ev('()=>{hold=false;release()}'); pg.wait_for_timeout(150)
  assert ev("calls.filter(c=>c.method==='POST'&&c.body.includes('DUMMY_PRIVATE_QUESTION')).length")==0,(name,ev('calls'))
  assert not errors,errors
  print('PASS',name,flush=True); count+=1; pg.close()
 def clicks(*ids):
  return lambda pg,ev:ev('(ids)=>ids.forEach(id=>document.getElementById(id).click())',list(ids))
 test('withdraw during pricing',clicks('consentChk'))
 test('withdraw and regrant before price returns',clicks('consentChk','consentChk'))
 test('offline and regrant before price returns',clicks('offlineBtn','consentChk'))
 def reconnect(pg,ev):
  ev("()=>{document.querySelector('#disconnectBtn').click();document.querySelector('#keyInput').value='fresh-key';document.querySelector('#consentChk').click();hold=false;document.querySelector('#activateBtn').click()}")
  pg.wait_for_function("!document.querySelector('#askBtn').disabled")
 test('disconnect and reconnect before old price returns',reconnect)
 def switch(pg,ev):
  ev("()=>{document.querySelector('#provGrid').children[1].click();document.querySelector('#modelInput').value='gemini-test';document.querySelector('#keyInput').value='fresh-key';document.querySelector('#consentChk').click();hold=false;document.querySelector('#activateBtn').click()}")
  pg.wait_for_function("!document.querySelector('#askBtn').disabled")
 test('provider switch and activation before old price returns',switch)
 def edit(pg,ev):
  ev("()=>{let m=document.querySelector('#modelInput');m.value='new-model';m.dispatchEvent(new Event('input'));document.querySelector('#consentChk').click()}")
 test('model edit and renewed consent before price returns',edit)
 # Positive control and full offline state.
 pg=b.new_page(); pg.route('**/*',lambda r:r.abort());pg.set_content(html,wait_until='domcontentloaded');ev=pg.evaluate
 ev("()=>{document.querySelector('#provGrid').children[0].click();document.querySelector('#keyInput').value='dummy-key';document.querySelector('#consentChk').click();document.querySelector('#activateBtn').click()}")
 pg.wait_for_function("!document.querySelector('#askBtn').disabled")
 ev("()=>{calls=[];document.querySelector('#askInput').value='FRESH_QUESTION';document.querySelector('#askBtn').click()}")
 pg.wait_for_function("document.querySelector('#askReply').textContent==='MOCK_ANSWER'")
 assert ev("calls.filter(c=>c.method==='POST').length")==1
 print('PASS fresh authorized question',flush=True);count+=1
 ev("()=>document.querySelector('#offlineBtn').click()")
 assert ev("()=>!document.querySelector('#consentChk').checked && !document.querySelector('#keyInput').value && !ProvadiaShared.load() && ['askBtn','activateBtn','testBtn'].every(id=>document.getElementById(id).disabled)")
 print('PASS offline resets consent, key, saved config and controls',flush=True);count+=1
 b.close(); print(f'{count}/8 BROWSER CHECKS PASS')
