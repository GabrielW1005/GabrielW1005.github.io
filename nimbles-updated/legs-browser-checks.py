"""Verify that inherited leg length changes the rendered silhouette in Chromium."""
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
  const {TRAITS}=await import('./data.js');
  const {createState}=await import('./sim.js');
  const state=createState(), canvas=()=>document.createElement('canvas');
  const renderer=new Renderer(canvas()), scene=canvas(), portrait=canvas();
  const ctx=scene.getContext('2d',{willReadFrequently:true});
  scene.width=scene.height=150;
  renderer.simState=state;
  renderer.t=0;
  const check=(ok,detail)=>{if(!ok)throw Error(detail)};
  // Ignore the translucent ground shadow. Measure the visible silhouette.
  function height(image){
    const {width:w,height:h}=image;
    const pixels=image.getContext('2d').getImageData(0,0,w,h).data;
    let top=h,bottom=0;
    for(let i=3;i<pixels.length;i+=4)if(pixels[i]>96){
      const y=Math.floor(i/(4*w));
      top=Math.min(top,y);bottom=Math.max(bottom,y);
      const x=(i>>2)%w;
      check(x>0&&x<w-1,'Horizontal clipping');
    }
    check(bottom>top&&top>0&&bottom<h-1,'Missing or clipped silhouette');
    return bottom-top+1;
  }
  let id=0;
  function nimble(tier,age,extras=0){
    const genes=Object.fromEntries(TRAITS.map(({key})=>[key,[extras,extras]]));
    genes.legs=[Number(tier>0),Number(tier===2)];
    return {...state.entities[0],id:++id,genes,age,sex:'M',x:75,y:75,
            angle:0,vx:0,vy:0,origin:'founder',action:'resting'};
  }
  const samples=[];
  for(const quality of ['auto','low'])for(const cached of [false,true]){
    renderer.options={quality,reducedMotion:true};
    renderer.liveObjects.length=cached?24:0;
    for(const age of [0,140,240,320,1500]){
      const field=[],cards=[];
      for(const tier of [0,1,2]){
        const e=nimble(tier,age);
        ctx.clearRect(0,0,150,150);
        renderer.animal(ctx,e,false,1);
        field.push(height(scene));
        renderer.drawPortrait(portrait,e,renderer.options);
        cards.push(height(portrait));
        for(const action of ['courting','drinking','resting']){
          const extreme=nimble(tier,age,1);
          extreme.action=action;
          renderer.drawPortrait(portrait,extreme,{quality,time:age/9});
          height(portrait);
        }
      }
      const increasing=(a,step)=>a[1]-a[0]>=step&&a[2]-a[1]>=step;
      check(increasing(field,age>=300?6:2),quality+' field '+age+': '+field);
      check(increasing(cards,8),quality+' portrait '+age+': '+cards);
      if(age===320)samples.push({quality,cached,field,cards});
    }
  }
  // Equal travel should take a smaller part of the longer stride. Standing
  // still must leave the phase unchanged, and no pose data belongs in a save.
  const phases=[0,1,2].map(tier=>{
    const e=nimble(tier,320);
    renderer.position(e,{frameDt:.03});
    e.x+=3;
    const pose=renderer.position(e,{frameDt:.03});
    const p=pose.walkPhase;
    e.x=pose.x;
    renderer.position(e,{frameDt:.03});
    check(pose.walkPhase===p&&!('walkPhase' in e),'Unstable or serialized walking phase');
    return p;
  });
  check(phases[0]>phases[1]&&phases[1]>phases[2]&&phases[2]>0,'Stride lengths');
  return samples;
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
    print('Leg length, stride and cropping passed at five ages.', samples)


if __name__ == '__main__':
    main()
