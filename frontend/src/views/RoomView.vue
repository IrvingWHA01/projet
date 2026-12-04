<script setup>
/**
 * Salle du musée en plein écran, visitée à la première personne.
 * La 3D est dans src/three/MuseeScene.js ; ici : la barre du haut,
 * les cartels HTML accrochés aux objets, et la fiche détaillée.
 */
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Minimize2, ShoppingBag, X } from 'lucide-vue-next'
import FicheExposition from '../components/museum/FicheExposition.vue'
import FicheProduit from '../components/boutique/FicheProduit.vue'
import PauseCafe from '../components/boutique/PauseCafe.vue'
import FicheSouvenir from '../components/boutique/FicheSouvenir.vue'
import { BOUTIQUE, anneesDe, etages, expositionsDe, lieuParId, numeroSalle, parcours } from '../data/salles'
import { chargerTout, image } from '../boutique/catalogue'
import { activiteDeLaSalle } from '../data/activites'
import { MuseeScene } from '../three/MuseeScene'

const props = defineProps({ id: String })
const router = useRouter()

// Le parcours contient les salles et la boutique (entre la salle 2 et la salle 3)
const salle = lieuParId(props.id)
const index = parcours.indexOf(salle)
const precedente = parcours[index - 1] ?? null
const suivante = parcours[index + 1] ?? null
const estBoutique = !!salle?.boutique
const expos = ref(salle && !estBoutique ? expositionsDe(salle) : [])
const produits = ref([])          // boutique : produits Decathlon chargés
const produitOuvert = ref(null)
const cafeOuvert = ref(null)      // boutique : socle « Pause café » (défi Litha Espresso)
const souvenirOuvert = ref(null)  // boutique : t-shirt du musée
const nomLieu = s => (s.boutique ? 'Boutique' : `Salle ${numeroSalle(s)}`)
const hall = { path: '/museum', query: { etage: salle?.etage } }
// Expérience interactive de l’étage, si elle se trouve dans cette salle
const experience = salle ? activiteDeLaSalle(salle) : null

// Cartels des passages
const sens = (s, defaut) => (s?.boutique ? 'Boutique du musée' : estBoutique && s ? `Salle ${numeroSalle(s)}` : defaut)
const portes = [
  { cle: 'suivante', salle: suivante, sens: sens(suivante, 'Salle suivante') },
  { cle: 'precedente', salle: precedente, sens: sens(precedente, 'Salle précédente') }
]

const canvas = ref(null)
const charge = ref(false)
const voile = ref(true)
const aide = ref(true)
const ouverte = ref(null)
const modeFiche = ref('fiche')     // 'fiche' ou 'activite'
const info = ref(null)
const plaqueGauche = ref(null)    // aligne la plaque sous le titre de la salle
const survol = ref(null)
const pleinEcran = ref(false)
const peutPleinEcran = typeof document !== 'undefined' && !!document.documentElement.requestFullscreen
const tactile = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
const reduit = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const qualite = tactile || (typeof window !== 'undefined' && window.innerWidth < 900) ? 'basse' : 'haute'

const cartels = new Map()
const lierCartel = cle => el => { if (el) cartels.set(cle, el); else cartels.delete(cle) }

let scene, detruit = false, timers = []
const plus = (f, ms) => timers.push(setTimeout(f, ms))

/** Appelée à chaque image par la scène : place les cartels sur leurs objets. */
function placerCartels(liste) {
  for (const a of liste) {
    const el = cartels.get(a.cle)
    if (!el) continue
    el.style.transform = `translate3d(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px, 0) translateX(-50%) scale(${a.echelle.toFixed(3)})`
    el.classList.toggle('cache', !a.visible)
  }
}

/** Survol du cartel d’une porte : la porte s’entrouvre comme au survol 3D. */
function viserPorte(cle) { if (scene) scene.survole = cle }

function aller(cible) {
  voile.value = true
  const chemin = cible ? `/museum/salle/${cible.id}` : hall
  plus(() => router.push(chemin), reduit ? 0 : 400)
}

function ouvrir(expo, mode = 'fiche') {
  survol.value = null
  if (scene) scene.pause = true
  if (expo.produit) { produitOuvert.value = expo.produit; return }      // boutique : fiche caméléon
  if (expo.special === 'cafe') { cafeOuvert.value = expo; return }
  if (expo.special === 'souvenir') { souvenirOuvert.value = expo; return }
  modeFiche.value = mode
  ouverte.value = expo
  survol.value = null
  if (scene) scene.pause = true
}
function fermer() {
  ouverte.value = null
  produitOuvert.value = null
  cafeOuvert.value = null
  souvenirOuvert.value = null
  if (scene) scene.pause = false
}

