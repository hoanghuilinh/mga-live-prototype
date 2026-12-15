import asyncio,glob,sys,os,json
from playwright.async_api import async_playwright
ns={};exec(open('/home/claude/shots2.py').read().split('async def main')[0].replace("F=sys.argv[1]; OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)",""),ns);route=ns['route']
F,OUT,DEV,TH,OR=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4],sys.argv[5]
ONLY=sys.argv[6].split(',') if len(sys.argv)>6 else None
os.makedirs(OUT,exist_ok=True)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=glob.glob('/opt/pw-browsers/chromium-*/chrome-linux64/chrome')[0])
    ctx=await b.new_context(viewport={'width':1280,'height':900},reduced_motion='reduce',device_scale_factor=float(os.environ.get('SC','1')))
    await ctx.route('**/*',route)
    await ctx.add_init_script("(()=>{let x=12345;Math.random=()=>{x=(x*1103515245+12345)%2147483648;return x/2147483648};HTMLMediaElement.prototype.play=function(){return Promise.resolve()};})()")
    pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]));pg.on('console',lambda m:errs.append('C:'+m.text[:200]) if m.type=='error' else None)
    await pg.clock.install(time=1796800000000)
    await pg.goto(F+'#a1');await pg.evaluate("localStorage.clear()");await pg.goto(F+'#a1');await pg.clock.run_for(1500)
    await pg.evaluate(f"document.documentElement.dataset.theme='{TH}'")
    if DEV=='android': await pg.click('label:has(input[name=dev][value=android])');await pg.clock.run_for(400)
    ids=await pg.evaluate("CASES.filter(c=>!c.doc).map(c=>c.id)")
    bad={}
    for ph in (1,2):
      await pg.evaluate(f"setPhase({ph},false)")
      for i in ids:
        if ONLY and i not in ONLY: continue
        if ph==2 and not i.startswith('p'): continue
        if ph==1 and i.startswith('p'): continue
        await pg.evaluate("(()=>{let x=777;Math.random=()=>{x=(x*1103515245+12345)%2147483648;return x/2147483648}})()")
        await pg.evaluate(f"loadCase('{i}')");await pg.clock.run_for(1200)
        if OR=='land':
          ok=await pg.evaluate("(()=>{const r=document.querySelector('input[name=or][value=land]');if(!r||r.disabled)return false;r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}));return true})()")
          if not ok: continue
          await pg.clock.run_for(800)
        el=await pg.query_selector('.phwrap')
        await el.screenshot(path=f'{OUT}/{i}.png',animations='disabled')
        q=await pg.evaluate("document.querySelectorAll('i[data-lucide]').length")
        if q: bad[i]=q
    print(len(ids),'lucide-left',bad,'errs',errs[:6])
    await b.close()
asyncio.run(main())
