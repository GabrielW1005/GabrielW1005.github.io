"""Run with Python Playwright and Chromium. CHROMIUM_PATH selects a local browser."""

import os
import subprocess
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parent
VIEWPORTS = [(1366, 768), (1280, 720), (1024, 600), (390, 844), (320, 568), (667, 375), (640, 320)]


class GameFiles(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def open_pairing(page, url, size, age=7, requests=0):
    # Use a page without a running colony while replacing the disposable test save.
    page.goto(url + 'style.css')
    page.evaluate("""async ({size, age, requests}) => {
        const {createState, validateState, lifeHistory} = await import('./sim.js');
        const {traitStats} = await import('./evolution.js');
        const state = createState();
        state.autoBreed = false;
        state.evolution.nextAt = 100000;
        state.evolution.levels.asexual = 1;
        const founders = state.entities.filter(e => e.type === 'nimble');
        state.entities = state.entities.filter(e => e.type !== 'nimble');
        for (let i = 0; i < size; i++) {
            const e = structuredClone(founders[i % 2]);
            Object.assign(e, {id: 101+i, sex: i%2 ? 'M' : 'F', age: age ?? lifeHistory('nimble').maturity, cooldown: 0, rejectionCooldown: 0, hydration: 100});
            if (i === size-1) for (const key of Object.keys(e.genes)) e.genes[key] = [1, 1];
            const stats = traitStats(e, state);
            e.hp = stats.maxHp;
            e.energy = stats.maxEnergy;
            state.entities.push(e);
        }
        state.nextId = 101 + size;
        if (size > 24) state.legacy = {nimbleCap: 48, entityCap: 64};
        for (let i = 0; i < requests; i++) {
            state.breedingQueue.push({id: i+1, mode: 'sexual', parentAId: 101+2*i, parentBId: 102+2*i, createdAt: 0});
        }
        state.nextBreedingRequestId = requests+1;
        validateState(state);
        localStorage.setItem('nimbles-updated-v2', JSON.stringify({app: 'nimbles-updated', version: 2, state}));
    }""", {'size': size, 'age': age, 'requests': requests})
    page.goto(url)
    page.get_by_role('button', name='Continue saved colony').click()
    page.get_by_role('button', name='Pause', exact=True).click()
    page.locator('#breedBtn').click()


def check_layout(page, viewport_check):
    for width, height in VIEWPORTS:
        page.set_viewport_size({'width': width, 'height': height})
        page.evaluate('() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))')
        report = page.evaluate(f'() => ({viewport_check})(document, window)')
        assert not report['problems'], (width, height, report['problems'])
        assert page.locator('#panelPager').is_hidden()
        for selector in ['#parent-a', '#parent-b', '#manualBreed', '#waitingPairs']:
            reached = page.locator(selector).evaluate('''e => {
                const r = e.getBoundingClientRect();
                return e.contains(document.elementFromPoint(r.left + r.width/2, r.top + r.height/2));
            }''')
            assert reached, (width, height, selector)
        for canvas in page.locator('[data-mate-portrait]').all():
            visible_art = canvas.evaluate('''c => {
                const rgba = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
                const r = c.getBoundingClientRect();
                const proportional = Math.abs((r.width/r.height)/(c.width/c.height) - 1) < 0.02;
                if (!r.width || !r.height || (!proportional && getComputedStyle(c).objectFit !== 'contain')) return false;
                let painted = 0;
                for (let y = 0; y < c.height; y++) {
                    for (let x = 0; x < c.width; x++) {
                        if (rgba[(y*c.width+x)*4+3] < 64) continue;
                        if (x === 0 || y === 0 || x === c.width-1 || y === c.height-1) return false;
                        painted++;
                    }
                }
                return painted > 100;
            }''')
            assert visible_art, (width, height, canvas.get_attribute('aria-label'))


def check_pairing(page, url, viewport_check):
    open_pairing(page, url, size=48, requests=23)
    assert page.locator('#parent-a option').count() == page.locator('#parent-b option').count() == 24
    assert page.locator('[data-mate-portrait]').count() == 2
    page.get_by_role('button', name='Previous egg parent').tap()
    page.get_by_role('button', name='Previous sperm parent').tap()
    assert page.locator('#photo-a').get_attribute('data-mate-portrait') == '147'
    assert page.locator('#photo-b').get_attribute('data-mate-portrait') == '148'
    page.locator('#pairCompare').select_option('condition')
    assert 'health' in page.locator('#trait-a').inner_text().lower()
    check_layout(page, viewport_check)
    assert page.locator('#parent-a').input_value() == '147'
    assert page.locator('#parent-b').input_value() == '148'

    page.set_viewport_size({'width': 1280, 'height': 720})
    page.locator('#waitingPairs').select_option('17')
    assert page.locator('#parent-a').input_value() == '133'
    assert page.locator('#parent-b').input_value() == '134'
    page.get_by_role('button', name='Cancel request').tap()
    saved = page.evaluate("JSON.parse(localStorage.getItem('nimbles-updated-v2')).state")
    assert len(saved['breedingQueue']) == 22
    assert all(q['id'] != 17 for q in saved['breedingQueue'])
    assert page.locator('#panelDialog').is_visible() and page.locator('#panelPager').is_hidden()

    page.locator('#parent-a').select_option('147')
    page.locator('#parent-b').select_option('148')
    page.get_by_role('button', name='Queue selected parents').tap()
    assert page.locator('#panelDialog').is_visible()
    assert page.get_by_role('button', name='Cancel request').is_visible()
    assert page.get_by_role('button', name='Return to habitat').evaluate('e => e === document.activeElement')
    saved = page.evaluate("JSON.parse(localStorage.getItem('nimbles-updated-v2')).state")
    queued = saved['breedingQueue'][-1]
    assert (queued['parentAId'], queued['parentBId']) == (147, 148)

    open_pairing(page, url, size=2, age=None)
    page.locator('#manualBreed').tap()
    assert page.locator('#breedDialog').is_visible()
    saved = page.evaluate("JSON.parse(localStorage.getItem('nimbles-updated-v2')).state")
    mother = next(e for e in saved['entities'] if e['id'] == 101)
    assert mother['pregnancy']['child']['parents'] == [101, 102]


def main():
    viewport_check = subprocess.check_output([
        'node', '--input-type=module', '-e',
        "console.log=()=>{}; const {inspectVisibleInterface}=await import('./viewport-checks.mjs'); "
        "process.stdout.write(inspectVisibleInterface.toString());"
    ], cwd=ROOT, text=True)
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(GameFiles, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
            try:
                page = browser.new_page(has_touch=True, device_scale_factor=1.25)
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                check_pairing(page, f'http://127.0.0.1:{server.server_port}/', viewport_check)
                assert not errors, errors
            finally:
                browser.close()
    finally:
        server.shutdown()
        server.server_close()
    print('Chromium pairing checks passed for the 48-member legacy colony, touch controls, portraits, and conception.')


if __name__ == '__main__':
    main()
