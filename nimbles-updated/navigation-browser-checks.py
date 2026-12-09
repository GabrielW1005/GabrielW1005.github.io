"""Exercise the camera map and horizontal colony strip in the published game's entry screen."""

import os
import subprocess
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
SIZES = [(1366, 768), (1280, 720), (1024, 600), (390, 844), (320, 568), (640, 320)]
SAVE_KEY = 'nimbles-updated-v2'


class Files(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def install_colony(page, url, turnover=False):
    page.goto(url + 'style.css')
    page.evaluate("""async ({key, turnover}) => {
        const {createState, validateState, queueBreeding} = await import('./sim.js');
        const state = createState(0, null, {difficulty:'gentle'}), {w,h} = state.world;
        state.unlocked = 1;
        state.autoBreed = false;
        state.evolution.nextAt = 1e6;
        const templates = state.entities.filter(e => e.type === 'nimble');
        state.entities = state.entities.filter(e => e.type !== 'nimble');
        const starters = [];
        const n = turnover ? 3 : 48;
        for(let i=0; i<n; i++) {
            const e = structuredClone(templates[i%2]);
            Object.assign(e, {id:101+i, sex:i%2?'M':'F', auto:false, cooldown:0, rejectionCooldown:0,
                x:w*(.38+.24*i/(n-1)), y:h*(.39+.22*i/(n-1))});
            starters.push(e);
            state.entities.push(e);
        }
        state.nextId = 201;
        if(n>32) state.legacy = {nimbleCap:48,entityCap:64};
        if(turnover) {
            const [mother,father,elder] = starters;
            const child = queueBreeding(state,'sexual',mother,father);
            if(!child) throw Error('Breeding fixture needs a healthy adult pair.');
            mother.pregnancy.remaining = mother.gestation = 3.0;
            elder.age = elder.lifespan - 2.0;
        } else {
            state.entities.push({...structuredClone(starters[0]),id:200,hp:0,deathAt:0,causeOfDeath:'old age'});
        }
        validateState(state);
        localStorage.setItem(key,JSON.stringify({app:'nimbles-updated',version:2,state,
            camera:{x:w/2,y:h/2,zoom:1},selectedId:null}));
    }""", {'key': SAVE_KEY, 'turnover': turnover})
    page.goto(url)
    page.get_by_role('button', name='Continue saved colony').click()
    page.get_by_role('button', name='Pause', exact=True).click()


def snapshot(page):
    # Exercise the production persistence path while the habitat is paused.
    return page.evaluate("""key => {
        window.dispatchEvent(new Event('beforeunload'));
        const {state,camera,selectedId}=JSON.parse(localStorage.getItem(key));
        return {camera,selectedId,level:state.level,size:[state.world.w,state.world.h],
            fog:state.exploration.cells.join(''),nimbles:state.entities.filter(e=>e.hp>0&&e.type==='nimble')
                .map(e=>({id:e.id,x:e.x,y:e.y}))};
    }""", SAVE_KEY)


def set_open(page, name, opened=True):
    toggle = page.locator(f'#{name}Toggle')
    if toggle.get_attribute('aria-expanded') != str(opened).lower():
        toggle.tap()
    assert toggle.get_attribute('aria-expanded') == str(opened).lower()


def reached(page, selector):
    return page.locator(selector).evaluate("""e=>{
        const r=e.getBoundingClientRect();
        return r.width>0&&r.height>0&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }""")


def covered_controls(page):
    return page.locator('header button, #playfield button, #habitatNavigation button').evaluate_all("""els=>els.filter(e=>{
        if(e.closest('#nimbleRoster'))return false;
        const r=e.getBoundingClientRect();
        return r.width>0&&r.height>0&&getComputedStyle(e).visibility==='visible'&&
            !e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }).map(e=>e.id||e.textContent.trim())""")


def swipe_left(page, track):
    r=track.bounding_box()
    cdp=page.context.new_cdp_session(page)
    def touch(event, fraction):
        points=[] if fraction is None else [{'x':r['x']+r['width']*fraction,'y':r['y']+r['height']/2}]
        cdp.send('Input.dispatchTouchEvent',{'type':event,'touchPoints':points})
    try:
        touch('touchStart',.85)
        for fraction in (.75,.6,.45,.3,.15):
            touch('touchMove',fraction)
        touch('touchEnd',None)
    finally:
        cdp.detach()


def selected_matches(page, animal_id):
    saved = snapshot(page)
    assert saved['selectedId'] == animal_id, saved['selectedId']
    e = next(a for a in saved['nimbles'] if a['id'] == animal_id)
    assert abs(saved['camera']['x']-e['x']) < 1 and abs(saved['camera']['y']-e['y']) < 1
    assert page.locator('#inspector').is_visible()
    assert page.get_by_role('heading', name=f'Nimble {animal_id}', exact=True).is_visible()


def check_idle_paint(page):
    set_open(page,'roster',False)
    set_open(page,'minimap',False)
    page.evaluate("""()=>{
        const stats=window.navPaint={frame:0, map:new Set(),portraits:[], originals:{}};
        const countFrame=()=>{stats.frame++;stats.raf=requestAnimationFrame(countFrame);};
        stats.raf=requestAnimationFrame(countFrame);
        for(const key of ['clearRect','fillRect','drawImage']){
            const original=stats.originals[key]=CanvasRenderingContext2D.prototype[key];
            CanvasRenderingContext2D.prototype[key]=function(...args){
                if(this.canvas.id==='minimapCanvas')stats.map.add(stats.frame);
                if(key==='clearRect'){
                    const card=this.canvas.closest?.('[data-roster-id]');
                    if(card)stats.portraits.push(card.dataset.rosterId);
                }
                return original.apply(this,args);
            };
        }
    }""")
    try:
        page.get_by_role('button',name='Resume',exact=True).click()
        page.wait_for_timeout(650)
        assert page.evaluate('()=>navPaint.map.size===0&&navPaint.portraits.length===0'),'Hidden navigation painted.'
        set_open(page,'roster')
        page.wait_for_function('navPaint.portraits.length>0')
        page.wait_for_timeout(400)
        drawn,visible=page.evaluate("""()=>{
            const track=document.querySelector('#nimbleRoster');
            const r=track.getBoundingClientRect();
            const visible=[...track.querySelectorAll('[data-roster-id]')].filter(e=>{
                const c=e.getBoundingClientRect();return c.right>r.left&&c.left<r.right;
            }).length;
            return [navPaint.portraits.length,visible];
        }""")
        assert 0<drawn<=visible+4,(drawn,visible)
        page.wait_for_timeout(800)
        assert page.evaluate('navPaint.portraits.length')==drawn,'Stable adult portraits were repainted.'
        set_open(page,'roster',False)
        set_open(page,'minimap')
        page.evaluate('navPaint.map.clear()')
        page.locator('#world').focus()
        page.keyboard.down('d')
        page.wait_for_timeout(1000)
        page.keyboard.up('d')
        map_frames=page.evaluate('navPaint.map.size')
        assert 1<=map_frames<=10,map_frames
        set_open(page,'minimap',False)
        page.get_by_role('button',name='Pause',exact=True).click()
        return drawn,visible,map_frames
    finally:
        page.evaluate("""()=>{
            cancelAnimationFrame(navPaint.raf);
            Object.assign(CanvasRenderingContext2D.prototype,navPaint.originals);
            delete window.navPaint;
        }""")


def check_roster(page, diagnostic):
    set_open(page, 'roster')
    track = page.locator('#nimbleRoster')
    cards = track.locator('[data-roster-id]')
    assert cards.count() == 48
    assert set(cards.evaluate_all('els=>els.map(e=>Number(e.dataset.rosterId))')) == set(range(101,149))
    cards.first.tap()
    selected_matches(page, 101)
    page.locator('#closeInspector').click()
    set_open(page, 'roster')
    swipe_left(page,track)
    page.wait_for_function("document.querySelector('#nimbleRoster').scrollLeft > 0")
    track.evaluate("e=>e.scrollTo({left:0,behavior:'instant'})")
    page.locator('#rosterNext').tap()
    page.wait_for_function("document.querySelector('#nimbleRoster').scrollLeft > 0")
    page.locator('#rosterBack').tap()
    track.focus()
    track.press('Home')
    assert cards.first.evaluate('e=>e===document.activeElement')
    cards.first.press('ArrowRight')
    assert cards.nth(1).evaluate('e=>e===document.activeElement')
    cards.nth(1).press('End')
    assert cards.last.evaluate('e=>e===document.activeElement')
    cards.last.press('Enter')
    selected_matches(page, 148)
    set_open(page,'minimap')
    for width,height in SIZES:
        page.set_viewport_size({'width':width,'height':height})
        page.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
        report=page.evaluate(f'()=>({diagnostic})(document,window)')
        assert not report['problems'],(width,height,'inspector',report['problems'][:4])
        assert reached(page,'#closeInspector') and reached(page,'#minimapCanvas')
    page.set_viewport_size({'width':1366,'height':768})
    page.locator('#closeInspector').click()
    set_open(page,'minimap',False)
    for width,height in SIZES:
        page.set_viewport_size({'width':width,'height':height})
        for panels in [('roster',),('minimap',),('roster','minimap')]:
            for panel in panels:
                set_open(page,panel)
            page.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
            report = page.evaluate(f'()=>({diagnostic})(document,window)')
            assert not report['problems'], (width,height,panels,report['problems'][:4])
            covered=covered_controls(page)
            assert not covered,(width,height,panels,covered)
            for panel in panels:
                if page.locator(f'#{panel}Toggle').get_attribute('aria-expanded')=='true':
                    ids=['#nimbleRoster','#rosterBack','#rosterNext'] if panel=='roster' else ['#minimapCanvas']
                    for element in ids:
                        assert reached(page,element), (width,height,panel,element)
                set_open(page,panel,False)
    page.set_viewport_size({'width':1280,'height':720})


def check_camera(page):
    set_open(page,'roster')
    page.locator('#nimbleRoster [data-roster-id]').first.click()
    page.wait_for_function("document.querySelector('#followBtn').textContent==='Following'")
    set_open(page,'minimap')
    m = page.locator('#minimapCanvas')
    before = snapshot(page)
    # Target the same fractional coordinate as the habitat map, keeping rounding
    # tolerance proportional to the small canvas's logical pixel resolution.
    r = m.bounding_box()
    size = m.evaluate('e=>({w:e.clientWidth,h:e.clientHeight})')
    m.tap(position={'x':size['w']*.25,'y':size['h']*.75})
    after = snapshot(page)
    w,h = after['size']
    assert abs(after['camera']['x']/w-.25)<.035 and abs(after['camera']['y']/h-.75)<.035, after['camera']
    assert after['camera']['zoom'] == before['camera']['zoom']
    assert after['fog'] == before['fog'] and after['nimbles'] == before['nimbles']
    page.wait_for_function("document.querySelector('#followBtn').textContent==='Follow'")
    m.focus()
    m.press('ArrowRight')
    assert snapshot(page)['camera']['x'] > after['camera']['x']
    # A drag outside the map can reach its boundary but never position the
    # camera beyond the habitat or reveal a new exploration cell.
    page.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2)
    page.mouse.down()
    page.mouse.move(r['x']+r['width']+40,r['y']+r['height']+40,steps=4)
    page.mouse.up()
    edge = snapshot(page)
    assert .95*w <= edge['camera']['x'] <= w and .95*h <= edge['camera']['y'] <= h
    assert edge['fog'] == before['fog']
    check_unknown_terrain(page)
    set_open(page,'minimap',False)
    if page.locator('#inspector').is_visible():
        page.locator('#closeInspector').click()


