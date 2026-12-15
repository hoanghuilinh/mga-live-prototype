import asyncio,glob,sys
from playwright.async_api import async_playwright
ns={};exec(open('/home/claude/shots2.py').read().split('async def main')[0].replace("F=sys.argv[1]; OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)",""),ns);route=ns['route']
F,DEV,OR,LANG=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4]
JS=r"""()=>{const ph=document.querySelector('#phone'),Z=parseFloat(getComputedStyle(document.querySelector('.phwrap')).zoom)||1;const out=[];
ph.querySelectorAll('.item').forEach(it=>{const r=it.getBoundingClientRect();if(r.width<50||r.height<10||it.closest('[hidden],[inert]'))return;const act=[...it.children].filter(c=>c.tagName==='DIV'&&!c.matches('figure'));if(!act.length)return;const a=act[act.length-1].getBoundingClientRect();if(a.width<1)return;
 const cs=getComputedStyle(it);const inner=r.right-parseFloat(cs.paddingRight)-parseFloat(cs.borderRightWidth);const d=Math.round((inner-a.right)/Z*10)/10;
 if(Math.abs(d)>1)out.push(((it.querySelector('h3')||it).textContent||'').trim().slice(0,20)+' gap '+d);
 if(cs.position==='absolute'||cs.position==='fixed')return;const pa=it.parentElement,pr=pa.getBoundingClientRect(),pcs=getComputedStyle(pa);if(getComputedStyle(pa).display.includes('flex')&&!pcs.flexDirection.startsWith('column'))return;const pRight=pr.right-parseFloat(pcs.paddingRight)-parseFloat(pcs.borderRightWidth);const e=Math.round((pRight-(r.right+parseFloat(cs.marginRight)))/Z*10)/10;if(Math.abs(e)>1)out.push(((it.querySelector('h3')||it).textContent||'').trim().slice(0,20)+' row short by '+e)});return out}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=glob.glob('/opt/pw-browsers/chromium-*/chrome-linux64/chrome')[0])
    ctx=await b.new_context(viewport={'width':1600,'height':1400},reduced_motion='reduce');await ctx.route('**/*',route)
    pg=await ctx.new_page();await pg.clock.install(time=1796800000000)
    await pg.goto(F+'#a1');await pg.clock.run_for(1500)
    if DEV=='android': await pg.click('label:has(input[name=dev][value=android])');await pg.clock.run_for(400)
    if LANG=='en': await pg.evaluate("(()=>{const r=document.querySelector('input[name=lang][value=en]');r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))})()");await pg.clock.run_for(400)
    ids=await pg.evaluate("CASES.filter(c=>!c.doc).map(c=>c.id)")
    n=0
    for i in ids:
      await pg.evaluate(f"setPhase({2 if i.startswith('p') else 1},false)");await pg.evaluate(f"loadCase('{i}')");await pg.clock.run_for(1300)
      if OR=='land':
        ok=await pg.evaluate("(()=>{const r=document.querySelector('input[name=or][value=land]');if(!r||r.disabled)return false;r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}));return true})()")
        if not ok: continue
        await pg.clock.run_for(900)
      for st in range(2):
        r=await pg.evaluate(JS);n+=1
        for x in r: print(i,'state'+str(st),x)
        # flip every switch in items, then re-measure
        flipped=await pg.evaluate("(()=>{let k=0;document.querySelectorAll('#phone .item [role=switch], #phone .item input[type=checkbox]').forEach(e=>{const it=e.closest('.item');if(it&&!it.closest('[inert]')){(it.matches('[data-act]')?it:e).click();k++}});return k})()")
        if not flipped: break
        await pg.clock.run_for(400)
    print('checked',n)
    await b.close()
asyncio.run(main())
