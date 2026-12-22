import sys,re,pathlib
root=pathlib.Path('/home/claude/work')
base=(root/'scratch/base.html').read_text(encoding='utf-8')
src=root/'src'
html=base
def sub(old,new,count=1):
    global html
    n=html.count(old)
    if n!=count: raise SystemExit(f'patch mismatch ({n} != {count}): {old[:90]!r}')
    html=html.replace(old,new)
patches=root/'src/patches.py'
exec(compile(patches.read_text(encoding='utf-8'),'patches.py','exec'))
mods=[m for m in sys.argv[1:]] or ['fx','spells','combat']
code='\n'.join((src/(m+'.js')).read_text(encoding='utf-8') for m in mods if (src/(m+'.js')).exists())
marker='<script>let joystick=null,finger=null,jx=0,jy=0'
if html.count(marker)!=1: raise SystemExit('marker missing')
html=html.replace(marker,'<script>/* Dawnvale expansion */\n'+code+'\n</script>\n'+marker)
(root/'out/Dawnvale.html').write_text(html,encoding='utf-8')
print('built',len(html))
