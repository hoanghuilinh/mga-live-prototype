import asyncio,glob,sys,json,collections
from playwright.async_api import async_playwright
ns={};exec(open('/home/claude/shots2.py').read().split('async def main')[0].replace("F=sys.argv[1]; OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)",""),ns);route=ns['route']
F,DEV,OR=sys.argv[1],sys.argv[2],sys.argv[3]
JS=r"""()=>{const ph=document.querySelector('#phone'),Z=parseFloat(getComputedStyle(document.querySelector('.phwrap')).zoom)||1;const pt=v=>Math.round(v/1*10)/10,R=e=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,w:r.width/Z,h:r.height/Z,r}};
const vpR=ph.querySelector('.vp').getBoundingClientRect();
const vis=e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;const c=getComputedStyle(e);if(c.visibility==='hidden'||c.display==='none'||+c.opacity===0)return false;if(e.closest('[hidden],[inert],[aria-hidden=true]'))return false;return r.right>vpR.left&&r.left<vpR.right&&r.bottom>vpR.top&&r.top<vpR.bottom};
const nm=e=>(e.getAttribute('aria-label')||e.textContent||'').trim().replace(/\s+/g,' ').slice(0,18)||'<'+e.tagName.toLowerCase()+'.'+String(e.className.baseVal??e.className).split(' ')[0]+'>';
const cv=document.createElement('canvas');cv.width=cv.height=1;const cx=cv.getContext('2d',{willReadFrequently:true});const rgba=c=>{cx.clearRect(0,0,1,1);cx.fillStyle='#000';cx.fillStyle=c;cx.fillRect(0,0,1,1);const d=cx.getImageData(0,0,1,1).data;return [d[0],d[1],d[2],d[3]/255]};
const out={hit:[],text:[],dlg:[],toast:[],ovbtn:[],dark:[]};
// 1 hit area
const inter=[...ph.querySelectorAll('button,a[href],label.btn,.btn,input:not([type=hidden]),textarea,[role=tab],[role=switch],[data-act],[role=button]')].filter(e=>!e.matches('label.btn>input,span.btn>input,.scrim,.m-kbd *,.m-kbd')).filter(vis);
const seen=new Set();inter.forEach(e=>{const t=e.closest('label.btn,span.btn,label.m-inhit')||e;if(seen.has(t))return;seen.add(t);let {w,h}=R(t);
 for(const ps of ['::before','::after']){const b=getComputedStyle(t,ps);if(b.content!=='none'&&b.position==='absolute'){w=Math.max(w,parseFloat(b.width)||0);h=Math.max(h,parseFloat(b.height)||0)}}
 const lab=t.closest('label.m-inhit');if(lab){const b=getComputedStyle(lab,'::before');if(b.content!=='none'){h=Math.max(h,parseFloat(b.height)||0)}}
 if(Math.min(pt(w),pt(h))<43.5)out.hit.push(nm(t)+' '+pt(w)+'×'+pt(h))});
// 2 text: content text below 16 pt (meta allowed: badge, tags, counters, timestamps marked .m-meta, keyboard, status bar)
const tw=document.createTreeWalker(ph.querySelector('.vp'),NodeFilter.SHOW_TEXT);const done=new Set();let n;
while(n=tw.nextNode()){if(!n.textContent.trim())continue;const e=n.parentElement;if(done.has(e)||!vis(e))continue;done.add(e);
 if(e.closest('.badge,.m-tag,.btn,button.badge,[role=tab],.sbar,.osbar,.m-kbd,.nm,.gt,.wk,.cvl,.m-dur,.rlbl,.m-meta,.shb,kbd,.h,.ccount,.lbl,.m-osui'))continue;
 const fs=pt(parseFloat(getComputedStyle(e).fontSize));if(fs<15.9)out.text.push(fs+'pt '+n.textContent.trim().slice(0,14)+' <'+e.tagName.toLowerCase()+'.'+String(e.className).split(' ')[0]+'>')}
ph.querySelectorAll('input.input,textarea').forEach(e=>{if(vis(e)){const fs=pt(parseFloat(getComputedStyle(e).fontSize));if(fs<15.9)out.text.push('input '+fs)}});
// 3 dialogs with 2 buttons
ph.querySelectorAll('.m-dlg,.m-osui').forEach(d=>{if(!vis(d))return;const bs=[...d.querySelectorAll('footer button,.osbtns button,button')].filter(vis);if(bs.length!==2)return;const a=bs[0].getBoundingClientRect(),b=bs[1].getBoundingClientRect();if(Math.abs(a.top-b.top)>1||Math.abs(a.width-b.width)>1)out.dlg.push('2 buttons not one equal row')});
// 4 toasts on top
ph.querySelectorAll('.m-toaster,.toast').forEach(t=>{if(!vis(t))return;const r=t.getBoundingClientRect();const y=pt((r.top-vpR.top)/Z);if(y>80)out.toast.push('toast at '+y+'pt')});
// 5 buttons over video: something visual under the button centre
const isMedia=x=>x.matches&&x.matches('.tile,.tile *,.ph,.vslot,video,.prevbg,.pv,.buf,.shbg,.shfg,.m-pip,.waith,.waitc,[class*=ph-]');
inter.filter(e=>e.matches('.btn,button,label.btn')).forEach(e=>{const t=e.closest('label.btn,span.btn')||e;const r=t.getBoundingClientRect();const st=document.elementsFromPoint(r.left+r.width/2,r.top+r.height/2);const i=st.indexOf(t);if(i<0)return;const below=st.slice(i+1).filter(x=>ph.contains(x));if(!below.some(isMedia))return;if(t.closest('.m-drawer,.m-dlg,.m-toaster,.tile,.osalert,.osshare'))return;const c=getComputedStyle(t);const bg=rgba(c.backgroundColor);if(!(bg[3]>0.05&&c.backdropFilter!=='none'))out.ovbtn.push(nm(t)+' bg='+bg[3].toFixed(2)+' blur='+c.backdropFilter)});
// light overlays inside live sessions
const lum=c=>{const v=rgba(c);return (v[0]+v[1]+v[2])/765};
ph.querySelectorAll('.m-dlg>div,.m-toast,.m-drawer>div').forEach(e=>{if(!vis(e))return;let bg=getComputedStyle(e).backgroundColor;if(e.parentElement.matches('.m-drawer'))bg=getComputedStyle(e,'::before').backgroundColor;if(lum(bg)<.6)out.dark.push(String(e.parentElement.className).split(' ').slice(0,3).join('.')+' bg '+bg)});
const kb=ph.querySelector('.m-kbd');if(kb&&vis(kb)&&lum(getComputedStyle(kb).backgroundColor)<.6)out.dark.push('keyboard');
return out}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=glob.glob('/opt/pw-browsers/chromium-*/chrome-linux64/chrome')[0])
    ctx=await b.new_context(viewport={'width':1280,'height':900},reduced_motion='reduce');await ctx.route('**/*',route)
    pg=await ctx.new_page();await pg.clock.install(time=1796800000000);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.goto(F+'#a1');await pg.clock.run_for(1500)
    if DEV=='android': await pg.click('label:has(input[name=dev][value=android])');await pg.clock.run_for(400)
    ids=await pg.evaluate("CASES.filter(c=>!c.doc).map(c=>c.id)")
    agg={};per={}
    for i in ids:
      await pg.evaluate(f"setPhase({2 if i.startswith('p') else 1},false)");await pg.evaluate(f"loadCase('{i}')");await pg.clock.run_for(1200)
      if OR=='land':
        ok=await pg.evaluate("(()=>{const r=document.querySelector('input[name=or][value=land]');if(!r||r.disabled)return false;r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}));return true})()")
        if not ok: continue
        await pg.clock.run_for(800)
      r=await pg.evaluate(JS);per[i]=r
      for k,v in r.items():
        agg.setdefault(k,collections.Counter())
        for x in set(v):agg[k][x]+=1
    for k,c in agg.items():
      print(f'== {k}: {sum(1 for i in per if per[i][k])} cases, {len(c)} distinct')
      for x,v in c.most_common(25):print(f'  {v:3} {x}   e.g. {[i for i in per if x in per[i][k]][:4]}')
    print('errs',errs[:3])
    await b.close()
asyncio.run(main())
