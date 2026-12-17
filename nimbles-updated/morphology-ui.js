import {DEFAULT_BODY,ORNAMENTS,PATTERNS,ACCENTS,morphology} from './morphology.js?v=20261217anatomy';
import {growthProfile,maturityAge} from './evolution.js?v=20261217anatomy';

// The ordering in an allele table is the stored order, independent of the UI.
const quantitative=['neck','length','weight','maleSize','femaleSize'];
const labels={
 neck:'Neck length', length:'Body length', weight:'Weight', maleSize:'Male size', femaleSize:'Female size',
 ornament:'Male ornament', pattern:'Coat pattern', color:'Display color'
};
const variants={ornament:ORNAMENTS,pattern:PATTERNS,color:ACCENTS.map(c=>c.name)};
const explanations={
 neck:'A longer neck extends sight and reach but costs more energy.',
 length:'A longer body adds mass and needs more food. Watch how speed changes.',
 weight:'A heavier build adds health and makes attacks stronger, but slows a Nimble down.',
 maleSize:'Male size changes food needs and which prey a male can catch.',
 femaleSize:'Female size changes food needs and which prey a female can catch.'
};
const ranges={neck:['Short','Long'],length:['Short','Long'],weight:['Light','Heavy'],maleSize:['Small','Large'],femaleSize:['Small','Large']};

export function randomBody(random=Math.random){
 const body={...DEFAULT_BODY};
 for(const key of quantitative)body[key]=Math.round(10+random()*80);
 for(const [key,choices] of Object.entries(variants))body[key]=Math.floor(random()*choices.length);
 return body;
}

// These icons are silhouettes of the ornament, or a sample of the coat pattern.
const marks={
 Mane:'<path d="M6 21L5 14 1 16 5 8 2 7Q13 -2 23 5L26 12 22 20 18 14 15 20 12 15Z"/>',
 Crest:'<path d="M3 20Q14 18 11 9L5 5 13 6 9 2Q23 2 26 14L25 20Q13 15 3 20Z"/>',
 Fan:'<path d="M13 21Q-5 7 3 6Q6 5 9 9Q3 1 9 1Q14 2 14 9Q15 0 20 1Q24 3 20 10Q24 4 27 6Q33 10 16 21Z"/>',
 Ruff:'<path d="M4 4L10 7 15 3 21 7 26 4 24 11 28 13 21 15 20 20 15 17 10 20 9 15 2 13 6 11Z"/>',
 Spots:'<circle cx="7" cy="6" r="4"/><circle cx="19" cy="4" r="3"/><circle cx="12" cy="16" r="4"/><circle cx="24" cy="14" r="3"/>',
 Stripes:'<path d="M3 3L9 2 5 20ZM12 2H19L13 20ZM21 2H28L21 20Z"/>',
 Saddle:'<path d="M0 4Q12 0 28 4L26 11 21 9Q18 22 11 20L7 11 1 12Z"/>',
 Rosettes:'<g stroke="currentColor" fill="none" stroke-width="3.5"><circle cx="7" cy="7" r="4"/><circle cx="16" cy="16" r="3.5"/><circle cx="23" cy="6" r="3"/></g>'
};
function sample(key,name,i){
 if(key==='color')return `<i aria-hidden="true" class="studio-dot" style="--sample:${ACCENTS[i].hex||'var(--natural-accent)'}"></i>`;
 return `<svg width="30" height="22" viewBox="0 0 30 22" aria-hidden="true" fill="currentColor">${marks[name]||'<path d="M4 12Q16 -1 26 7Q17 8 20 18Q14 9 4 12Z"/>'}</svg>`;
}
export function studioTabs(){
 return `<nav class="studio-tabs" aria-label="Founder settings">${[['traits','Traits'],['body','Body'],['display','Display']].map(([id,label])=>
  `<button type="button" data-studio-tab="${id}" aria-pressed="${id==='traits'}">${label}</button>`).join('')}</nav>`;
}

