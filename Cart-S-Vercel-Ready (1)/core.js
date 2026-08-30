/* ============================================================
   CART-S — Unified Core Engine (Catalog, Storage, Chrome, Auth, 3D Engine, Redirections)
   Persistence: window.storage / localStorage fallback
     shared   'carts:custom_products' -> Dynamic catalog synced with Admin
     shared   'carts:orders'          -> Customer orders synced with Admin
     shared   'carts:reviews:<id>'    -> Product reviews
     shared   'carts:users'           -> Registered user accounts
     personal 'carts:user_session'    -> Active logged-in user
     personal 'carts:cart'            -> Shopping cart items
     personal 'carts:wishlist'        -> Wishlist product IDs
   ============================================================ */

/* ---------------- unified storage helper ---------------- */
const Storage = {
  async get(key, isShared) {
    try {
      if (window.storage && typeof window.storage.get === 'function') {
        const res = await window.storage.get(key, !!isShared);
        if (res && res.value !== undefined) return JSON.parse(res.value);
      }
    } catch(e) {}
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : null;
    } catch(e) { return null; }
  },
  async set(key, val, isShared) {
    const s = JSON.stringify(val);
    try {
      if (window.storage && typeof window.storage.set === 'function') {
        await window.storage.set(key, s, !!isShared);
      }
    } catch(e) {}
    try { localStorage.setItem(key, s); } catch(e) {}
  }
};

/* ---------------- icon set ---------------- */
const ICONS = {
  search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  heart:'<path d="M12 21s-7.5-4.6-10-9.2C.4 8.1 2.3 4.5 6 4.1c2.2-.2 3.9 1 6 3.4 2.1-2.4 3.8-3.6 6-3.4 3.7.4 5.6 4 4 7.7C19.5 16.4 12 21 12 21z"/>',
  bag:'<path d="M6 8h12l-1.2 12.2a1 1 0 01-1 .8H8.2a1 1 0 01-1-.8L6 8z"/><path d="M9 8V6a3 3 0 016 0v2"/>',
  pin:'<path d="M12 21s7-6.6 7-12a7 7 0 00-14 0c0 5.4 7 12 7 12z"/><circle cx="12" cy="9" r="2.4"/>',
  truck:'<rect x="1" y="7" width="14" height="10"/><path d="M15 10h4l3 3v4h-7z"/><circle cx="6" cy="19" r="1.6"/><circle cx="18" cy="19" r="1.6"/>',
  user:'<path d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
  close:'<path d="M18 6 6 18"/><path d="M6 6l12 12"/>',
  chevron:'<path d="M9 6l6 6-6 6"/>',
  arrow:'<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
  plus:'<path d="M12 5v14"/><path d="M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  check:'<path d="M5 13l4 4L19 7"/>',
  shield:'<path d="M12 3l8 3v6c0 5-3.4 8.4-8 9-4.6-.6-8-4-8-9V6l8-3Z"/>',
  card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  cash:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
  upi:'<path d="M4 4l8 16 8-16"/><path d="M8 4l4 12 4-12"/>',
  box:'<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
  bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
  refresh:'<path d="M21 12a9 9 0 11-3-6.7"/><path d="M21 3v6h-6"/>',
  filter:'<path d="M4 6h16M7 12h10M10 18h4"/>',
  empty:'<path d="M3 3h18v13H8l-5 5V3z"/>',
  edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z"/>',
  trash:'<path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6"/>',
  rotate:'<path d="M21.5 2v6h-6M21.34 15.57a10 10 0 11-.57-8.38l.67-.79"/>',
  sparkle:'<path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/>',
  logout:'<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>',
  lock:'<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>',
  admin:'<path d="M12 15a3 3 0 100-6 3 3 0 000 6z"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/>'
};
function icon(name, cls){ return `<svg class="${cls||''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]||''}</svg>`; }

/* ================= VOLUMETRIC 3D RENDERER & MULTI-LAYER ENGINE ================= */

