import asyncio,glob,sys,json,collections
from playwright.async_api import async_playwright
ns={};exec(open('/home/claude/shots2.py').read().split('async def main')[0].replace("F=sys.argv[1]; OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)",""),ns);route=ns['route']
F,DEV,OR=sys.argv[1],sys.argv[2],sys.argv[3]
# For every control: visible size, then real hit test at the 4 edges and 4 corners of a 44x44 pt box around its centre.
JS=r"""()=>{const ph=document.querySelector('#phone'),Z=parseFloat(getComputedStyle(document.querySelector('.phwrap')).zoom)||1,PX=1*Z;const pt=v=>Math.round(v/PX*10)/10;
const vpR=ph.querySelector('.vp').getBoundingClientRect();
const vis=e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;const c=getComputedStyle(e);if(c.visibility==='hidden'||c.display==='none'||+c.opacity===0)return false;if(e.closest('[hidden],[inert],[aria-hidden=true]'))return false;return r.right>vpR.left+1&&r.left<vpR.right-1&&r.bottom>vpR.top+1&&r.top<vpR.bottom-1};
const nm=e=>(e.getAttribute('aria-label')||e.querySelector('input[aria-label]')?.getAttribute('aria-label')||e.textContent||'').trim().replace(/\s+/g,' ').slice(0,16)||'<'+e.tagName.toLowerCase()+'.'+String(e.className).split(' ')[0]+'>';
const all=[...ph.querySelectorAll('button,a[href],label.btn,span.btn,input:not([type=hidden]),textarea,[role=tab],[role=switch],[data-act],[role=button],[role=option]')].filter(e=>!e.matches('label.btn>input,span.btn>input,.scrim,.m-kbd,.m-kbd *,.m-pipv')).filter(vis);
const owner=e=>e.closest('label.btn,label.m-inhit,label.input-group')||(e.matches('span.btn')?e.closest('button,label')||e:e);
const seen=new Set(),res={vis:[],hit:[]};
all.forEach(e=>{const t=owner(e);if(seen.has(t))return;seen.add(t);if(!vis(t))return;
 // skip the cards/rows that are big containers
 const r=t.getBoundingClientRect();const W=pt(r.width),H=pt(r.height);
 const tc=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!tc||!(t.contains(tc)||tc===t))return;
 if(Math.min(W,H)<43.5)res.vis.push(nm(t)+' '+W+'×'+H);
 const cx=r.left+r.width/2,cy=r.top+r.height/2,d=21*PX;const top=document.elementFromPoint(cx,cy);if(!top||!(t.contains(top)||top===t))return;if(t.matches('.tile,[data-tile]'))return;
 const pts=[[0,-d],[0,d],[-d,0],[d,0],[-d,-d],[d,-d],[-d,d],[d,d]];const miss=[];
 pts.forEach(([dx,dy],k)=>{const x=cx+dx,y=cy+dy;if(x<vpR.left||x>vpR.right||y<vpR.top||y>vpR.bottom){miss.push('ngoài màn hình');return}
  const h=document.elementFromPoint(x,y);if(!h||!(t.contains(h)||h.contains(t)&&h===t)){const o=h&&h.closest('button,label,[data-act],[role=tab],[role=button],input,a');miss.push(o&&o!==t&&ph.contains(o)?'nút khác: '+nm(o):'bị cắt/che: <'+(h?h.tagName.toLowerCase()+'.'+String(h.className).split(' ')[0]:'?')+'>')}});
 if(miss.length)res.hit.push(nm(t)+' ('+W+'×'+H+') → '+[...new Set(miss)].join(' | '))});
return res}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=glob.glob('/opt/pw-browsers/chromium-*/chrome-linux64/chrome')[0])
    ctx=await b.new_context(viewport={'width':1600,'height':1400},reduced_motion='reduce');await ctx.route('**/*',route)
    pg=await ctx.new_page();await pg.clock.install(time=1796800000000)
    await pg.goto(F+'#a1');await pg.clock.run_for(1500)
    if DEV=='android': await pg.click('label:has(input[name=dev][value=android])');await pg.clock.run_for(400)
    ids=await pg.evaluate("CASES.filter(c=>!c.doc).map(c=>c.id)")
    agg={'vis':collections.Counter(),'hit':collections.Counter()};per={}
    for i in ids:
      await pg.evaluate(f"setPhase({2 if i.startswith('p') else 1},false)");await pg.evaluate(f"loadCase('{i}')");await pg.clock.run_for(1200)
      if OR=='land':
        ok=await pg.evaluate("(()=>{const r=document.querySelector('input[name=or][value=land]');if(!r||r.disabled)return false;r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}));return true})()")
        if not ok: continue
        await pg.clock.run_for(800)
      r=await pg.evaluate(JS);per[i]=r
      for k in r:
        for x in set(r[k]):agg[k][x]+=1
    json.dump(per,open(f'/home/claude/e199/hit44_{DEV}_{OR}.json','w'),ensure_ascii=False)
    print('cases',len(per))
    print('== nhìn thấy nhỏ hơn 44 pt:',sum(1 for i in per if per[i]['vis']),'case,',len(agg['vis']),'loại')
    for x,v in agg['vis'].most_common(30):print(f'  {v:3} {x}')
    print('== bấm thử ở mép ô 44×44 không trúng:',sum(1 for i in per if per[i]['hit']),'case,',len(agg['hit']),'loại')
    for x,v in agg['hit'].most_common(60):print(f'  {v:3} {x}   e.g. {[i for i in per if x in per[i]["hit"]][:3]}')
    await b.close()
asyncio.run(main())
