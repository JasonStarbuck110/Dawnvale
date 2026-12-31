"""Accelerated, unrendered opening comparisons. No player progress or saves reused."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--game', type=Path, default=root / 'Dawnvale.html')
parser.add_argument('--minutes', type=int, default=30)
parser.add_argument('--routes', default='ABC')
parser.add_argument('--classes', default='012')
parser.add_argument('--seeds', type=int, nargs='+', default=[77, 207, 619])
parser.add_argument('--brew', action='store_true', help='use the empty bottle to brew with earned materials')
parser.add_argument('--check', action='store_true', help='require complete runs and levels 2–3 at ten minutes')
parser.add_argument('--output', type=Path, required=True)
args = parser.parse_args()
runner = Path(__file__).with_suffix('.js').read_text()
sha = hashlib.sha256(args.game.read_bytes()).hexdigest()
with sync_playwright() as pw, args.output.open('w') as log:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 960, 'height': 735})
    page.set_default_timeout(120000)
    errors = []
    page.on('pageerror', lambda exc: errors.append(exc.stack))
    page.route('http://local.test/**', lambda r: r.fulfill(path=args.game.resolve(), content_type='text/html'))
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.goto('http://local.test/')
    page.wait_for_function('ready', polling=100)
    page.evaluate(runner)
    failures = []
    for seed in args.seeds:
        for cls in map(int, args.classes):
            for route in args.routes:
                data = page.evaluate('cfg=>window.runOpening(cfg)', [cls, route, seed, args.minutes, args.brew])
                print(json.dumps(dict(sha=sha, **data)), file=log, flush=True)
                print(cls, route, seed, data['checks'], data['end'], flush=True)
                assert not errors, errors
                if args.check:
                    early = [e for e in data['events'] if e[0] <= 600000]
                    if (isinstance(data['end'], list) or args.minutes < 10 or not early
                            or not 2 <= early[-1][4] <= 3 or len(data['checks']) != args.minutes // 5):
                        failures.append((cls, route, seed))
    browser.close()
    assert not failures, failures