function shoeArt(main, sole, angle = 0, zoom = 1, theme = 'studio'){
  const rad = (angle * Math.PI) / 180;
  const sin = Math.sin(rad);
  const cos = Math.cos(rad);
  
  const flip = (angle > 90 && angle < 270) ? -1 : 1;
  const perspectiveScaleX = Math.abs(cos) * 0.4 + 0.6;
  const perspectiveSkewY = sin * 8;
  
  const lightVecX = -0.5, lightVecY = -0.8;
  const dotProduct = (cos * lightVecX - sin * lightVecY);
  const highlightIntensity = Math.max(0.15, 0.45 + 0.55 * dotProduct);
  const shadowIntensity = Math.max(0.35, 1 - 0.35 * Math.abs(sin));
  
  const uid = hashCode(main + sole + Math.round(angle) + theme);

  const shadowRx = 100 * (0.65 + 0.35 * Math.abs(cos));
  const shadowRy = 16 * (0.8 + 0.2 * Math.abs(sin));
  const shadowOffset = sin * 12;

  return `
  <div class="volumetric-3d-stage" style="transform: scale(${zoom});">
    <svg class="art-svg volumetric-svg" viewBox="0 0 340 210" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="vMain_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${main}" stop-opacity="${Math.min(1.2, 1 + highlightIntensity * 0.3)}"/>
          <stop offset="45%" stop-color="${main}" stop-opacity="${0.95 * shadowIntensity}"/>
          <stop offset="100%" stop-color="${main}" stop-opacity="${0.6 * shadowIntensity}"/>
        </linearGradient>

        <linearGradient id="vMidsole_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${sole}" stop-opacity="${Math.min(1, 0.9 + 0.2 * highlightIntensity)}"/>
          <stop offset="70%" stop-color="${sole}" stop-opacity="${0.75 * shadowIntensity}"/>
          <stop offset="100%" stop-color="#0B0D14" stop-opacity="0.4"/>
        </linearGradient>

        <linearGradient id="vSheen_${uid}" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="${0.65 * highlightIntensity}"/>
          <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.35"/>
        </linearGradient>

        <radialGradient id="vSocket_${uid}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#07090F" stop-opacity="0.98"/>
          <stop offset="75%" stop-color="#141824" stop-opacity="0.8"/>
          <stop offset="100%" stop-color="${main}" stop-opacity="0.4"/>
        </radialGradient>

        <radialGradient id="vFloorShadow_${uid}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="rgba(12,16,28,0.42)"/>
          <stop offset="60%" stop-color="rgba(12,16,28,0.18)"/>
          <stop offset="100%" stop-color="rgba(12,16,28,0)"/>
        </radialGradient>

        <filter id="vFilterDrop_${uid}" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="18" stdDeviation="14" flood-color="rgba(14,18,30,0.32)"/>
          <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="rgba(14,18,30,0.18)"/>
        </filter>

        <pattern id="vMeshPat_${uid}" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="0.9" fill="rgba(0,0,0,0.12)"/>
        </pattern>
      </defs>

      <g class="v-layer-floor">
        <ellipse cx="${170 + shadowOffset}" cy="180" rx="${shadowRx}" ry="${shadowRy}" fill="url(#vFloorShadow_${uid})" style="transform: skewX(${-sin * 8}deg); transform-origin: center;"/>
        <ellipse cx="${170 + shadowOffset * 0.7}" cy="180" rx="${shadowRx * 0.55}" ry="${shadowRy * 0.6}" fill="rgba(10,14,24,0.35)"/>
      </g>

      <g class="v-layer-shoe" filter="url(#vFilterDrop_${uid})" style="transform: scaleX(${flip * perspectiveScaleX}) skewY(${perspectiveSkewY * 0.15}deg); transform-origin: 170px 145px; transition: transform 0.08s ease-out;">
        <path d="M48 156 C70 165 125 167 168 158 C200 152 252 156 294 151 C302 150 308 145 304 138 C300 134 288 133 274 134 C236 137 182 134 148 140 C102 147 62 144 44 143 C38 143 34 147 38 153 Z" fill="${sole}" stroke="rgba(0,0,0,0.18)" stroke-width="1.5"/>
        <path d="M50 155 C112 165 220 162 298 149" stroke="rgba(0,0,0,0.25)" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path d="M70 157 L78 151 M115 160 L123 154 M168 157 L176 151 M222 155 L230 149 M268 152 L276 146" stroke="rgba(255,255,255,0.4)" stroke-width="2"/>

        <path d="M44 143 C70 149 112 149 156 141 C194 134 244 137 282 134 C294 133 304 134 308 138 C312 129 306 120 290 117 C258 109 204 114 165 118 C116 125 66 121 48 128 C38 131 36 137 44 143 Z" fill="url(#vMidsole_${uid})"/>
        <path d="M58 131 C112 136 200 127 288 122" stroke="rgba(255,255,255,0.6)" stroke-width="2.2" fill="none"/>

        <path d="M48 128 C55 113 72 100 94 92 C120 81 142 68 164 49 C175 39 188 36 204 38 C215 40 222 47 224 58 C228 75 239 86 256 90 C276 95 294 99 304 108 C312 114 308 123 290 120 C258 112 204 117 165 121 C116 128 66 124 48 128 Z" fill="url(#vMain_${uid})"/>
        
        <path d="M58 126 C68 111 90 98 112 92 C134 86 156 79 178 64 C183 81 194 96 216 102 C248 111 276 113 290 118 C260 111 206 116 168 120 C118 127 74 123 58 126 Z" fill="url(#vMeshPat_${uid})"/>

        <path d="M48 128 C39 123 41 110 56 102 C72 93 94 87 114 85 C92 96 72 110 61 126 Z" fill="url(#vSheen_${uid})" opacity="0.85"/>

        <ellipse cx="200" cy="48" rx="26" ry="13" fill="url(#vSocket_${uid})" style="transform: rotate(-12deg); transform-origin: 200px 48px;"/>
        <path d="M176 46 C182 38 198 36 213 39 C224 41 228 49 226 57 C220 66 204 70 189 66 C178 62 173 53 176 46 Z" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="3.5"/>

        <g class="v-laces" filter="drop-shadow(0 4px 5px rgba(0,0,0,0.38))">
          <path d="M138 86 C149 80 165 77 176 80" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none"/>
          <path d="M152 75 C163 69 179 66 190 69" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none"/>
          <path d="M165 63 C176 56 192 54 203 56" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none"/>
          <path d="M142 82 L184 72 M156 71 L198 60" stroke="rgba(0,0,0,0.2)" stroke-width="2.2" stroke-linecap="round"/>
        </g>

        <path d="M108 114 C145 101 190 86 244 93 C266 95 286 104 300 112 C278 106 256 101 234 101 C178 101 134 116 108 114 Z" fill="${sole}" opacity="0.95" filter="drop-shadow(0 3px 6px rgba(0,0,0,0.32))"/>
        <path d="M124 110 C168 99 212 91 256 95" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" fill="none" opacity="0.85"/>

        <path d="M266 93 C284 98 301 104 308 115 C310 121 303 124 292 121 C284 110 273 102 266 93 Z" fill="rgba(0,0,0,0.25)"/>
        <path d="M224 57 C235 51 242 55 240 66" stroke="${sole}" stroke-width="4.5" stroke-linecap="round" fill="none"/>

        <path d="M94 92 C120 81 142 68 164 49 C175 39 188 36 204 38" stroke="rgba(255,255,255,${0.7 * highlightIntensity})" stroke-width="3" stroke-linecap="round" fill="none"/>
      </g>
    </svg>
  </div>`;
}

function tshirtArt(main, angle = 0, zoom = 1){
  const rad = (angle * Math.PI) / 180;
  const sin = Math.sin(rad);
  const cos = Math.cos(rad);
  const scaleX = Math.abs(cos) * 0.4 + 0.6;
  const flip = (angle > 90 && angle < 270) ? -1 : 1;
  const light = 0.5 + 0.5 * Math.cos(rad - 0.5);
  const uid = hashCode(main + Math.round(angle));

  return `
  <div class="volumetric-3d-stage" style="transform: scale(${zoom});">
    <svg class="art-svg volumetric-svg" viewBox="0 0 320 250" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="vTee_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${main}" stop-opacity="${1 + light * 0.25}"/>
          <stop offset="50%" stop-color="${main}" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="${main}" stop-opacity="0.6"/>
        </linearGradient>
        <radialGradient id="vTeeCollar_${uid}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#080B12" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="${main}" stop-opacity="0.5"/>
        </radialGradient>
        <filter id="vTeeShadow_${uid}">
          <feDropShadow dx="0" dy="18" stdDeviation="15" flood-color="rgba(14,18,30,0.28)"/>
        </filter>
      </defs>

      <ellipse cx="160" cy="236" rx="${80 * scaleX}" ry="12" fill="rgba(12,16,28,0.22)"/>

      <g filter="url(#vTeeShadow_${uid})" style="transform: scaleX(${flip * scaleX}); transform-origin: 160px 125px; transition: transform 0.08s ease-out;">
        <path d="M112 30 L64 60 L32 108 L64 128 L76 114 L76 226 L244 226 L244 114 L256 128 L288 108 L256 60 L208 30 C200 48 184 56 160 56 C136 56 120 48 112 30 Z" fill="url(#vTee_${uid})"/>
        <ellipse cx="160" cy="36" rx="46" ry="15" fill="url(#vTeeCollar_${uid})"/>
        <path d="M112 30 C120 48 136 56 160 56 C184 56 200 48 208 30" stroke="rgba(255,255,255,0.75)" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <path d="M76 114 C96 150 106 190 102 226 M244 114 C224 150 214 190 218 226" stroke="rgba(0,0,0,0.14)" stroke-width="3.5" fill="none"/>
        <path d="M128 76 C138 128 133 178 128 226 M192 76 C182 128 187 178 192 226" stroke="rgba(255,255,255,0.24)" stroke-width="2.8" fill="none"/>
        <path d="M76 222 L244 222" stroke="rgba(0,0,0,0.22)" stroke-width="2" stroke-dasharray="4,3"/>
      </g>
    </svg>
  </div>`;
}