function basculerPleinEcran() {
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen().catch(() => {})
}
const majPleinEcran = () => { pleinEcran.value = !!document.fullscreenElement }

/** Photo fixe de la salle pour l’expérience des lunettes. */
const photographier = () => scene?.photographier() ?? null

function alignerPlaque() {
  const el = info.value
  if (!el || window.innerWidth <= 760) { plaqueGauche.value = null; return }
  plaqueGauche.value = el.offsetLeft + parseFloat(getComputedStyle(el).paddingLeft) + 'px'
}

onMounted(async () => {
  if (!salle) return router.replace('/museum')
  document.addEventListener('fullscreenchange', majPleinEcran)
  majPleinEcran()
  await nextTick()
  alignerPlaque()
  window.addEventListener('resize', alignerPlaque)
  if (estBoutique) {
    // Trois produits en vitrine ; la photo de la vitrine prend le coloris disponible le plus foncé
    try { produits.value = await chargerTout() } catch { produits.value = [] }
    const fonce = p => {
      const dispo = p.modeles.filter(m => m.tailles.some(t => t.dispo) && m.images.length)
      const lum = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 }
      return (dispo.length ? dispo : p.modeles).reduce((a, b) => (lum(b.couleur.hexa) < lum(a.couleur.hexa) ? b : a))
    }
    expos.value = ['murGauche', 'murCentre', 'murDroit'].map(place => {
      const p = produits.value.find(x => x.id === salle.emplacements[place])
      return p && { place, expo: { id: p.id, titre: p.court, annee: p.nature.charAt(0).toUpperCase() + p.nature.slice(1), image: image(fonce(p).images[0], 900), produit: p } }
    }).filter(Boolean)
    expos.value.push(
      { place: 'socleCafe', expo: { id: 'pause-cafe', titre: 'Pause café', annee: 'Défi Litha Espresso', image: '/images/boutique/mug-noir.webp', special: 'cafe' } },
      { place: 'murLateral', expo: { id: 'tshirt-2046', titre: 'T-shirt « J’ai visité 2046 »', annee: 'Création du musée · 15 €', image: '/images/boutique/tshirt-2046.webp', special: 'souvenir' } }
    )
    if (detruit) return
  }
  const s = await MuseeScene.creer(canvas.value, {
    expos: expos.value,
    precedente,
    suivante,
    boutique: estBoutique,
    reduit,
    qualite,
    panorama: etages.find(e => e.numero === salle.etage)?.panorama,
    callbacks: {
      charge: () => {
        charge.value = true
        voile.value = false
        plus(() => { aide.value = false }, 5000)
      },
      ouvrir,
      aller,
      survol: cle => { survol.value = cle },
      ancres: placerCartels
    }
  })
  if (detruit) s.detruire()
  else scene = s
})

onBeforeUnmount(() => {
  detruit = true
  timers.forEach(clearTimeout)
  scene?.detruire()
  document.removeEventListener('fullscreenchange', majPleinEcran)
  window.removeEventListener('resize', alignerPlaque)
})
</script>

