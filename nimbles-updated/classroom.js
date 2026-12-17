// Local co-op. No servers, room directory, accounts, telemetry, audio or video.
// The host alone runs the simulation. Requests never contain game-state patches.
import {issueOrder,hideNimble,dash,defend,orderTarget} from './sim.js?v=20261217anatomy';
import {visibleToColony} from './expedition.js?v=20261217anatomy';
import {traitStats} from './evolution.js?v=20261217anatomy';
import {ANIMALS,HABITATS,clamp} from './data.js?v=20261213orders';

const orders=['Eat','Drink','Hunt','Shelter','Hide','Defend','Dash','Auto'];
const guests=[2,3,4];
const width=720,height=400;
const offline='Could not connect. School Wi-Fi may block direct play. Try again on a shared network that allows it.';
const disconnected='Connection lost. Ask the host for a fresh invitation.';
const codePrefix='NIM4.';
const connected=peer=>peer?.channel?.readyState==='open';
const nimble=e=>e.type==='nimble'&&e.hp>0;

function token(){
 return Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join('');
}
function parseCode(text,type,peer){
 if(text.length>24576||!text.startsWith(codePrefix))return;
 try{
  const v=JSON.parse(atob(text.slice(codePrefix.length)));
  if(v?.type!==type||!guests.includes(v.seat)||!(/^[0-9a-f]{24}$/).test(v.id))return;
  if(peer&&(v.id!==peer.id||v.seat!==peer.seat))return;
  if(typeof v.sdp!=='string'||!/^v=0\r\n/.test(v.sdp)||!/^a=candidate:/m.test(v.sdp))return;
  // Only one data channel transport with directly gathered ICE candidates.
  const media=v.sdp.match(/^m=.*$/gm)||[];
  if(media.length!==1||!/^m=application \d+ UDP\/DTLS\/SCTP webrtc-datachannel$/.test(media[0]))return;
  if((v.sdp.match(/^a=candidate:.*$/gm)||[]).some(line=>!(/ typ host( |$)/).test(line)))return;
  return v;
 }catch{}
}
async function signal(peer,description){
 const {pc,id,seat}=peer;
 await pc.setLocalDescription(description);
 if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
  const done=()=>{clearTimeout(timeout);pc.onicegatheringstatechange=null;resolve();};
  const timeout=setTimeout(done,5500);
  pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')done();};
 });
 const {sdp,type}=pc.localDescription;
 if(!/^a=candidate:/m.test(sdp))throw Error('No direct network candidates');
 return codePrefix+btoa(JSON.stringify({sdp,type,id,seat}));
}
async function copyText(text){
 try{await navigator.clipboard.writeText(text);return true;}catch{}
 // Keyboard fallback for managed browsers that block asynchronous clipboard access.
 const copy=event=>{event.clipboardData.setData('text/plain',text);event.preventDefault();};
 document.addEventListener('copy',copy);
 try{return !!document.execCommand('copy');}catch{return false;}
 finally{document.removeEventListener('copy',copy);}
}
function write(peer,packet){
 if(!connected(peer)||peer.channel.bufferedAmount>32768)return false;
 try{peer.channel.send(JSON.stringify(packet));return true;}catch{return false;}
}
function destroy(peer){
 clearTimeout(peer.timeout);
 if(peer.channel){
  peer.channel.onmessage=peer.channel.onclose=peer.channel.onopen=peer.channel.onerror=null;
  peer.channel.close();
 }
 peer.pc.onconnectionstatechange=peer.pc.ondatachannel=null;
 peer.pc.close();
}

