import asyncio,glob,sys
sys.path.insert(0,'/home/claude');from kitroute import route
from playwright.async_api import async_playwright
F=sys.argv[1];DEV=sys.argv[2]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=glob.glob('/opt/pw-browsers/chromium-*/chrome-linux64/chrome')[0])
    ctx=await b.new_context(viewport={'width':1280,'height':900},reduced_motion='reduce');await ctx.route('**/*',route);pg=await ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.clock.install(time=1796800000000)
    await pg.goto(F+'#a1');await pg.evaluate("localStorage.clear()");await pg.goto(F+'#a1');await pg.clock.run_for(1200)
    if DEV=='android': await pg.click('label:has(input[name=dev][value=android])')
    ids=await pg.evaluate("CASES.filter(c=>!c.doc).map(c=>c.id)")
    tot=0;fail=[];blocked=[]
    ONLY=sys.argv[3].split(',') if len(sys.argv)>3 else None
    for i in ids:
      if ONLY and i not in ONLY: continue
      await pg.evaluate(f"setPhase({2 if i.startswith('p') else 1},false)")
      await pg.evaluate(f"loadCase('{i}')");await pg.clock.run_for(600)
      n=await pg.evaluate("[...document.querySelectorAll('#phone [data-act]')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden'}).length")
      for k in range(n):
        await pg.evaluate(f"loadCase('{i}')");await pg.clock.run_for(300)
        info=await pg.evaluate(f"""(()=>{{const els=[...document.querySelectorAll('#phone [data-act]')].filter(e=>{{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden'}});let e=els[{k}];if(!e)return null;if(e.tagName==='INPUT'&&e.closest('label'))e=e.closest('label');e.setAttribute('data-ck','1');const r=e.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2;const t=document.elementFromPoint(x,y);return [e.dataset.act,!!t&&(t===e||e.contains(t)||!!t.closest('[data-ck]')),x,y,(t&&t.className&&t.className.baseVal===undefined?t.className:'')+'']}})()""")
        if not info: continue
        tot+=1;e0=len(errs)
        if not info[1]:
          blocked.append((i,info[0],info[4][:40]))
        try:
          await pg.click('#phone [data-ck="1"]',timeout=700,force=not info[1])
          await pg.clock.run_for(400)
        except Exception as ex: fail.append((i,info[0],str(ex)[-400:]))
        if len(errs)>e0: fail.append((i,info[0],errs[-1]))
    print(DEV,'clicked',tot,'fails',fail[:20],'\nblocked(covered at centre)',blocked[:40],len(blocked))
    await b.close()
asyncio.run(main())
