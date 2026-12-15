import asyncio,glob,sys
from playwright.async_api import async_playwright
ns={};exec(open('/home/claude/shots2.py').read().split('async def main')[0].replace("F=sys.argv[1]; OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)",""),ns);route=ns['route']
F=sys.argv[1];CASE=sys.argv[2];JS=sys.argv[3]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=glob.glob('/opt/pw-browsers/chromium-*/chrome-linux64/chrome')[0])
    ctx=await b.new_context(viewport={'width':1280,'height':900},reduced_motion='reduce');await ctx.route('**/*',route)
    pg=await ctx.new_page();await pg.clock.install(time=1796800000000)
    await pg.goto(F+'#a1');await pg.clock.run_for(1500)
    await pg.evaluate(f"setPhase({2 if CASE.startswith('p') else 1},false)");await pg.evaluate(f"loadCase('{CASE}')");await pg.clock.run_for(1500)
    print(await pg.evaluate(JS))
    if len(sys.argv)>4: await pg.locator('#phone').screenshot(path=sys.argv[4])
    await b.close()
asyncio.run(main())
