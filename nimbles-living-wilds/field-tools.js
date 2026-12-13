// Hand-drawn icons for the habitat. Keep these as SVG so they stay sharp at
// classroom projector scale and work without emoji fonts or another request.
import {icon} from './start-menu.js?v=20261203pages';
const pictures={
 rally:'<ellipse cx="17" cy="42" rx="12" ry="3" fill="#112745" opacity=".42"/><path d="M16 42 10 6" stroke="#fff1b3" stroke-width="4"/><path fill="#ed4047" d="M10 7q10-7 19 1 7 5 15 0l-4 10 5 7q-9 6-19 0-5-5-13 1z"/><path d="M14 8q5-3 12 1t13 3" stroke="#ff9b77"/><path fill="#fff6ba" stroke="none" d="m26 10 2 4 5 1-4 3 1 5-5-3-4 2 1-5-3-4 5 1z"/><circle cx="10" cy="5" r="3" fill="#ffdf5f"/>',
 pair:'<path fill="#ffc554" d="M26 15c-8-19-35-5-13 15l13 11 12-13C53 9 34 3 26 15Z"/><path fill="#fe5960" d="M19 18C8 4-5 20 9 32l10 9 12-11C44 16 26 6 19 18Z"/><path d="M7 23q1-6 6-5M29 16q3-6 7-5" stroke="#fff1cf" stroke-width="3"/>',
 tree:'<path fill="#dc9b64" d="m15 43 6-9-9-13 10 6 1-13 5 13 10-7-9 13 5 10z"/><path d="M19 23C9 34-3 18 9 13c-1-7 7-11 12-7 8-9 20 1 17 9 11 3 5 19-6 14l-6-6-3 5z" fill="#63cd79"/><path d="M10 18q9 0 8-9m9-2 3 4" stroke="#e2f38b" stroke-width="4"/><circle cx="24" cy="19" r="5" fill="#ffcc42"/><circle cx="10" cy="26" r="6" fill="#ff8868"/><circle cx="39" cy="25" r="6" fill="#6dd3ff"/>',
 leaf:'<circle cx="30" cy="13" r="10" fill="#ffce50"/><path d="M4 37 21 9l10 19 5-7 10 16Z" fill="#609ac6"/><path d="m12 24 9-15 8 15-6-3-3 4-3-4Z" fill="#fff5df"/><path fill="#92d971" d="M3 32q27-8 42 5l-3 5H6Z"/><path fill="#41aa65" d="M14 43q4-19 30-12l-2 11Z"/><path d="m6 37 8-1" stroke="#fff1a1" stroke-width="3"/>',
 cell:'<path d="M21 6q19-4 22 14t-18 22Q1 48 5 22 6 9 21 6Z" fill="#6ccfe8"/><path d="M11 20q0-7 10-10" stroke="#d6ffff" stroke-width="4"/><circle cx="25" cy="24" r="10" fill="#9b78de"/><circle cx="28" cy="21" r="4" fill="#ffb5d9"/><circle cx="11" cy="29" r="3" fill="#ffb74e"/><circle cx="33" cy="10" r="3" fill="#ffb74e"/><path d="M16 36q4 4 9 1" stroke="#fff59b" stroke-width="3"/>',
 atlas:'<path d="M3 9q13-3 21 3 8-6 21-3v33q-10-4-21 2-11-6-21-2Z" fill="#e24c43"/><path d="M6 6q10-2 18 4 8-6 18-4v31q-12-2-18 3-6-5-18-3Z" fill="#fff0ba"/><path d="M24 10v28M11 15l8 2m-8 5 8 2m-8 5 8 2" stroke="#ab774b"/><path d="M30 29q-5-10 9-15 1 11-9 15Z" fill="#76bd60"/>',
 compass:'<circle cx="24" cy="24" r="21" fill="#e89d24"/><circle cx="24" cy="24" r="17" fill="#173758" stroke="#ffe781" stroke-width="4"/><path d="M10 24h28M24 10v28" stroke="#84abd0"/><path d="m34 10-5 18-15 10 5-18Z" fill="#fff6d2"/><path d="m34 10-5 18-10-8Z" fill="#ff5557"/><circle cx="24" cy="24" r="3" fill="#ffdd61"/>',
 dna:'<g transform="rotate(40 24 24)"><path d="M14 4C14 26 34 22 34 44M34 4C34 26 14 22 14 44" stroke="#143351" stroke-width="5"/><path d="M17 8h14M19 16h10M19 32h10M17 40h14" stroke="#143351" stroke-width="3"/></g>',
 sun:'<g stroke="#ffcc40" stroke-width="4"><path d="M24 3v4m0 34v4M3 24h4m34 0h4M9 9l3 3m24 24 3 3M9 39l3-3m24-24 3-3"/><circle cx="24" cy="24" r="11" fill="#ffe775"/></g><path d="M18 22q2-5 6-5" stroke="white" stroke-width="3"/>'
};
const glyphs={
 menu:'M4 6h16M4 12h16M4 18h16', fit:'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6M9 12h6',
 map:'M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3zM8 3v15m8-12v15',
 aim:'M12 2v5m0 10v5m10-10h-5M7 12H2m2 0a8 8 0 1 1 16 0 8 8 0 0 1-16 0Z',
 bell:'M10 20q2 3 4 0M3 17h18l-2-3V9a7 7 0 1 0-14 0v5zM12 2V1',
 pause:'M8 5v14m8-14v14'
};
const pic=id=>'<svg viewBox="0 0 48 48" class="wild-art" stroke="#142d4c" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+pictures[id]+'</svg>';
export const glyph=id=>glyphs[id]?'<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="'+(id==='pause'?4:2.2)+'" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+glyphs[id]+'"/></svg>':icon(id);
export function paintTools(){
 for(const button of document.querySelectorAll('[data-art]'))button.insertAdjacentHTML('afterbegin',pic(button.dataset.art));
 for(const button of document.querySelectorAll('[data-glyph]'))button.insertAdjacentHTML('afterbegin',glyph(button.dataset.glyph));
 document.getElementById('seasonIcon').innerHTML=pic('sun');
}
