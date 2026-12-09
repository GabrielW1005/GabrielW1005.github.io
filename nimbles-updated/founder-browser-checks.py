"""Exercise the real founder editor, both live portraits, and committed genomes in Chromium."""

import os
import subprocess
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parent
VIEWPORTS = [(1366, 768), (1280, 720), (1024, 600), (390, 844), (320, 568), (640, 320)]
SAVE_KEY = 'nimbles-updated-v2'


class GameFiles(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def action(page, name):
    return page.locator(f'[data-setup-action="{name}"]')


def enter_studio(page):
    page.locator('[data-start-menu-action="new"]').click()
    for name in ['world', 'conditions', 'wildlife']:
        assert page.locator(f'[data-setup-page="{name}"]').is_visible()
        action(page, 'next').click()
    assert page.locator('[data-setup-page="founders"]').is_visible()


def select_trait(page, trait, level):
    picker = page.locator('[data-setup="trait-picker"]')
    if picker.is_visible():
        picker.select_option(trait)
    control = page.locator(f'[data-setup-trait="{trait}"]')
    assert control.is_visible(), f'{trait} cannot be changed'
    control.select_option(str(level))


def portraits(page):
    return page.locator('[data-setup$="-preview"]').evaluate_all("""canvases => canvases.map(canvas => {
        const {width, height} = canvas;
        const image = canvas.getContext('2d').getImageData(0, 0, width, height).data;
        const bounds = canvas.getBoundingClientRect();
        const style = getComputedStyle(canvas);
        let hash = 0, painted = 0, cut = false;
        for (let i = 0; i < image.length; i += 4) {
            const alpha = image[i+3];
            if (alpha < 64) continue;
            painted++;
            const position = i/4;
            const x = position % width, y = Math.floor(position / width);
            if (x < 1 || y < 1 || x >= width-1 || y >= height-1) cut = true;
            hash = (Math.imul(hash, 31) + position + image[i]*7 + image[i+1]*17 + image[i+2]*23 + alpha) | 0;
        }
        return {signature:[hash, style.opacity], painted, cut, 
                fits:style.objectFit === 'contain' || Math.abs(bounds.width / bounds.height - width / height) < .025};
    })""")


def check_layout(page, diagnostic, width, height):
    report = page.evaluate(f'() => ({diagnostic})(document, window)')
    assert not report['problems'], (width, height, report['problems'])
    controls = page.locator('#setupDialog button:visible, #setupDialog select:visible')
    blocked = controls.evaluate_all("""nodes => nodes.filter(node => {
        const r = node.getBoundingClientRect();
        return !node.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2));
    }).map(node => node.id || node.textContent.trim())""")
    assert not blocked, (width, height, 'unreachable controls', blocked)
    for sex in ['female', 'male']:
        assert page.locator(f'[data-setup="{sex}-preview"]').is_visible()


def check_studio(page, url, diagnostic):
    page.goto(url + 'style.css')
    original = page.evaluate("""async key => {
        const {createState} = await import('./sim.js');
        const data = JSON.stringify({app:'nimbles-updated',version:2,state:createState(7)});
        localStorage.setItem(key,data); return data;
    }""", SAVE_KEY)
    page.goto(url)
    enter_studio(page)
    action(page, 'simple').click()
    traits = page.locator('[data-setup-trait]').evaluate_all('nodes => nodes.map(n => n.dataset.setupTrait)')
    assert len(traits) == len(set(traits)) == 15

    for width, height in VIEWPORTS:
        page.set_viewport_size({'width':width, 'height':height})
        page.evaluate('() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))')
        check_layout(page, diagnostic, width, height)
        if width >= 1280:
            assert page.locator('[data-setup-trait]:visible').count() == len(traits)
        baseline = portraits(page)
        assert len(baseline) == 2
        for trait in traits:
            previous = baseline
            for level in [1, 2]:
                select_trait(page, trait, level)
                current = portraits(page)
                for before, after in zip(previous, current):
                    assert after['painted'] > 500 and after['fits'] and not after['cut'], (width, height, trait, after)
                    assert after['signature'] != before['signature'], (width, height, trait, level, 'portrait did not change')
                previous = current
            if width == 320 or height == 320:
                check_layout(page, diagnostic, width, height)
            select_trait(page, trait, 0)
        assert page.evaluate('key => localStorage.getItem(key)', SAVE_KEY) == original

    page.set_viewport_size({'width':1280,'height':720})
    action(page, 'random').click()
    assert 'Random' in page.locator('[data-setup="profile-status"]').inner_text()
    action(page, 'recommend').click()
    assert 'Recommend' in page.locator('[data-setup="profile-status"]').inner_text()
    action(page, 'simple').click()
    for key in ['legs','claws','horns','armor','spines']:
        select_trait(page, key, 2)
    assert '10 / 8' in page.locator('[data-setup="budget"]').inner_text()
    assert action(page, 'start').is_disabled()
    select_trait(page, 'armor', 0)
    select_trait(page, 'coat', 2)
    action(page, 'next').click()
    assert action(page, 'start').is_visible() and action(page, 'start').is_enabled()
    action(page, 'customize').click()
    assert page.locator('[data-setup-trait="horns"]').input_value() == '2'
    action(page, 'cancel').click()
    assert page.locator('[data-start-menu-action="continue"]').is_visible()
    assert page.evaluate('key => localStorage.getItem(key)', SAVE_KEY) == original

    enter_studio(page)
    action(page, 'simple').click()
    levels = {'coat':2, 'horns':1, 'size':2, 'legs':1}
    for key, value in levels.items():
        select_trait(page, key, value)
    action(page, 'next').click()
    action(page, 'start').click()
    state = page.evaluate('key => JSON.parse(localStorage.getItem(key)).state', SAVE_KEY)
    founders = [entity for entity in state['entities'] if entity['type'] == 'nimble']
    assert state['level'] == 0 and {e['sex'] for e in founders} == {'F','M'} and len(founders) == 2
    for e in founders:
        assert {key:sum(e['genes'][key]) for key in traits} == {key:levels.get(key,0) for key in traits}


def main():
    diagnostic = subprocess.check_output(['node','--input-type=module','-e',
        "console.log=()=>{};const {inspectVisibleInterface:f}=await import('./viewport-checks.mjs');process.stdout.write(String(f));"
    ], cwd=ROOT, text=True)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(GameFiles, directory=str(ROOT))) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
                page = browser.new_page(viewport={'width':1366,'height':768}, has_touch=True, device_scale_factor=1.25)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                check_studio(page, f'http://127.0.0.1:{server.server_port}/', diagnostic)
                assert not errors, errors
                browser.close()
        finally:
            server.shutdown()
    print('Founder studio passed every trait, both portraits, six viewports, budget, saved-game safety, and inherited starting appearance.')


if __name__ == '__main__':
    main()
