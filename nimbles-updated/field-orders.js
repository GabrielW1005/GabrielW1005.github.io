import {backgroundName,backgroundColor,visibleCoat,coatMatch} from './appearance-genetics.js?v=20261217anatomy';

// Fixed symbols remain recognizable in a small inspector and on a touchscreen.
const symbols={
 eat:'<path fill="#f66a53" d="M12 7C3 2 1 12 6 19c3 4 4 1 6 1s4 3 7-2C23 10 19 4 12 7Z"/><path d="m12 7-1-5m2 3c1-3 4-3 5-3" fill="none"/><path d="M7 10q-2 2 0 4" stroke="white"/>',
 drink:'<path fill="#61bdf5" d="M12 2C9 7 4.6 11.5 4.6 15a7.4 7.4 0 0 0 14.8 0C19.4 11.5 15 7 12 2Z"/><path d="M8 14q-1 3 2 4" stroke="white"/>',
 hunt:'<path fill="#ffc36c" d="M5 17c0-2 4-7 7-7s7 5 7 7c0 6-5 2-7 2s-7 4-7-2Z"/><g fill="#eaa34f"><ellipse cx="4" cy="10" rx="1.8" ry="2.4"/><ellipse cx="9" cy="5" rx="2" ry="2.7"/><ellipse cx="15" cy="5" rx="2" ry="2.7"/><ellipse cx="20" cy="10" rx="1.8" ry="2.4"/></g>',
 shelter:'<path fill="#ffca62" d="M2 19 12 4l10 15H2Z"/><path fill="#4c6987" d="M8 19l4-7 4 7z"/><path d="m10 2 3 4m1-4-3 4"/>',
 hide:'<path fill="#b4d3ff" d="M3 16 2 5q7 0 10 4 3-4 10-4l-1 11-9 4Z"/><path d="M6 13l3 1m6 0 3-1" stroke-width="2.5"/><path d="m11 16 1 1 1-1"/>',
 pair:'<path fill="#f66374" d="M12 21 3 12C-3 4 8-1 12 7c4-8 15-3 9 5Z"/>',
};
const buttons=[['eat','Eat','Find a meal that fits this diet'],['drink','Drink','Find a pond with water'],['hunt','Hunt','Track suitable prey'],['shelter','Shelter','Find a refuge and rest'],['hide','Hide','Stay still and use available camouflage'],['pair','Mate','Choose a partner for courtship']];
export const orderPad='<div class="order-pad" role="group" aria-label="Give an order">'+buttons.map(([id,label,hint])=>
 `<button type="button" data-command="${id}" title="${hint}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#263e60" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65">${symbols[id]}</svg>${label}</button>`).join('')+'</div>';
export const coatMeter='<div class="coat-meter" id="coatMeter"><i id="coatSwatch" aria-hidden="true"></i><i id="groundSwatch" aria-hidden="true"></i><span id="matchReadout"></span></div>';
export const autoControl='<button type="button" data-command="auto" class="auto-control" title="Cancel the current movement or survival order and resume automatic behavior">Auto</button>';

export function updateOrders(root,s,e,learned,paused,moveMode){
 const manual=e.order?.kind||(e.hideTime>0?'hide':e.target||moveMode?'move':e.courtPartner?'pair':'auto');
 for(const button of root.querySelectorAll('.order-pad button,.auto-control')){
  const id=button.dataset.command,pressed=id===manual;
  if(button.getAttribute('aria-pressed')!==String(pressed))button.setAttribute('aria-pressed',String(pressed));
  button.disabled=e.hp<=0;
 }
 const action=(e.action||'exploring').replaceAll('_',' ');
 const status=e.hp<=0?'Deceased':moveMode?'Choose a destination':e.hideTime>0?'Hiding · '+Math.ceil(e.hideTime)+'s':
   e.order?(action==='fleeing'?'Escaping · order paused':e.order.label):e.target?'Moving to destination':e.courtPartner?'Courtship · '+action:'Auto · '+action;
 const behavior=root.querySelector('#behavior');
 behavior.textContent=(paused&&manual!=='auto'?'Paused · ':'')+status;
 const swatch=root.querySelector('#coatSwatch'),site=root.querySelector('#groundSwatch');
 const palette=visibleCoat(e,s),surface=backgroundName(e,s);
 swatch.style.backgroundColor=palette.coat;site.style.backgroundColor=backgroundColor(e,s);
 swatch.title=palette.name+' coat';site.title=surface;
 const text=root.querySelector('#matchReadout');
 text.textContent=Math.round(coatMatch(e,s)*100)+'% match · '+surface;
 const ability=root.querySelector('#chameleonInfo');
 if(ability)ability.textContent=learned?(e.chameleonTime>0?'Matching colors · '+Math.ceil(e.chameleonTime)+'s':e.chameleonCooldown>0?'Chameleon recharges in '+Math.ceil(e.chameleonCooldown)+'s':'Chameleon ready · use Hide'):'';
}

// The route is drawn before the fog mask so unrevealed wildlife stays hidden.
export function drawOrderRoute(c,from,to,zoom,time,quiet) {
 if(!from||!to||!Number.isFinite(to.x)||!Number.isFinite(to.y))return;
 let x=to.x-from.x,y=to.y-from.y;
 if(to.rx&&to.ry){
  // Match the water-seeking simulation's nearest point on the shore.
  const norm=Math.hypot(x/to.rx,y/to.ry);
  if(norm<=1.1)return;
  x*=1-1.03/norm;y*=1-1.03/norm;
 }
 const d=Math.hypot(x,y),angle=Math.atan2(y,x);
 if(d*zoom<18)return;
 const start=Math.min(d*.46,33),end=Math.max(start,d-14/zoom);
 c.save();c.translate(from.x,from.y);c.rotate(angle);c.scale(1/zoom,1/zoom);
 c.lineCap='round';c.lineJoin='round';
 if(end>start){
  c.beginPath();c.moveTo(start*zoom,0);c.lineTo(end*zoom,0);
  c.lineWidth=4;c.strokeStyle='#17355677';c.stroke();
  c.lineWidth=2;c.setLineDash([7,7]);c.lineDashOffset=quiet?0:-(time*18%14);
  c.strokeStyle='#ffefaa';c.stroke();c.setLineDash([]);
 }
 c.translate(d*zoom,0);c.rotate(-angle);
 const r=quiet?13:13+1.2*Math.sin(time*5);
 c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.lineWidth=4;c.strokeStyle='#163558ac';c.stroke();
 c.lineWidth=2.1;c.strokeStyle='#ffd458';c.stroke();
 c.beginPath();c.moveTo(-6,-r-9);c.lineTo(6,-r-9);c.lineTo(0,-r-2);c.closePath();
 c.fillStyle='#ffdb67';c.fill();c.lineWidth=1.5;c.strokeStyle='#1a3552';c.stroke();
 c.restore();
}
