const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 play:'<path d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z" fill="currentColor" stroke="none"/>',
 paw:'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.4" ry="3.3" transform="rotate(-23 4 10)"/><ellipse cx="9" cy="5.5" rx="2.5" ry="3.5"/><ellipse cx="15.7" cy="5.5" rx="2.5" ry="3.5"/><ellipse cx="20" cy="10.5" rx="2.4" ry="3.1" transform="rotate(23 20 10)"/><path d="M4.5 18Q5 16 9 12Q12 9 15 12Q22 19 18 21Q16 22 12 20Q3 23 4.5 18"/></g>',
 load:'<path d="M3 18V6q0-2 2-2h5l2 3h7q2 0 2 2v2M3 19l2.5-8h17l-2.4 7q-.4 1-2 1Z"/>',
 book:'<path d="M12 6v15M12 6Q8 3 2 4v15q6-2 10 1 5-3 10-1V4q-6-1-10 2"/>',
 full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',
 fast:'<path d="M4 6l8 6-8 6zm9 0 8 6-8 6z" fill="currentColor"/>',
 tree:'<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M5 16v-4h14v4m-7-8v4"/>'
};
export const icon=name=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+paths[name]+'</svg>';
let audio,enabled=false;
function tone(hz,duration=.16,volume=.026,delay=0,to=hz){
 if(!audio||!enabled||document.hidden)return;
 const at=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
 o.frequency.setValueAtTime(hz,at);o.frequency.exponentialRampToValueAtTime(to,at+duration*.72);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+.018);g.gain.exponentialRampToValueAtTime(.0001,at+duration);
 o.connect(g).connect(audio.destination);o.start(at);o.stop(at+duration+.025);
}
function birds(){
 if(enabled&&audio?.state==='running'&&!document.hidden&&!document.querySelector('#panelDialog[open],#breedDialog[open]')){
  const hz=1380+Math.random()*710;
  tone(hz,.29,.008,0,hz*1.58);tone(hz*1.36,.22,.007,.31,hz);tone(hz*1.43,.28,.006,.54,hz*1.13);
 }
 setTimeout(birds,8000+Math.random()*8400);
}
export function initSounds(){
 document.addEventListener('click',ev=>{
  const btn=ev.target.closest('button');if(!btn)return;
  if(btn.hasAttribute('data-sound')){
   try{
    if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();birds()}
    enabled=!enabled;
    if(enabled)audio.resume();else audio.suspend();
    document.querySelectorAll('button[data-sound]').forEach(paintSound);
   }catch{btn.disabled=true;btn.title='Sound unavailable';return;}
  }
  if(enabled){
   const start=btn.matches('[data-setup-action="start"],[data-start-menu-action="quick"],[data-start-menu-action="continue"]');
   if(start)[392,493.88,587.33,783.99].forEach((f,i)=>tone(f,.55,.038,i*.095));
   else {tone(587,.12,.030);tone(784,.17,.018,.047);}
  }
 },true);
}
export function paintSound(btn){btn.innerHTML=icon(enabled?'sound':'mute');btn.setAttribute('aria-pressed',String(enabled));btn.title=enabled?'Mute sound':'Turn on sound';btn.setAttribute('aria-label','Game sound');}
export function mountStartMenu(container,{hasSave=false,summary='',onContinue,onNew,onLoad,onScience,onQuick,onFull,copying=false}={}){
 const resume=hasSave&&typeof onContinue==='function';
 const button=(name,pic,txt,cls='')=>'<button type="button" data-start-menu-action="'+name+'" class="'+cls+'">'+icon(pic)+'<span>'+txt+'</span></button>';
 container.innerHTML=`<section class="glade">
 <div class="motes" aria-hidden="true">${Array.from({length:20},(_,i)=>'<i style="left:'+((i*23+17)%100)+'%;top:'+((i*57+4)%100)+'%;animation-delay:-'+i*1.14+'s;animation-duration:'+(10+i%8)+'s"></i>').join('')}</div>
 <div class="title-tools"><button type="button" data-sound></button><button type="button" data-start-menu-action="full" aria-label="Fullscreen" title="Fullscreen">${icon('full')}</button></div>
 <div class="wild-title">
  <div class="game-mark"><h2 aria-label="Nimbles">${[...'Nimbles'].map((l,i)=>'<span aria-hidden="true" style="--n:'+i+'">'+l+'</span>').join('')}</h2>
  <div class="wild-sub"><i></i>Living Wilds<i></i></div></div>
  <div class="entry-actions">
  ${resume?'<div class="save-summary">'+esc(summary)+'</div>':''}
  ${resume?button('continue','play',copying?'Continue a copy':'Continue','gold'):button('new','play','New game','gold')}
  ${resume?button('new','plus','New game','azure'):button('quick','fast','Quick play','azure')}
  <div class="minor-actions">${button('load','load','Open save')}${button('science','book','Biology atlas')}</div>
  </div>
 </div>
 <div class="save-caption" role="status">${icon('paw')}<span>${copying?'Your earlier colony will be copied. The original stays safe.':resume?'Your colony is saved on this device.':'Progress saves on this device.'}</span></div>
 </section>`;
 paintSound(container.querySelector('[data-sound]'));
 const actions={continue:resume?onContinue:null,new:onNew,load:onLoad,science:onScience,quick:onQuick,full:onFull};
 function click(e){const name=e.target.closest('[data-start-menu-action]')?.dataset.startMenuAction;if(Object.hasOwn(actions,name))actions[name]?.();}
 container.addEventListener('click',click);
 return()=>container.removeEventListener('click',click);
}
