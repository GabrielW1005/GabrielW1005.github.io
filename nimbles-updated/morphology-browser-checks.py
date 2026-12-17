"""Exercise both founder previews, slider tradeoffs, dimorphism and inherited traits."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
import runpy
import subprocess

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parent
studio = runpy.run_path(str(ROOT / 'founder-browser-checks.py'))
action, portraits = studio['action'], studio['portraits']


def check(page, url):
    diagnostic = subprocess.check_output(['node', '--input-type=module', '-e',
        "console.log=()=>{}; const {inspectVisibleInterface:f}=await import('./viewport-checks.mjs');process.stdout.write(String(f));"
    ], cwd=ROOT, text=True)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(7000)
    page.goto(url)
    studio['enter_studio'](page)

    def tab(name):
        page.locator(f'[data-studio-tab="{name}"]').tap()
        assert page.locator(f'[data-studio-pane="{name}"]').is_visible()

    def compare(name):
        return page.locator(f'[data-compare="{name}"]').inner_text()

    def measure(key, value):
        chooser = page.locator('[data-setup="measure-picker"]')
        if chooser.is_visible():
            chooser.select_option(key)
        slider = page.locator(f'[data-body-control="{key}"]')
        assert slider.is_visible()
        slider.focus()
        slider.fill(str(value))
        assert page.locator(f'[data-body-readout="{key}"]').inner_text() == str(value)

    def choose(key, value):
        control = page.locator(f'[data-body-control="{key}"]')
        if control.is_visible():
            control.select_option(str(value))
        else:
            button = page.locator(f'[data-body-choice="{key}"][data-variant="{value}"]')
            button.tap()
            assert button.get_attribute('aria-pressed') == 'true'
        assert control.input_value() == str(value)

    # Preview every category on large Chromebooks, narrow windows and short phones.
    for w, h in [*studio['VIEWPORTS'], (800, 600), (568, 320)]:
        page.set_viewport_size({'width': w, 'height': h})
        tab('body')
        measure('neck', 85)
        measure('femaleSize', 20)
        measure('maleSize', 80)
        studio['check_layout'](page, diagnostic, w, h)
        tab('display')
        choose('ornament', 1)
        choose('pattern', 2)
        choose('color', 3)
        studio['check_layout'](page, diagnostic, w, h)
        tab('traits')
        studio['check_layout'](page, diagnostic, w, h)

    page.set_viewport_size({'width': 1280, 'height': 720})
    action(page, 'simple').click()
    for key in ('size', 'legs', 'horns', 'sail', 'spines'):
        studio['select_trait'](page, key, 2)
    tab('body')
    initial = portraits(page)
    original_neck = float(compare('Female-neck').split()[0])
    measure('neck', 100)
    assert float(compare('Female-neck').split()[0]) > original_neck
    assert all(a['signature'] != b['signature'] for a, b in zip(initial, portraits(page)))
    measure('length', 100)
    measure('weight', 0)
    speed = float(compare('Female-speed'))
    food = float(compare('Male-food'))
    measure('weight', 100)
    assert float(compare('Female-speed')) < speed and float(compare('Male-food')) > food
    measure('femaleSize', 0)
    measure('maleSize', 100)
    assert float(compare('Male-mass')) > float(compare('Female-mass'))
    tab('display')
    page.locator('[data-setup="display-level"]').select_option('2')
    assert '12 / 12' in page.locator('[data-setup="budget"]').inner_text()
    for key, last in [('pattern', 4), ('color', 8), ('ornament', 4)]:
        hashes = [set(), set()]
        for i in range(last + 1):
            choose(key, i)
            for sex, image in enumerate(portraits(page)):
                assert not image['cut'] and image['fits'] and image['painted'] > 500, (key, i, sex, image)
                hashes[sex].add(tuple(image['signature']))
        assert len(hashes[1]) == last + 1, (key, 'male', hashes[1])
        if key == 'pattern':
            assert len(hashes[0]) == last + 1, (key, 'female', hashes[0])
    choose('ornament', 1)
    action(page, 'next').click()
    action(page, 'customize').click()
    assert page.locator('[data-body-control="neck"]').input_value() == '100'
    assert page.locator('[data-body-control="ornament"]').input_value() == '1'
    action(page, 'next').click()
    action(page, 'start').click()
    expected = [[v, v] for v in (100, 100, 100, 100, 0, 1, 4, 8)]
    saved = page.evaluate("""key => JSON.parse(localStorage.getItem(key)).state.entities
        .filter(e=>e.type==='nimble').map(e=>e.bodyDNA)""", studio['SAVE_KEY'])
    assert saved == [expected, expected], saved

    page.locator('#pauseBtn').click()
    page.locator('[data-roster-id="2"]').click()
    dna = page.locator('[data-command="dna"]')
    for _ in range(8):
        if dna.is_visible():
            break
        page.locator('#inspectPager [data-screen-page-action="next"]').click()
    dna.click()
    assert page.locator('.form-genes tbody tr').count() == 8
    assert 'Mane' in page.locator('.form-genes').text_content()
    assert 'Rosettes' in page.locator('.form-genes').text_content()
    for w, h in [(1280, 720), (320, 568), (640, 320)]:
        page.set_viewport_size({'width': w, 'height': h})
        page.wait_for_timeout(100)
        back = page.locator('#panelPager [data-screen-page-action="back"]')
        while back.is_visible() and back.is_enabled():
            back.click()
        for _ in range(30):
            problems = page.evaluate(f'() => ({diagnostic})(document,window).problems')
            assert not problems, (w, h, problems[:2])
            following = page.locator('#panelPager [data-screen-page-action="next"]')
            if not following.is_visible() or following.is_disabled():
                break
            following.click()
        else:
            raise AssertionError('DNA pagination does not terminate')
    assert not errors, errors
    print('PASS: Body sliders, live comparison, male ornament gallery, patterns, colors, saved alleles and paged trait tables.')


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(studio['GameFiles'], directory=str(ROOT))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'), args=['--no-sandbox', '--disable-gpu'])
            check(browser.new_page(viewport={'width': 1366, 'height': 768}, has_touch=True), f'http://127.0.0.1:{server.server_port}/')
            browser.close()
        finally:
            server.shutdown()
