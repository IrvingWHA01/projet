<script setup>
/**
 * Fiche produit « caméléon », ouverte au clic sur un produit de la boutique du musée,
 * comme la fiche d’une œuvre. La fiche lit les données Decathlon, calcule son profil
 * (catalogue.js → profil) et change de forme, de couleurs, de discours et d’outils :
 *   essentiel  → claire et chaude, une colonne, questions simples      (FicheEssentielle)
 *   equilibre  → claire et sportive, « va-t-elle avec mon jeu ? »       (FicheEquilibre)
 *   technique  → sombre aux couleurs du produit, outils de décision     (FicheTechnique)
 * Les préférences de lecture (taille, épuré, contraste, espacement, niveau) s’appliquent aux trois.
 */
import { computed, nextTick, ref, watch } from 'vue'
import { ArrowLeft, ArrowRight, X } from 'lucide-vue-next'
import BarreLecture from './BarreLecture.vue'
import FicheEssentielle from './FicheEssentielle.vue'
import FicheEquilibre from './FicheEquilibre.vue'
import FicheTechnique from './FicheTechnique.vue'
import { texteOral } from '../../boutique/moteur'
import { arreter, preferences as pref } from '../../boutique/preferences'

const props = defineProps({
  produit: { type: Object, default: null },
  liste: { type: Array, default: () => [] }      // produits de la boutique, pour passer de l’un à l’autre
})
const emit = defineEmits(['fermer', 'changer'])

const dialog = ref(null)
const defile = ref(null)
const pourquoi = ref(false)
const p = computed(() => props.produit)

watch(() => props.produit, async (n, avant) => {
  await nextTick()
  if (n && !dialog.value.open) dialog.value.showModal()
  if (!n && dialog.value?.open) dialog.value.close()
  if (n && avant) defile.value?.scrollTo({ top: 0 })
  pourquoi.value = false
  if (n !== avant) arreter()
})

/* Taille du texte : la fiche est en rem ; on agit sur la racine tant qu’elle est ouverte */
watch([() => pref.texte, () => !!props.produit], ([t, ouvert]) => {
  document.documentElement.style.fontSize = ouvert ? (['100%', '115%', '130%'][t] ?? '100%') : ''
}, { immediate: true })
function fermee() { document.documentElement.style.fontSize = ''; arreter(); emit('fermer') }
// Fermeture au clic sur le fond, seulement si le geste a commencé sur le fond :
// glisser un curseur et relâcher hors de la fiche ne doit pas la fermer
let departFond = false
function debutFond(ev) { departFond = ev.target === dialog.value }
function clicFond(ev) { if (departFond && ev.target === dialog.value) dialog.value.close(); departFond = false }

/* Couleurs : chaque profil a son thème ; la page technique prend la couleur du produit lui-même */
function clair(hexa) {
  const n = parseInt(hexa.slice(1), 16)
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 > 0.6
}
/** Même teinte, plus foncée : k = part de luminosité gardée, saturation renforcée */
function assombrir(hexa, k) {
  const n = parseInt(hexa.slice(1), 16)
  const c = [n >> 16, (n >> 8) & 255, n & 255]
  const moy = (c[0] + c[1] + c[2]) / 3
  return '#' + c.map(x => Math.round(Math.min(255, Math.max(0, (moy + (x - moy) * 2.2) * k))).toString(16).padStart(2, '0')).join('')
}
const theme = computed(() => {
  if (!p.value) return {}
  const type = p.value.profil.type
  const couleur = p.value.modeles[p.value.principal]?.couleur.hexa ?? '#999999'
  if (type === 'technique') {
    // Tons sable tirés du coloris du cadre (beige crème) ; l’accent est la même teinte, assombrie pour le contraste
    const accent = assombrir(clair(couleur) ? couleur : '#DECDBB', 0.46)
    return pref.contraste
      ? { '--fond-page': '#fff', '--surface-page': '#fff', '--encre-page': '#000', '--gris-page': '#1f1f1f', '--trait-page': '#000', '--accent': '#4a3218', '--sur-accent': '#fff', '--accent-texte': '#4a3218', '--accent-doux': '#efe6da', '--etoile': '#7a5200' }
      : { '--fond-page': '#efe9e1', '--surface-page': '#f8f5f0', '--encre-page': '#2b2723', '--gris-page': '#655c52', '--trait-page': '#dbd1c4', '--accent': accent, '--sur-accent': '#ffffff', '--accent-texte': accent, '--accent-doux': 'rgba(138,106,74,.12)', '--etoile': '#a5741c' }
  }
  if (type === 'equilibre') {
    const accent = clair(couleur) ? '#1f4f99' : couleur
    return pref.contraste
      ? { '--fond-page': '#fff', '--surface-page': '#fff', '--encre-page': '#000', '--gris-page': '#1f1f1f', '--trait-page': '#000', '--accent': '#002a6e', '--sur-accent': '#fff', '--accent-texte': '#002a6e', '--accent-doux': '#dbe6f7', '--etoile': '#7a5200' }
      : { '--fond-page': '#f2f5f9', '--surface-page': '#ffffff', '--encre-page': '#14213d', '--gris-page': '#4b586c', '--trait-page': '#d6dde8', '--accent': accent, '--sur-accent': '#ffffff', '--accent-texte': accent, '--accent-doux': '#e3ebf7', '--etoile': '#b07d12' }
  }
  return pref.contraste
    ? { '--fond-page': '#fff', '--surface-page': '#fff', '--encre-page': '#000', '--gris-page': '#1f1f1f', '--trait-page': '#000', '--accent': '#0b3d1c', '--sur-accent': '#fff', '--accent-texte': '#0b3d1c', '--accent-doux': '#dfeee3', '--etoile': '#7a5200' }
    : { '--fond-page': '#f7f4ef', '--surface-page': '#ffffff', '--encre-page': '#1d1d1f', '--gris-page': '#5d5850', '--trait-page': '#e1dbd1', '--accent': '#2b5f3b', '--sur-accent': '#ffffff', '--accent-texte': '#2b5f3b', '--accent-doux': '#e5efe7', '--etoile': '#b07d12' }
})
const NOMS = { essentiel: 'essentielle', equilibre: 'équilibre', technique: 'technique' }
const EXPLIQUE = {
  essentiel: 'un textile simple, pour tous niveaux. Elle reste claire et courte, et répond aux questions pratiques : quelle taille, combien de lots, comment les faire durer.',
  equilibre: 'un matériel simple à prendre en main mais qu’il faut accorder à son jeu. Elle reste claire, et sa question centrale est : va-t-elle avec votre jeu ?',
  technique: 'du matériel pointu, aux nombreux réglages. Elle passe en mode sombre, aux couleurs du produit, avec des outils de décision : taille, géométrie, terrain, atelier.'
}

