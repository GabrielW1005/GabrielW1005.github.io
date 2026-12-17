"""Exercise inherited anatomy, shared framing and cache keys in Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os

from playwright.sync_api import sync_playwright


class QuietFiles(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


CHECK = """async () => {
  const {Renderer}=await import('./render.js');
  const {drawNimble,nimbleMouth}=await import('./nimble-art.js');
  const {growthProfile}=await import('./evolution.js');
  const {TRAITS}=await import('./data.js');
  const {applyBody}=await import('./morphology.js');
  const make=(w=288,h=176)=>{
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    return canvas;
  };
  const renderer=new Renderer(make()), portrait=make(), scene=make(240,240);
  const ctx=scene.getContext('2d',{willReadFrequently:true});
  const check=(ok,detail)=>{if(!ok)throw Error(detail)};
  const colors=()=>ctx.getImageData(0,0,240,240).data;
  const outline=image=>{
    const {width:w,height:h}=image;
    const rgba=image.getContext('2d').getImageData(0,0,w,h).data;
    let l=w,r=0,t=h,b=0,count=0;
    for(let i=3;i<rgba.length;i+=4)if(rgba[i]>90){
      const x=(i>>2)%w,y=Math.floor(i/(4*w));
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);count++;
    }
    return {w:r-l+1,h:b-t+1,clearance:Math.min(l,t,w-r-1,h-b-1),count};
  };
  const draw=e=>{
    ctx.clearRect(0,0,240,240);ctx.save();
    ctx.translate(120,136);ctx.scale(2,2);ctx.lineJoin=ctx.lineCap='round';
    drawNimble(ctx,e,0,false,growthProfile(e),true);
    ctx.restore();
    return outline(scene);
  };
  let id=100;
  const nimble=(sex='M',body={},tier=0)=>{
    const genes=Object.fromEntries(TRAITS.map(({key})=>[key,[Number(tier>=1),Number(tier>=2)]]));
    return applyBody({id:++id,type:'nimble',age:320,hp:100,sex,genes},body);
  };
  const female=nimble('F');
  const medium=draw(female),short=draw(applyBody(female,{neck:0})),tall=draw(applyBody(female,{neck:100}));
  check(short.h+10<medium.h&&medium.h+10<tall.h,'Neck slider must raise the head');
  const before=nimbleMouth(female);female.action='drinking';
  check(nimbleMouth(female).y>before.y+20,'Long neck must articulate during drinking');
  female.action='resting';
  check(draw(applyBody(female,{length:100})).w>draw(applyBody(female,{length:0})).w+18,'Longer trunk');
  function dorsalHeight(weight){
    draw(applyBody(female,{weight}));
    const px=ctx.getImageData(100,0,1,136).data;
    for(let i=3;i<px.length;i+=4)if(px[i]>90)return 136-(i>>2);
    return 0;
  }
  check(dorsalHeight(100)>1.25*dorsalHeight(0),'Deeper torso');
  female.pregnancy={mode:'sexual',remaining:10};
  const early=draw(female);female.pregnancy.remaining=.5;
  check(draw(female).count>early.count+90,'Late pregnancy is visible in the belly '+(draw(female).count-early.count));
  const a=nimble('F',{maleSize:0,femaleSize:100}), b=nimble('M',{maleSize:0,femaleSize:100});
  renderer.drawPortrait(portrait,a,{paired:b,reducedMotion:true});
  const big=outline(portrait);
  renderer.drawPortrait(portrait,b,{paired:a,reducedMotion:true});
  check(big.h>1.23*outline(portrait).h,'Pair portraits share one magnification');
  const hero=nimble('M',{ornament:2},2);
  renderer.options={quality:'low',reducedMotion:true};
  renderer.liveObjects.length=24;
  const renderPose=()=>{
    renderer.drawFieldPose(ctx,hero,0,true,renderer.profileFor(hero),1,false);
    const sprite=Array.from(renderer.poseSlots.values()).at(-1);
    check(outline(sprite).clearance>0,'Long neck or display clipped in pose cache');
  };
  renderPose();applyBody(hero,{neck:100,ornament:2});renderPose();
  check(renderer.poseSlots.size===2,'Distinct body DNA must invalidate cached poses');
  const fingerprints=new Set();
  for(let ornament=0;ornament<5;ornament++){
    applyBody(hero,{neck:100,ornament});
    draw(hero);const px=colors();let hash=0;
    for(const value of px)hash=(Math.imul(hash,31)+value)>>>0;
    fingerprints.add(hash);
  }
  check(fingerprints.size===5,'Each display must have distinct art');
  let cards=0;
  for(const age of [0,320])for(const action of ['resting','courting','drinking'])
  for(const neck of [0,50,100])for(const ornament of [0,1,2,3,4])for(const tier of [0,1,2]){
    const e=nimble('M',{neck,ornament,pattern:ornament,color:1+ornament,length:100,weight:100,maleSize:100},tier);
    e.age=age;e.action=action;e.courtTime=.4;
    renderer.drawPortrait(portrait,e,{time:1.3});
    const bounds=outline(portrait);
    check(bounds.clearance>0,'Clipped portrait '+JSON.stringify({age,action,neck,ornament,tier,bounds}));
    cards++;
  }
  return {cards,neck:[short.h,medium.h,tall.h],ornaments:fingerprints.size};
}"""


def main():
    handler = partial(QuietFiles, directory=str(Path(__file__).resolve().parent))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
                page = browser.new_page(viewport={'width': 1366, 'height': 768})
                page.goto(f'http://127.0.0.1:{server.server_port}/style.css')
                samples = page.evaluate(CHECK)
                browser.close()
        finally:
            server.shutdown()
    print('Anatomy, pose cache and portrait framing passed.', samples)


if __name__ == '__main__':
    main()
