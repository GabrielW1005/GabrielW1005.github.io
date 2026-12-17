"""Exercise the classroom lobby and, when a direct network exists, real guest orders."""
import asyncio
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.async_api import async_playwright

ROOT=Path(__file__).resolve().parent
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

async def check(url,bridge=None):
    errors=[]
    async with async_playwright() as p:
        browser=await p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,args=['--no-sandbox','--disable-gpu'])
        async def new_page():
            context=await browser.new_context(viewport={'width':1280,'height':720},has_touch=True)
            page=await context.new_page()
            page.on('pageerror',lambda error:errors.append(str(error)))
            page.set_default_timeout(10000)
            if bridge:await bridge(page)
            await page.add_init_script("""Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copiedCode=text}})""")
            return page
        async def fit(page):
            for w,h in [(1366,768),(1280,720),(1024,600),(800,600),(390,844),(320,568),(640,320),(568,320)]:
                await page.set_viewport_size({'width':w,'height':h})
                await page.wait_for_timeout(45)
                issues=await page.evaluate("""()=>{
                 const root=document.querySelector('#classroom');
                 const boxes=[root,...root.querySelectorAll('button,input,p,h2,strong,canvas,.room-status')].filter(n=>n.getClientRects().length);
                 const bound=root.getBoundingClientRect(),problems=[];
                 for(const n of boxes){
                  const r=n.getBoundingClientRect();
                  if(r.left<bound.left||r.right>bound.right+2||r.top<bound.top||r.bottom>bound.bottom+2||
                     n.clientWidth+3<n.scrollWidth||n.clientHeight+3<n.scrollHeight)
                    problems.push([n.className||n.tagName,Math.round(r.right),Math.round(r.bottom),n.scrollHeight-n.clientHeight]);
                 }
                 const status=root.querySelector('.room-status').getBoundingClientRect();
                 if(boxes.slice(1,-1).some(n=>n.getBoundingClientRect().bottom>status.top+1))problems.push('status overlap');
                 return problems
                }""")
                assert not issues,(await page.locator('#classroom').get_attribute('data-view'),w,h,issues)
            await page.set_viewport_size({'width':1280,'height':720})
        async def click(page,action):await page.locator('[data-room="'+action+'"]').click()
        host=await new_page()
        await host.goto(url+'style.css')
        await host.evaluate("""async()=>{
            const {createState}=await import('./sim.js');
            const s=createState();s.autoBreed=false;
            localStorage.setItem('nimbles-updated-v2',JSON.stringify({app:'nimbles-updated',version:2,state:s}));
        }""")
        await host.goto(url)
        await host.locator('[data-start-menu-action="continue"]').click()
        async def menu():
            await host.locator('#menuBtn').click()
            await host.locator('[data-menu="room"]').click()
            await host.locator('#classroom[open]').wait_for()
        await menu()
        await fit(host)
        await click(host,'host')
        await fit(host)
        guests=[]
        for seat in [2,3,4]:
            guest=await new_page()
            guests.append(guest)
            await guest.goto(url)
            await guest.locator('[data-start-menu-action="join"]').click()
            await guest.locator('#classroom input').fill('not an invite')
            assert await guest.locator('[data-room="reply"]').is_disabled()
            if seat==2:await fit(guest)
            await host.locator(f'[data-seat-action="{seat}"]').click()
            if seat==2:await fit(host)
            await host.wait_for_selector('[data-room="copy"]:enabled, .room-status.room-error')
            if await host.locator('.room-status.room-error').count():
                assert seat==2 and not bridge and 'Wi-Fi' in await host.locator('.room-status').inner_text()
                assert not await host.locator('.room-live').count()
                assert not errors,errors
                await browser.close()
                print('Lobby, invalid codes, touch layouts and blocked-network notice passed. Direct transport unavailable here.')
                return
            await click(host,'copy')
            invite=await host.evaluate('window.copiedCode')
            await guest.locator('#classroom input').fill(invite)
            await click(guest,'reply')
            await guest.locator('[data-room="copy"]:enabled').wait_for()
            await click(guest,'copy')
            reply=await guest.evaluate('window.copiedCode')
            await host.locator('#classroom input').fill(invite)
            assert await host.locator('[data-room="accept"]').is_disabled()
            await host.locator('#classroom input').fill(reply)
            await click(host,'accept')
            await host.locator(f'.room-live[data-seat="{seat}"]').wait_for()
            await guest.locator('#classroom[data-view="controller"]').wait_for()
        assert await host.locator('.room-live').count()==3
        await click(host,'play')
        for guest in guests:
            await guest.wait_for_selector('[data-order="hide"]:enabled')
            assert '4/4' in await guest.locator('.room-badge').inner_text()
        await fit(guests[0])
        for guest in guests:
            await guest.locator('[data-order="next"]').click()
            await guest.wait_for_timeout(250)
            await guest.locator('[data-order="hide"]').click()
            await guest.wait_for_selector('[data-order="hide"][aria-pressed="true"]')
            await guest.wait_for_timeout(2000)
            await guest.locator('[data-order="auto"]').click()
            await guest.wait_for_selector('[data-order="auto"][aria-pressed="true"]')
            assert not await guest.evaluate("localStorage.getItem('nimbles-updated-v2')")
        await menu()
        await guests[0].wait_for_selector('[data-order="hide"]:disabled')
        await click(host,'end')
        await click(host,'stop')
        for guest in guests:await guest.wait_for_selector('#classroom[data-view="join"]')
        assert not errors,errors
        await browser.close()
        print('4-player co-op passed. Three guests, orders, pause, disconnect, save isolation and touch layouts.')
if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    try:asyncio.run(check(f'http://127.0.0.1:{server.server_port}/'))
    finally:server.shutdown()
