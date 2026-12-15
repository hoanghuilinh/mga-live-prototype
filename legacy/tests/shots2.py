import asyncio,glob,sys,os
from playwright.async_api import async_playwright
F=sys.argv[1]; OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)
LIB={'https://cdn.jsdelivr.net/npm/basecoat-css@1.4.3/dist/basecoat-vega.cdn.min.css':('/home/claude/kitlib/basecoat-css-1.4.3/package/dist/basecoat-vega.cdn.min.css','text/css'),'https://cdn.jsdelivr.net/npm/basecoat-css@1.4.3/dist/basecoat-luma.cdn.min.css':('/home/claude/kitlib/basecoat-css-1.4.3/package/dist/basecoat-luma.cdn.min.css','text/css'),
'https://cdn.jsdelivr.net/npm/basecoat-css@1.4.3/dist/basecoat-rhea.cdn.min.css':('/home/claude/kitlib/basecoat-css-1.4.3/package/dist/basecoat-rhea.cdn.min.css','text/css'),
'https://cdn.jsdelivr.net/npm/basecoat-css@1.4.3/dist/js/all.min.js':('/home/claude/kitlib/basecoat-css-1.4.3/package/dist/js/all.min.js','application/javascript'),
'https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.3.5':('/home/claude/kitlib/tailwindcss-browser-4.3.5/package/dist/index.global.js','application/javascript'),
'https://cdn.jsdelivr.net/npm/lucide@1.88.0/dist/umd/lucide.min.js':('/home/claude/kitlib/lucide-1.88.0/package/dist/umd/lucide.min.js','application/javascript')}
async def route(r):
  u=r.request.url
  if u in LIB:
    p,t=LIB[u];await r.fulfill(path=p,content_type=t)
  elif u.startswith('file:') or u.startswith('data:') or u.startswith('blob:'): await r.continue_()
  else: await r.fulfill(status=200,body='',content_type='text/css')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=glob.glob('/opt/pw-browsers/chromium-*/chrome-linux64/chrome')[0])
    ctx=await b.new_context(viewport={'width':1280,'height':900},reduced_motion='reduce')
    await ctx.route('**/*',route)
    await ctx.add_init_script("(()=>{let x=12345;Math.random=()=>{x=(x*1103515245+12345)%2147483648;return x/2147483648};HTMLMediaElement.prototype.play=function(){return Promise.resolve()};})()")
    pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append('C:'+m.text[:200]) if m.type=='error' else None)
    await pg.clock.install(time=1796800000000)
    await pg.goto(F+'#a1');await pg.evaluate("localStorage.clear()");await pg.goto(F+'#a1');await pg.clock.run_for(1500)
    ids=await pg.evaluate("CASES.filter(c=>!c.doc).map(c=>c.id)")
    for ph in (1,2):
      await pg.evaluate(f"setPhase({ph},false)")
      for i in ids:
        if ph==2 and not i.startswith('p'): continue
        if ph==1 and i.startswith('p'): continue
        await pg.evaluate("(()=>{let x=777;Math.random=()=>{x=(x*1103515245+12345)%2147483648;return x/2147483648}})()")
        await pg.evaluate(f"loadCase('{i}')");await pg.clock.run_for(1200)
        el=await pg.query_selector('.phwrap')
        await el.screenshot(path=f'{OUT}/{i}.png',animations='disabled')
    print(len(ids),errs[:5])
    await b.close()
asyncio.run(main())
