import asyncio,glob,sys,collections
from playwright.async_api import async_playwright
ns={};exec(open('/home/claude/shots2.py').read().split('async def main')[0].replace("F=sys.argv[1]; OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)",""),ns);route=ns['route']
F,DEV,OR=sys.argv[1],sys.argv[2],sys.argv[3]
JS=r"""()=>{const ph=document.querySelector('#phone'),Z=parseFloat(getComputedStyle(document.querySelector('.phwrap')).zoom)||1;const px=v=>Math.round(v/Z);
const vis=e=>{const r=e.getBoundingClientRect();if(r.width<1||r.height<1)return false;const c=getComputedStyle(e);if(c.visibility==='hidden'||+c.opacity===0)return false;if(e.closest('[hidden],[inert],[aria-hidden=true],.sr-only'))return false;return true};
const out=[];
const conts=[...ph.querySelectorAll('.vp>.scr')].filter(vis);
conts.forEach(c=>{const cr=c.getBoundingClientRect();if(cr.width<200)return;const L=new Map(),R=new Map();
 c.querySelectorAll('h1,h2,h3,p,label,button,input,textarea,img,.btn,.item,.alert,.card,.row,li,section>span,.ph,figure,[class*=thumb],.m-cover').forEach(e=>{if(!vis(e))return;if(e.closest('.btn')&&!e.matches('.btn'))return;if(e.closest('.m-drawer,.m-sheet,dialog,.osalert,.tile,.cm,.mgrid,.fstrip,.grid'))return;const r=e.getBoundingClientRect();if(r.width>cr.width-1)return;
  const l=px(r.left-cr.left),rr=px(cr.right-r.right);const k=(e.className&&typeof e.className==='string'?e.className.split(' ')[0]:'')||e.tagName.toLowerCase();const t=(e.textContent||'').trim().slice(0,14);
  if(l<60){(L.get(l)||L.set(l,[]).get(l)).push(k+':'+t)}
  if(rr<60&&r.width>40){(R.get(rr)||R.set(rr,[]).get(rr)).push(k+':'+t)}});
 out.push({c:(c.className||c.tagName).toString().split(' ').slice(0,3).join('.')+' w'+px(cr.width),L:[...L].sort((a,b)=>a[0]-b[0]).map(([v,a])=>v+'('+a.length+':'+a.slice(0,2).join('|')+')'),R:[...R].sort((a,b)=>a[0]-b[0]).map(([v,a])=>v+'('+a.length+':'+a.slice(0,2).join('|')+')')})});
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
      r=await pg.evaluate(JS)
      for x in r: print(i,'|',x['c'],'| L',' '.join(x['L']),'| R',' '.join(x['R']))
    await b.close()
asyncio.run(main())
