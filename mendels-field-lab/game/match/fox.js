// Emberveil fox. One front-facing head and one seated skeleton for all trait combinations.
(() => {
  'use strict';
  window.PortraitArtists ??= {};
  window.PortraitArtists.fox = (id, [copper, twinTails, striped]) => {
    const ink = copper ? '#3c2731' : '#192f4d';
    const shade = copper ? '#a43c21' : '#355e96';
    const mid = copper ? '#e86620' : '#69a5da';
    const sun = copper ? '#ffb64e' : '#b5e8ff';
    const stripe = copper ? '#542739' : '#152c50';
    const toe = copper ? '#ae6f60' : '#7294b4';
    const cream = copper ? '#fff7d8' : '#f6fdff';
    const pearl = copper ? '#ebc299' : '#b9d8ed';
    const coat = copper ? ['#ffc562','#fb8227','#bc4224'] : ['#def8ff','#8acbf2','#396dac'];
    const guard = copper ? ['#854137','#442937','#281f2d'] : ['#4b6990','#283b5b','#132741'];
    const gradient = (name,colors,x=.28,y=1) =>
      '<linearGradient id="'+id+name+'" x1="0" y1="0" x2="'+x+'" y2="'+y+'">'+
      colors.map((color,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+color+'"/>').join('')+'</linearGradient>';
    const ref = name => 'url(#'+id+name+')';
    const path = (d,color,width=0) =>
      '<path d="'+d+'" fill="'+color+'" stroke="'+(width?ink:'none')+'" stroke-width="'+width+'"/>';
    const line = (d,color=ink,width=1.6) =>
      '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>';
    const dot = (x,y,r,fill) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
    const outline=3.2;
    const definitions='<defs>'+
      gradient('coat',coat)+gradient('head',coat,0,1)+gradient('tail',[sun,coat[1],shade],.21,.94)+
      gradient('boot',guard,0,1)+gradient('bib',['#fffef6',cream,pearl],0,1)+
      gradient('ear',['#f58d76','#8c4255','#452745'],0,1)+
      gradient('eye',['#813420','#eb8524','#ffe477'],0,1)+
      gradient('nose',['#4d394b','#19192d'],0,1)+'</defs>';

    // Both plumes emerge from behind the hip. Their contrasting tips stay separate at icon size.
    const highPlume = twinTails ?
      path('M191 178 C208 143 204 119 187 95 C167 66 158 48 170 11 Q182 28 203 35 Q219 40 228 54 L228 48 C250 69 251 114 235 145 Q222 174 202 191Z',ref('tail'),outline)+
      path('M170 15 Q182 30 202 36 Q217 41 225 54 Q205 48 194 56 L201 55 Q181 63 179 77 Q162 50 170 15Z',ref('bib'))+
      path('M232 64 Q249 97 227 130 Q235 110 231 97 L226 104 Q232 86 226 79 L235 86Z',shade)+
      path('M182 79 Q194 63 215 60 Q198 65 193 76 L202 69 L189 88Z',sun)+
      (striped?path('M184 88 Q198 56 237 66 L241 79 Q211 66 192 100Z M197 110 Q214 79 243 92 L243 106 Q219 91 202 126Z',stripe):'')+
      line('M172 29 Q173 43 178 48 M178 35 L184 43','#fffef2',2.5) : '';
    const lowPlume =
      path('M179 165 C202 163 221 157 229 134 Q237 111 251 99 L246 100 Q259 84 276 76 Q296 66 301 47 Q314 82 306 112 L312 107 Q310 128 298 144 L305 141 C292 170 272 188 248 196 Q216 210 185 197Z',ref('tail'),outline)+
      path('M222 169 Q261 164 277 137 L275 148 Q294 130 301 111 Q298 137 287 146 L297 143 Q274 183 236 187 Q247 183 250 176 Q231 183 217 180Z',shade)+
      path('M234 125 Q253 103 281 96 L278 90 Q293 79 300 52 Q313 83 303 114 L310 110 Q306 128 294 144 Q296 123 282 112 L284 121 Q269 108 256 111 L262 114 Q248 114 234 125Z',ref('bib'))+
      path('M239 118 Q253 94 276 87 Q261 94 255 105 L268 97 Q260 108 239 118Z',sun)+
      line('M299 68 Q290 87 278 94 M303 86 L300 103','#fffef7',2.6)+
      (striped ? path('M229 139 Q259 112 294 152 L285 165 Q268 125 224 147Z M215 156 Q253 134 272 180 L259 188 Q245 150 207 160Z',stripe):
        line('M235 134 Q247 125 260 125 M236 142 Q245 135 248 135',sun,2.3));
    const farLeg=
      path('M53 120 Q52 159 59 182 L58 201 Q44 206 45 215 Q45 221 56 221 L74 221 Q82 219 80 210 L84 144Z',ref('boot'),outline)+
      path('M54 130 L77 143 L79 178 L73 173 L71 181 L65 173 L60 180Z',shade)+
      line('M52 218 Q51 212 56 210 M62 219 Q61 213 65 211',toe,1.8);
    const body=
      path('M75 106 Q114 77 148 91 C176 97 211 104 222 138 Q237 184 207 207 Q196 214 169 213 Q138 204 119 196 Q87 186 71 155Z',ref('coat'),outline)+
      path('M98 118 Q133 163 175 169 L167 202 Q140 196 121 185Z',shade)+
      path('M114 155 Q130 169 155 177 L144 177 L153 186 Q135 181 121 173Z',pearl)+
      path('M126 91 Q153 93 177 101 L154 99 L166 106 Q146 100 135 102Z',sun)+
      (striped?path('M148 93 L160 96 Q149 112 150 135 Q140 115 148 93Z M170 98 L183 103 Q169 113 164 131 Q162 113 170 98Z',stripe):'');
    const haunch=
      path('M220 143 C204 109 161 112 149 141 Q136 170 164 191 L154 201 Q134 200 129 212 Q127 220 138 220 L178 220 Q217 211 224 177 Q229 160 220 143Z',ref('coat'))+
      path('M220 147 Q226 178 196 193 Q184 198 168 197 L176 192 Q152 188 148 165 Q151 183 168 190 L156 203 L161 218 L179 218 Q214 208 222 181 Q226 162 220 147Z',mid)+
      path('M154 201 Q161 200 169 204 L166 207 L175 208 Q166 212 166 220 L136 220 Q121 218 136 207 Q140 202 154 201Z',ref('boot'))+
      path('M152 147 Q161 122 186 124 Q167 128 162 144 L162 139Z',sun)+
      (striped?path('M214 129 Q184 119 163 148 Q188 130 221 145Z M223 158 Q199 142 171 164 Q197 154 224 174Z',stripe):'')+
      line('M165 125 C142 137 137 172 164 191 L154 201 Q134 200 129 212 Q127 220 138 220 L178 220 Q216 214 224 178 Q229 159 222 138',ink,outline)+
      line('M154 201 Q160 201 165 203 Q186 210 203 197',ink,1.8)+
      line('M136 217 Q135 212 140 210 M146 217 Q146 211 151 209',toe,1.7);
    const nearLeg=
      path('M92 143 Q97 165 98 201 Q84 206 84 218 Q84 226 95 226 L115 226 Q126 226 124 213 L125 181 Q134 165 131 143',ref('boot'),outline)+
      path('M93 143 L130 138 Q134 157 123 182 L119 176 L114 185 L107 177 L102 184 L97 178Z',ref('coat'))+
      line('M92 222 Q91 216 96 214 M103 223 Q102 217 107 215 M101 204 Q103 201 102 194',toe,1.8);
    const chest=
      path('M55 101 Q48 117 46 140 L55 135 L51 149 L61 145 Q66 161 77 168 L77 161 L89 175 L94 162 L101 168 Q105 154 117 147 L114 154 Q128 144 130 130 L137 133 L130 115 L133 103Z',ref('bib'),outline)+
      path('M53 113 Q59 129 74 136 L72 129 Q84 144 91 145 L90 139 Q114 139 127 118 L128 108Z',pearl)+
      path('M105 145 L116 135 L111 145 L122 139 L104 156Z M60 131 L67 146 L61 143Z',pearl);

    // Mirror the facial landmarks about x = 86. Highlights share one light source.
    const paired = part=>part+'<g transform="translate(172 0) scale(-1 1)">'+part+'</g>';
    const ears=paired(
      path('M38 75 C26 57 24 21 30 9 Q32 6 36 8 Q57 16 74 42Z',ref('boot'),outline)+
      path('M37 62 Q29 38 33 18 Q50 25 63 47Z',ref('ear'))+
      path('M38 59 L36 39 L43 45 L43 36 L54 48 L52 40 L61 48Z',pearl)+
      path('M33 13 Q46 17 59 32 L47 24 L50 29Z',sun)
    );
    const head=
      path('M86 35 C59 35 40 48 33 71 L21 79 L29 81 L15 93 L26 94 L21 101 Q41 102 57 113 Q86 141 115 113 Q131 102 151 101 L146 94 L157 93 L143 81 L151 79 L139 71 C132 48 113 35 86 35Z',ref('head'),outline)+
      paired(path('M33 79 Q45 52 67 47 L56 56 L64 55 Q44 62 33 79Z',sun)+
        path('M32 78 Q41 90 59 90 L53 86 Q69 89 77 98 L86 110 L86 125.55 Q73 125.5 57 111 Q42 101 25 100 L31 93 L20 92 L34 80Z',ref('bib'))+
        path('M26 97 L40 93 L36 97 Q50 98 65 110 Q55 105 44 103Z',pearl))+
      (striped?path('M78 37 Q86 36 94 37 L86 58Z M60 42 Q65 40 70 39 L76 56Z M112 42 Q107 40 102 39 L96 56Z',stripe)+
        paired(path('M35 71 L47 79 L27 78Z M28 85 L48 91 L20 92Z',stripe)):'');
    const eyes=paired(
      path('M45 71 Q59 62 71 74 Q74 80 71 86 L75 91 Q64 91 54 86 Q48 83 45 71Z',shade)+
      path('M44 69 L50 71 C59 65 73 70 72 81 Q71 91 59 89 Q49 88 47 76Z',ink,1.6)+
      path('M51 74 Q59 68 67 75 Q72 81 67 86 Q60 90 54 84 Q50 80 51 74Z',ref('eye'))+
      '<ellipse cx="61" cy="78.5" rx="6.25" ry="7.5" fill="#171926"/>'+
      line('M49 63 Q56 59 62 62',cream,3.2)
    )+[61,111].map(x=>dot(x-2.5,75.5,2.65,'#fff')+dot(x+2,81,1.15,'#ffe9b5')).join('');
    const muzzle=
      path('M79 118 Q86 114 93 118 L89 125.5 L83 125.5Z',pearl)+
      path('M86 76 Q84 92 71 96 C61 99 66 115 75 117 Q86 130 97 117 C106 115 111 99 101 96 Q88 92 86 76Z',ref('bib'))+
      path('M75 113 Q86 119 97 113 Q86 129 75 113Z',pearl)+
      line('M86 107 V112 M73 112 Q79 118 86 112 Q93 118 99 112',ink,2)+
      path('M77 102 C77 98 95 98 95 102 Q94 107 88 110 Q86 111 84 110 Q78 107 77 102Z',ref('nose'),1.6)+
      line('M81 102 Q83 101 86 101','#c6a7a2',1.8)+
      paired(dot(69,104,1.1,'#af8b81')+dot(73,107,1,'#af8b81')+dot(67,108,.9,'#af8b81'));
    return definitions+'<ellipse cx="161" cy="219" rx="131" ry="10" fill="#353146" opacity=".12"/>'+
      '<g stroke-linejoin="round" stroke-linecap="round">'+highPlume+lowPlume+farLeg+body+
      haunch+nearLeg+chest+ears+head+eyes+muzzle+'</g>';
  };
})();
