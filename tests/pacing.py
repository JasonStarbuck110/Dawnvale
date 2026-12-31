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
parser.add_argument('--minutes', type=int, help='defaults to 240 for campaigns or 30 for openings')
parser.add_argument('--routes', help='defaults to AC for campaigns or ABC for openings')
parser.add_argument('--classes', default='012')
parser.add_argument('--seeds', type=int, nargs='+', default=[77, 207, 619])
parser.add_argument('--campaign', action='store_true', help='continue through the training dungeons and final report')
parser.add_argument('--brew', action='store_true', help='use the empty bottle to brew with earned materials')
parser.add_argument('--check', action='store_true', help='require complete runs and levels 2–3 at ten minutes')
parser.add_argument('--output', type=Path, required=True)
parser.add_argument('--lead', type=int, choices=[1, 2, 3], default=2,
                    help='campaign training levels above the hero from level five onward')
args = parser.parse_args()
if args.routes is None:
    args.routes = 'AC' if args.campaign else 'ABC'
if args.minutes is None:
    args.minutes = 240 if args.campaign else 30
if args.campaign and any(r.upper() not in 'AC' for r in args.routes):
    parser.error('use story (A) or mixed (C) for campaign runs')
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
    if args.campaign:
        page.on('console', lambda message: print(message.text, flush=True))
    page.evaluate(runner)
    failures = []
    for seed in args.seeds:
        for cls in map(int, args.classes):
            for route in args.routes:
                data = page.evaluate('cfg=>window.runOpening(cfg)', [cls, route, seed, args.minutes, args.brew, args.campaign, args.lead])
                print(json.dumps(dict(sha=sha, brew=args.brew, lead=args.lead if args.campaign else None, **data)), file=log, flush=True)
                print(cls, route, seed, data['checks'][-1:] if args.campaign else data['checks'], data['end'], flush=True)
                assert not errors, errors
                if args.check:
                    early = [e for e in data['events'] if e[0] <= 600000]
                    if args.campaign:
                        cleared = {event['id'] for event in data['chart'] if event['kind']=='clear'}
                        complete = data['done'] and cleared==set(range(20))
                    else:
                        complete = len(data['checks']) == args.minutes // 5
                    if (isinstance(data['end'], list) or args.minutes < 10 or not early
                            or not 2 <= early[-1][4] <= 3 or not complete):
                        failures.append((cls, route, seed))
    browser.close()
    assert not failures, failures
