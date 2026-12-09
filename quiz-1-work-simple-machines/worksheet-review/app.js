"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const mobile = matchMedia("(max-width:760px)");
  const data = window.questions;
  const rows = window.machineRows;
  const storageKey = "woodsum-science-quiz1-worksheet-v1";
  const clean = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let saved = {};
  try {
    const record = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (record && typeof record === "object") saved = record;
  } catch {}
  let n = Number.isInteger(saved.q) && saved.q >= 1 && saved.q <= data.length ? saved.q : 1;
  let m = Number.isInteger(saved.m) && saved.m >= 0 && saved.m < rows.length ? saved.m : 0;
  const answers = saved.answers && typeof saved.answers === "object" && !Array.isArray(saved.answers) ? saved.answers : {};
  let shown = false;
  let figureView = false;
  const persist = () => { try { localStorage.setItem(storageKey, JSON.stringify({q:n,m,answers})); } catch {} };
  const letter = i => "ABCD"[i];
  const isTable = () => n === 13 || n === 14;
  const field = (label,key,large=false) => {
    const value = clean(answers[key] ?? "");
    const input = large ? '<textarea class="short-answer" data-field="'+key+'" rows="3">'+value+'</textarea>' : '<input type="text" data-field="'+key+'" value="'+value+'">';
    return '<label class="field">'+label+input+'</label>';
  };
  const machineSelect = () => '<label class="field">Simple machine<select id="machine">'+rows.map((row,i)=>'<option value="'+i+'"'+(i===m?' selected':'')+'>'+row.name+' ('+(i+1)+' of 6)</option>').join('')+'</select></label>';
  function response() {
    const q = data[n-1];
    if (q.choices) {
      const choices = q.choices.map((v,i) => {
        const chosen = answers["pick"+n] === i;
        const right = shown && i === q.key;
        return '<button type="button" data-choice="'+i+'" class="choice'+(chosen?' selected':'')+(right?' correct':'')+'" aria-pressed="'+chosen+'"><b>'+letter(i)+'</b><span>'+clean(v)+'</span>'+(right?'<span aria-label="correct answer" class="mark">✓</span>':'')+'</button>';
      }).join('');
      const calc = (n===3 || n===4) ? '<label class="calc-label">Show your calculations<input type="text" data-field="calc'+n+'" value="'+clean(answers["calc"+n] || "")+'"></label>' : '';
      $("response").innerHTML = choices+calc;
    } else if (isTable()) {
      const extra = n===14 && answers["ex"+m] ? '<p class="recall">Your question 13 example: <strong>'+clean(String(answers["ex"+m]).slice(0,110))+'</strong></p>' : '';
      $("response").innerHTML = machineSelect()+extra+(n===13 ? field("Example","ex"+m)+field("Everyday task","task"+m) : field("How it makes the task easier","easier"+m,true));
    } else {
      $("response").innerHTML = field("Your response","write"+n,true);
    }
  }
  const chart = '<div class="data-card"><table><caption>Moving a Chair</caption><tbody><tr><th scope="row">Force</th><td>20 newtons</td></tr><tr><th scope="row">Distance</th><td>5 meters</td></tr><tr><th scope="row">Time</th><td>2 seconds</td></tr></tbody></table></div>';
  const equation = '<div class="data-card equation"><h3>Mechanical Advantage Equation</h3><div aria-label="mechanical advantage equals output force divided by an unknown quantity"><span>mechanical advantage =</span><span class="fraction"><b>output force</b><em>?</em></span></div></div>';
  function illustration(inner, label) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 245" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+clean(label)+'">'+inner+'</svg>';
  }
  const simpleGrid = () => '<div class="row-list" role="group" aria-label="Select a simple machine">'+rows.map((row,i)=>'<button type="button" data-machine="'+i+'" aria-pressed="'+(i===m)+'">'+row.name+'</button>').join('')+'</div>';
  function renderFigure() {
    const q = data[n-1];
    if(shown) {
      const row=rows[m];
      const title = n===13 ? row.example : n===14 ? row.name+' · '+row.example : q.title;
      const why = n===13 ? row.task : n===14 ? row.help : q.why;
      const draw = n<=6 ? window.drawPhysicsA : n<=12 ? window.drawPhysicsB : window.drawPhysicsC;
      $("figure").innerHTML = illustration(draw(n,m), "Visual explanation. "+title+". "+why);
      $("reason").innerHTML = '<span class="small-title">'+(n>=13?'Sample answer':'Answer')+'</span><h3>'+clean(title)+'</h3><p>'+clean(why)+'</p>';
    } else {
      let art;
      if(n===3 || n===4) art=chart;
      else if(n===6) art=equation;
      else if(n===10) art='<img class="original" src="hammer.png" alt="Claw hammer pulling a nail. Label 1 is a rightward arrow at the handle. Label 2 is a horizontal bracket. Label 3 is an upward arrow at the claw. Label 4 is a short vertical bracket beside the nail.">';
      else if(isTable()) art=simpleGrid();
      else art=illustration(window.drawPromptArt(n),q.fig);
      $("figure").innerHTML=art;
      let cap=q.fig;
      if(n===3||n===4) cap="Use the chart below to answer questions 3 and 4.";
      if(n===6) cap="Use the chart below to answer question 6.";
      if(isTable()) cap="Select a machine to work on its row.";
      $("caption").innerHTML='<span class="small-title">'+((n===3||n===4||n===6)?'Worksheet direction':isTable()?'Worksheet table':'Illustration')+'</span>'+clean(cap);
      $("reason").replaceChildren();
    }
    $("reason").hidden=!shown;
    $("caption").hidden=shown;
    const animated = [1,3,4,8,10,12,16].includes(n) || (isTable() && [3,5].includes(m));
    $("replay").hidden = !shown || !animated || matchMedia("(prefers-reduced-motion: reduce)").matches;
    $("visualIndex").hidden=shown;
    $("visualIndex").textContent=String(n).padStart(2,"0")+" / 17";
    $("visualTitle").textContent=shown?"Visual explanation":isTable()?"Worksheet table":(n===3||n===4||n===6)?"Worksheet chart":"Worksheet visual";
  }
  function view() {
    document.body.classList.toggle("figure-view",figureView);
    const target= isTable() ? "table" : n===3||n===4||n===6 ? "chart" : "figure";
    $("viewQuestionFigure").textContent=shown?"View explanation":"View "+target;
    $("mobileReveal").textContent=shown?"Hide answer":"Reveal answer";
  }
  function render() {
    const q=data[n-1];
    document.body.dataset.q=n;
    document.body.classList.toggle("revealed",shown);
    $("position").textContent=mobile.matches?n+" / 17":"Question "+n+" of 17";
    $("progress").style.width=(100*n/17)+"%";
    $("part").textContent=n<=9?"Part One":"Part Two";
    $("questionNum").textContent="Question "+String(n).padStart(2,"0");
    $("prompt").textContent=q.q;
    $("note").hidden=!q.note;
    $("note").textContent=q.note || "";
    $("reveal").setAttribute("aria-expanded",String(shown));
    $("reveal").querySelector("span").textContent=shown?"Hide answer":"Reveal answer";
    $("previous").disabled=n===1; $("next").disabled=n===17; $("jump").value=n;
    for(const b of $("steps").children) {
      if(Number(b.dataset.n)===n) b.setAttribute("aria-current","step"); else b.removeAttribute("aria-current");
    }
    response(); renderFigure(); view();
  }
  function go(next) {
    if(!Number.isInteger(next) || next<1 || next>data.length || n===next) return;
    n=next; shown=false; figureView=false; persist(); render();
  }
  function reveal(fromFigure=false) {
    shown=!shown;
    if(mobile.matches) figureView=shown || fromFigure;
    render();
    if(mobile.matches && figureView) $("mobileView").focus({preventScroll:true});
  }
  function setMachine(raw,fromList=false) {
    const index=Number(raw);
    if(!Number.isInteger(index) || index<0 || index>=rows.length) return;
    m=index;
    if(fromList) figureView=false;
    persist(); render();
    if(fromList && mobile.matches) $("machine").focus({preventScroll:true});
    if(!fromList) $("machine").focus({preventScroll:true});
  }
  $("steps").innerHTML=data.map((q,i)=>'<button type="button" data-n="'+(i+1)+'" aria-label="Question '+(i+1)+'">'+(i+1)+'</button>').join('');
  $("jump").innerHTML=data.map((q,i)=>'<option value="'+(i+1)+'">'+(i+1)+' of 17</option>').join('');
  $("steps").addEventListener("click",e=>{const b=e.target.closest("[data-n]");if(b)go(Number(b.dataset.n));});
  $("jump").addEventListener("change",e=>go(Number(e.target.value)));
  $("next").onclick=()=>go(n+1);$("previous").onclick=()=>go(n-1);
  $("reveal").onclick=()=>reveal();$("mobileReveal").onclick=()=>reveal(true);
  $("viewQuestionFigure").onclick=()=>{figureView=true;view();$("mobileView").focus({preventScroll:true});};
  $("mobileView").onclick=()=>{figureView=false;view();$("viewQuestionFigure").focus({preventScroll:true});};
  $("replay").onclick=renderFigure;
  $("figure").addEventListener("click",e=>{const b=e.target.closest("[data-machine]");if(b)setMachine(b.dataset.machine,true);});
  $("response").addEventListener("input",e=>{if(e.target.dataset.field){answers[e.target.dataset.field]=e.target.value;persist();}});
  $("response").addEventListener("change",e=>{if(e.target.id==="machine")setMachine(e.target.value);});
  $("response").addEventListener("click",e=>{
    const b=e.target.closest("[data-choice]"); if(!b)return;
    answers["pick"+n]=Number(b.dataset.choice);persist();response();
    $("response").querySelector('[data-choice="'+b.dataset.choice+'"]').focus({preventScroll:true});
  });
  document.addEventListener("keydown",e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest("input,select,textarea,[contenteditable=true]"))return;
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();go(n+(e.key==="ArrowLeft"?-1:1));}
  });
  async function fullscreen() {
    try {if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{}
  }
  $("full").onclick=fullscreen;
  if(!document.fullscreenEnabled)$("full").hidden=true;
  document.addEventListener("fullscreenchange",()=>{const active=!!document.fullscreenElement;$("full").setAttribute("aria-label",active?"Exit full screen":"Enter full screen");$("full").querySelector("span").textContent=active?"Exit full screen":"Full screen";});
  mobile.addEventListener("change",()=>{figureView=false;render();});
  render();
})();