def check_unknown_terrain(page):
    # Sample known positions of hidden ponds and trees, as well as empty ground.
    # They should all have the same opaque fog color on the visible minimap.
    page.wait_for_timeout(160)
    counts=page.evaluate("""key=>{
        const {state,camera}=JSON.parse(localStorage.getItem(key));
        const c=document.querySelector('#minimapCanvas'),{world,exploration:fog}=state;
        const image=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        const scale=Math.min(c.width/world.w,c.height/world.h);
        const left=(c.width-world.w*scale)/2,top=(c.height-world.h*scale)/2;
        const view=document.querySelector('#world').getBoundingClientRect(),colors=new Set();
        function hidden(x,y){
            return x>0&&y>0&&x<world.w&&y<world.h&&
                !fog.cells[Math.floor(y/fog.cellSize)*fog.cols+Math.floor(x/fog.cellSize)];
        }
        function sample({x,y}){
            if(Math.abs(x-camera.x)<view.width/camera.zoom/2+4/scale&&
                Math.abs(y-camera.y)<view.height/camera.zoom/2+4/scale)return false;
            const margin=2/scale;
            if(![[-1,-1],[-1,1],[1,-1],[1,1]].every(([dx,dy])=>hidden(x+dx*margin,y+dy*margin)))return false;
            const offset=4*(Math.floor(top+scale*y)*c.width+Math.floor(left+scale*x));
            colors.add(image.slice(offset,offset+4).join(','));
            return true;
        }
        const ground=[];
        for(let y=.1;y<1;y+=.2)for(let x=.1;x<1;x+=.2)ground.push({x:x*world.w,y:y*world.h});
        return {trees:world.trees.filter(sample).length,water:world.ponds.filter(sample).length,
            ground:ground.filter(sample).length,colors:[...colors]};
    }""",SAVE_KEY)
    assert counts['trees'] and counts['water'] and counts['ground'],counts
    rgba=[tuple(map(int,color.split(','))) for color in counts['colors']]
    assert all(pixel[3]==255 for pixel in rgba),counts
    # Rasterizing fractional tile edges at non-integer DPR can round channels
    # by a couple of values. Real terrain colors differ far more than that.
    assert all(max(channel)-min(channel)<=3 for channel in zip(*rgba)),counts


