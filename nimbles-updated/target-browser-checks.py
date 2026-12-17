"""Run the real pointer controls, including a touch hold and a specific prey order."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright

class Files(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

ROOT = Path(__file__).resolve().parent

def check(page,url):
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.set_default_timeout(6000)
    page.goto(url+'style.css')
    page.evaluate("""async ()=>{
      const {createState}=await import('./sim.js');
      const s=createState(0,null,{founderGenes:{legs:1,claws:2,horns:2,spines:2,sail:2},
          body:{neck:75,length:70,weight:60,ornament:1,pattern:2,color:2}});
      s.autoBreed=false;s.evolution.nextAt=5000;
      const [a,b,r,d]=s.entities;
      Object.assign(a,{auto:false,age:360});
      Object.assign(b,{x:a.x+140,y:a.y+80,auto:false,age:360});
      for(const [e,dx,type] of [[r,134,'rabbit'],[d,-125,'deer']]){
        for(const k in e.genes)e.genes[k]=[0,0];
        Object.assign(e,{x:a.x+dx,y:a.y-90,type,age:366,lifespan:900,auto:false,action:'idle'});
        delete e.bodyDNA;
        if(type==="deer")e.genes.size=[1,1];
      }
      s.entities=[a,b,r,d];
      localStorage.setItem('nimbles-updated-v2',JSON.stringify({app:'nimbles-updated',version:2,
          state:s,camera:{x:a.x+55,y:a.y,zoom:1.35}}));
    }""")
    page.goto(url)
    page.locator('[data-start-menu-action=continue]').click()
    page.locator('#pauseBtn').click()
    page.wait_for_timeout(180)
    def point(dx,dy):
        rect=page.locator('#world').bounding_box()
        return (rect['x']+rect['width']/2+(dx-55)*1.35,rect['y']+rect['height']/2+dy*1.35)
    def snapshot():
        return page.evaluate("JSON.parse(localStorage.getItem('nimbles-updated-v2')).state.entities[0].order")
    a=point(0,0)
    page.mouse.move(*a)
    page.wait_for_function("getComputedStyle(document.querySelector('#world')).cursor==='pointer'")
    page.mouse.click(*a)
    assert 'Nimble 1' in page.locator('.creature-name').inner_text()
    page.mouse.click(*point(-125,-90),button='right')
    page.locator('#confirmHunt').wait_for()
    assert page.locator('#confirmHunt').is_disabled()
    assert 'Too heavy' in page.locator('.weigh-result').inner_text()
    page.locator('#huntCancel').click()
    assert snapshot() is None
    page.mouse.click(*point(140,80),button='right')
    assert page.locator('#parent-a').input_value()=='1' and page.locator('#parent-b').input_value()=='2'
    page.locator('#closePanel').click()
    prey=point(134,-90)
    touch=page.context.new_cdp_session(page)
    touch.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':prey[0],'y':prey[1]}]})
    page.wait_for_timeout(515)
    touch.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    page.locator('#confirmHunt').wait_for()
    assert page.locator('#confirmHunt').is_enabled()
    assert 'Rabbit' in page.locator('.weigh-pair').inner_text()
    assert snapshot() is None
    for w,h in [(1366,768),(1024,600),(800,600),(390,844),(320,568),(640,320),(568,320),(1280,720)]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(145)
        assert page.locator('#confirmHunt').is_visible(), (w,h)
        assert page.locator('#panelBody').evaluate('x=>x.scrollHeight<=x.clientHeight+1&&x.scrollWidth<=x.clientWidth+1'),(w,h)
    page.locator('#confirmHunt').click()
    order=snapshot()
    assert order['specific'] and order['key']==3 and order['kind']=='hunt',order
    page.locator('#menuBtn').click()
    page.locator('[data-menu=foodweb]').click()
    page.locator('[data-quarry="3"]').click()
    assert page.locator('#confirmHunt').is_enabled()
    page.locator('#huntCancel').click()
    page.locator('[data-quarry="3"]').wait_for()
    assert not errors,errors
    print('PASS pointer cues, heavy prey, pairing, long press, exact order, list and eight screen sizes.')

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Files,directory=str(ROOT))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--disable-gpu'])
            check(browser.new_page(viewport={'width':1280,'height':720},has_touch=True),'http://127.0.0.1:%d/'%server.server_port)
            browser.close()
        finally:
            server.shutdown()