function bagArt(main, angle = 0, zoom = 1){
  const rad = (angle * Math.PI) / 180;
  const sin = Math.sin(rad);
  const cos = Math.cos(rad);
  const scaleX = Math.abs(cos) * 0.4 + 0.6;
  const flip = (angle > 90 && angle < 270) ? -1 : 1;
  const light = 0.5 + 0.5 * Math.cos(rad - 0.6);
  const uid = hashCode(main + Math.round(angle));

  return `
  <div class="volumetric-3d-stage" style="transform: scale(${zoom});">
    <svg class="art-svg volumetric-svg" viewBox="0 0 320 260" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="vBag_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${main}" stop-opacity="${1 + light * 0.3}"/>
          <stop offset="60%" stop-color="${main}" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="${main}" stop-opacity="0.6"/>
        </linearGradient>
        <filter id="vBagShadow_${uid}">
          <feDropShadow dx="0" dy="18" stdDeviation="15" flood-color="rgba(14,18,30,0.28)"/>
        </filter>
      </defs>

      <ellipse cx="160" cy="245" rx="${75 * scaleX}" ry="13" fill="rgba(12,16,28,0.25)"/>

      <g filter="url(#vBagShadow_${uid})" style="transform: scaleX(${flip * scaleX}); transform-origin: 160px 135px; transition: transform 0.08s ease-out;">
        <path d="M118 86 C118 34 202 34 202 86" fill="none" stroke="${main}" stroke-width="15" stroke-linecap="round"/>
        <path d="M118 86 C118 34 202 34 202 86" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="4.5" stroke-linecap="round"/>
        <rect x="65" y="86" width="190" height="152" rx="30" fill="url(#vBag_${uid})"/>
        <rect x="85" y="142" width="150" height="80" rx="18" fill="rgba(0,0,0,0.2)"/>
        <rect x="85" y="142" width="150" height="22" rx="6" fill="rgba(255,255,255,0.28)"/>
        <path d="M90 142 L230 142" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="160" cy="190" r="6.5" fill="#FFFFFF" opacity="0.95"/>
        <path d="M80 96 C54 150 54 200 75 228 M240 96 C266 150 266 200 245 228" stroke="rgba(0,0,0,0.32)" stroke-width="9" stroke-linecap="round" fill="none"/>
      </g>
    </svg>
  </div>`;
}

function artFor(p, angle = 0, zoom = 1, theme = 'studio'){
  if(!p) return '';
  if(p.image){
    const f = p.imageFilters || {};
    const t = p.imageTransform || {};
    const filterStr = `brightness(${f.brightness??100}%) contrast(${f.contrast??100}%) saturate(${f.saturate??100}%)`;
    const flip = (angle > 90 && angle < 270) ? -1 : 1;
    const rad = (angle * Math.PI) / 180;
    const skewX = Math.sin(rad) * 12;
    const scaleX = Math.abs(Math.cos(rad)) * 0.35 + 0.65;
    const rot = (t.rotate || 0);
    const userScale = (t.scale || 1) * zoom;
    const isFlipped = t.flipH ? -1 : 1;
    
    return `<div class="uploaded-art-wrap volumetric-uploaded" style="width:100%;height:100%;min-height:220px;display:flex;align-items:center;justify-content:center;perspective:1000px;overflow:hidden;">
      <img src="${p.image}" class="art-img volumetric-photo" alt="${escapeHtml(p.name)}" style="max-width:92%;max-height:90%;object-fit:contain;filter:${filterStr} drop-shadow(0 20px 30px rgba(18,20,28,0.25));transform:scaleX(${flip * scaleX * isFlipped}) skewY(${skewX * 0.15}deg) rotate(${rot}deg) scale(${userScale});transition:transform 0.08s ease-out;">
    </div>`;
  }
  if(p.type === 'shoe') return shoeArt(p.color, p.sole || '#FFFFFF', angle, zoom, theme);
  if(p.type === 'tshirt') return tshirtArt(p.color, angle, zoom);
  return bagArt(p.color, angle, zoom);
}

/* ---------------- catalog (default seed + dynamic storage) ---------------- */
const DEFAULT_PRODUCTS = [
  {id:'p1', name:"Anon Blk-Silver Men's Walking Shoes", cat:'men', type:'shoe', color:'#20242E', sole:'#B9C2D0', price:2499, mrp:3499, tags:['sale','trending'], sizes:['6','7','8','9','10','11'], rating:4.3, desc:"A lightweight everyday walking shoe with a breathable knit upper and a cushioned sole built for long days on your feet."},
  {id:'p2', name:'Stride Pro Runner', cat:'men', type:'shoe', color:'#1B2A52', sole:'#E0752F', price:3299, mrp:3299, tags:['new'], sizes:['6','7','8','9','10','11'], rating:4.5, desc:'Responsive foam midsole and a grippy outsole designed for tempo runs and daily training miles.'},
  {id:'p3', name:'Vortex Trail Grip', cat:'men', type:'shoe', color:'#4C5A3B', sole:'#20242E', price:2899, mrp:3599, tags:['sale'], sizes:['7','8','9','10','11'], rating:4.1, desc:'An aggressive lug outsole and reinforced toe cap keep you steady on loose and uneven trails.'},
  {id:'p4', name:'Élan Aria Flats', cat:'women', type:'shoe', color:'#E8B4C0', sole:'#FFFFFF', price:1999, mrp:2499, tags:['sale','elan'], sizes:['4','5','6','7','8'], rating:4.4, desc:'A soft, structured flat from the Élan line — dressed up enough for the office, comfortable enough for the commute.'},
  {id:'p5', name:'Élan Breeze Sneakers', cat:'women', type:'shoe', color:'#C9B6E4', sole:'#FFFFFF', price:2299, mrp:2299, tags:['new','elan'], sizes:['4','5','6','7','8'], rating:4.6, desc:'A breathable mesh sneaker with a barely-there feel, part of the Élan collection made for women, by design.'},
  {id:'p6', name:"Glide Knit Women's Sneakers", cat:'women', type:'shoe', color:'#2F8F8A', sole:'#FFFFFF', price:2599, mrp:3299, tags:['sale','trending'], sizes:['4','5','6','7','8'], rating:4.2, desc:'A sock-like knit fit with a plush footbed — our best-reviewed everyday sneaker this season.'},
  {id:'p7', name:'Nova Kids Sport Shoes', cat:'kids', type:'shoe', color:'#C0392B', sole:'#F1C40F', price:1499, mrp:1899, tags:['sale'], sizes:['10','11','12','13','1','2'], rating:4.0, desc:'Hook-and-loop straps mean no more tying laces at drop-off, with a durable sole built for the playground.'},
  {id:'p8', name:'Bounce Kids Trainers', cat:'kids', type:'shoe', color:'#2E6FE0', sole:'#4CAF50', price:1699, mrp:1699, tags:['new'], sizes:['10','11','12','13','1','2'], rating:4.3, desc:'Extra cushioning underfoot for active kids who are always mid-sprint.'},
  {id:'p9', name:'Studio Flux Limited', cat:'men', type:'shoe', color:'#14161C', sole:'#C9A227', tags:['sale','trending','studio'], price:4999, mrp:5999, sizes:['7','8','9','10','11'], rating:4.7, desc:'A limited Sneaker Studio drop — premium leather panelling with a gold-foil heel tab.'},
  {id:'p10', name:'Studio Air Zero', cat:'women', type:'shoe', color:'#F4F6FB', sole:'#1868D9', tags:['new','studio'], price:4599, mrp:4599, sizes:['4','5','6','7','8'], rating:4.6, desc:'Our cleanest Sneaker Studio silhouette yet — visible air-cushioning in a crisp white colourway.'},
  {id:'p11', name:'Everyday Crew Tee', cat:'apparel', type:'tshirt', color:'#8B94A5', tags:['sale'], price:799, mrp:999, sizes:['S','M','L','XL'], rating:4.0, desc:'A heavyweight cotton tee that keeps its shape wash after wash.'},
  {id:'p12', name:'Élan Yoga Tee', cat:'apparel', type:'tshirt', color:'#8FD9C4', tags:['new','elan'], price:899, mrp:899, sizes:['S','M','L','XL'], rating:4.5, desc:'Four-way stretch fabric from the Élan activewear line, built to move with you.'},
  {id:'p13', name:'Commute Rolltop Backpack', cat:'accessories', type:'bag', color:'#20242E', tags:['trending'], price:2199, mrp:2999, sizes:['One Size'], rating:4.4, desc:'Water-resistant rolltop with a padded 15-inch laptop sleeve and quick-access side zip.'},
  {id:'p14', name:'Swift Running Cap', cat:'accessories', type:'bag', color:'#1868D9', tags:['new'], price:599, mrp:799, sizes:['Free'], rating:4.2, desc:'Ultra-lightweight moisture-wicking cap with laser-cut side vents.'}
];