// Small, local view around a guest's Nimble. Keep hidden wildlife and saves private.
function frameData(state,active){
 const {world}=state;
 const x=clamp(Math.round(active.x)-width/2,0,world.w-width);
 const y=clamp(Math.round(active.y)-height/2,0,world.h-height);
 const local=e=>[Math.round(e.x-x),Math.round(e.y-y)];
 const inView=(e,pad=30)=>e.x>=x-pad&&e.x<=x+width+pad&&e.y>=y-pad&&e.y<=y+height+pad;
 const see=e=>inView(e)&&visibleToColony(state,e.x,e.y);
 const stats=traitStats(active,state);
 const pct=(n,m)=>Math.round(clamp((100*n)/m,0,100));
 const target=active.target||orderTarget(state,active);
 const {id,genes,pigments,bodyDNA,sex,age,action}=active;
 return {
  x,y,level:state.level,actor:{id,genes,pigments,bodyDNA,sex,age:Math.floor(age),action},
  bars:[pct(active.hp,stats.maxHp),pct(active.energy,stats.maxEnergy),pct(active.hydration,100)],
  order:active.order?.kind||(active.hideTime>0?'hide':active.target?'move':'auto'),
  target:target?local(target):null,
  ponds:world.ponds.filter(p=>inView(p,220)&&visibleToColony(state,p.x,p.y)).map(p=>[...local(p),p.rx,p.ry]),
  bushes:world.bushes.filter(p=>p.food>0&&see(p)).map(local),
  refuges:world.shelters.filter(see).map(p=>[...local(p),p.r]),
  animals:state.entities.filter(e=>e.hp>0&&(nimble(e)?inView(e):see(e)))
   .map(e=>[...local(e),e.type,e.id,Math.cos(e.angle)<0?1:0])
 };
}
function requestOrder(state,e,request){
 const {cmd,x,y}=request;
 if(cmd==='move'){
  if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>state.world.w||y>state.world.h||
     Math.abs(x-e.x)>width||Math.abs(y-e.y)>height)return;
  issueOrder(state,e,'auto');e.target={x,y};
  return {ok:true,reason:'Moving to your marker.'};
 }
 if(!orders.some(label=>label.toLowerCase()===cmd))return;
 if(cmd==='hide')return hideNimble(state,e);
 if(cmd==='dash'||cmd==='defend'){
  const ok=cmd==='dash'?dash(state,e):defend(state,e);
  return {ok,reason:ok?cmd==='dash'?'Dashing!':'Defending!':'Needs time or energy to recover.'};
 }
 return issueOrder(state,e,cmd);
}

// Paint cached thumbnails instead of running another habitat simulation.
function paintMap(canvas,data,portrait,paintPortrait,cache){
 const {animals,actor,ponds,bushes,refuges,target}=data;
 const habitat=HABITATS[data.level]||HABITATS[0],ctx=canvas.getContext('2d');
 ctx.fillStyle=habitat.ground;ctx.fillRect(0,0,width,height);
 const oval=(x,y,a,b,fill,stroke)=>{
  ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
  if(stroke){ctx.lineWidth=3;ctx.strokeStyle=stroke;ctx.stroke();}
 };
 ctx.fillStyle='#17395117';
 for(let x=74-data.x%74;x<width;x+=74)for(let y=74-data.y%74;y<height;y+=74)ctx.fillRect(x,y,3,3);
 for(const [x,y,a,b] of ponds)oval(x,y,a,b,habitat.water||'#6cc9f3','#c8eddc');
 for(const [x,y,r] of refuges){
  oval(x,y,r,r,'#fff3b55e','#fff2ab');
  oval(x,y,24,14,'#86502e','#eac792');oval(x,y+4,12,10,'#462b24');
 }
 for(const [x,y] of bushes){
  oval(x,y+3,16,11,'#588342','#335831');oval(x-4,y-3,12,9,'#8da74c');
  oval(x+5,y-2,5,5,'#e93f42','#fff2ad');oval(x-7,y+3,4,4,'#be292c');
 }
 const here=animals.find(a=>a[3]===actor.id);if(!here)return;
 if(target){
  ctx.save();ctx.setLineDash([8,6]);ctx.lineWidth=4;ctx.strokeStyle='#163459';
  ctx.beginPath();ctx.moveTo(here[0],here[1]);ctx.lineTo(target[0],target[1]);ctx.stroke();ctx.restore();
  oval(target[0],target[1],8,8,'#ffcb39','#142d60');
 }
 for(const [x,y,type,id,flip] of [...animals.filter(a=>a!==here),here]){
  if(!Object.hasOwn(ANIMALS,type)&&type!=='nimble')continue;
  const main=id===actor.id,friend=type==='nimble',predator=ANIMALS[type]?.role==='predator';
  if(!main&&!cache.has(type)){
   const sprite=document.createElement('canvas');
   paintPortrait(sprite,{type,age:500,sex:'F',genes:{},action:'roaming',id});
   cache.set(type,sprite);
  }
  const image=main?portrait:cache.get(type);
  const r=main?52:friend?37:predator?34:25;
  oval(x,y+6,r*.74,r*.45,main?'#ffda54':friend?'#d3eafa':predator?'#fee1d3':'#fff9dcbb',main?'#172f58':friend?'#2054a3':predator?'#bc263d':null);
  ctx.save();ctx.translate(x,y-2);if(flip)ctx.scale(-1,1);
  ctx.drawImage(image,-r,-r*.61,2*r,r*1.22);ctx.restore();
  if(friend){
   ctx.font='900 19px Nunito,sans-serif';ctx.textAlign='center';ctx.lineWidth=4;
   ctx.strokeStyle='#fff8e4';ctx.strokeText('#'+id,x,y+r*.57+15);
   ctx.fillStyle='#0d2d55';ctx.fillText('#'+id,x,y+r*.57+15);
  }
 }
}

