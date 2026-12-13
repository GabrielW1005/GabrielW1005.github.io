"""Exercise the live inspector, two-way mate choice, and fit on small touchscreens."""
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
import subprocess
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def check(page,url):
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.set_default_timeout(6000)
    diagnostic=subprocess.check_output(['node','--input-type=module','-e',
        "console.log=()=>{};const {inspectVisibleInterface:f}=await import('./viewport-checks.mjs');process.stdout.write(String(f));"
    ],cwd=ROOT,text=True)
    def start(attempts):
        page.goto(url+'style.css')
        page.evaluate("""async attempts=>{
            const {createState}=await import('./sim.js');
            const s=createState(0,null,{founderGenes:{legs:2,camo:2,claws:1}});
            s.evolution.levels={camo:2,chameleon:1};s.autoBreed=false;
            s.stats.courtships=attempts;
            for(const e of s.entities.filter(e=>e.type==='nimble')){
                Object.assign(e,{cooldown:0,age:365,auto:false});
            }
            localStorage.setItem('nimbles-updated-v2',JSON.stringify({app:'nimbles-updated',version:2,state:s}));
        }""",attempts)
        page.goto(url)
        page.locator('[data-start-menu-action=continue]').click()
        page.locator('#pauseBtn').click()
        page.locator('[data-roster-id="2"]').click()
        page.wait_for_timeout(100)
    def cmd(action):page.locator('[data-command="'+action+'"]').tap()
    def fit(w,h,orders=False):
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(90)
        problems=page.evaluate(f'()=>({diagnostic})(document,window).problems')
        assert not problems,(w,h,problems[:2])
        if orders:
            assert page.locator('.order-pad button:visible').count()==6,(w,h)
            assert page.locator('.auto-control').is_visible()
        else:
            assert page.locator('#manualBreed').is_visible()
            assert page.locator('#panelPager').is_hidden()
    sizes=[(1366,768),(1280,720),(1024,600),(800,600),(390,844),(320,568),(640,320),(568,320)]
    start(2)
    for w,h in sizes:fit(w,h,True)
    fit(1280,720,True)
    for key in ['eat','drink','shelter','hunt','hide','auto']:
        cmd(key)
        assert page.locator('[data-command="'+key+'"]').get_attribute('aria-pressed')=='true',key
        if key=='hide':
            assert '100% match' in page.locator('#matchReadout').inner_text()
            assert page.locator('#coatSwatch').evaluate('n=>n.style.backgroundColor===n.nextElementSibling.style.backgroundColor')
    cmd('pair')
    assert page.locator('#parent-b').input_value()=='2'
    assert 'Male interest' in page.locator('#pairSelection').inner_text()
    for w,h in sizes:fit(w,h)
    fit(1280,720)
    page.locator('#manualBreed').click()
    assert 'declined' in page.locator('#pairSelection').inner_text(), page.locator('#pairSelection').inner_text()
    for w,h in sizes:fit(w,h)
    fit(1280,720)
    start(24)
    page.locator('[data-roster-id="1"]').click()
    cmd('pair')
    assert page.locator('#parent-a').input_value()=='1'
    page.locator('#manualBreed').click()
    assert 'not interested' in page.locator('#pairSelection').inner_text()
    assert not page.locator('#breedDialog').is_visible()
    assert not errors,errors
    print('PASS: Six direct commands, Auto, local color samples, both decline outcomes, and compact inspector on eight viewports.')

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,args=['--no-sandbox'])
            check(b.new_page(viewport={'width':1366,'height':768},has_touch=True),f'http://127.0.0.1:{server.server_port}/')
            b.close()
        finally:server.shutdown()