let PRODUCTS = [...DEFAULT_PRODUCTS];

async function loadProducts(){
  const saved = await Storage.get('carts:custom_products', true);
  if (saved && Array.isArray(saved) && saved.length > 0) {
    PRODUCTS = saved;
  } else {
    PRODUCTS = [...DEFAULT_PRODUCTS];
  }
  return PRODUCTS;
}

async function saveProducts(products){
  PRODUCTS = products;
  await Storage.set('carts:custom_products', products, true);
  return products;
}

async function addProduct(prod){
  const prods = await loadProducts();
  const newId = 'p_' + Date.now();
  const newProd = { ...prod, id: newId };
  prods.unshift(newProd);
  await saveProducts(prods);
  return newProd;
}

async function updateProduct(prod){
  const prods = await loadProducts();
  const idx = prods.findIndex(p => p.id === prod.id);
  if(idx >= 0) {
    prods[idx] = { ...prods[idx], ...prod };
    await saveProducts(prods);
    return prods[idx];
  }
  return null;
}

async function deleteProduct(id){
  const prods = await loadProducts();
  const filtered = prods.filter(p => p.id !== id);
  await saveProducts(filtered);
  return true;
}

async function resetProducts(){
  PRODUCTS = [...DEFAULT_PRODUCTS];
  await saveProducts(DEFAULT_PRODUCTS);
  return DEFAULT_PRODUCTS;
}

function productById(id){ return PRODUCTS.find(p=>p.id===id); }
function hasTag(p,tag){ return (p.tags||[]).includes(tag); }

const CATEGORY_META = {
  men: { label:"Men's Footwear", match: p => p.cat==='men' },
  women: { label:"Women's Footwear", match: p => p.cat==='women' },
  kids: { label:"Kids' Footwear", match: p => p.cat==='kids' },
  elan: { label:"Élan Collection ★", match: p => hasTag(p,'elan') },
  sale: { label:"Sale & Deals", match: p => hasTag(p,'sale') },
  new: { label:"New Arrivals", match: p => hasTag(p,'new') },
  trending: { label:"Trending Now", match: p => hasTag(p,'trending') },
  studio: { label:"Sneaker Studio", match: p => hasTag(p,'studio') },
  apparel: { label:"Apparel", match: p => p.cat==='apparel' },
  accessories: { label:"Accessories", match: p => p.cat==='accessories' }
};

const NAV_CATS = ['men','women','kids','elan','sale'];

const STORES = [
  {name:'CART-S Flagship Indiranagar', city:'Bengaluru', addr:'100 Feet Rd, Indiranagar', hours:'10:00 AM – 9:30 PM', tags:['Fitting Lounge','Sneaker Studio','Same-day Pickup']},
  {name:'CART-S Phoenix Marketcity', city:'Bengaluru', addr:'Whitefield Main Rd', hours:'10:30 AM – 10:00 PM', tags:['Full Line','Kids Zone']},
  {name:'CART-S Linking Road', city:'Mumbai', addr:'Linking Rd, Bandra West', hours:'11:00 AM – 9:30 PM', tags:['Élan Lounge','Custom Fittings']},
  {name:'CART-S CyberHub', city:'Gurugram', addr:'DLF CyberHub, Phase 2', hours:'10:00 AM – 10:00 PM', tags:['Express Pickup','Sneaker Studio']},
  {name:'CART-S Express Avenue', city:'Chennai', addr:'Royapettah, Club House Rd', hours:'10:00 AM – 9:30 PM', tags:['Full Line','Footwear Lab']},
  {name:'CART-S Jubilee Hills', city:'Hyderabad', addr:'Road No. 36, Jubilee Hills', hours:'10:30 AM – 9:30 PM', tags:['Élan Lounge','Express Pickup']}
];

/* ---------------- reviews seed + storage (shared) ---------------- */
const DEFAULT_REVIEWS = {
  p1: [
    {name:'Rohan S.', rating:5, date:Date.now()-86400000*3, title:'Incredible everyday comfort', body:'Walked over 10,000 steps on day one with zero break-in discomfort. Featherlight and looks clean.'},
    {name:'Priya M.', rating:4, date:Date.now()-86400000*12, title:'Great fit, true to size', body:'Sole cushioning feels great on paved roads. Went with size 8 and it fits perfectly.'}
  ],
  p2: [
    {name:'Vikram D.', rating:5, date:Date.now()-86400000*5, title:'Punchy return for tempo runs', body:'The foam midsole gives a noticeable energy bounce. Excellent grip on wet mornings.'}
  ],
  p4: [
    {name:'Ananya K.', rating:5, date:Date.now()-86400000*2, title:'The Élan line never disappoints', body:'Softest flats I own. Wore them to a 9-hour shift without any blisters.'}
  ]
};