export function createClassroom({getState,isPaused,paintPortrait,toast}){
 let dialog,hostState,guest,view='',visibleSeat,loop,latest,revision='',lastOrder=0;
 const seats=new Map(),cache=new Map(),busy=new Map();
 const find=sel=>dialog.querySelector(sel);
 const current=peer=>peer===guest||seats.get(peer.seat)===peer;
 const show=(page,title,markup,exit='Back')=>{
  view=page;
  dialog.dataset.view=page;
  dialog.innerHTML=`<header class="room-head">
   <h2>${title}</h2><button data-room="back">${exit}</button></header>
   <section class="room-screen">${markup}</section>
   <div class="room-status" role="status"></div>`;
  if(!dialog.open)dialog.showModal();
  else find('[data-room="back"]').focus({preventScroll:true});
 };
 function note(text,error=false){
  const line=find('.room-status');
  line.textContent=text;line.classList.toggle('room-error',error);
 }
 function drop(peer){
  if(!peer||!current(peer))return;
  if(peer===guest){guest=null;latest=null;revision='';cache.clear();}
  else seats.delete(peer.seat);
  destroy(peer);
 }
 function stopHost(){
  clearInterval(loop);loop=null;hostState=null;busy.clear();
  for(const peer of seats.values())drop(peer);
 }
 function close(){
  drop(guest);view='';dialog.close();
 }
 function back(){
  if(view==='invite'){
   if(!seats.get(visibleSeat)?.code&&!connected(seats.get(visibleSeat)))drop(seats.get(visibleSeat));
   lobby();return;
  }
  if(view==='remove'){lobby();return;}
  if(view==='join'&&guest){drop(guest);join();return;}
  if(view==='end'){lobby();return;}
  if(view==='join'&&dialog.dataset.joinOnly==='no'){home();return;}
  close();
 }
 function home(){
  show('home','4-player room · Beta',`<div class="room-intro">
   <div class="room-art"><canvas aria-label="First founder"></canvas><canvas aria-label="Second founder"></canvas></div>
   <div><h3>One colony, four players</h3>
   <p>Share this colony on the same Wi-Fi. Guests can guide any Nimble. The host handles breeding, mutations and saves.</p></div></div>
   <div class="room-split"><button class="room-primary" data-room="host">Host this colony</button><button data-room="join">Join a room</button></div>`);
  const party=getState().entities.filter(nimble);
  find('[data-room="host"]').disabled=!party.length;
  if(!party.length)find('.room-art').hidden=true;
  dialog.querySelectorAll('.room-art canvas').forEach((c,i)=>{if(party[i])paintPortrait(c,party[i]);else c.hidden=true;});
  note(party.length?'Direct connection only. Some school networks block multiplayer.':'Begin a living colony to host, or join a friend.');
 }
 function lobby(){
  show('lobby','Your room',`<div class="room-instructions">
    <strong>Player 1 · Host</strong>
    <p>Invite each player separately. They choose <b>Join room</b> on the title screen. Return to play when everyone is in.</p></div>
    <div class="room-seats">${guests.map(n=>`<article data-seat="${n}"><div><b>Player ${n}</b><span></span></div><button data-seat-action="${n}">Invite</button></article>`).join('')}</div>
    <div class="room-split"><button data-room="end" class="room-red">End room</button><button data-room="play" class="room-primary">Play together</button></div>`,'Play');
  refreshSeats();
  note('Play pauses while a menu is open. Keep this tab in front.');
 }
 function refreshSeats(){
  if(view!=='lobby')return;
  for(const n of guests){
   const p=seats.get(n),root=find(`[data-seat="${n}"]`);
   root.classList.toggle('room-live',connected(p));
   root.querySelector('span').textContent=connected(p)?(p.focus?`Nimble #${p.focus}`:'Joined'):p?'Waiting for reply':'Open seat';
   root.querySelector('button').textContent=connected(p)?'Remove':p?'Open invite':'Invite';
  }
 }
 const pasteField=label=>`<label class="room-paste">${label}<input aria-label="${label}" placeholder="Paste here · Ctrl + V" autocomplete="off" spellcheck="false" autocorrect="off" maxlength="24576"></label>`;
 function invite(peer){
  visibleSeat=peer.seat;
  show('invite',`Invite player ${peer.seat}`,`<div class="room-step"><strong>1 · Send the invitation privately</strong>
    <p>Paste it into a private message for this player only. Codes include local connection details.</p>
    <button class="room-primary" data-room="copy" disabled>Preparing invitation…</button></div>
    <div class="room-step">${pasteField('2 · Get their reply code')}<button data-room="accept" disabled>Connect player</button></div>
    <button class="room-red" data-room="discard">Cancel invitation</button>`);
  updateSignal(peer);
 }
 function join(){
  show('join','Join a room',`<div class="room-step">${pasteField('1 · Get a private invitation from the host')}
    <button class="room-primary" data-room="reply" disabled>Create reply</button></div>
    <div class="room-step"><strong>2 · Send your reply privately</strong>
    <p>Send it only to your host. Keep this window open while they connect you.</p>
    <button data-room="copy" disabled>Copy reply</button></div>`);
  note('Use the same Wi-Fi. Codes contain local network details. Your own save stays on this device.');
 }
 function updateSignal(peer){
  if(!current(peer)||view!==(guest?'join':'invite')||peer.seat!==visibleSeat)return;
  const copy=find('[data-room="copy"]');
  copy.disabled=!peer.code;
  copy.textContent=peer.code?guest?'Copy reply':'Copy invitation':'Preparing code…';
  if(!guest)find('input').disabled=!peer.code||peer.accepted;
  if(peer.accepted)note('Connecting…');
  else if(peer.code)note(guest?'Waiting for the host to paste your reply.':'Each invitation works for one player.');
 }
 function lost(peer,msg=disconnected){
  if(!current(peer))return;
  const wasGuest=peer===guest;
  drop(peer);
  if(wasGuest){join();note(msg,true);}
  else if(view==='lobby'||(view==='invite'&&visibleSeat===peer.seat)){
   lobby();note(msg,true);
  }else toast(`Player ${peer.seat} · ${msg}`);
 }
 function countdown(peer,ms,msg){
  clearTimeout(peer.timeout);
  peer.timeout=setTimeout(()=>lost(peer,msg),ms);
 }
 function wire(peer,channel){
  if(!current(peer)||peer.channel||channel.label!=='nimbles-4'){channel.close();return;}
  peer.channel=channel;
  channel.onerror=channel.onclose=()=>lost(peer);
  channel.onmessage=event=>{
   if(!current(peer)||typeof event.data!=='string')return;
   const incoming=peer===guest;
   if(event.data.length>(incoming?30000:256))return lost(peer);
   try{
    const packet=JSON.parse(event.data);
    if(incoming)receive(packet);
    else respond(peer,packet);
   }catch{lost(peer,'Unexpected room data. Get a new invitation.');}
  };
  channel.onopen=()=>{
   if(!current(peer)||peer.opened)return;
   peer.opened=true;clearTimeout(peer.timeout);
   peer.code=null;
   if(peer===guest){controls();return;}
   if(view==='invite'&&visibleSeat===peer.seat)lobby();
   refreshSeats();
   if(view==='lobby')note(`Player ${peer.seat} joined. Choose Play together to resume.`);
   else toast(`Player ${peer.seat} joined your room.`);
   broadcast(peer);
  };
  if(connected(peer))channel.onopen();
 }
 function connection(seat,id){
  const pc=new RTCPeerConnection({iceServers:[]});
  const peer={pc,seat,id,focus:null,channel:null,code:null,reply:null,last:0};
  pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')lost(peer,offline);};
  return peer;
 }
 async function hostInvite(n){
  let peer=seats.get(n);
  if(connected(peer)){
   visibleSeat=n;
   show('remove',`Player ${n}`,`<h3>Disconnect this player?</h3><button class="room-red" data-room="discard">Remove player</button>`);
   return;
  }
  if(peer)return invite(peer);
  try{
   peer=connection(n,token());seats.set(n,peer);invite(peer);
   wire(peer,peer.pc.createDataChannel('nimbles-4'));
   peer.code=await signal(peer,await peer.pc.createOffer());
   if(!current(peer))return;
   updateSignal(peer);
   countdown(peer,300000,'Invitation expired. Create a new one.');
  }catch{if(peer)lost(peer,offline);else note(offline,true);}
 }
 async function reply(){
  const offer=find('input').packet;
  if(!offer||guest)return;
  let peer;
  try{
   visibleSeat=offer.seat;
   peer=guest=connection(offer.seat,offer.id);
   peer.pc.ondatachannel=event=>wire(peer,event.channel);
   find('input').disabled=find('[data-room="reply"]').disabled=true;
   updateSignal(peer);
   await peer.pc.setRemoteDescription({type:'offer',sdp:offer.sdp});
   peer.code=await signal(peer,await peer.pc.createAnswer());
   if(!current(peer)||connected(peer))return;
   updateSignal(peer);countdown(peer,150000,offline);
  }catch{if(peer)lost(peer,offline);else note(offline,true);}
 }
 async function accept(){
  const peer=seats.get(visibleSeat),answer=find('input').packet;
  if(!answer||!peer||peer.accepted)return;
  peer.accepted=true;find('[data-room="accept"]').disabled=true;updateSignal(peer);
  try{
   countdown(peer,25000,offline);
   await peer.pc.setRemoteDescription({type:'answer',sdp:answer.sdp});
  }catch{lost(peer,offline);}
 }
 function pasted(input){
  const host=view==='invite',code=input.value.trim().replace(/\s/g,'');
  input.value='';
  const parsed=parseCode(code,host?'answer':'offer',host?seats.get(visibleSeat):null);
  input.packet=parsed;
  input.placeholder=parsed?`Player ${parsed.seat} · code ready`:'Paste here · Ctrl + V';
  find(host?'[data-room="accept"]':'[data-room="reply"]').disabled=!parsed;
  note(parsed?'Code ready. Confirm to continue.':host?'Paste the reply for this invitation.':'Paste a complete Nimbles invitation.',!parsed);
 }
 async function copy(){
  const peer=guest||seats.get(visibleSeat),page=view;
  if(!peer?.code)return;
  const ok=await copyText(peer.code);
  if(current(peer)&&view===page)note(ok?'Copied. Send this code privately.':'Clipboard blocked. Allow copying for this game and try again.',!ok);
 }

 function broadcast(peer){
  if(!connected(peer)||peer.channel.bufferedAmount>16000)return;
  const party=hostState.entities.filter(nimble);
  let active=party.find(e=>e.id===peer.focus);
  if(!active){
   const taken=new Set(Array.from(seats.values(),p=>p.focus));
   active=party.find(e=>!taken.has(e.id))||party[(peer.seat-2)%party.length];
   peer.focus=active?.id||null;
   refreshSeats();
  }
  const team=Array.from(seats.values()).filter(connected);
  const sharing=team.filter(p=>p!==peer&&p.focus===peer.focus).map(p=>'P'+p.seat);
  write(peer,{kind:'frame',running:!isPaused(),count:party.length,players:1+team.length,
    sharing,scene:active?frameData(hostState,active):null});
 }
 function pump(){
  if(hostState!==getState()){
   stopHost();if(dialog.open)close();
   toast('Room ended when the host changed worlds.');return;
  }
  for(const peer of seats.values())broadcast(peer);
 }
 function respond(peer,packet){
  if(hostState!==getState()||!packet||typeof packet.cmd!=='string')return;
  const now=performance.now();
  if(now-peer.last<100)return;
  peer.last=now;
  const party=hostState.entities.filter(nimble);
  const cursor=party.findIndex(e=>e.id===peer.focus);
  if(cursor<0||packet.id!==peer.focus)return broadcast(peer);
  if(packet.cmd==='next'||packet.cmd==='prev'){
   peer.focus=party[(cursor+(packet.cmd==='next'?1:-1)+party.length)%party.length].id;
   broadcast(peer);refreshSeats();return;
  }
  if(isPaused())return write(peer,{kind:'note',text:'Your host has paused the game.'});
  const lock=busy.get(peer.focus);
  if(lock&&lock.seat!==peer.seat&&now<lock.until)
   return write(peer,{kind:'note',text:`Player ${lock.seat} just gave an order. Wait a moment.`});
  const result=requestOrder(hostState,party[cursor],packet);
  if(!result)return;
  if(result.ok)busy.set(peer.focus,{seat:peer.seat,until:now+1800});
  write(peer,{kind:'note',text:result.reason});
  broadcast(peer);
 }
 function controls(){
  show('controller',`Player ${guest.seat}`,`<div class="room-controller">
   <div class="room-scene"><canvas class="room-map" width="${width}" height="${height}" aria-label="Live map. Tap to move your Nimble."></canvas>
    <span class="room-map-key">Tap to move · Gold marks your Nimble</span></div>
   <div class="room-focus"><div class="room-select">
    <button data-order="prev" aria-label="Previous Nimble">‹</button>
    <strong>Waiting…</strong>
    <button data-order="next" aria-label="Next Nimble">›</button></div>
    <div class="room-info"><canvas aria-label="Your Nimble"></canvas>
     <div>${['Health','Energy','Water'].map(label=>`<div class="room-stat">${label}<b></b></div>`).join('')}</div></div>
    <div class="room-action"></div>
    <div class="room-buttons">${orders.map(label=>`<button data-order="${label.toLowerCase()}" disabled>${label}</button>`).join('')}</div>
   </div></div>`,'Leave');
  find('.room-head').insertAdjacentHTML('afterbegin','<span class="room-badge"></span>');
  find('.room-map').onclick=event=>{
   const rect=event.currentTarget.getBoundingClientRect(),scene=latest?.scene;
   if(!scene)return;
   send('move',{x:Math.round(scene.x+(event.clientX-rect.left)*width/rect.width),
    y:Math.round(scene.y+(event.clientY-rect.top)*height/rect.height)});
  };
  note('The host manages breeding, mutations and saves.');
 }
 function receive(packet){
  if(view!=='controller'||!packet)return;
  if(packet.kind==='note'){
   if(typeof packet.text==='string')note(packet.text.slice(0,100));
   return;
  }
  if(packet.kind!=='frame')return;
  const {count,scene,players,running,sharing}=packet;
  if(!Number.isInteger(count)||!Number.isInteger(players))return;
  const changed=latest?.scene?.actor?.id!==scene?.actor?.id;
  latest=packet;
  find('.room-badge').textContent=`${players}/4 · ${running?'Live':'Host paused'}`;
  for(const b of dialog.querySelectorAll('.room-buttons [data-order]')){
   b.disabled=!scene||!running;b.setAttribute('aria-pressed',String(scene?.order===b.dataset.order));
  }
  find('.room-map').classList.toggle('room-paused',!running);
  for(const b of dialog.querySelectorAll('.room-select button'))b.disabled=count<=1;
  if(!scene){
   find('.room-select strong').textContent='Colony lost';
   find('.room-map').getContext('2d').clearRect(0,0,width,height);
   find('.room-info').hidden=true;find('.room-action').textContent='';
   note('No living Nimbles remain. Ask the host to begin a new colony.');return;
  }
  const {actor,bars,order}=scene;
  if(!Number.isInteger(actor?.id)||!Array.isArray(bars)||!Array.isArray(sharing))throw Error('Bad scene');
  find('.room-info').hidden=false;
  find('.room-select strong').textContent=`Nimble #${actor.id}`;
  if(changed)note(sharing.length?`Shared with ${sharing.join(' + ').slice(0,12)}. Take turns giving orders.`:'Tap the map to move. Choose Auto to let it decide.');
  const doing=String(actor.action||'').slice(0,26);
  find('.room-action').textContent=`${doing.charAt(0).toUpperCase()+doing.slice(1)}${order==='move'?' · Moving':''}`;
  dialog.querySelectorAll('.room-stat b').forEach((b,i)=>{b.textContent=`${clamp(+bars[i]||0,0,100)}%`;});
  const portrait=find('.room-info canvas');
  const key=JSON.stringify([actor.id,actor.genes,actor.pigments,actor.bodyDNA,Math.floor(actor.age/20)]);
  if(key!==revision){
   paintPortrait(portrait,{id:actor.id,type:'nimble',sex:actor.sex==='M'?'M':'F',age:clamp(+actor.age||0,0,12000),
    genes:actor.genes,pigments:actor.pigments,bodyDNA:actor.bodyDNA,action:'roaming'});
   revision=key;
  }
  paintMap(find('.room-map'),scene,portrait,paintPortrait,cache);
 }
 function send(cmd,extras={}){
  if(!latest?.scene)return;
  if(!latest.running&&!['prev','next'].includes(cmd))return note('Wait for your host to resume play.');
  if(performance.now()-lastOrder<120)return;
  lastOrder=performance.now();
  const ok=write(guest,{cmd,id:latest.scene.actor.id,...extras});
  if(!ok)note('Waiting for a connection to the host.',true);
 }
 function click(event){
  const button=event.target.closest('button');
  if(!button)return;
  if(button.dataset.seatAction)return hostInvite(+button.dataset.seatAction);
  if(button.dataset.order)return send(button.dataset.order);
  switch(button.dataset.room){
   case 'back':return back();
   case 'join':return join();
   case 'host':hostState=getState();loop=setInterval(pump,250);return lobby();
   case 'reply':return reply();
   case 'copy':return copy();
   case 'accept':return accept();
   case 'discard':drop(seats.get(visibleSeat));return lobby();
   case 'play':return close();
   case 'end':return show('end','End the room?',`<p>Everyone disconnects. Your colony stays on this device.</p>
     <button data-room="stop" class="room-red">Disconnect everyone</button>`);
   case 'stop':stopHost();return home();
  }
 }
 function open(joinOnly=false){
  if(!dialog){
   dialog=document.createElement('dialog');dialog.id='classroom';dialog.setAttribute('aria-label','Nimbles multiplayer');
   dialog.addEventListener('click',click);
   dialog.addEventListener('input',event=>{if(event.target.tagName==='INPUT')pasted(event.target);});
   dialog.addEventListener('cancel',event=>{event.preventDefault();back();});
   document.body.append(dialog);
  }
  if(dialog.open)return;
  dialog.dataset.joinOnly=joinOnly?'yes':'';
  if(!window.RTCPeerConnection||!window.isSecureContext)
   return show('error','Direct play unavailable','<p>Use the secure game link and a browser that supports WebRTC. School settings can block direct play.</p>');
  if(hostState&&hostState!==getState())stopHost();
  if(hostState)return lobby();
  if(joinOnly)return join();
  home();
 }
 return {open,get opened(){return !!dialog?.open;}};
}
