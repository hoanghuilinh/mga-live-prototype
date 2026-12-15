import asyncio,glob,sys,collections
from playwright.async_api import async_playwright
ns={};exec(open('/home/claude/shots2.py').read().split('async def main')[0].replace("F=sys.argv[1]; OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)",""),ns);route=ns['route']
F,DEV,OR=sys.argv[1],sys.argv[2],sys.argv[3]
JS=r"""()=>{const ph=document.querySelector('#phone'),vp=ph.querySelector('.vp').getBoundingClientRect(),Z=parseFloat(getComputedStyle(document.querySelector('.phwrap')).zoom)||1;const px=v=>Math.round(v/Z*10)/10;
const vis=e=>{const r=e.getBoundingClientRect();if(r.width<1||r.height<1)return false;const c=getComputedStyle(e);if(c.visibility==='hidden'||+c.opacity===0)return false;if(e.closest('[hidden],[inert],[aria-hidden=true]'))return false;return true};
const nm=e=>(e.getAttribute('aria-label')||e.textContent||'').trim().replace(/\s+/g,' ').slice(0,18)||e.tagName+'.'+String(e.className).split(' ')[0];
const out={off:[],clip:[],row:[],out:[]};
// A: content not centred inside a control
ph.querySelectorAll('button,label.btn,a.btn,span.btn,.badge').forEach(b=>{if(!vis(b))return;const br=b.getBoundingClientRect();if(br.height>70)return;const kids=[...b.querySelectorAll('svg,b,span,i')].filter(k=>vis(k)&&!k.closest('.sr-only')&&k.getBoundingClientRect().height>4);
 const tn=[...b.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());let ys=kids.map(k=>{const r=k.getBoundingClientRect();return [r.top,r.bottom]});
 if(tn){const rg=document.createRange();b.childNodes.forEach(n=>{if(n.nodeType===3&&n.textContent.trim()){rg.selectNodeContents(n);const r=rg.getBoundingClientRect();if(r.height)ys.push([r.top,r.bottom])}})}
 if(!ys.length)return;const t=Math.min(...ys.map(y=>y[0])),bo=Math.max(...ys.map(y=>y[1]));const d=((t+bo)/2-(br.top+br.bottom)/2);if(Math.abs(px(d))>3&&bo-t<br.height-2)out.off.push(nm(b)+' lệch '+px(d))});
// B: clipped text
ph.querySelectorAll('*').forEach(e=>{if(!vis(e)||e.children.length>3)return;const c=getComputedStyle(e);if(!e.textContent.trim())return;if(c.overflowX==='hidden'&&e.scrollWidth>e.clientWidth+2&&c.textOverflow!=='ellipsis'&&e.clientWidth>0)out.clip.push('ngang '+nm(e));
 if(c.overflowY==='hidden'&&e.scrollHeight>e.clientHeight+2&&c.webkitLineClamp==='none'&&e.clientHeight>0&&!e.matches('.cm,.cl,#cm,.scr,.vp,.m-sheet *'))out.clip.push('dọc '+nm(e))});
// C: buttons in one row with different heights or centres
const rows=new Map();ph.querySelectorAll('.btn').forEach(b=>{if(!vis(b))return;const p=b.parentElement;if(!rows.has(p))rows.set(p,[]);rows.get(p).push(b)});
rows.forEach((bs,p)=>{if(bs.length<2)return;const cs=getComputedStyle(p);if(!(cs.display.includes('flex')&&!cs.flexDirection.startsWith('column'))&&!cs.display.includes('grid'))return;const r=bs.map(b=>b.getBoundingClientRect());const sameRow=r.filter(x=>Math.abs(x.top-r[0].top)<40);if(sameRow.length<2)return;const hs=sameRow.map(x=>px(x.height)),cy=sameRow.map(x=>px(x.top+x.height/2));if(Math.max(...hs)-Math.min(...hs)>1||Math.max(...cy)-Math.min(...cy)>1.5)out.row.push(bs.map(nm).join(' / ')+' h='+hs.join(',')+' cy='+cy.join(','))});
// D: visible element sticking out of the phone screen sideways
ph.querySelectorAll('.vp *').forEach(e=>{if(!vis(e))return;if(e.closest('.cm,.fstrip,.fsin,.mgrid,[style*="overflow"]'))return;const r=e.getBoundingClientRect();if(r.left<vp.left-1||r.right>vp.right+1){if(e.matches('.ph,.vslot,video,.shbg,.kbscrim,.scrim,.band,.pvgrad,.pvgrad *,.m-home *'))return;out.out.push(nm(e)+' '+px(Math.min(r.left-vp.left,0))+'/'+px(Math.max(r.right-vp.right,0)))}});
return out}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=glob.glob('/opt/pw-browsers/chromium-*/chrome-linux64/chrome')[0])
    ctx=await b.new_context(viewport={'width':1600,'height':1400},reduced_motion='reduce');await ctx.route('**/*',route)
    pg=await ctx.new_page();await pg.clock.install(time=1796800000000)
    await pg.goto(F+'#a1');await pg.clock.run_for(1500)
    if DEV=='android': await pg.click('label:has(input[name=dev][value=android])');await pg.clock.run_for(400)
    ids=await pg.evaluate("CASES.filter(c=>!c.doc).map(c=>c.id)")
    agg={k:collections.defaultdict(list) for k in ['off','clip','row','out']}
    for i in ids:
      await pg.evaluate(f"setPhase({2 if i.startswith('p') else 1},false)");await pg.evaluate(f"loadCase('{i}')");await pg.clock.run_for(1300)
      if OR=='land':
        ok=await pg.evaluate("(()=>{const r=document.querySelector('input[name=or][value=land]');if(!r||r.disabled)return false;r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}));return true})()")
        if not ok: continue
        await pg.clock.run_for(900)
      r=await pg.evaluate(JS)
      for k in r:
        for x in r[k]: agg[k][x].append(i)
    names={'off':'Chữ/icon lệch trong nút','clip':'Chữ bị cắt','row':'Nút cùng hàng lệch cỡ/vị trí','out':'Tràn ra ngoài màn'}
    for k in agg:
      print(f'== {names[k]}: {len(agg[k])} loại')
      for x,c in sorted(agg[k].items(),key=lambda z:-len(z[1]))[:25]: print('   ',len(c),x,c[:5])
    await b.close()
asyncio.run(main())