def check_travel(page):
    page.locator('#habitatsBtn').click()
    destination=page.locator('[data-level="1"]')
    while not destination.is_visible():
        page.get_by_role('button', name='Next screen').click()
    destination.click()
    assert snapshot(page)['level'] == 1
    set_open(page,'roster')
    assert page.locator('#nimbleRoster [data-roster-id]').count()==48
    page.locator('[data-roster-id="101"]').click()
    selected_matches(page,101)
    page.locator('#closeInspector').click()
    check_camera(page)


def check_turnover(page,url):
    install_colony(page,url,turnover=True)
    set_open(page,'roster')
    assert page.locator('[data-roster-id="103"]').is_visible()
    page.get_by_role('button',name='Resume',exact=True).click()
    page.locator('[data-roster-id="103"]').wait_for(state='detached')
    page.locator('[data-roster-id="201"]').wait_for(state='attached')
    page.get_by_role('button',name='Pause',exact=True).click()
    assert page.locator('#nimbleRoster [data-roster-id]').count()==3
    page.locator('[data-roster-id="201"]').click()
    selected_matches(page,201)
    before=snapshot(page)
    page.reload()
    page.get_by_role('button',name='Continue saved colony').click()
    page.get_by_role('button',name='Pause',exact=True).click()
    restored=snapshot(page)
    assert restored['selectedId']==201 and restored['camera']==before['camera']


