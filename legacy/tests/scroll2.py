import asyncio,glob,sys,collections
from playwright.async_api import async_playwright
ns={};exec(open('/home/claude/shots2.py').read().split('async def main')[0].replace("F=sys.argv[1]; OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)",""),ns);route=ns['route']
F,DEV,OR=sys.argv[1],sys.argv[2],sys.argv[3]
JS=r"""()=>{const ph=document.querySelector('#phone');const out=[];
const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&!e.closest('[hidden]')};
ph.querySelectorAll('*').forEach(e=>{const c=getComputedStyle(e);if(!vis(e))return;
 if(['auto','scroll'].includes(c.overflowX)&&e.scrollWidth>e.clientWidth+1&&!e.matches('.fsin,.onrow,.m-tabs nav,.fstrip *'))out.push('X '+e.tagName+'.'+String(e.className).split(' ').slice(0,2).join('.')+' '+e.scrollWidth+'>'+e.clientWidth);
 if(['auto','scroll'].includes(c.overflowY)&&e.scrollHeight>e.clientHeight+1)out.push('Y '+e.tagName+'.'+String(e.className).split(' ').slice(0,2).join('.')+' '+e.scrollHeight+'>'+e.clientHeight)});
return out}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=glob.glob('/opt/pw-browsers/chromium-*/chrome-linux64/chrome')[0])
    ctx=await b.new_context(viewport={'width':1600,'height':1400},reduced_motion='reduce');await ctx.route('**/*',route)
    pg=await ctx.new_page();await pg.clock.install(time=1796800000000)
    await pg.goto(F+'#a1');await pg.clock.run_for(1500)
    if DEV=='android': await pg.click('label:has(input[name=dev][value=android])');await pg.clock.run_for(400)
    ids=await pg.evaluate("CASES.filter(c=>!c.doc).map(c=>c.id)")
    for i in ids:
      await pg.evaluate(f"setPhase({2 if i.startswith('p') else 1},false)");await pg.evaluate(f"loadCase('{i}')");await pg.clock.run_for(1300)
      if OR=='land':
        ok=await pg.evaluate("(()=>{const r=document.querySelector('input[name=or][value=land]');if(!r||r.disabled)return false;r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}));return true})()")
        if not ok: continue
        await pg.clock.run_for(900)
      r=await pg.evaluate(JS)
      for x in r: print(i,x)
    await b.close()
asyncio.run(main())