const position = computed(() => props.liste.findIndex(x => x.id === p.value?.id))
const avant = computed(() => props.liste[position.value - 1] ?? null)
const apres = computed(() => props.liste[position.value + 1] ?? null)

const oral = () => texteOral(p.value, pref.niveau, {
  technique: 'La fiche vous aide ensuite à choisir la taille, la pression des pneus selon le terrain, et à entretenir le vélo.',
  equilibre: 'La fiche vous aide ensuite à choisir la taille du manche et à vérifier si la raquette va avec votre jeu.',
  essentiel: 'La fiche vous aide ensuite à choisir la taille selon votre pointure et le nombre de lots selon vos séances.'
}[p.value.profil.type])
</script>

<template>
  <dialog ref="dialog" class="dialogue" aria-labelledby="nom-produit" @close="fermee" @pointerdown="debutFond" @click="clicFond">
    <div v-if="p" ref="defile" class="produit" :class="[p.profil.type, { epure: pref.epure, contraste: pref.contraste, espacement: pref.espacement }]" :style="theme">
      <header class="entete">
        <p class="lieu"><span class="pastille" aria-hidden="true" />Boutique du musée · {{ p.nature }}</p>
        <button type="button" class="fermer" autofocus aria-label="Fermer la fiche et revenir dans la boutique" @click="dialog.close()">
          <span>Retour en boutique</span><X :size="20" :stroke-width="1.8" />
        </button>
      </header>
      <BarreLecture :texte-oral="oral" />

      <aside class="cameleon secondaire" aria-label="Pourquoi cette fiche a cette forme">
        <button type="button" :aria-expanded="pourquoi" aria-controls="raisons" @click="pourquoi = !pourquoi">
          <span class="pastille" aria-hidden="true" /> Fiche {{ NOMS[p.profil.type] }} : pourquoi cette forme ?
        </button>
        <div v-show="pourquoi" id="raisons" class="raisons">
          <p>Cette fiche s’est construite à partir des données Decathlon. Score de technicité : <strong>{{ p.profil.score }}/7</strong><template v-if="p.profil.raisons.length"> ({{ p.profil.raisons.join(', ') }})</template> :
            {{ EXPLIQUE[p.profil.type] }}</p>
          <p>Votre niveau ({{ pref.niveau === 'decouverte' ? 'je découvre' : pref.niveau === 'expert' ? 'expert' : 'je pratique' }}) change ensuite les mots, les détails affichés et l’ordre des avis.</p>
        </div>
      </aside>

      <main class="corps">
        <FicheTechnique v-if="p.profil.type === 'technique'" :key="p.id" :p="p" />
        <FicheEquilibre v-else-if="p.profil.type === 'equilibre'" :key="p.id" :p="p" />
        <FicheEssentielle v-else :key="p.id" :p="p" />
      </main>

      <nav class="suite" aria-label="Autres produits">
        <button type="button" :disabled="!avant" @click="emit('changer', avant)"><ArrowLeft :size="16" :stroke-width="1.8" /> <span>{{ avant ? avant.nom : 'Premier produit' }}</span></button>
        <button type="button" class="droite" :disabled="!apres" @click="emit('changer', apres)"><span>{{ apres ? apres.nom : 'Dernier produit' }}</span> <ArrowRight :size="16" :stroke-width="1.8" /></button>
      </nav>
      <p class="source">Données : fiches produits Decathlon (Nuit de l’Info 2026). Photos : Decathlon.</p>
    </div>
  </dialog>