def main():
    diagnostic=subprocess.check_output(['node','--input-type=module','-e',
        "console.log=()=>{};const {inspectVisibleInterface}=await import('./viewport-checks.mjs');process.stdout.write(inspectVisibleInterface.toString())"],
        cwd=ROOT,text=True)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Files,directory=str(ROOT))) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        try:
            with sync_playwright() as p:
                browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
                page=browser.new_page(viewport={'width':1024,'height':600},has_touch=True,device_scale_factor=1.25)
                page.add_init_script("""{
                    let seed=271828;
                    Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
                }""")
                errors=[]
                page.on('pageerror',lambda error:errors.append(str(error)))
                url=f'http://127.0.0.1:{server.server_port}/'
                install_colony(page,url)
                drawn,visible,map_frames=check_idle_paint(page)
                page.set_viewport_size({'width':1366,'height':768})
                check_roster(page,diagnostic)
                check_camera(page)
                check_travel(page)
                check_turnover(page,url)
                assert not errors,errors
                browser.close()
        finally:
            server.shutdown()
    print(f'Navigation passed 48 living portraits, births and deaths, six screen sizes, fog-safe camera controls, and travel. '
          f'{drawn} portraits painted for {visible} visible, {map_frames} minimap frames in one second of panning, '
          'and no painting while folded.')


if __name__=='__main__':
    main()
