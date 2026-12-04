/**
 * Styles du composant, injectés une seule fois dans <head>.
 * Toutes les classes commencent par « lcl- » pour ne rien casser chez l’hôte.
 */
export const CSS = `
.lcl-dialog { position: fixed; inset: 0; margin: auto; width: min(400px, calc(100vw - 24px)); max-width: none; height: fit-content; max-height: calc(100dvh - 24px); padding: 0; border: 0; border-radius: 14px; overflow: auto;
  background: var(--lcl-background); color: var(--lcl-text); box-shadow: 0 30px 80px rgba(0, 10, 10, .32);
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
.lcl-dialog::backdrop { background: rgba(0, 10, 10, .5); }
.lcl-dialog[open] { animation: lcl-entree .3s cubic-bezier(.2,.7,.2,1); }
@keyframes lcl-entree { from { opacity: 0; transform: translateY(12px) scale(.98); } }
.lcl-corps { display: grid; gap: 14px; padding: 22px 22px 20px; }
.lcl-tete { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.lcl-titre { margin: 0; font-size: 1.125rem; font-weight: 700; letter-spacing: -.01em; }
.lcl-son { display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 4px 10px; border: 1px solid color-mix(in srgb, var(--lcl-text) 20%, transparent);
  border-radius: 99px; background: transparent; color: inherit; font: inherit; font-size: .8125rem; cursor: pointer; }
.lcl-son[aria-pressed="true"] { background: var(--lcl-primary); border-color: var(--lcl-primary); color: #fff; }
.lcl-scene { display: grid; place-items: center; padding: 6px 0 0; border-radius: 10px;
  background: radial-gradient(ellipse 70% 70% at 50% 45%, color-mix(in srgb, var(--lcl-mint) 35%, #fff), color-mix(in srgb, var(--lcl-cream) 45%, #fff)); }
.lcl-machine { width: min(100%, 300px); height: auto; display: block; }
.lcl-ecran { fill: var(--lcl-mint); font: 700 9px ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .2em; }
.lcl-ecran-valeur { font-size: 12px; letter-spacing: .06em; }
.lcl-logo { fill: var(--lcl-cream); font: italic 600 22px "Brush Script MT", "Segoe Script", cursive; }
.lcl-logo-sous { fill: var(--lcl-cream); font: 700 7.4px system-ui, sans-serif; letter-spacing: .24em; }
.lcl-cafe { fill: var(--lcl-coffee); }
.lcl-creme { fill: var(--lcl-accent); }
.lcl-lait { fill: color-mix(in srgb, var(--lcl-milk) 70%, var(--lcl-accent)); }
.lcl-mousse { fill: var(--lcl-milk); }
.lcl-filet { fill: var(--lcl-coffee); transform-box: fill-box; transform-origin: top; transition: transform .25s ease, opacity .25s; }
.lcl-dialog[data-flux="lait"] .lcl-filet { fill: var(--lcl-milk); }
.lcl-dialog:not([data-flux]) .lcl-filet { transform: scaleY(0); opacity: 0; }
.lcl-flux { animation: lcl-couler .35s linear infinite; }
@keyframes lcl-couler { 50% { transform: translateX(.4px); } }
.lcl-grains g { animation: lcl-grain 3s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.lcl-grains g:nth-child(2n) { animation-delay: -1.5s; }
@keyframes lcl-grain { 50% { translate: 0 -1.5px; } }
.lcl-vapeur { opacity: 0; transition: opacity .8s; }
.lcl-dialog[data-etat="pret"] .lcl-vapeur { opacity: 1; }
.lcl-vapeur path { animation: lcl-vapeur 2.4s ease-in-out infinite; transform-box: fill-box; }
.lcl-vapeur path:nth-child(2) { animation-delay: .5s; } .lcl-vapeur path:nth-child(3) { animation-delay: 1s; }
@keyframes lcl-vapeur { 0% { opacity: 0; transform: translateY(6px); } 40% { opacity: 1; } 100% { opacity: 0; transform: translateY(-10px); } }
.lcl-barre { height: 6px; border-radius: 99px; background: color-mix(in srgb, var(--lcl-primary) 14%, transparent); overflow: hidden; }
.lcl-barre-remplie { height: 100%; width: 0; border-radius: inherit; background: var(--lcl-primary); transition: width .3s ease; }
.lcl-dialog[data-mode="indetermine"]:not([data-etat="pret"]) .lcl-barre-remplie { width: 35% !important; animation: lcl-aller-retour 1.6s ease-in-out infinite; }
@keyframes lcl-aller-retour { 0% { transform: translateX(-100%); } 100% { transform: translateX(290%); } }
.lcl-ligne { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; font-size: .9375rem; }
.lcl-statut { margin: 0; font-weight: 600; }
.lcl-pourcent { white-space: nowrap; font-variant-numeric: tabular-nums; color: var(--lcl-primary); font-weight: 700; }
.lcl-message { margin: 0; min-height: 2.6em; font-size: .875rem; line-height: 1.45; color: color-mix(in srgb, var(--lcl-text) 72%, transparent); transition: opacity .3s; }
.lcl-actions { display: flex; justify-content: flex-end; gap: 8px; }
.lcl-bouton { min-height: 44px; padding: 10px 18px; border: 0; border-radius: 99px; background: var(--lcl-primary); color: #fff; font: inherit; font-weight: 700; cursor: pointer; }
.lcl-bouton.lcl-secondaire { background: transparent; color: inherit; border: 1px solid color-mix(in srgb, var(--lcl-text) 25%, transparent); font-weight: 600; }
.lcl-bouton[hidden] { display: none; }
.lcl-dialog :focus-visible { outline: 3px solid var(--lcl-accent); outline-offset: 2px; }
.lcl-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.lcl-dialog.lcl-reduit, .lcl-dialog.lcl-reduit * { animation: none !important; transition: none !important; }
.lcl-dialog.lcl-reduit .lcl-vapeur { opacity: .6; }
@media (prefers-reduced-motion: reduce) {
  .lcl-dialog:not(.lcl-anime), .lcl-dialog:not(.lcl-anime) * { animation: none !important; transition: none !important; }
}
@media (max-width: 420px) { .lcl-corps { padding: 16px; } .lcl-titre { font-size: 1rem; } }
`

const ID = 'chronos-litha-coffee-loader-styles'
export function injecterStyles(doc = document) {
  if (doc.getElementById(ID)) return
  const s = doc.createElement('style')
  s.id = ID
  s.textContent = CSS
  doc.head.appendChild(s)
}