</template>

<style scoped>
.dialogue {
  width: min(1320px, 96vw); height: min(940px, 94vh); max-width: none; max-height: none;
  margin: auto; padding: 0; border: 0; border-radius: 4px; overflow: hidden;
  background: #efe9e1; box-shadow: 0 40px 100px rgba(20, 22, 26, .32); user-select: text;
}
.dialogue::backdrop { background: rgba(30, 32, 36, .48); }
.dialogue[open] { animation: ouvre .35s cubic-bezier(.2, .7, .2, 1); }
@keyframes ouvre { from { opacity: 0; transform: translateY(14px); } }

.produit { height: 100%; overflow: auto; overscroll-behavior: contain; background: var(--fond-page); color: var(--encre-page); transition: background .4s, color .4s; }
.entete { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; justify-content: space-between; gap: 16px; height: 56px; padding: 0 var(--marge); background: var(--fond-page); border-bottom: 1px solid var(--trait-page); }
.lieu { display: flex; align-items: center; gap: 10px; margin: 0; font-size: .8125rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--gris-page); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pastille { width: 10px; height: 10px; border-radius: 50%; background: var(--accent); flex: none; }
.fermer { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; padding: 6px 10px; border: 1px solid var(--trait-page); border-radius: 3px; background: transparent; color: inherit; font: inherit; font-size: .875rem; font-weight: 600; cursor: pointer; }
.fermer:hover { border-color: var(--encre-page); }

.cameleon { max-width: 1200px; margin: 0 auto; padding: 14px var(--marge) 0; }
.cameleon > button { display: inline-flex; align-items: center; gap: 10px; min-height: 36px; padding: 6px 14px; border: 1px dashed var(--trait-page); border-radius: 99px; background: transparent; color: var(--gris-page); font: inherit; font-size: .875rem; cursor: pointer; }
.cameleon > button:hover { color: var(--encre-page); }
.raisons { margin-top: 10px; padding: 14px 18px; max-width: 760px; background: var(--surface-page); border: 1px solid var(--trait-page); font-size: .9375rem; line-height: 1.55; }
.raisons p { margin: 0 0 8px; }
.raisons p:last-child { margin: 0; }

.suite { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; max-width: 1200px; margin: 0 auto; padding: 24px var(--marge); border-top: 1px solid var(--trait-page); }
.suite button { display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 0; border: 0; background: none; color: inherit; font: inherit; font-weight: 600; cursor: pointer; text-align: left; }
.suite button:disabled { color: var(--gris-page); cursor: default; font-weight: 400; }
.suite .droite { justify-content: flex-end; text-align: right; }
.suite button:not(:disabled):hover span { text-decoration: underline; text-underline-offset: 4px; }
.source { max-width: 1200px; margin: 0 auto; padding: 0 var(--marge) 32px; font-size: .75rem; color: var(--gris-page); }
button:focus-visible { outline: 2px solid var(--accent-texte); outline-offset: 2px; }

/* Dans la fiche, la barre de sections du vélo se colle sous l’en-tête */
.produit :deep(.sections) { top: 56px; }

/* Lecture épurée : une colonne, sans images décoratives ni blocs secondaires */
.epure :deep(.secondaire) { display: none !important; }
.epure :deep(.hero), .epure :deep(.haut), .epure :deep(.deux), .epure :deep(.trois), .epure :deep(.duree), .epure :deep(.benefices), .epure :deep(.accessoires) { grid-template-columns: 1fr !important; }
.epure :deep(.visuel), .epure :deep(.image-principale) { max-height: 280px; min-height: 0; aspect-ratio: auto; }
.epure :deep(.visuel img), .epure :deep(.image-principale img) { max-height: 260px; }
.epure :deep(.fiche) { max-width: 760px; margin-inline: auto; }
.epure :deep(.velo), .epure :deep(.sections) { display: none; }

/* Contraste renforcé : soulignés et bordures marquées */
.contraste :deep(a) { text-decoration: underline; }
.contraste :deep(button), .contraste :deep(input), .contraste :deep(select) { border-width: 2px !important; }

/* Texte espacé (recommandations pour la dyslexie) */
.espacement :deep(p), .espacement :deep(li), .espacement :deep(dd), .espacement :deep(summary), .espacement :deep(td) {
  line-height: 1.9 !important; letter-spacing: .04em; word-spacing: .14em;
}

@media (max-width: 760px) {
  .dialogue { width: 100vw; height: 100dvh; border-radius: 0; }
  .fermer span { display: none; }
  .lieu { font-size: .6875rem; }
}
@media (prefers-reduced-motion: reduce) {
  .dialogue[open] { animation: none; }
  .produit, .produit :deep(*) { transition: none !important; }
}
</style>