export function bodyControls(prefix,displayTrait){
 const sliders=['neck','length','weight','femaleSize','maleSize'];
 const range=key=>`<label class="studio-range" for="${prefix}-range-${key}" data-studio-range="${key}">
   <span>${labels[key]}</span>
   <span class="range-track">
    <span>${ranges[key][0]}</span>
    <input type="range" aria-label="${labels[key]}" min="0" max="100" value="50" step="1" data-body-control="${key}" id="${prefix}-range-${key}">
    <span>${ranges[key][1]}</span>
   </span><b data-body-readout="${key}">50</b>
  </label>`;
 const choices=Object.entries(variants).map(([key,options])=>`
  <div class="studio-choices" role="group" aria-label="${labels[key]}">
   <label for="${prefix}-detail-${key}">${labels[key]}</label>
   <select id="${prefix}-detail-${key}" data-body-control="${key}">
    ${options.map((name,i)=>`<option value="${i}">${name}</option>`).join('')}
   </select>
   <div class="studio-samples">${options.map((name,i)=>
    `<button type="button" aria-pressed="false" data-body-choice="${key}" data-variant="${i}">${sample(key,name,i)}${name}</button>`).join('')}
   </div>
  </div>`).join('');
 return `<div data-studio-pane="body" hidden>
    <label class="studio-picker" for="${prefix}-measure">Measure
     <select id="${prefix}-measure" data-setup="measure-picker">${sliders.map(key=>`<option value="${key}">${labels[key]}</option>`).join('')}</select>
    </label>
    <div class="studio-ranges">${sliders.map(range).join('')}</div>
    <p class="studio-effect" data-setup="measure-effect" aria-live="polite"></p>
    <small>50 is standard. Both parents can pass on all five traits.</small>
   </div>
   <div data-studio-pane="display" hidden>
    ${choices}
    <label class="studio-brightness" for="${prefix}-signal">Display strength
     <select id="${prefix}-signal" data-setup="display-level">${displayTrait.names.map((name,i)=>`<option value="${i}">${name} · ${i} ${i===1?'point':'points'}</option>`).join('')}</select>
    </label>
    <p class="studio-effect">Both sexes show patterns. Male ornaments can attract mates and alert predators.</p>
   </div>`;
}
export function renderBodyControls(container,body,strength,accent){
 for(const select of container.querySelectorAll('[data-body-control]'))select.value=String(body[select.dataset.bodyControl]);
 for(const output of container.querySelectorAll('[data-body-readout]'))output.textContent=String(body[output.dataset.bodyReadout]);
 for(const button of container.querySelectorAll('[data-body-choice]')){
  button.setAttribute('aria-pressed',String(body[button.dataset.bodyChoice]===Number(button.dataset.variant)));
 }
 container.querySelector('[data-studio-pane="display"]').setAttribute('style','--natural-accent:'+accent);
 container.querySelector('[data-setup="display-level"]').value=String(strength);
}

export function focusMeasure(container,key){
 if(!quantitative.includes(key))return;
 container.querySelector('[data-setup="measure-picker"]').value=key;
 for(const label of container.querySelectorAll('[data-studio-range]'))label.setAttribute('data-selected',String(label.dataset.studioRange===key));
 container.querySelector('[data-setup="measure-effect"]').textContent=explanations[key];
}

const score=n=>String(Math.round(n*10)/10);
export function morphologyDNA(entity){
 const body=morphology(entity),growth=growthProfile(entity),nimble=entity.type==='nimble',male=entity.sex==='M';
 const details={
  neck:nimble?score(growth.neckLengthCm)+' cm':body.neck===50?'Typical':body.neck>50?'Longer':'Shorter',length:score(growth.bodyLengthCm)+' cm',
  weight:body.weight===50?'Standard':body.weight>50?'Heavier':'Lighter',
  maleSize:male?'Expressed':'Carried',femaleSize:male?'Carried':'Expressed'
 };
 const pairs=entity.bodyDNA;
 const keys=nimble?[...quantitative,...Object.keys(variants)]:quantitative;
 const rows=keys.map((key,i)=>{
  const pair=pairs?.[i]||[DEFAULT_BODY[key],DEFAULT_BODY[key]];
  const value=body[key];
  let expressed;
  if(i<quantitative.length)expressed=score(value)+' · '+details[key];
  else{
   const state=key==='pattern'?'':!male?' · carried':(entity.age??0)<maturityAge(entity.type)?' · at maturity':'';
   expressed=variants[key][value]+state;
  }
  return `<tr><td>${labels[key]}</td><td>${pair.map(score).join(' / ')}</td><td>${expressed}</td></tr>`;
 }).join('');
 return `<p><strong>Body proportions.</strong> In this model, each body trait averages two scores from 0 to 100. A score of 50 is typical. Actual length also depends on growth and body size.</p>
 ${nimble?`<p>Differences between females and males are called <strong>sexual dimorphism</strong>. A female can pass on a male size allele without expressing it.</p>
 <p>For ornaments, patterns and display colors, the numbers are labels. In this game, the higher-numbered allele determines the appearance.</p>`:''}
 <table class="guide-table form-genes"><thead><tr><th>Body trait</th><th>Alleles</th><th>Expression</th></tr></thead><tbody>${rows}</tbody></table>`;
}
