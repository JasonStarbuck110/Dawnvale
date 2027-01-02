import base64, hashlib, io, json, wave
import sys,re,pathlib
root=pathlib.Path(__file__).resolve().parents[1]
base=(root/'source/base.html').read_text(encoding='utf-8')
src=root/'source'
html=base
def sub(old,new,count=1):
    global html
    n=html.count(old)
    if n!=count: raise SystemExit(f'patch mismatch ({n} != {count}): {old[:90]!r}')
    html=html.replace(old,new)
patches=root/'source/patches.py'
exec(compile(patches.read_text(encoding='utf-8'),'patches.py','exec'))
sub('/* Market styles */',(src/'shop.css').read_text(encoding='utf-8'))
sub('  /* Market counter */',(src/'shop.js').read_text(encoding='utf-8'))
mods=[m for m in sys.argv[1:]] or ['affinity','fx','spells','combat','gear','weapons','enemies','world','country','relief','rivers','setpieces','traversal','keeper-art','chambers','impact','quests','flood','passages','monuments','almanac','wildlife','neighbors','errands','after','items','drops','rooms','platforms','traits','elements','namedweapons','merchant']
code='\n'.join((src/(m+'.js')).read_text(encoding='utf-8') for m in ['safeguards','homestead']+mods+['trinkets','wilds','heirlooms','techniques','trials','supplies','cursor','people','title','stories','sound','foley'])
sub('</head>', '<style>'+ (src/'journey.css').read_text()+(src/'safeguards.css').read_text()+(src/'sound.css').read_text()+(src/'stories.css').read_text() +'</style>\n</head>')
catalog=json.loads((src/'music.json').read_text(encoding='utf-8'))
if set(catalog)!={f.stem for f in (src/'audio').glob('*.mp3')}:
    raise SystemExit('Music files and music.json must match')
audio={f.stem:base64.b64encode(f.read_bytes()).decode() for f in sorted((src/'audio').glob('*.mp3'))}
# Decode the short effects in one pass, even on phones. Keep individual WAVs
# editable and leave a silent guard between cues for browser resampling.
effects=io.BytesIO()
ranges={}
with wave.open(effects,'wb') as bank:
    bank.setparams((1,2,22050,0,'NONE','not compressed'))
    for f in sorted((src/'audio').glob('*.wav')):
        with wave.open(str(f),'rb') as cue:
            if cue.getparams()[:3]!=(1,2,22050):
                raise SystemExit(f'{f.name}: expected 22050Hz mono PCM16')
            ranges[f.stem]=[bank.tell()/22050,cue.getnframes()/22050]
            bank.writeframesraw(cue.readframes(cue.getnframes())+bytes(440))
audio['effects']=base64.b64encode(effects.getvalue()).decode()
code=f'const musicCatalog={json.dumps(catalog)},effectRanges={json.dumps(ranges)}\nconst audioClips={json.dumps(audio)}\n'+code
marker='<script>let joystick=null,finger=null,jx=0,jy=0'
if html.count(marker)!=1: raise SystemExit('marker missing')
html=html.replace(marker,'<script>/* Dawnvale expansion */\n'+code+'\n</script>\n'+marker)
# Keep the site root playable even if a redirect or the bookmarked file
# fails. Both URLs share browser storage and run the same standalone build.
# Identify the page before embedding the ID. The worker still verifies the
# complete final bytes with the independent integrity value below.
release=hashlib.sha256(html.encode('utf-8')).hexdigest()[:16]
sub('__DAWNVALE_BUILD__',release)
for output in ('Dawnvale.html', 'index.html'):
    (root/output).write_text(html,encoding='utf-8')
# The worker changes with the game and accepts only the matching release.
digest=base64.b64encode(hashlib.sha256((root/'Dawnvale.html').read_bytes()).digest()).decode()
worker=(src/'offline.js').read_text(encoding='utf-8')
(root/'offline.js').write_text(f"const integrity = 'sha256-{digest}'\nconst release = '{release}'\n"+worker,encoding='utf-8')
print('built',len(html))
