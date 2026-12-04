/**
 * Dessin SVG de la machine à café Litha Espresso et du verre.
 * Tout est vectoriel (aucune image à charger) et coloré par variables CSS.
 */
let compteur = 0

export function svgMachine() {
  const id = `lcl${++compteur}`
  return `
<svg class="lcl-machine" viewBox="0 0 300 330" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="${id}-acier" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#e9ebec"/><stop offset=".5" stop-color="#b9bdc0"/><stop offset="1" stop-color="#8d9295"/>
    </linearGradient>
    <linearGradient id="${id}-corps" x1="0" x2="1">
      <stop offset="0" stop-color="var(--lcl-body)"/><stop offset=".85" stop-color="color-mix(in srgb, var(--lcl-body) 82%, #fff)"/><stop offset="1" stop-color="var(--lcl-body)"/>
    </linearGradient>
    <pattern id="${id}-relief" width="10" height="12" patternUnits="userSpaceOnUse">
      <path d="M5 0 L10 6 L5 12 L0 6 Z" fill="#cfd3d5"/><path d="M5 0 L10 6 L5 6 Z" fill="#8f9497"/>
    </pattern>
    <clipPath id="${id}-verre"><path d="M121 212 L179 212 L175.5 270 Q150 274 124.5 270 Z"/></clipPath>
  </defs>

  <ellipse cx="150" cy="318" rx="128" ry="8" fill="#000" opacity=".12"/>
  <!-- grains de café -->
  <g class="lcl-grains"><g transform="translate(18 314) rotate(-20)"><ellipse rx="5.2" ry="3.6" fill="#4a2a14"/><path d="M-4 0.3 Q0 -1.6 4 0.3" stroke="#2a160a" stroke-width="1" fill="none"/></g><g transform="translate(30 320) rotate(15)"><ellipse rx="5.2" ry="3.6" fill="#4a2a14"/><path d="M-4 0.3 Q0 -1.6 4 0.3" stroke="#2a160a" stroke-width="1" fill="none"/></g><g transform="translate(12 323) rotate(40)"><ellipse rx="5.2" ry="3.6" fill="#4a2a14"/><path d="M-4 0.3 Q0 -1.6 4 0.3" stroke="#2a160a" stroke-width="1" fill="none"/></g><g transform="translate(282 316) rotate(25)"><ellipse rx="5.2" ry="3.6" fill="#4a2a14"/><path d="M-4 0.3 Q0 -1.6 4 0.3" stroke="#2a160a" stroke-width="1" fill="none"/></g><g transform="translate(271 322) rotate(-30)"><ellipse rx="5.2" ry="3.6" fill="#4a2a14"/><path d="M-4 0.3 Q0 -1.6 4 0.3" stroke="#2a160a" stroke-width="1" fill="none"/></g><g transform="translate(289 324) rotate(5)"><ellipse rx="5.2" ry="3.6" fill="#4a2a14"/><path d="M-4 0.3 Q0 -1.6 4 0.3" stroke="#2a160a" stroke-width="1" fill="none"/></g></g>
  <!-- carrosserie -->
  <rect x="34" y="14" width="232" height="282" rx="16" fill="url(#${id}-corps)"/>
  <rect x="236" y="28" width="22" height="252" rx="4" fill="url(#${id}-relief)" opacity=".9"/>
  <!-- écran et boutons -->
  <rect x="80" y="30" width="128" height="56" rx="7" fill="#070909"/>
  <rect x="96" y="38" width="96" height="40" rx="3" fill="color-mix(in srgb, var(--lcl-primary) 30%, #031008)"/>
  <text class="lcl-ecran" x="144" y="56" text-anchor="middle">LITHA</text>
  <text class="lcl-ecran lcl-ecran-valeur" x="144" y="71" text-anchor="middle">…</text>
  <circle cx="88" cy="46" r="3.2" fill="#3a4040"/><circle cx="88" cy="66" r="3.2" fill="#3a4040"/>
  <circle cx="200" cy="46" r="3.2" fill="#3a4040"/><circle cx="200" cy="66" r="3.2" fill="#3a4040"/>
  <!-- logo -->
  <text class="lcl-logo" x="150" y="118" text-anchor="middle">Litha</text>
  <rect x="117" y="124" width="66" height="13" rx="1.5" fill="none" stroke="var(--lcl-cream)" stroke-width="1.2"/>
  <text class="lcl-logo-sous" x="150" y="133.6" text-anchor="middle">ESPRESSO</text>
  <!-- bec verseur -->
  <rect x="126" y="148" width="48" height="40" rx="5" fill="#070909"/>
  <rect x="137" y="188" width="8" height="9" rx="2" fill="url(#${id}-acier)"/>
  <rect x="155" y="188" width="8" height="9" rx="2" fill="url(#${id}-acier)"/>
  <!-- niche du verre -->
  <rect x="56" y="198" width="188" height="82" rx="6" fill="#0a0d0d"/>
  <!-- filets de café -->
  <g class="lcl-flux">
    <rect class="lcl-filet" x="140" y="197" width="2.6" height="70"/>
    <rect class="lcl-filet" x="157.4" y="197" width="2.6" height="70"/>
  </g>
  <!-- verre et liquide -->
  <g clip-path="url(#${id}-verre)">
    <rect class="lcl-cafe" x="118" y="272" width="64" height="0"/>
    <rect class="lcl-creme" x="118" y="272" width="64" height="0"/>
    <rect class="lcl-lait" x="118" y="272" width="64" height="0"/>
    <rect class="lcl-mousse" x="118" y="272" width="64" height="0"/>
  </g>
  <path d="M121 212 L179 212 L175.5 270 Q150 274 124.5 270 Z" fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.75)" stroke-width="1.6"/>
  <path d="M126 218 L124.5 262" stroke="rgba(255,255,255,.55)" stroke-width="2" stroke-linecap="round"/>
  <!-- vapeur -->
  <g class="lcl-vapeur" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2" stroke-linecap="round">
    <path d="M138 206 q-5 -7 0 -13 q5 -6 0 -12"/><path d="M150 206 q-5 -7 0 -13 q5 -6 0 -12"/><path d="M162 206 q-5 -7 0 -13 q5 -6 0 -12"/>
  </g>
  <!-- égouttoir -->
  <rect x="46" y="276" width="208" height="16" rx="3" fill="url(#${id}-acier)"/>
  <path d="M60 281 H240 M60 286 H240" stroke="#6f7477" stroke-width="1"/>
</svg>`
}

/** Géométrie du verre dans le dessin (en unités SVG). */
export const VERRE = { haut: 212, bas: 271 }
