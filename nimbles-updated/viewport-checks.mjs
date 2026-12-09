import assert from 'node:assert/strict';

// Read-only browser QA helper. Pass this function to the supported browser DOM
// evaluator while opening each interface at the viewport size under review.
export function inspectVisibleInterface(doc, view) {
  const margin=2, problems=[];
  const width=view.innerWidth,height=view.innerHeight;
  const dialog=doc.querySelector('dialog[open]');
  const scope=dialog||(doc.querySelector('#habitatNavigation')?doc.body:doc.querySelector('#playfield'))||doc.body;
  const roster=scope.querySelector?.('#nimbleRoster');
  const identify=element=>element.id?'#'+element.id:element.getAttribute?.('aria-label')||String(element.textContent||element.tagName||'element').trim().slice(0,70);
  const visible=element=>element.getClientRects().length>0&&view.getComputedStyle(element).visibility!=='hidden';
  const all=[scope,...scope.querySelectorAll('*')].filter(visible);
  for(const element of all){
    const style=view.getComputedStyle(element);
    if(/^(auto|scroll)$/.test(style.overflowY)&&element.scrollHeight>element.clientHeight+margin)problems.push({kind:'scrolling',element:identify(element),axis:'vertical',excess:element.scrollHeight-element.clientHeight});
    if(element!==roster&&/^(auto|scroll)$/.test(style.overflowX)&&element.scrollWidth>element.clientWidth+margin)problems.push({kind:'scrolling',element:identify(element),axis:'horizontal',excess:element.scrollWidth-element.clientWidth});
  }
  const targets=[...scope.querySelectorAll('button,input,select,textarea,summary,canvas,p,h1,h2,h3,h4,legend,li,td,th')];
  if(roster)targets.push(roster);
  for(const element of targets){
    if(!visible(element)||element.type==='hidden')continue;
    const rect=element.getBoundingClientRect(),label=identify(element);
    // Portraits beyond either end of the roster become visible by swiping or
    // using its arrows. The scrollport itself must fit in every dimension.
    const rosterItem=element!==roster&&roster?.contains(element);
    if((!rosterItem&&(rect.left < -margin||rect.right>width+margin))||rect.top < -margin||rect.bottom>height+margin)problems.push({kind:'outside viewport',element:label,bounds:{left:rect.left,top:rect.top,right:rect.right,bottom:rect.bottom}});
    let ancestor=element.parentElement;
    while(ancestor&&ancestor!==doc.body){
      const style=view.getComputedStyle(ancestor),frame=ancestor.getBoundingClientRect();
      const clippedY=/^(auto|scroll|hidden|clip)$/.test(style.overflowY)&&ancestor.clientHeight>0&&(rect.top<frame.top-margin||rect.bottom>frame.bottom+margin);
      const outsideRoster=rosterItem&&(ancestor===roster||ancestor.contains?.(roster));
      const clippedX=!outsideRoster&&/^(auto|scroll|hidden|clip)$/.test(style.overflowX)&&ancestor.clientWidth>0&&(rect.left<frame.left-margin||rect.right>frame.right+margin);
      if(clippedY||clippedX){problems.push({kind:'clipped content',element:label,by:identify(ancestor),axis:clippedY?'vertical':'horizontal'});break;}
      if(ancestor===scope)break;
      ancestor=ancestor.parentElement;
    }
  }
  return {width,height,scope:identify(scope),checked:targets.length,problems};
}

// Test the diagnostic rather than pretending source inspection proves layout.
function fixture({overflow='hidden',childBottom=300,scrollHeight=400,hidden=false,horizontal=false,roster=false}={}){
  const body={};
  const frame={id:'panelDialog',tagName:'DIALOG',textContent:'',clientHeight:400,clientWidth:600,scrollHeight,scrollWidth:600,parentElement:body,style:{overflowY:overflow,overflowX:'hidden',visibility:'visible'},getClientRects(){return[1];},getBoundingClientRect(){return{left:10,top:10,right:610,bottom:410};},querySelectorAll(selector){return selector==='*'?[child]:[child];}};
  const child={id:'next',tagName:'BUTTON',textContent:'Next',clientHeight:40,clientWidth:80,scrollHeight:40,scrollWidth:80,parentElement:frame,style:{overflowY:'visible',overflowX:'visible',visibility:'visible'},getClientRects(){return hidden?[]:[1];},getBoundingClientRect(){return{left:20,top:childBottom-40,right:100,bottom:childBottom};}};
  if(horizontal){
    frame.style.overflowX='auto';
    frame.scrollWidth=1900;
    child.getBoundingClientRect=()=>({left:1300,right:1380,top:childBottom-40,bottom:childBottom});
  }
  if(roster){
    frame.id='nimbleRoster';
    frame.querySelector=selector=>selector==='#nimbleRoster'?frame:null;
    frame.contains=element=>element===child;
  }
  const doc={body,querySelector(selector){return selector==='dialog[open]'?frame:null;}};
  const view={innerWidth:1280,innerHeight:720,getComputedStyle(element){return element.style;}};
  return inspectVisibleInterface(doc,view);
}
assert.deepEqual(fixture().problems,[],'Fitting pages pass.');
assert(fixture({overflow:'auto',scrollHeight:700}).problems.some(p=>p.kind==='scrolling'),'Internal scrolling is detected.');
assert(fixture({childBottom:500}).problems.some(p=>p.kind==='clipped content'),'Overflow hidden cannot conceal missing content.');
assert(fixture({childBottom:800}).problems.some(p=>p.kind==='outside viewport'),'Offscreen controls are detected.');
assert.deepEqual(fixture({childBottom:800,hidden:true}).problems,[],'Hidden pages are ignored.');
assert.deepEqual(fixture({horizontal:true,roster:true}).problems,[],'Roster portraits can be reached by horizontal scrolling.');
assert(fixture({horizontal:true,roster:true,childBottom:800}).problems.some(p=>p.axis==='vertical'),'Roster portraits still fit vertically.');
assert(fixture({horizontal:true}).problems.some(p=>p.axis==='horizontal'),'Other horizontal overflow is still reported.');
console.log('Viewport diagnostic checks passed: fitting, scrollable, clipped, offscreen, and hidden-page fixtures.');
