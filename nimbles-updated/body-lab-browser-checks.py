"""Body mutation preview, old save compatibility, spend and history."""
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
    page.goto(url+'style.css')
    page.evaluate("""async()=>{
        const {createState}=await import('./sim.js');
        const s=createState(0);
        s.autoBreed=false;
        s.evolution.choicesPending=true;
        for(const e of s.entities)delete e.bodyDNA;
        localStorage.setItem('nimbles-updated-v2',JSON.stringify({app:'nimbles-updated',version:2,state:s}));
    }""")
    page.goto(url)
    page.locator('[data-start-menu-action=continue]').tap()
    page.locator('[data-evo=body]').tap()
    for w,h in [(1366,768),(1280,720),(1024,600),(800,600),(390,844),(320,568),(640,320),(568,320)]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(85)
        for trait in ['femaleSize','pattern','color','neck']:
            page.locator('#bodyTrait').select_option(trait)
            problems=page.evaluate(f'()=>({diagnostic})(document,window).problems')
            assert not problems,(w,h,trait,problems[:2])
            assert page.locator('#applyBody').is_enabled()
            assert page.locator('#bodyAfter').inner_text().split(' · ')[1]!=page.locator('#bodyBefore').inner_text().split(' · ')[1]
    page.set_viewport_size({'width':1280,'height':720})
    page.locator('[data-evo=history]').tap()
    assert not page.locator('.evo-log-row').count()
    page.locator('[data-evo=body]').tap()
    page.locator('#bodyAmount').select_option('-10')
    assert page.locator('#bodyAfter').inner_text().endswith('40 / 100')
    page.locator('#applyBody').tap()
    assert not page.locator('#panelDialog').is_visible(),errors
    page.locator('#evolveBtn').tap()
    page.locator('[data-evo=body]').tap()
    assert '−10' in page.locator('#mutationFeedback').inner_text()
    assert page.locator('#applyBody').is_disabled()
    page.locator('[data-evo=history]').tap()
    assert 'Queued' in page.locator('.evo-log-row').inner_text()
    assert not errors,errors
    print('PASS: Body lab on an older colony, 8 viewport sizes, selection, queue and history.')

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,args=['--no-sandbox'])
            check(b.new_page(viewport={'width':1366,'height':768},has_touch=True),f'http://127.0.0.1:{server.server_port}/')
            b.close()
        finally:server.shutdown()