async function loadReviews(productId){
  const saved = await Storage.get('carts:reviews:'+productId, true);
  if(saved && saved.length) return saved;
  return DEFAULT_REVIEWS[productId] || [
    {name:'Verified Buyer', rating:5, date:Date.now()-86400000*7, title:'Super comfortable and stylish', body:'Quality exceeds expectations for the price point. Highly recommended.'}
  ];
}
async function addReview(productId, rev){
  const list = await loadReviews(productId);
  list.unshift(rev);
  await Storage.set('carts:reviews:'+productId, list, true);
  return list;
}

/* ---------------- customer authentication (shared + personal session) ---------------- */
async function loadAllUsers(){
  return (await Storage.get('carts:users', true)) || [];
}

async function saveAllUsers(users){
  await Storage.set('carts:users', users, true);
}

async function loginUser(email, password, fallbackName){
  email = email.trim().toLowerCase();
  const users = await loadAllUsers();
  let existing = users.find(u => u.email === email);
  if(!existing) {
    existing = {
      id: 'usr_' + Date.now(),
      name: fallbackName || email.split('@')[0],
      email: email,
      phone: '',
      addresses: [],
      createdAt: Date.now()
    };
    users.push(existing);
    await saveAllUsers(users);
  }
  await saveUserSession(existing);
  await Storage.set('carts:last-email', email, false);
  return existing;
}

async function signupUser(name, email, phone, addressObj){
  email = email.trim().toLowerCase();
  const users = await loadAllUsers();
  let existing = users.find(u => u.email === email);
  if(existing) {
    existing.name = name || existing.name;
    existing.phone = phone || existing.phone;
    if(addressObj) existing.addresses = [addressObj];
  } else {
    existing = {
      id: 'usr_' + Date.now(),
      name: name || 'Valued Customer',
      email: email,
      phone: phone || '',
      addresses: addressObj ? [addressObj] : [],
      createdAt: Date.now()
    };
    users.push(existing);
  }
  await saveAllUsers(users);
  await saveUserSession(existing);
  await Storage.set('carts:last-email', email, false);
  return existing;
}

async function logoutUser(){
  await Storage.set('carts:user_session', null, false);
  return true;
}

async function loadUser(){
  return await Storage.get('carts:user_session', false);
}

async function saveUserSession(user){
  await Storage.set('carts:user_session', user, false);
  return user;
}

/* ---------------- Global Auth Modal ---------------- */
let authModalCallback = null;

