(() => {
  'use strict';

  const edge = '#142f48';
  function gradient(id, colors) {
    const stops = colors.map((color, i) =>
      `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`
    ).join('');
    return `<linearGradient id="${id}" x1="0" y1="0" x2="0.08" y2="1">${stops}</linearGradient>`;
  }

  function tail(id, forked) {
    const outline = forked
      ? 'M228 108C254 104 267 60 311 51Q304 80 267 122Q292 145 309 191C274 184 250 144 229 139Z'
      : 'M228 108C248 104 263 69 288 59Q330 119 288 185C260 175 254 146 228 139Z';
    const inset = forked
      ? 'M234 111C257 108 273 69 303 59Q289 90 260 122Q286 151 301 183C271 170 255 138 234 135Z'
      : 'M234 111C253 106 267 77 285 67Q320 121 285 176C267 167 254 138 234 135Z';
    const rays = forked
      ? 'M240 117Q266 102 294 68M240 121Q261 110 282 89M242 124Q257 124 270 143M240 128Q267 144 293 175'
      : 'M239 116Q267 101 284 73M242 119Q266 111 295 94M246 122H300M242 126Q267 132 295 150M240 128Q265 139 284 170';
    return `
      <path d="${outline}" fill="#ffcb63"/>
      <path d="${inset}" fill="url(#${id}fins)" stroke="#b9432a" stroke-width="1.5"/>
      <path d="${rays}" fill="none" stroke="#9c3724" stroke-width="2" opacity=".64"/>
      <path d="M230 110Q246 110 256 101Q247 124 257 144Q245 134 230 136Z" fill="#ff9c35" stroke="none"/>`;
  }

  function fins(id) {
    return `
      <g fill="url(#${id}fins)">
        <path d="M72 72Q82 43 91 36L92 43L108 25L108 33Q117 24 130 18L129 25Q140 19 155 16L152 23Q172 18 188 20L182 25Q210 21 233 33C214 41 198 52 205 65Q221 86 232 106Z"/>
        <path d="M151 183Q184 211 237 204Q214 186 225 166L237 139Z"/>
        <path d="M98 164Q109 202 146 223Q133 205 140 183Z"/>
      </g>
      <g fill="none" stroke="#a33325" stroke-width="1.8" opacity=".8">
        <path d="M90 63L94 44M103 59L109 34M116 60L130 26M131 60L152 24M150 61Q162 39 182 26M165 66Q181 42 203 35M183 76Q187 54 201 43M201 87Q202 77 207 70"/>
        <path d="M170 181L184 197M180 176Q190 193 204 200M197 168Q205 191 226 200M213 156Q211 170 219 184M110 174Q117 193 135 211M120 178L135 205"/>
      </g>
      <path d="M131 30Q172 18 215 30Q191 31 169 37Z" fill="#ffec9b" stroke="none" opacity=".7"/>`;
  }

  const flank = 'M11 125Q10 121 20 115C47 90 53 65 93 55C144 41 189 63 214 92Q230 108 246 106Q242 121 246 138Q229 136 209 159C184 189 132 208 85 180C58 165 48 149 21 138Q8 134 14 130Z';

  function tang(id, dominant) {
    const [gold, banded, forked] = dominant;
    const body = gold
      ? ['#da6d19', '#ffbe16', '#ffde38', '#ffbd38', '#fff2bc']
      : ['#3143a0', '#1777dd', '#15bafa', '#64dcfc', '#e6f9fc'];
    const shaded = gold ? '#ba4914' : '#203d92';
    const cheek = gold ? '#ffea76' : '#8bf4fb';
    const stripes = banded ? `
      <g fill="url(#${id}stripe)">
        <path d="M86 52Q111 78 95 125Q87 153 106 193L126 200C100 133 140 107 115 42Z"/>
        <path d="M140 42C170 92 126 132 151 203L174 200C156 143 200 110 166 45Z"/>
        <path d="M191 61C214 106 180 148 195 185L215 168C208 132 232 117 211 77Z"/>
      </g>` : '';
    return `
      <defs>
        ${gradient(id+'body',body)}
        ${gradient(id+'stripe',['#193151','#111f3c','#1e3455','#2b5b71'])}
        ${gradient(id+'fins',['#e34b39','#ff9550','#ffc444','#fa7135','#cf3732'])}
        <clipPath id="${id}flank"><path d="${flank}"/></clipPath>
        <pattern id="${id}scale" patternUnits="userSpaceOnUse" width="21" height="19">
          <path d="M0 0Q9 4.8 0 9.5M10.5 9.5Q19.5 14.3 10.5 19" stroke="#fffada" stroke-width="1.2" fill="none"/>
        </pattern>
      </defs>
      <g stroke="${edge}" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round">
        ${tail(id, forked)}
        ${fins(id)}
        <g clip-path="url(#${id}flank)" stroke="none">
          <path d="${flank}" fill="url(#${id}body)"/>
          <path d="M36 97Q69 37 131 42T236 105C174 62 116 50 36 97Z" fill="${shaded}" opacity=".37"/>
          ${stripes}
          <path d="M79 63Q151 39 220 95L211 149Q160 190 94 165Z" fill="url(#${id}scale)" opacity=".34"/>
          <path d="M33 140C99 170 113 199 196 160Q110 235 33 140Z" fill="#fffdd5" opacity=".72"/>
          <path d="M41 95Q78 45 147 57C107 56 95 74 41 95Z" fill="white" opacity=".39"/>
          <path d="M54 137C73 136 82 93 73 82Q93 99 84 128Q80 144 70 160Z" fill="${cheek}" opacity=".9"/>
        </g>
        <path d="${flank}" fill="none"/>
        <path d="M67 75C92 98 90 132 69 152Q93 134 89 110Q86 87 67 75Z" fill="${shaded}" stroke="none"/>
        <path d="M78 89Q98 128 66 154" fill="none" stroke-width="2.6"/>
        <path d="M37 119Q48 131 68 122Q52 135 37 119Z" fill="${cheek}" stroke="none"/>
        <path d="M14 130Q24 134 34 126" fill="none" stroke-width="2.8"/>
        <path d="M29 112L32 110" stroke-width="2.8"/>
        <circle cx="55" cy="103" r="15.4" fill="#ffea9e" stroke-width="2.7"/>
        <circle cx="55" cy="103" r="12.2" fill="#d99730" stroke-width="1.4"/>
        <circle cx="53" cy="102" r="9.7" fill="#0e203d" stroke="none"/>
        <circle cx="49.5" cy="97.5" r="3.9" fill="#fff" stroke="none"/>
        <circle cx="57" cy="106" r="1.6" fill="#d6ecfa" stroke="none"/>
        <path d="M97 133C110 140 130 129 157 130Q142 161 109 154Z" fill="#162944" opacity=".25" stroke="none"/>
        <path d="M92 122C110 114 135 129 158 124Q147 147 116 149Q97 147 92 133" fill="url(#${id}fins)" stroke-width="2.9"/>
        <path d="M101 125Q122 132 148 129M102 130Q122 139 138 136M102 135Q111 142 124 143" stroke="#ad4222" stroke-width="1.8" fill="none"/>
        <path d="M223 124Q232 119 241 121Q233 126 223 124Z" fill="#fffcdb" stroke-width="1.5"/>
      </g>`;
  }
  window.PortraitArtists ??= {};
  window.PortraitArtists.fish = tang;
})();