<template>
  <div v-if="salle" class="experience">
    <!-- Barre du haut -->
    <header class="barre">
      <RouterLink to="/" class="marque">Chronos</RouterLink>
      <div ref="info" class="salle-info">
        <span class="lieu">Étage {{ salle.etage }} · {{ nomLieu(salle) }}</span>
        <h1>{{ salle.titre }} <span>{{ anneesDe(salle) }}</span></h1>
      </div>
      <nav class="actions" aria-label="Navigation de la salle">
        <RouterLink v-if="!estBoutique" :to="`/museum/salle/${BOUTIQUE.id}`" class="lien vers-boutique" aria-label="Boutique du musée" title="Boutique du musée">
          <ShoppingBag :size="17" :stroke-width="1.7" /><span>Boutique</span>
        </RouterLink>
        <RouterLink :to="hall" class="lien plan">Plan du musée</RouterLink>
        <button v-if="peutPleinEcran" type="button" class="icone" :aria-label="pleinEcran ? 'Quitter le plein écran' : 'Plein écran'" :title="pleinEcran ? 'Quitter le plein écran' : 'Plein écran'" @click="basculerPleinEcran">
          <Minimize2 v-if="pleinEcran" :size="18" :stroke-width="1.6" /><Maximize2 v-else :size="18" :stroke-width="1.6" />
        </button>
        <RouterLink :to="hall" class="icone" aria-label="Quitter la salle" title="Quitter la salle"><X :size="20" :stroke-width="1.6" /></RouterLink>
      </nav>
    </header>

    <div class="vue">
      <!-- Plaque de l’expérience interactive, sous le titre de la salle -->
      <button
        v-if="experience"
        type="button"
        class="plaque"
        :style="plaqueGauche ? { left: plaqueGauche } : null"
        @click="ouvrir(experience.expo, 'activite')"
      >
        <span class="plaque-sur">Expérience interactive</span>
        <span class="plaque-invite">{{ experience.activite.invite }} <ArrowUpRight :size="16" :stroke-width="1.8" /></span>
      </button>
      <p v-if="estBoutique" class="plaque plaque-boutique" :style="plaqueGauche ? { left: plaqueGauche } : null">
        <span class="plaque-sur">Défi Decathlon · Fiches caméléon</span>
        <span class="plaque-invite">Touchez un produit : sa fiche prend sa forme</span>
      </p>
      <canvas ref="canvas" class="scene" tabindex="0" aria-label="Salle du musée en 3D. Flèches ou ZQSD pour se déplacer." />

      <!-- Cartels des objets -->
      <button
        v-for="{ expo } in expos"
        :key="expo.id"
        :ref="lierCartel(expo.id)"
        type="button"
        class="cartel cache"
        :class="{ actif: survol === expo.id }"
        @click="ouvrir(expo)"
      >
        <span class="annee">{{ expo.annee }}<template v-if="expo.concept"> · Concept</template></span>
        <span class="titre">{{ expo.titre }}</span>
        <span class="decouvrir">{{ expo.special === 'cafe' ? 'Préparer un café' : expo.produit || expo.special ? 'Voir la fiche' : 'Découvrir' }} <ArrowRight :size="14" :stroke-width="2" /></span>
      </button>

      <!-- Cartels des passages -->
      <button
        v-for="p in portes"
        :key="p.cle"
        :ref="lierCartel(p.cle)"
        type="button"
        class="cartel porte cache"
        :class="{ actif: survol === p.cle, boutique: p.salle?.boutique }"
        @click="aller(p.salle)"
        @mouseenter="viserPorte(p.cle)"
        @mouseleave="viserPorte(null)"
      >
        <span class="annee">{{ p.salle ? p.sens : 'Retour' }}</span>
        <span class="titre">{{ p.salle ? p.salle.titre : 'Plan du musée' }}</span>
        <span class="decouvrir">
          <template v-if="p.salle?.boutique">Chaussettes, vélo gravel, raquette</template><template v-else-if="p.salle">{{ anneesDe(p.salle) }}</template><template v-else>Étage {{ salle.etage }}</template>
          <ArrowRight :size="14" :stroke-width="2" />
        </span>
      </button>

      <div class="voile" :class="{ visible: voile }" aria-hidden="true" />
      <p v-if="!charge" class="chargement" role="status">Ouverture de la salle…</p>

      <Transition name="fondu">
        <div v-if="aide && charge" class="aide" role="note">
          <template v-if="tactile">
            <p><strong>Glissez</strong> pour regarder</p>
            <p><strong>Touchez le sol</strong> pour avancer</p>
          </template>
          <template v-else>
            <p class="ligne-touches">
              <span class="touches" aria-hidden="true"><kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd></span>
              <span class="ou" aria-hidden="true">ou</span>
              <span class="touches" aria-hidden="true"><kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd></span>
              <span><span class="sr-seul">ZQSD ou flèches : </span>marcher</span>
            </p>
            <p><strong>À la souris</strong> : glissez pour regarder, cliquez au sol pour avancer</p>
          </template>
        </div>
      </Transition>

      <nav class="voisines" aria-label="Salles voisines">
        <button type="button" class="lien" @click="aller(precedente)"><ArrowLeft :size="15" :stroke-width="1.8" /> {{ precedente ? sens(precedente, 'Salle précédente') : 'Plan du musée' }}</button>
        <button type="button" class="lien" :class="{ 'vers-boutique': suivante?.boutique }" @click="aller(suivante)">{{ suivante ? sens(suivante, 'Salle suivante') : 'Plan du musée' }} <ArrowRight :size="15" :stroke-width="1.8" /></button>
      </nav>
    </div>

    <FicheExposition
      v-model:mode="modeFiche"
      :expo="ouverte"
      :liste="expos.map(x => x.expo)"
      :photographier="photographier"
      @changer="e => { modeFiche = 'fiche'; ouverte = e }"
      @fermer="fermer"
    />
    <FicheProduit :produit="produitOuvert" :liste="produits" @changer="p => { produitOuvert = p }" @fermer="fermer" />
    <PauseCafe :expo="cafeOuvert" @fermer="fermer" />
    <FicheSouvenir :expo="souvenirOuvert" @fermer="fermer" />
  </div>