function openAuthModal({ onSuccess, title = 'Sign in to CART-S', subtitle = 'Access faster checkout, live tracking & orders', allowGuest = true } = {}){
  authModalCallback = onSuccess || null;
  document.getElementById('authOverlay')?.remove();

  const ov = document.createElement('div');
  ov.className = 'auth-overlay';
  ov.id = 'authOverlay';
  ov.innerHTML = `
    <div class="auth-card view-enter">
      <button class="auth-close icon-btn clickable" onclick="closeAuthModal()">${icon('close')}</button>
      <div class="auth-head">
        <img src="assets/logo.png" alt="CART-S" class="auth-logo">
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(subtitle)}</p>
      </div>

      <div class="auth-tabs">
        <button class="auth-tab active clickable" id="tabSignIn" onclick="switchAuthTab('signin')">Sign In</button>
        <button class="auth-tab clickable" id="tabSignUp" onclick="switchAuthTab('signup')">Create Account</button>
      </div>

      <div id="authFormArea">
        <div id="authErr" class="auth-err"></div>

        <div id="authSignInFields">
          <div class="field">
            <label>Email address</label>
            <input type="email" id="authEmail" placeholder="you@example.com" value="">
          </div>
          <div class="field">
            <label>Password</label>
            <input type="password" id="authPass" placeholder="••••••••" value="password123">
          </div>
          <button class="btn btn-primary btn-block clickable" onclick="doAuthSignIn()">Sign In &amp; Continue</button>
        </div>

        <div id="authSignUpFields" style="display:none;">
          <div class="two-col">
            <div class="field"><label>Full Name</label><input id="authRegName" placeholder="Alex Sharma"></div>
            <div class="field"><label>Phone Number</label><input id="authRegPhone" placeholder="+91 98765 43210"></div>
          </div>
          <div class="field">
            <label>Email Address</label>
            <input type="email" id="authRegEmail" placeholder="you@example.com">
          </div>
          <div class="field">
            <label>Delivery Address</label>
            <input id="authRegAddr" placeholder="Flat / House / Street">
          </div>
          <div class="two-col">
            <div class="field"><label>City</label><input id="authRegCity" placeholder="Bengaluru"></div>
            <div class="field"><label>Pincode</label><input id="authRegPin" placeholder="560038" maxlength="6"></div>
          </div>
          <button class="btn btn-accent btn-block clickable" onclick="doAuthSignUp()">Create Account &amp; Save Profile</button>
        </div>

        <div class="auth-divider"><span>OR</span></div>

        <div class="auth-actions">
          <button class="btn btn-ghost btn-block clickable" onclick="doDemoSignIn()" style="display:flex;gap:10px;justify-content:center;">
            ${icon('sparkle')} <span>1-Click Demo Login (Alex S.)</span>
          </button>
          ${allowGuest ? `<button class="auth-guest-btn clickable" onclick="doGuestContinue()">Continue as Guest ➔</button>` : ''}
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(ov);
  requestAnimationFrame(() => ov.classList.add('show'));
  setTimeout(() => document.getElementById('authEmail')?.focus(), 200);
}

function closeAuthModal(){
  const ov = document.getElementById('authOverlay');
  if(ov){
    ov.classList.remove('show');
    setTimeout(() => ov.remove(), 250);
  }
}

function switchAuthTab(mode){
  const isSignIn = mode === 'signin';
  document.getElementById('tabSignIn').classList.toggle('active', isSignIn);
  document.getElementById('tabSignUp').classList.toggle('active', !isSignIn);
  document.getElementById('authSignInFields').style.display = isSignIn ? 'block' : 'none';
  document.getElementById('authSignUpFields').style.display = isSignIn ? 'none' : 'block';
  document.getElementById('authErr').innerHTML = '';
}

async function doAuthSignIn(){
  const email = document.getElementById('authEmail').value.trim();
  if(!email || !email.includes('@')){
    document.getElementById('authErr').innerHTML = '<div class="error-msg">Enter a valid email address.</div>';
    return;
  }
  const user = await loginUser(email, 'pass', email.split('@')[0]);
  toast(`Welcome back, ${user.name}!`);
  closeAuthModal();
  if(authModalCallback) authModalCallback(user);
  renderHeader();
}

async function doAuthSignUp(){
  const name = document.getElementById('authRegName').value.trim();
  const email = document.getElementById('authRegEmail').value.trim();
  const phone = document.getElementById('authRegPhone').value.trim();
  const line1 = document.getElementById('authRegAddr').value.trim();
  const city = document.getElementById('authRegCity').value.trim();
  const pincode = document.getElementById('authRegPin').value.trim();

  if(!name || !email || !email.includes('@')){
    document.getElementById('authErr').innerHTML = '<div class="error-msg">Name and a valid email are required.</div>';
    return;
  }

  const addr = line1 ? { line1, city, pincode } : null;
  const user = await signupUser(name, email, phone, addr);
  toast(`Account created! Welcome, ${user.name}`);
  closeAuthModal();
  if(authModalCallback) authModalCallback(user);
  renderHeader();
}

async function doDemoSignIn(){
  const user = await loginUser('alex.sharma@example.com', 'demo123', 'Alex Sharma');
  if(!user.addresses || user.addresses.length === 0){
    user.phone = '+91 98450 12345';
    user.addresses = [{ line1: '42, 100ft Road, Indiranagar', city: 'Bengaluru', pincode: '560038' }];
    await saveUserSession(user);
  }
  toast('Signed in as Alex Sharma (Demo Account)');
  closeAuthModal();
  if(authModalCallback) authModalCallback(user);
  renderHeader();
}

function doGuestContinue(){
  closeAuthModal();
  if(authModalCallback) authModalCallback(null);
}

/* ---------------- storage: cart / wishlist (personal) ---------------- */
async function loadCart(){
  return (await Storage.get('carts:cart', false)) || [];
}
async function saveCart(items){
  await Storage.set('carts:cart', items, false);
}
async function addToCart(productId, size, qty){
  const items = await loadCart();
  const existing = items.find(i=>i.productId===productId && i.size===size);
  if(existing) existing.qty += qty; else items.push({productId, size, qty});
  await saveCart(items);
  return items;
}
async function loadWishlist(){
  return (await Storage.get('carts:wishlist', false)) || [];
}
async function saveWishlist(ids){
  await Storage.set('carts:wishlist', ids, false);
}
async function toggleWishlist(productId){
  const ids = await loadWishlist();
  const i = ids.indexOf(productId);
  if(i>=0) ids.splice(i,1); else ids.push(productId);
  await saveWishlist(ids);
  return ids;
}

/* ---------------- storage: orders (shared) ---------------- */
async function loadOrders(){
  return (await Storage.get('carts:orders', true)) || [];
}
async function saveOrders(orders){
  await Storage.set('carts:orders', orders, true);
  return true;
}
async function updateOrderStatus(orderId, newStatus){
  const orders = await loadOrders();
  const o = orders.find(item => item.id === orderId);
  if(o){
    o.customStatus = newStatus;
    o.updatedAt = Date.now();
    await saveOrders(orders);
    return true;
  }
  return false;
}
function genOrderId(){ return 'CS-'+new Date().getFullYear()+'-'+Math.floor(10000+Math.random()*89999); }

const ORDER_STAGES = ['Order Placed','Packed','Shipped','Out for Delivery','Delivered'];
const ORDER_THRESHOLDS = [0, 1, 3, 6, 10]; // minutes

function orderProgress(o){
  if(o.customStatus){
    const idx = ORDER_STAGES.indexOf(o.customStatus);
    return {
      stageIndex: idx >= 0 ? idx : 0,
      status: o.customStatus,
      etaMin: o.customStatus === 'Delivered' ? 0 : 5
    };
  }
  const elapsedMin = (Date.now()-o.placedAt)/60000;
  let stage=0;
  for(let i=0;i<ORDER_THRESHOLDS.length;i++){ if(elapsedMin>=ORDER_THRESHOLDS[i]) stage=i; }
  const next = ORDER_THRESHOLDS[stage+1];
  return {stageIndex:stage, status:ORDER_STAGES[stage], etaMin: next!==undefined ? Math.max(0,next-elapsedMin) : null};
}

function orderTimeline(o){
  const {stageIndex, status} = orderProgress(o);
  const notes = [
    'Your order has been confirmed and payment verified.',
    'Items picked and packed at the fulfilment centre.',
    'Handed to our logistics partner and on its way.',
    'Out with the delivery partner for final-mile delivery.',
    'Delivered. We hope you love it — reviews help other shoppers.'
  ];
  return ORDER_STAGES.map((label,i)=>({
    label, reached: i <= stageIndex, current: i === stageIndex && i < ORDER_STAGES.length-1,
    at: i <= stageIndex ? (o.placedAt + (ORDER_THRESHOLDS[i]||0)*60000) : null,
    note: i <= stageIndex ? notes[i] : null
  }));
}

/* ---------------- 3D Card Interactive Tilt Engine ---------------- */
function init3DTilt(){
  if(window.matchMedia && window.matchMedia('(pointer:coarse)').matches) return;
  const cards = document.querySelectorAll('.product-card, .p-card, .cat-tile, .card-3d');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = ((y - centerY) / centerY) * -9;
      const rotateY = ((x - centerX) / centerX) * 9;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
      
      const art = card.querySelector('.rotating-art svg, .p-art svg, .tile-art svg, .cart-thumb svg, .art-svg');
      if(art){
        art.style.transform = `scale(1.08) translateZ(24px) rotate(${(rotateY * 0.4).toFixed(1)}deg)`;
      }
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
      const art = card.querySelector('.rotating-art svg, .p-art svg, .tile-art svg, .cart-thumb svg, .art-svg');
      if(art) art.style.transform = '';
    });
  });
}

/* ---------------- ENLARGED VOLUMETRIC 360° STUDIO STAGE ---------------- */
function render360Viewer(containerId, p){
  const container = document.getElementById(containerId);
  if(!container || !p) return;

  let currentAngle = 45;
  let currentZoom = 1;
  let currentTheme = 'studio';
  let isAutoRotating = true;
  let isDragging = false;
  let startX = 0;
  let animFrame = null;

  container.innerHTML = `
    <div class="viewer-360-wrap studio-grand-stage">
      <div class="viewer-top-bar">
        <div class="viewer-badge"><span class="badge-dot"></span> 360° VOLUMETRIC 3D STUDIO</div>
        <div class="viewer-compass" id="compassDegree">45°</div>
      </div>

      <div class="viewer-canvas studio-canvas-large" id="viewerCanvas" title="Drag left/right to rotate 360°">
        ${artFor(p, currentAngle, currentZoom, currentTheme)}
      </div>

      <div class="viewer-stage-toolbar">
        <div class="zoom-pill">
          <button class="v-tool-btn clickable" onclick="adjustViewerZoom(-0.15)" title="Zoom Out">−</button>
          <span id="zoomVal">100%</span>
          <button class="v-tool-btn clickable" onclick="adjustViewerZoom(0.15)" title="Zoom In">+</button>
        </div>
        <button class="v-tool-btn clickable" onclick="resetViewerStage()" title="Reset View">Reset</button>
      </div>

      <div class="viewer-controls">
        <button class="v-btn clickable active" id="vRotateToggle" title="Toggle Auto-Spin">
          ${icon('rotate')} <span>Auto Spin</span>
        </button>
        <div class="v-presets">
          <button class="v-preset clickable active" id="btnAngle45" onclick="setViewerAngle(45)">3/4 View (45°)</button>
          <button class="v-preset clickable" id="btnAngle0" onclick="setViewerAngle(0)">Side (0°)</button>
          <button class="v-preset clickable" id="btnAngle90" onclick="setViewerAngle(90)">Front Toe (90°)</button>
          <button class="v-preset clickable" id="btnAngle180" onclick="setViewerAngle(180)">Medial (180°)</button>
          <button class="v-preset clickable" id="btnAngle270" onclick="setViewerAngle(270)">Heel (270°)</button>
        </div>
      </div>

      <div class="viewer-hint">↔ Drag horizontally to freely inspect from any 360° perspective</div>
    </div>
  `;

  const canvas = document.getElementById('viewerCanvas');
  const toggleBtn = document.getElementById('vRotateToggle');
  const compass = document.getElementById('compassDegree');
  const zoomDisplay = document.getElementById('zoomVal');

  function updateView(){
    canvas.innerHTML = artFor(p, currentAngle, currentZoom, currentTheme);
    if(compass) compass.textContent = `${Math.round(currentAngle)}°`;
    if(zoomDisplay) zoomDisplay.textContent = `${Math.round(currentZoom * 100)}%`;
  }

  window.setViewerAngle = function(angle){
    isAutoRotating = false;
    toggleBtn.classList.remove('active');
    currentAngle = (angle + 360) % 360;
    updateView();
    updatePresetButtons(angle);
  };

  window.adjustViewerZoom = function(delta){
    currentZoom = Math.min(1.6, Math.max(0.7, currentZoom + delta));
    updateView();
  };

  window.resetViewerStage = function(){
    currentZoom = 1;
    currentAngle = 45;
    isAutoRotating = true;
    toggleBtn.classList.add('active');
    updateView();
    updatePresetButtons(45);
    loop();
  };

  function updatePresetButtons(angle){
    document.querySelectorAll('.v-preset').forEach(b => b.classList.remove('active'));
    const btn = document.getElementById(`btnAngle${angle}`);
    if(btn) btn.classList.add('active');
  }

  toggleBtn.addEventListener('click', () => {
    isAutoRotating = !isAutoRotating;
    toggleBtn.classList.toggle('active', isAutoRotating);
    if(isAutoRotating) loop();
  });

  canvas.addEventListener('mousedown', e => {
    isDragging = true;
    startX = e.clientX;
    isAutoRotating = false;
    toggleBtn.classList.remove('active');
  });
  window.addEventListener('mousemove', e => {
    if(!isDragging) return;
    const delta = e.clientX - startX;
    startX = e.clientX;
    currentAngle = (currentAngle + delta * 0.7 + 360) % 360;
    updateView();
  });
  window.addEventListener('mouseup', () => { isDragging = false; });

  canvas.addEventListener('touchstart', e => {
    isDragging = true;
    startX = e.touches[0].clientX;
    isAutoRotating = false;
    toggleBtn.classList.remove('active');
  }, { passive: true });
  canvas.addEventListener('touchmove', e => {
    if(!isDragging) return;
    const delta = e.touches[0].clientX - startX;
    startX = e.touches[0].clientX;
    currentAngle = (currentAngle + delta * 0.7 + 360) % 360;
    updateView();
  }, { passive: true });
  canvas.addEventListener('touchend', () => { isDragging = false; });

  function loop(){
    if(isAutoRotating){
      currentAngle = (currentAngle + 0.8) % 360;
      updateView();
      animFrame = requestAnimationFrame(loop);
    }
  }
  loop();
}

/* ---------------- Scroll Animations & Utilities ---------------- */
function initScrollAnimations(){
  let bar = document.getElementById('scrollProgress');
  if(!bar){
    bar = document.createElement('div');
    bar.id = 'scrollProgress';
    bar.className = 'scroll-progress-bar';
    document.body.appendChild(bar);
  }

  let topBtn = document.getElementById('backToTop');
  if(!topBtn){
    topBtn = document.createElement('button');
    topBtn.id = 'backToTop';
    topBtn.className = 'back-to-top clickable';
    topBtn.title = 'Back to top';
    topBtn.innerHTML = `${icon('arrow')}`;
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(topBtn);
  }

  window.addEventListener('scroll', () => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const progress = total > 0 ? (window.scrollY / total) * 100 : 0;
    bar.style.width = `${progress}%`;
    topBtn.classList.toggle('show', window.scrollY > 350);

    const nav = document.querySelector('.cat-nav');
    if(nav) nav.classList.toggle('scrolled', window.scrollY > 80);
  }, { passive: true });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in');
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal, .scroll-reveal, .product-card, .cat-tile').forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });
}

/* ---------------- product card helper ---------------- */
function productCard(p, wishlist = []){
  const isWished = wishlist.includes(p.id);
  const off = p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  return `
    <div class="product-card clickable" onclick="location.href='product.html?id=${p.id}'">
      <div class="p-art-wrap">
        <div class="p-art rotating-art">${artFor(p)}</div>
        <button class="p-wish clickable ${isWished?'active':''}" onclick="quickWish(event,'${p.id}')">${icon('heart')}</button>
        ${off > 0 ? `<span class="p-off-badge">${off}% OFF</span>` : ''}
        ${hasTag(p,'elan') ? `<span class="p-elan-badge">Élan ★</span>` : ''}
      </div>
      <div class="p-info">
        <div class="p-cat">${CATEGORY_META[p.cat] ? CATEGORY_META[p.cat].label : p.cat}</div>
        <h4 class="p-name">${escapeHtml(p.name)}</h4>
        <div class="p-price-row">
          <span class="p-price">${money(p.price)}</span>
          ${p.mrp > p.price ? `<span class="p-mrp">${money(p.mrp)}</span>` : ''}
        </div>
      </div>
    </div>
  `;
}

async function quickWish(e, id){
  e.stopPropagation();
  e.preventDefault();
  const ids = await toggleWishlist(id);
  const on = ids.includes(id);
  e.currentTarget.classList.toggle('active', on);
  toast(on ? 'Saved to Wishlist' : 'Removed from Wishlist');
  renderHeader();
}

/* ---------------- utils ---------------- */
function hashCode(s){ let h=0; s=String(s); for(let i=0;i<s.length;i++){ h=(h<<5)-h+s.charCodeAt(i); h|=0; } return Math.abs(h); }
function escapeHtml(s){ const d=document.createElement('div'); d.textContent=s??''; return d.innerHTML; }
function money(n){ return '₹'+Math.round(n).toLocaleString('en-IN'); }
function stars(rating){ const full=Math.round(rating); return '★★★★★☆☆☆☆☆'.slice(5-full,10-full); }
function fmtDate(ts){ return new Date(ts).toLocaleDateString(undefined,{day:'2-digit',month:'short',year:'numeric'}); }
function fmtDateTime(ts){ return new Date(ts).toLocaleString(undefined,{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}); }

/* ---------------- toast ---------------- */
function toast(msg){
  let t = document.getElementById('toast');
  if(!t){ t=document.createElement('div'); t.className='toast'; t.id='toast'; t.innerHTML='<span class="dot"></span><span id="toastMsg"></span>'; document.body.appendChild(t); }
  document.getElementById('toastMsg').textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(()=>t.classList.remove('show'), 3000);
}

/* ---------------- cursor ---------------- */
function initCursor(){
  if(window.matchMedia && window.matchMedia('(pointer:coarse)').matches) return;
  let ring = document.querySelector('.cursor-ring');
  let dot = document.querySelector('.cursor-dot');
  if(!ring){ ring=document.createElement('div'); ring.className='cursor-ring'; document.body.appendChild(ring); }
  if(!dot){ dot=document.createElement('div'); dot.className='cursor-dot'; document.body.appendChild(dot); }
  let mx=innerWidth/2,my=innerHeight/2,rx=mx,ry=my;
  window.addEventListener('mousemove', e=>{
    mx=e.clientX; my=e.clientY; dot.style.left=mx+'px'; dot.style.top=my+'px';
    const t=e.target.closest('.clickable, button, a, [role="button"]');
    ring.classList.toggle('hover', !!t && !e.target.matches('input,textarea'));
  });
  window.addEventListener('mousedown', ()=>ring.classList.add('press'));
  window.addEventListener('mouseup', ()=>ring.classList.remove('press'));
  (function loop(){ rx+=(mx-rx)*0.2; ry+=(my-ry)*0.2; ring.style.left=rx+'px'; ring.style.top=ry+'px'; requestAnimationFrame(loop); })();
}

/* ---------------- header / chrome ---------------- */
async function renderHeader(activeCat){
  const cart = await loadCart();
  const wishlist = await loadWishlist();
  const user = await loadUser();
  const cartCount = cart.reduce((s,i)=>s+i.qty,0);
  const host = document.getElementById('siteHeader');
  if(!host) return;

  host.innerHTML = `
    <div class="util-bar">
      <div class="util-inner">
        <button class="search-trigger clickable" onclick="openSearch()">${icon('search')} <span>Search</span></button>
        <a href="index.html" class="brand-logo clickable"><img src="assets/logo.png" alt="CART-S"></a>
        <div class="util-right">
          ${user ? `
            <a href="account.html" class="util-link user-chip clickable">
              <span class="user-avatar">${escapeHtml(user.name.charAt(0).toUpperCase())}</span>
              <span>${escapeHtml(user.name.split(' ')[0])}</span>
            </a>
          ` : `
            <button class="util-link auth-trigger-btn clickable" onclick="openAuthModal()">${icon('user')} <span>Sign In</span></button>
          `}
          <a href="wishlist.html" class="util-link clickable" title="Wishlist">${icon('heart')} <span>Wishlist</span>${wishlist.length?`<span class="util-badge">${wishlist.length}</span>`:''}</a>
          <a href="cart.html" class="util-link clickable" title="Cart">${icon('bag')} <span>Cart</span>${cartCount?`<span class="util-badge">${cartCount}</span>`:''}</a>
          <a href="track-order.html" class="util-link clickable" title="Track Order">${icon('truck')} <span>Track</span></a>
        </div>
      </div>
    </div>
    <div class="cat-nav">
      <div class="cat-inner">
        ${NAV_CATS.map(c=>`<a href="collection.html?cat=${c}" class="cat-link clickable ${c==='sale'?'sale':''} ${activeCat===c?'active':''}">${c==='elan'?'ÉLAN <span class="star">★</span>':CATEGORY_META[c].label.toUpperCase()}</a>`).join('')}
      </div>
    </div>
  `;

  document.getElementById('searchOverlay')?.remove();
  const ov = document.createElement('div');
  ov.className='search-overlay'; ov.id='searchOverlay';
  ov.innerHTML = `<div class="search-panel view-enter">
      <button class="icon-btn clickable search-close" onclick="closeSearch()">${icon('close')}</button>
      <input id="searchInput" placeholder="Search for shoes, apparel, accessories…" onkeydown="if(event.key==='Enter')runSearch()">
      <div class="search-hint">Press Enter to search the full catalog.</div>
    </div>`;
  ov.addEventListener('click', e=>{ if(e.target===ov) closeSearch(); });
  document.body.appendChild(ov);
}

function openSearch(){ document.getElementById('searchOverlay').classList.add('show'); setTimeout(()=>document.getElementById('searchInput').focus(),150); }
function closeSearch(){ document.getElementById('searchOverlay').classList.remove('show'); }
function runSearch(){ const q=document.getElementById('searchInput').value.trim(); location.href='search.html?q='+encodeURIComponent(q); }

function renderFooter(){
  const host = document.getElementById('siteFooter');
  if(!host) return;
  host.className = 'footer';
  host.innerHTML = `
    <div class="wrap">
      <div class="footer-grid">
        <div>
          <a href="index.html" class="footer-logo-link clickable"><img src="assets/logo.png" alt="CART-S" class="footer-logo"></a>
          <p style="font-size:13px;line-height:1.6;max-width:280px;color:rgba(255,255,255,0.75);">Shop Smart. Shop Simple. Footwear, apparel and accessories with express checkout.</p>
        </div>
        <div><h5>Shop</h5>
          <a href="collection.html?cat=men" class="clickable">Men's Footwear</a>
          <a href="collection.html?cat=women" class="clickable">Women's Collection</a>
          <a href="collection.html?cat=kids" class="clickable">Kids Active</a>
          <a href="collection.html?cat=elan" class="clickable">Élan Line ★</a>
        </div>
        <div><h5>Help &amp; Services</h5>
          <a href="track-order.html" class="clickable">Track Live Order</a>
          <a href="stores.html" class="clickable">Store Locator (6 Cities)</a>
          <a href="cart.html" class="clickable">Your Shopping Cart</a>
          <a href="checkout.html" class="clickable">Instant Checkout</a>
        </div>
        <div><h5>My Account</h5>
          <a href="account.html" class="clickable">Orders &amp; Profile</a>
          <a href="wishlist.html" class="clickable">Saved Wishlist</a>
          <a href="track-order.html" class="clickable">Package Tracking</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} CART-S Inc. All rights reserved.</span>
        <span>Shop Smart · Shop Simple · Express Delivery</span>
      </div>
    </div>
  `;
}

async function initChrome(activeCat){
  await loadProducts();
  await renderHeader(activeCat);
  renderFooter();
  initCursor();
  init3DTilt();
  initScrollAnimations();
}
