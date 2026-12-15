import asyncio,glob,sys,re
from playwright.async_api import async_playwright
ns={};exec(open('/home/claude/shots2.py').read().split('async def main')[0].replace("F=sys.argv[1]; OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)",""),ns);route=ns['route']
F,LANG=sys.argv[1],sys.argv[2]
JS=r"""()=>{const VI=/[ăâđêôơưĂÂĐÊÔƠƯạảãàáặẳẵằắậẩẫầấẹẻẽèéệểễềếịỉĩìíọỏõòóộổỗồốợởỡờớụủũùúựửữừứỵỷỹỳý]/;const out=new Set();
const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.textContent.trim();if(!t||!VI.test(t))continue;const e=n.parentElement;if(e.closest('script,style,#f2log,[data-vi-ok]'))continue;const r=e.getBoundingClientRect();const c=getComputedStyle(e);if(r.width<1||c.visibility==='hidden'||e.closest('[hidden]'))continue;out.add((e.closest('#phone')?'PHONE ':'PAGE ')+t.slice(0,70))}
for(const a of ['aria-label','title','placeholder']){document.querySelectorAll('['+a+']').forEach(e=>{const t=e.getAttribute(a);if(VI.test(t)&&!e.closest('[hidden]'))out.add('ATTR '+a+' '+t.slice(0,60))})}
return [...out]}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=glob.glob('/opt/pw-browsers/chromium-*/chrome-linux64/chrome')[0])
    ctx=await b.new_context(viewport={'width':1600,'height':1400},reduced_motion='reduce');await ctx.route('**/*',route)
    pg=await ctx.new_page();await pg.clock.install(time=1796800000000)
    await pg.goto(F+'#a1');await pg.clock.run_for(1500)
    await pg.evaluate("(L)=>{const r=document.querySelector('input[name=lang][value='+L+']');r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}",LANG);await pg.clock.run_for(500)
    # show notes panel
    await pg.evaluate("(()=>{const t=[...document.querySelectorAll('button,label')].find(e=>/説明|Hiện mô tả|description|Show notes/i.test(e.textContent));if(t)t.click()})()");await pg.clock.run_for(400)
    allf={}
    for ph in (1,2):
      await pg.evaluate(f"setPhase({ph},false)");await pg.clock.run_for(300)
      ids=await pg.evaluate("CASES.filter(c=>!c.doc).map(c=>c.id)")
      for i in ids+['__docs']:
        if i!='__docs':
          await pg.evaluate(f"loadCase('{i}')");await pg.clock.run_for(900)
        for x in await pg.evaluate(JS): allf.setdefault(x,set()).add(i)
    docs=await pg.evaluate("CASES.filter(c=>c.doc).map(c=>c.id)")
    for i in docs:
      await pg.evaluate(f"loadCase('{i}')");await pg.clock.run_for(900)
      for x in await pg.evaluate(JS): allf.setdefault(x,set()).add(i)
    for x,c in sorted(allf.items()): print(x,'|',sorted(c)[:6],len(c))
    await b.close()
asyncio.run(main())
