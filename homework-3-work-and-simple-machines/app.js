"use strict";
(() => {
  const sheet = window.worksheet;
  const names = new Map(sheet.codes);
  const $ = id => document.getElementById(id);
  const mobile = matchMedia("(max-width:760px)");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const storageKey = "woodsum-hw3-machines-2026-12";
  const clean = str => String(str ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const cap = str => str[0].toUpperCase()+str.slice(1);
  const concepts = [
    "Compare where the support sits beneath each lever.",
    "Follow the handwheel and the load it lifts.",
    "Find the handle and the load on the opposite side of the support.",
    "Compare where the hand pushes with where the tips grip.",
    "Follow each end of the rope over the wheel.",
    "Find both hands and the point where the blade meets the puck."
  ];
  const observations = [
    "Follow the rope from the flag to the top of the pole.",
    "Look at the surfaces that touch the two sides of the split.",
    "Look at where each wheel attaches to the skate.",
    "Find the spot where the bar rests as it lifts the load.",
    "Look closely at the ridges around the neck of the jar.",
    "Look at the part that first enters the wood.",
    "Trace the line from the sail to the top of the mast.",
    "Trace the route the load takes from the ground to the truck.",
    "Look underneath the middle of the board.",
    "Follow the connection from the knob into the door.",
    "Trace a groove around the shaft of the bit.",
    "Locate the hinge, the nut, and the ends of the handles.",
    "Trace the travel path between the lower and upper levels.",
    "Follow the path of the water past the front of the ship.",
    "Watch what happens to the load when one end of the bar moves."
  ];
  const total = sheet.lesson2.length + sheet.lesson3.length;
  const validIndex = n => Number.isInteger(n) && n>=1 && n<=total;
  function fromHash() {
    const match = /^#lesson-([23])-(\d{1,2})$/.exec(location.hash);
    if(!match) return null;
    const item = Number(match[2]);
    const lesson = Number(match[1]);
    return item>=1 && item<=sheet["lesson"+lesson].length ? (lesson===2?item:sheet.lesson2.length+item) : null;
  }
  let saved = {};
  try { const raw=JSON.parse(localStorage.getItem(storageKey)||"{}"); if(raw && typeof raw==="object")saved=raw; } catch {}
  let index = fromHash() || (validIndex(saved.index)?saved.index:1);
  const entries=saved.answers && typeof saved.answers==="object" && !Array.isArray(saved.answers)?saved.answers:{};
  let shown=false, figureView=false, slot=0, paused=false;
  const lesson = () => index<=sheet.lesson2.length?2:3;
  const item = () => lesson()===2?index:index-sheet.lesson2.length;
  const current = () => sheet["lesson"+lesson()][item()-1];
  const keyFor = s => "word-"+index+"-"+s;
  function persist(){try{localStorage.setItem(storageKey,JSON.stringify({index,answers:entries}));}catch{}}
  function actualWords(q){return q.key.map((_,i)=>entries[keyFor(i)] || "");}
  function wordMatch(q){
    const attempted=actualWords(q);
    return q.key.length===2 ? [...attempted].sort().join("|")===[...q.key].sort().join("|") : attempted[0]===q.key[0];
  }
  function displayWords(q){
    if(!shown) return actualWords(q);
    if(q.key.length===2){
      const [first,second]=actualWords(q), [a,b]=q.key;
      if(first===b || (first!==a && second===a)) return [b,a];
    }
    return q.key;
  }
  function promptAndChoices(){
    const q=current(), l=lesson();
    if(l===2){
      const values=displayWords(q);
      const parts=q.stem.split("___");
      $("prompt").innerHTML=parts.map((p,i)=>{
        if(i===parts.length-1) return clean(p);
        const value=values[i];
        const name="Blank "+(i+1)+(value?", "+value:"");
        const style="slot"+(shown?" solved":i===slot?" active":"")+(value?" filled":"");
        return clean(p)+'<button class="'+style+'" data-slot="'+i+'" aria-label="'+clean(name)+'" aria-pressed="'+(!shown&&i===slot)+'"'+(shown?' disabled':'')+'>'+(value?clean(value):'<span class="empty">'+(values.length>1?'blank '+(i+1):'blank')+'</span>')+'</button>';
      }).join("");
      $("direction").textContent=sheet.wordDirection;
      $("response").innerHTML='<div class="bank-title">Word bank</div><div class="terms">'+sheet.wordBank.map(term=>{
        const chosen=actualWords(q).includes(term);
        return '<button type="button" data-word="'+term+'" aria-pressed="'+chosen+'" class="term'+(chosen&&!shown?' selected':'')+(shown&&q.key.includes(term)?' correct':'')+'"'+(shown?' disabled':'')+'>'+term+'</button>';
      }).join("")+'</div>';
    } else if(q.key) {
      $("prompt").textContent=q.stem;
      $("direction").textContent=sheet.codeDirection;
      $("response").innerHTML='<div class="bank-title">Machine codes</div><div class="codes">'+sheet.codes.map(([code,label])=>{
        const chosen=entries["code-"+index]===code, yes=shown&&q.key===code;
        return '<button type="button" class="code'+(chosen&&!shown?' selected':'')+(yes?' correct':'')+'" data-code="'+code+'" aria-pressed="'+chosen+'"'+(shown?' disabled':'')+'><b>'+code+'</b><span>'+label+'</span>'+(yes?'<span class="tick" aria-label="correct">✓</span>':'')+'</button>';
      }).join("")+'</div>';
    } else {
      $("prompt").textContent=q.stem;
      $("direction").textContent="";
      $("response").innerHTML='<label for="write" class="field-label">Your definition</label><textarea class="answer-field" id="write" rows="3"></textarea>';
      $("write").value=entries.definition||"";
    }
    $("direction").hidden=!$("direction").textContent;
  }
  function answer(){
    const q=current();
    if(lesson()===2) return {title:q.title, label:wordMatch(q)?"Your answer matches":"Answer"};
    if(q.key) return {title:q.key+" · "+cap(names.get(q.key)),label:entries["code-"+index]===q.key?"Your answer matches":"Answer"};
    return {title:q.title,label:"Worksheet definition"};
  }
  function setMovementControl(){
    const available=shown&&!reduced.matches&&($("figure").getAnimations?.({subtree:true})?.length || 0)>0;
    $("replay").hidden=!available;
    const label=paused?"Play animation":"Pause animation";
    $("replay").title=label; $("replay").setAttribute("aria-label",label);
    $("replay").innerHTML=paused?'<svg class="ico" viewBox="0 0 24 24"><path d="m8 5 10 7-10 7Z"/></svg>':'<svg class="ico" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="3"/></svg>';
  }
  function figure(){
    const q=current(), l=lesson(), i=item();
    const draw=l===2?window.hwConceptArt:i<=5?window.hwMachineA:i<=10?window.hwMachineB:window.hwMachineC;
    const a=answer(), cue=(l===2?concepts:observations)[i-1];
    const alt=shown?a.title+". "+q.why : (q.scene||q.stem)+". "+cue;
    $("figure").innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 245" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+clean(alt)+'">'+draw(i,shown)+'</svg>';
    $("figTitle").textContent=shown?"How it works":"Machine illustration";
    $("reason").hidden=!shown;$("caption").hidden=shown;
    $("reason").innerHTML=shown?'<span class="minor">'+a.label+'</span><h3>'+clean(a.title)+'</h3><p>'+clean(q.why)+'</p>':"";
    $("caption").innerHTML='<span class="minor">Look closely</span>'+clean(cue);
    setMovementControl();
  }
  function view(){
    document.body.classList.toggle("fig-view",figureView);
    $("viewQuestionFigure").textContent=shown?"View explanation":"View illustration";
    $("mobileReveal").textContent=shown?"Hide answer":"Reveal answer";
  }
  function nav(){
    const l=lesson(), i=item(), num=sheet["lesson"+l].length;
    $("steps").innerHTML=Array.from({length:num},(_,j)=>'<button data-item="'+(j+1)+'" type="button" aria-label="Lesson '+l+', question '+(j+1)+'"'+(i===j+1?' aria-current="step"':'')+'>'+(j+1)+'</button>').join("");
    $("jump").value=index;$("previous").disabled=index===1;$("next").disabled=index===total;
    for(const k of [2,3]){
      if(l===k) $("lesson"+k).setAttribute("aria-current","page");
      else $("lesson"+k).removeAttribute("aria-current");
    }
  }
  function render(){
    document.body.dataset.lesson=lesson();document.body.classList.toggle("revealed",shown);
    document.body.classList.toggle("paused",paused);
    $("part").textContent="Lesson "+lesson();
    $("qnum").textContent="Question "+item()+" of "+sheet["lesson"+lesson()].length;
    $("reveal").setAttribute("aria-expanded",String(shown));$("reveal").querySelector("span").textContent=shown?"Hide answer":"Reveal answer";
    view();promptAndChoices();figure();nav();
  }
  function navigate(n,updateHash=true){
    if(!validIndex(n))return;
    index=n;slot=0;shown=false;figureView=false;paused=false;
    if(updateHash){try{history.replaceState(null,"","#lesson-"+lesson()+"-"+item());}catch{}}
    persist();render();
  }
  function reveal(fromVisual=false){
    shown=!shown;paused=false;if(mobile.matches)figureView=shown||fromVisual;
    render();
    if(mobile.matches&&figureView)$("mobileView").focus({preventScroll:true});
  }
  $("jump").innerHTML=[2,3].map(l=>'<optgroup label="Lesson '+l+'">'+sheet["lesson"+l].map((_,i)=>'<option value="'+(l===2?i+1:sheet.lesson2.length+i+1)+'">Lesson '+l+' · Q'+(i+1)+'</option>').join("")+'</optgroup>').join("");
  $("jump").onchange=e=>navigate(Number(e.target.value));
  $("steps").onclick=e=>{const b=e.target.closest("[data-item]");if(b)navigate((lesson()===2?0:sheet.lesson2.length)+Number(b.dataset.item));};
  $("lesson2").onclick=()=>navigate(1);$("lesson3").onclick=()=>navigate(sheet.lesson2.length+1);
  $("previous").onclick=()=>navigate(index-1);$("next").onclick=()=>navigate(index+1);
  $("prompt").onclick=e=>{const b=e.target.closest("[data-slot]");if(!shown&&b){slot=Number(b.dataset.slot);promptAndChoices();$("prompt").querySelector('[data-slot="'+slot+'"]').focus({preventScroll:true});}};
  $("response").oninput=e=>{if(e.target.id==="write"){entries.definition=e.target.value;persist();}};
  $("response").onclick=e=>{
    const b=e.target.closest("[data-word],[data-code]");if(!b||shown)return;
    const term=b.dataset.word,code=b.dataset.code;
    if(term){entries[keyFor(slot)]=term;if(current().key.length===2)slot=1-slot;}
    else entries["code-"+index]=code;
    persist();promptAndChoices();
    $("response").querySelector(term?'[data-word="'+term+'"]':'[data-code="'+code+'"]').focus({preventScroll:true});
  };
  $("reveal").onclick=()=>reveal();$("mobileReveal").onclick=()=>reveal(true);
  $("viewQuestionFigure").onclick=()=>{figureView=true;view();setMovementControl();$("mobileView").focus({preventScroll:true});};
  $("mobileView").onclick=()=>{figureView=false;view();$("viewQuestionFigure").focus({preventScroll:true});};
  $("replay").onclick=()=>{paused=!paused;document.body.classList.toggle("paused",paused);setMovementControl();};
  document.addEventListener("keydown",e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||e.target.closest("textarea,select,input,[contenteditable=true]"))return;
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();navigate(index+(e.key==="ArrowLeft"?-1:1));}
  });
  window.addEventListener("hashchange",()=>{const n=fromHash();if(n)navigate(n,false);});
  mobile.addEventListener("change",()=>{figureView=false;render();});reduced.addEventListener("change",setMovementControl);
  $("full").hidden=!document.fullscreenEnabled;
  $("full").onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{}};
  document.addEventListener("fullscreenchange",()=>{const active=!!document.fullscreenElement;$("full").setAttribute("aria-label",active?"Exit full screen":"Enter full screen");$("full").querySelector("span").textContent=active?"Exit full screen":"Full screen";});
  render();
})();
