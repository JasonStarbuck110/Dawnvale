"""Serve a release on loopback and simulate interrupted connections to Pages."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import hashlib, base64, re, shutil, sys, threading, time
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
game = (root/'Dawnvale.html').read_bytes()
worker = (root/'offline.js').read_bytes()
assert game == (root/'index.html').read_bytes()
assert base64.b64encode(hashlib.sha256(game).digest()) in worker

# Simulate a second deployment while the previous page is still running.
build = re.search(rb"const release = '([0-9a-f]+)'",worker)[1]
next_game = game.replace(build,b'next-release').replace(b'<title>Dawnvale</title>',b'<title>New release</title>')
next_worker = worker.replace(build,b'next-release').replace(
    base64.b64encode(hashlib.sha256(game).digest()),
    base64.b64encode(hashlib.sha256(next_game).digest()))

class Site(BaseHTTPRequestHandler):
    mode = 'online'
    def log_message(self, *args):
        pass
    def do_GET(self):
        path = self.path.split('?')[0]
        if path == '/Dawnvale/offline.js':
            body, mime = (next_worker if self.mode=='release' else worker), 'text/javascript'
        elif path in ('/Dawnvale/', '/Dawnvale/Dawnvale.html', '/Dawnvale/index.html'):
            if self.mode == 'error':
                return self.send_error(503)
            if self.mode == 'timeout':
                time.sleep(10)
                return
            body, mime = game, 'text/html; charset=utf-8'
            if self.mode == 'release':
                body = next_game
            if self.mode == 'update':
                body = game.replace(b'<title>Dawnvale</title>',b'<title>Updated Dawnvale</title>')
        else:
            return self.send_error(404)
        self.send_response(200)
        self.send_header('Cache-Control','max-age=600' if self.mode=='online' else 'no-store')
        self.send_header('Content-Type', mime)
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        if self.mode == 'partial':
            self.wfile.write(body[:256])
            time.sleep(10)
            return
        self.wfile.write(body)

def exercise(pw, engine):
    Site.mode = 'online'
    app = getattr(pw, engine)
    opts = {'executable_path':shutil.which('chromium'), 'args':['--no-sandbox']} if engine=='chromium' else {}
    browser = app.launch(**opts)
    ctx = browser.new_context(viewport={'width':1366,'height':768})
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e:errors.append(e.stack))
    page.set_default_timeout(45000)
    page.goto(url+'Dawnvale.html')
    page.get_by_role('button',name='Begin adventure').wait_for()
    page.wait_for_function('!!navigator.serviceWorker.controller')
    page.evaluate('begin(2);resume();p.gold=79;save()')
    page.evaluate("caches.open('another-app')")
    for mode, path in [('timeout','Dawnvale.html'), ('partial','?play=14'), ('error','index.html'),
                       ('offline',''), ('update','Dawnvale.html')]:
        Site.mode=mode
        ctx.set_offline(mode=='offline')
        start=time.monotonic()
        page.goto(url+path,wait_until='commit',timeout=7500)
        elapsed=time.monotonic()-start
        page.get_by_role('button',name='Continue',exact=True).click()
        assert page.evaluate('p.i===2&&p.gold===79&&overlay.hidden'),mode
        assert (page.title()=='Updated Dawnvale')==(mode=='update'),mode
        assert page.evaluate("caches.has('another-app')")
        print(engine,mode,round(elapsed,2),'s to response, saved archer loaded',flush=True)
    assert page.locator('#updateGame').is_hidden()
    Site.mode='release'
    page.evaluate('navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>true)')
    page.wait_for_function("!document.getElementById('updateGame').hidden")
    assert page.locator('#updateGame').is_hidden(), 'Update covers the game'
    assert page.evaluate('p.i===2&&p.gold===79&&overlay.hidden')
    page.evaluate('save();title()')
    # Use the fully downloaded release even if connectivity is lost.
    ctx.set_offline(True)
    page.get_by_role('button',name='Load game update').click()
    page.wait_for_function("document.title==='New release'&&window.document.querySelector('#titleControls button')")
    assert page.locator('#updateGame').is_hidden()
    page.get_by_role('button',name='Continue',exact=True).click()
    assert page.evaluate('p.i===2&&p.gold===79&&overlay.hidden')
    print(engine,'Live update, offline reload and saved hero passed',flush=True)
    ctx.set_offline(False)
    assert page.goto(url+'missing-page').status==404
    assert not errors,errors
    browser.close()

with ThreadingHTTPServer(('127.0.0.1',0),Site) as server, sync_playwright() as pw:
    url=f'http://127.0.0.1:{server.server_port}/Dawnvale/'
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        for engine in sys.argv[1:] or ['chromium']:
            exercise(pw,engine)
    finally:
        server.shutdown()
