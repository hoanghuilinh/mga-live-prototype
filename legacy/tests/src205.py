import asyncio,glob,sys,json,collections
sys.path.insert(0,'/home/claude');from kitroute import route
from playwright.async_api import async_playwright
F=sys.argv[1];DEV=sys.argv[2] if len(sys.argv)>2 else 'ios';LAND=len(sys.argv)>3 and sys.argv[3]=='land'
# Spec from shadcn-ui/ui apps/v4/registry/styles/style-luma.css + bases/base/ui/*.tsx (pt = px at 393pt width)
JS=r"""()=>{const K=1,pt=v=>Math.round(parseFloat(v)*K*10)/10;
const vis=e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none'};
const out=[];const bad=(comp,prop,got,exp,e)=>{if(Math.abs(got-exp)>0.7)out.push(comp+' '+prop+' '+got+'≠'+exp)};
const css=e=>getComputedStyle(e);const Q=s=>[...document.querySelectorAll(s)].filter(vis);
const BH={xs:44,sm:44,default:44,lg:44,'icon-xs':44,'icon-sm':44,icon:44,'icon-lg':44};/* Linh's 44 pt rule */
const BP={xs:10,sm:12,default:12,lg:16};
const tmp=document.createElement('span');document.querySelector('#phone .vp').appendChild(tmp);
const col=(v,el)=>{tmp.style.color=v;(el||document.querySelector('#phone .vp')).appendChild(tmp);return css(tmp).color};
Q('#phone .btn').forEach(e=>{const c=css(e),sz=e.dataset.size||'default',v=e.dataset.variant||'default';const tg=!!e.querySelector(':scope>input[type=checkbox]');
 const comp=(tg?'toggle':'btn')+'['+v+'/'+sz+']';if(v==='link')return;
 bad(comp,'h',pt(e.offsetHeight),BH[sz],e);
 bad(comp,'radius',Math.min(pt(c.borderTopLeftRadius),pt(e.offsetHeight)/2),Math.min(tg?22:26,pt(e.offsetHeight)/2));
 if(!sz.startsWith('icon')&&!tg){const hasIcon=e.querySelector('svg');bad(comp,'pl',pt(c.paddingLeft),hasIcon&&e.firstElementChild&&e.firstElementChild.tagName==='svg'?BP[sz]-(sz==='lg'?4:sz==='default'?2:4):BP[sz]);
  bad(comp,'fs',pt(c.fontSize),sz==='xs'?12:14);}
 if(c.fontWeight!=='500')out.push(comp+' fw '+c.fontWeight);
 if(tg&&!e.matches('.m-onvid')&&v==='outline'&&c.borderTopColor!==col('var(--input)',e.parentElement))out.push(comp+' border≠input');
 if(!tg&&!e.matches('.m-onvid')&&v==='outline'&&c.borderTopColor!==col('var(--border)',e.parentElement))out.push(comp+' border≠border');});
Q('#phone .badge').forEach(e=>{const c=css(e);bad('badge','h',pt(e.offsetHeight),20);bad('badge','radius',Math.min(pt(c.borderTopLeftRadius),10),10);bad('badge','fs',pt(c.fontSize),12);
 const ic=e.querySelector('svg'),pl=pt(c.paddingLeft);bad('badge','pl',pl,ic&&e.firstElementChild===ic?6:8);});
Q('#phone input.input:not([type=checkbox]):not([type=radio])').forEach(e=>{const c=css(e);bad('input','h',pt(e.offsetHeight),44);bad('input','radius',pt(c.borderTopLeftRadius),22);bad('input','fs',pt(c.fontSize),16);bad('input','pl',pt(c.paddingLeft),12);});
Q('#phone .input-group').forEach(e=>{const c=css(e);bad('input-group','h',pt(e.offsetHeight),44);bad('input-group','radius',pt(c.borderTopLeftRadius),26);});
Q('#phone textarea').forEach(e=>{const c=css(e);bad('textarea','radius',pt(c.borderTopLeftRadius),18);bad('textarea','pt',pt(c.paddingTop),12);});
Q('#phone [role=tablist]').forEach(e=>{const c=css(e);bad('tabs-list','radius',Math.min(pt(c.borderTopLeftRadius),pt(e.offsetHeight)/2),pt(e.offsetHeight)/2);bad('tabs-list','p',pt(c.paddingLeft),4);
 e.querySelectorAll('[role=tab]').forEach(t=>{const d=css(t);bad('tabs-trigger','h',pt(t.offsetHeight),44);bad('tabs-trigger','px',pt(d.paddingLeft),12);bad('tabs-trigger','fs',pt(d.fontSize),14);})});
Q('#phone .card').forEach(e=>{const c=css(e),sm=e.dataset.size==='sm';bad('card','radius',pt(c.borderTopLeftRadius),26);if(parseFloat(c.borderTopWidth)>0)out.push('card has border');});
Q('#phone .item').forEach(e=>{const c=css(e),sz=e.dataset.size||'default';const P={default:[16,14],sm:[14,12],xs:[12,10]}[sz];
 bad('item['+sz+']','radius',pt(c.borderTopLeftRadius),18);bad('item['+sz+']','pl',pt(c.paddingLeft),P[0]);bad('item['+sz+']','pt',pt(c.paddingTop),P[1]);
 const img=e.querySelector(':scope>figure img, :scope>figure .avatar');});
Q('#phone input[role=switch]').forEach(e=>{bad('switch','h',pt(e.offsetHeight),20);bad('switch','w',pt(e.offsetWidth),44);});
Q('#phone .avatar').forEach(e=>{if(!e.dataset.size)bad('avatar','size',pt(e.offsetHeight),32)});
Q('#phone .alert').forEach(e=>{const c=css(e);bad('alert','radius',pt(c.borderTopLeftRadius),18);bad('alert','pl',pt(c.paddingLeft),16);});
Q('#phone dialog.dialog>div, #phone .m-dlg>div').forEach(e=>{const c=css(e);bad('dialog','radius',pt(c.borderTopLeftRadius),26);bad('dialog','p',pt(c.paddingLeft),24);});
Q('#phone dialog.drawer>div').forEach(e=>{const b=getComputedStyle(e,'::before');bad('drawer-card','inset',pt(b.left),0);bad('drawer-card','radius',pt(b.borderTopLeftRadius),26);});/* sheet edge to edge (Linh) */
Q('#phone .m-dlg>div').forEach(e=>{if(pt(e.offsetWidth)>320.7)out.push('dialog w '+pt(e.offsetWidth));const h=e.querySelector('h2:not([hidden])');if(h)bad('dialog-title','fs',pt(css(h).fontSize),18)});
Q('#phone .scrim:not(.m-scrim-dk), #phone .m-dlg').forEach(e=>{const c=css(e);if(!/0\.3\)|0\.3 ?\)|\/ 0\.3/.test(c.backgroundColor))out.push('overlay bg '+c.backgroundColor)});
Q('#phone .grab').forEach(e=>bad('drawer-handle','w',pt(e.offsetWidth),100));
Q('#phone .m-dlg>div').forEach(e=>{if(pt(e.offsetWidth)>320.7)out.push('dialog w '+pt(e.offsetWidth));const h=e.querySelector('h2:not([hidden])');if(h)bad('dialog-title','fs',pt(css(h).fontSize),18)});
Q('#phone .scrim:not(.m-scrim-dk), #phone .m-dlg').forEach(e=>{const c=css(e);if(!/\/ 0\.3\)/.test(c.backgroundColor))out.push('overlay bg '+c.backgroundColor);if(!/blur\(5\.8/.test(c.backdropFilter))out.push('overlay blur '+c.backdropFilter)});
Q('#phone .grab').forEach(e=>bad('drawer-handle','w',pt(e.offsetWidth),100));
Q('#phone .toast').forEach(e=>{const c=css(e);bad('toast','radius',pt(c.borderTopLeftRadius),18);});
Q('#phone .empty').forEach(e=>{const c=css(e);bad('empty','radius',pt(c.borderTopLeftRadius),18);bad('empty','p',pt(c.paddingLeft),48);});
tmp.remove();return out}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=glob.glob('/opt/pw-browsers/chromium-*/chrome-linux64/chrome')[0])
    ctx=await b.new_context(viewport={'width':1280,'height':900});await ctx.route('**/*',route);pg=await ctx.new_page()
    await pg.clock.install(time=1796800000000)
    await pg.goto(F+'#a1');await pg.clock.run_for(1200)
    if DEV=='android': await pg.click('label:has(input[name=dev][value=android])')
    ids=await pg.evaluate("CASES.filter(c=>!c.doc).map(c=>c.id)")
    agg=collections.Counter();cs=collections.defaultdict(set)
    for i in ids:
      await pg.evaluate(f"setPhase({2 if i.startswith('p') else 1},false)");await pg.evaluate(f"loadCase('{i}')");await pg.clock.run_for(600)
      for x in await pg.evaluate(JS):agg[x]+=1;cs[x].add(i)
    print(DEV,'cases',len(ids),'distinct deviations',len(agg))
    for k,v in agg.most_common(60):print(f'{v:4} {k}  e.g. {sorted(cs[k])[:4]}')
    await b.close()
asyncio.run(main())
