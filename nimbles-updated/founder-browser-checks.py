"""Exercise the real founder editor, both live portraits, and committed genomes in Chromium."""

import base64
import gzip
import json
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
        const state = createState(7);
        delete state.world.startSite;
        for (const creature of state.entities) {
            delete creature.pigments;
            delete creature.genes.display;
            if (creature.inheritedGenes) delete creature.inheritedGenes.display;
        }
        const data = JSON.stringify({app:'nimbles-updated',version:2,state});
        localStorage.setItem(key,data); return data;
    }""", SAVE_KEY)
    page.goto(url)
    enter_studio(page)
    action(page, 'simple').click()
    traits = page.locator('[data-setup-trait]').evaluate_all('nodes => nodes.map(n => n.dataset.setupTrait)')
    assert len(traits) == len(set(traits)) == 16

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
            colors = [set() for _ in previous]
            for color_set, portrait in zip(colors, previous):
                color_set.add(tuple(portrait['signature']))
            for level in (range(1, 9) if trait == 'coat' else (1, 2)):
                select_trait(page, trait, level)
                current = portraits(page)
                for sex, (before, after) in enumerate(zip(previous, current)):
                    assert after['painted'] > 500 and after['fits'] and not after['cut'], (width, height, trait, after)
                    if trait != 'display' or sex == 1:
                        assert after['signature'] != before['signature'], (width, height, trait, level, 'portrait did not change')
                    colors[sex].add(tuple(after['signature']))
                previous = current
            if trait == 'coat':
                assert all(len(coats) == 9 for coats in colors), (width, height, colors)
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
    for key in ['legs','claws','horns','armor','spines','display','ears']:
        select_trait(page, key, 2)
    assert '14 / 12' in page.locator('[data-setup="budget"]').inner_text()
    assert action(page, 'start').is_disabled()
    select_trait(page, 'armor', 0)
    select_trait(page, 'coat', 8)
    assert '12 / 12' in page.locator('[data-setup="budget"]').inner_text()
    action(page, 'next').click()
    assert action(page, 'start').is_visible() and action(page, 'start').is_enabled()
    action(page, 'customize').click()
    assert page.locator('[data-setup-trait="horns"]').input_value() == '2'
    action(page, 'cancel').click()
    assert page.locator('[data-start-menu-action="continue"]').is_visible()
    assert page.evaluate('key => localStorage.getItem(key)', SAVE_KEY) == original

    enter_studio(page)
    action(page, 'simple').click()
    levels = {'coat':8, 'display':2, 'horns':2, 'size':2, 'legs':2, 'camo':2, 'ears':2}
    for key, value in levels.items():
        select_trait(page, key, value)
    action(page, 'next').click()
    location = page.locator('[data-setup="start-site"]')
    assert location.input_value() == 'center'
    assert set(location.locator('option').evaluate_all('nodes => nodes.map(n => n.value)')) == {'center', 'northwest', 'east', 'south'}
    location.select_option('east')
    action(page, 'start').click()
    state = page.evaluate('key => JSON.parse(localStorage.getItem(key)).state', SAVE_KEY)
    assert state['world']['startSite'] == 'east'
    founders = [entity for entity in state['entities'] if entity['type'] == 'nimble']
    assert state['level'] == 0 and {e['sex'] for e in founders} == {'F','M'} and len(founders) == 2
    width, height = state['world']['w'], state['world']['h']
    center, east = (width / 2, height / 2), (width * .74, height * .42)
    fog = state['exploration']
    def explored(point):
        col, row = (int(value // fog['cellSize']) for value in point)
        return fog['cells'][row * fog['cols'] + col]
    assert explored(east) == 1 and explored(center) == 0
    for e in founders:
        assert abs(e['x'] - east[0]) < 100 and abs(e['y'] - east[1]) < 100
        assert explored((e['x'], e['y'])) == 1
        assert {key:sum(e['genes'][key]) for key in traits if key != 'coat'} == {key:levels.get(key,0) for key in traits if key != 'coat'}
        assert page.evaluate("async e => (await import('./appearance-genetics.js')).coatAppearance(e).name", e) == 'Violet'

    page.locator('#menuBtn').click()
    save = page.locator('[data-menu="save"]')
    while not save.is_visible():
        following = page.locator('#panelPager [data-screen-page-action="next"]')
        assert following.is_visible() and following.is_enabled()
        following.click()
    save.click()
    page.locator('#shareSave').click()
    page.locator('#shareLink').wait_for()
    link = page.locator('#shareLink').input_value()
    assert '#save=' in link
    # A student opens the copied link on a different device with empty storage.
    fresh_context = page.context.browser.new_context(viewport={'width':1280, 'height':720})
    try:
        fresh = fresh_context.new_page()
        fresh.goto(link)
        fresh.locator('[data-start-menu-action="continue"]').wait_for()
        shared = fresh.evaluate('key => JSON.parse(localStorage.getItem(key)).state', SAVE_KEY)
        originals = {e['id']:(e['genes'], e['pigments']) for e in founders}
        received = {e['id']:(e['genes'], e['pigments']) for e in shared['entities'] if e['type']=='nimble'}
        assert shared['world']['startSite'] == 'east'
        assert originals == received, 'Classroom progress link preserves genes and pigment alleles'
        fresh.reload()
        fresh.locator('[data-start-menu-action="continue"]').wait_for()

        # An older class link opens even when a different colony already exists on this device.
        packed = base64.urlsafe_b64encode(gzip.compress(original.encode())).decode().rstrip('=')
        older_link = url + '#save=gz.' + packed
        fresh.goto(older_link, wait_until='commit')
        fresh.locator('#sharedChoice [value=preview]').click()
        fresh.get_by_text('Continue preview', exact=True).click()
        assert fresh.locator('#gameEdition').inner_text().lower() == 'preview'
        fresh.reload()
        fresh.locator('[data-start-menu-action="continue"]').wait_for()
        assert fresh.evaluate('key => JSON.parse(localStorage.getItem(key)).state.world.startSite', SAVE_KEY) == 'east'
        fresh.goto(older_link, wait_until='commit')
        fresh.locator('#sharedChoice [value=cancel]').click()
        fresh.locator('[data-start-menu-action="continue"]').wait_for()
        assert fresh.evaluate('key => JSON.parse(localStorage.getItem(key)).state.world.startSite', SAVE_KEY) == 'east'
        fresh.goto(older_link, wait_until='commit')
        fresh.locator('#sharedChoice [value=replace]').click()
        fresh.wait_for_function('key => JSON.parse(localStorage.getItem(key)).state.level === 7', arg=SAVE_KEY)
        older = fresh.evaluate('key => JSON.parse(localStorage.getItem(key)).state', SAVE_KEY)
        original_entities = {e['id']:e for e in json.loads(original)['state']['entities']}
        assert older['world']['startSite'] == 'center'
        for e in older['entities']:
            if e['type'] == 'nimble':
                assert e['genes']['coat'] == original_entities[e['id']]['genes']['coat']
                assert e['pigments'] == [0,0] and e['genes']['display'] == [0,0]
    finally:
        fresh_context.close()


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
    print('Founder studio passed every trait, both portraits, six viewports, budget, saved-game safety, committed appearance, and a cross-device progress link.')


if __name__ == '__main__':
    main()