</template>

<style scoped>
.experience { position: fixed; inset: 0; display: flex; flex-direction: column; background: var(--fond); color: var(--graphite); user-select: none; }

/* Barre du haut */
.barre {
  display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: clamp(16px, 3vw, 40px);
  height: 64px; padding-inline: var(--marge); border-bottom: 1px solid var(--trait); background: var(--fond); flex: none;
}
.marque { font-size: 14px; font-weight: 700; letter-spacing: .32em; text-transform: uppercase; }
.salle-info { display: flex; align-items: baseline; gap: 18px; min-width: 0; padding-left: clamp(16px, 3vw, 40px); border-left: 1px solid var(--trait); }
.lieu { font-size: 12px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: var(--gris); white-space: nowrap; }
h1 { margin: 0; font-size: 16px; font-weight: 600; letter-spacing: -.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
h1 span { margin-left: 8px; font-weight: 400; color: var(--gris); font-variant-numeric: tabular-nums; }
.actions { display: flex; align-items: center; gap: 6px; }
.plan { font-size: 14px; margin-right: 14px; }
.icone { display: grid; place-items: center; width: 40px; height: 40px; border: 0; background: none; cursor: pointer; color: var(--graphite); border-radius: 2px; }
.icone:hover { background: var(--pierre); }

/* Plaque d’expérience interactive */
.plaque {
  position: absolute; top: 14px; left: var(--marge); z-index: 3;
  display: flex; flex-direction: column; align-items: flex-start; gap: 3px; max-width: calc(100% - 2 * var(--marge));
  padding: 9px 16px 10px 14px; border: 0; border-left: 2px solid var(--cobalt); border-radius: 0 2px 2px 0;
  background: rgba(250, 248, 244, .94); box-shadow: 0 6px 18px rgba(30, 32, 36, .08);
  cursor: pointer; text-align: left; color: var(--graphite);
}
.plaque-sur { font-size: 10.5px; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; color: var(--gris); }
.plaque-invite {
  display: inline-flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 600; letter-spacing: -.01em;
  text-decoration: underline; text-decoration-color: transparent; text-underline-offset: 4px; transition: text-decoration-color .2s;
}
.plaque-invite svg { color: var(--cobalt); flex: none; transition: transform .2s; }
.plaque:hover .plaque-invite, .plaque:focus-visible .plaque-invite { text-decoration-color: currentColor; }
.plaque:hover .plaque-invite svg { transform: translate(2px, -2px); }

/* Vue 3D */
.vue { position: relative; flex: 1; overflow: hidden; }
.scene { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: none; cursor: grab; outline: none; }
.scene:active { cursor: grabbing; }

/* Cartel : année, titre ; « Découvrir » au survol ou au focus */
.cartel {
  position: absolute; left: 0; top: 0; z-index: 2; transform-origin: 50% 0;
  display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 6px 10px 8px;
  border: 0; background: none; cursor: pointer; text-align: center; white-space: nowrap;
  transition: opacity .3s;
}
.cartel.cache { opacity: 0; pointer-events: none; }
.cartel .annee { font-size: 12px; font-weight: 600; letter-spacing: .08em; color: var(--gris); font-variant-numeric: tabular-nums; }
.cartel .titre {
  font-size: 17px; font-weight: 600; letter-spacing: -.01em; color: var(--graphite);
  text-decoration: underline; text-decoration-color: transparent; text-underline-offset: 4px; text-decoration-thickness: 1.5px;
  transition: text-decoration-color .2s;
}
.cartel .decouvrir {
  display: inline-flex; align-items: center; gap: 5px; margin-top: 2px; font-size: 13px; font-weight: 600; color: var(--cobalt);
  opacity: 0; transform: translateY(-3px); transition: opacity .2s, transform .2s;
}
.cartel:hover .titre, .cartel:focus-visible .titre, .cartel.actif .titre { text-decoration-color: var(--cobalt); }
.cartel:hover .decouvrir, .cartel:focus-visible .decouvrir, .cartel.actif .decouvrir { opacity: 1; transform: none; }
.cartel:focus-visible { outline-offset: 2px; }
.cartel.porte .titre { font-size: 15px; font-weight: 500; }
.cartel.porte .decouvrir { opacity: 1; transform: none; color: var(--gris); font-weight: 500; }
.cartel.porte:hover .decouvrir, .cartel.porte.actif .decouvrir { color: var(--cobalt); }
.cartel.porte.boutique .annee { color: #8a5a2e; }
.vers-boutique { color: #8a5a2e; }
.actions .vers-boutique { display: inline-flex; align-items: center; gap: 6px; margin-right: 18px; font-size: 14px; font-weight: 600; }
.plaque-boutique { cursor: default; border-left-color: #b98a5e; }
.plaque-boutique .plaque-invite { text-decoration: none; }

.voile { position: absolute; inset: 0; z-index: 4; background: var(--fond); opacity: 0; pointer-events: none; transition: opacity .9s ease; }
.voile.visible { opacity: 1; transition-duration: .35s; }
.chargement { position: absolute; inset: 0; z-index: 5; display: grid; place-items: center; margin: 0; font-size: 14px; color: var(--gris); }

.aide {
  position: absolute; left: var(--marge); bottom: 22px; z-index: 3; width: max-content; max-width: calc(100% - 2 * var(--marge));
  display: grid; gap: 8px; justify-items: start; padding: 14px 22px 15px; text-align: left;
  background: var(--surface); color: var(--graphite); border: 1px solid var(--trait); border-bottom: 2px solid var(--cobalt);
  box-shadow: 0 14px 40px rgba(20, 22, 26, .18); font-size: 15px; pointer-events: none;
  animation: aide-pouls 2.4s ease-out 2;
}
.aide p { margin: 0; line-height: 1.4; }
.ligne-touches { display: flex; align-items: center; gap: 10px; font-weight: 600; }
.touches { display: inline-flex; gap: 4px; }
.aide kbd {
  display: inline-grid; place-items: center; min-width: 30px; height: 30px; padding: 0 6px; font: 600 14px var(--police);
  background: #fff; border: 1px solid #b9b5ac; border-bottom-width: 3px; border-radius: 5px; color: var(--graphite);
}
.aide .ou { font-size: 13px; font-weight: 500; color: var(--gris); }
.sr-seul { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@keyframes aide-pouls { 0% { box-shadow: 0 14px 40px rgba(20, 22, 26, .18), 0 0 0 0 rgba(29, 72, 200, .35); } 70%, 100% { box-shadow: 0 14px 40px rgba(20, 22, 26, .18), 0 0 0 16px rgba(29, 72, 200, 0); } }
@media (prefers-reduced-motion: reduce) { .aide { animation: none; } }
.fondu-enter-active, .fondu-leave-active { transition: opacity .8s; }
.fondu-enter-from, .fondu-leave-to { opacity: 0; }

.voisines { position: absolute; right: var(--marge); bottom: 18px; z-index: 3; display: flex; gap: 28px; }
.voisines button { white-space: nowrap; display: inline-flex; align-items: center; gap: 6px; padding: 4px 0; border: 0; background: none; cursor: pointer; font-size: 14px; font-weight: 500; }

@media (max-width: 760px) {
  .barre { grid-template-columns: 1fr auto; height: 56px; }
  .marque { display: none; }
  .salle-info { flex-direction: column; align-items: stretch; gap: 0; padding-left: 0; border-left: 0; overflow: hidden; }
  .lieu { font-size: 11px; }
  h1 { font-size: 15px; }
  h1 span { display: none; }
  .plan { display: none; }
  .actions .vers-boutique { margin-right: 4px; }
  .actions .vers-boutique span { display: none; }
  .cartel .titre { font-size: 15px; }
  .cartel .decouvrir { opacity: 1; transform: none; }
  .aide { bottom: 56px; padding: 10px 16px 11px; font-size: 14px; }
  .voisines { left: var(--marge); justify-content: space-between; gap: 12px; }
  .voisines button { font-size: 13px; }
  .plaque { top: 10px; padding: 7px 12px 8px 11px; }
  .plaque-sur { font-size: 10px; }
  .plaque-invite { font-size: 14px; }
}
</style>
