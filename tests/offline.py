"""Serve a release on loopback and simulate interrupted connections to Pages."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import hashlib, base64, shutil, sys, threading, time
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
game = (root/'Dawnvale.html').read_bytes()
worker = (root/'offline.js').read_bytes()
assert game == (root/'index.html').read_bytes()
assert base64.b64encode(hashlib.sha256(game).digest()) in worker

class Site(BaseHTTPRequestHandler):
    mode = 'online'
    def log_message(self, *args):
        pass
    def do_GET(self):
        path = self.path.split('?')[0]
        if path == '/Dawnvale/offline.js':
            body, mime = worker, 'text/javascript'
        elif path in ('/Dawnvale/', '/Dawnvale/Dawnvale.html', '/Dawnvale/index.html'):
            if self.mode == 'error':
                return self.send_error(503)
            if self.mode == 'timeout':
                time.sleep(10)
                return
            body, mime = game, 'text/html; charset=utf-8'
            if self.mode == 'update':
                body = game.replace(b'<title>Dawnvale</title>',b'<title>Updated Dawnvale</title>')
        else:
            return self.send_error(404)
        self.send_response(200)
        self.send_header('Cache-Control','no-store')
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
    page.set_default_timeout(15000)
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
