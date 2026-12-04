<script setup>
/**
 * Fiche « technique » (matériel pour pratiquants, ex. vélo gravel) :
 * page sombre et dense, navigation par sections, outils de décision —
 * taille selon la stature, géométrie par taille, terrain, atelier et seconde vie.
 */
import { computed, ref } from 'vue'
import { ExternalLink, FileText, Wrench } from 'lucide-vue-next'
import { image, tailleVelo } from '../../boutique/catalogue'
import { benefices, chapeau, lexique } from '../../boutique/moteur'
import { preferences as pref } from '../../boutique/preferences'
import AvisIntelligents from './AvisIntelligents.vue'

const props = defineProps({ p: { type: Object, required: true } })
const v = computed(() => props.p.velo)
const modele = computed(() => props.p.modeles[props.p.principal])
const iImage = ref(0)
const virgule = n => String(n).replace('.', ',')
const recherche = r => `https://www.decathlon.fr/search?Ntt=${r}`

/* ---------- 1. Taille ---------- */
const stature = ref(176)
const conseil = computed(() => tailleVelo(v.value.gabarits, Number(stature.value)))
const taille = ref('')
const tailleAffichee = computed(() => taille.value || conseil.value.taille || 'M')
function suivreStature() { taille.value = conseil.value.taille ?? '' }
suivreStature()
const dispo = t => modele.value.tailles.find(x => x.taille === t)
const gabarit = t => v.value.gabarits[t]
const delai = computed(() => (modele.value.delai === 'ud-0-48' ? 'expédié sous 48 h' : null))

/* ---------- 2. Géométrie de la taille choisie ---------- */
const cotes = computed(() => {
  const t = tailleAffichee.value
  return [
    { id: 'cintre', nom: 'Largeur du cintre', val: v.value.cintre[t] },
    { id: 'potence', nom: 'Potence', val: v.value.potence[t] },
    { id: 'manivelle', nom: 'Manivelles', val: v.value.manivelle[t] },
    { id: 'tige', nom: 'Tige de selle', val: v.value.tige[t] },
    { id: 'poids', nom: 'Poids', val: v.value.poids[t]?.replace(' Kg', ' kg') }
  ].filter(c => c.val)
})
const cote = ref('cintre')

/* ---------- 3. Terrain ---------- */
const TERRAINS = [
  { id: 'route', nom: 'Route', reglage: 1, rubrique: 'TRANSMISSION', texte: 'Sur le bitume, gonflez au maximum de la plage : le vélo roule plus vite et plus léger.' },
  { id: 'gravier', nom: 'Gravier', reglage: 0.55, rubrique: 'PNEUS', texte: 'Sur le gravier, une pression moyenne garde l’adhérence sans perdre trop de vitesse.' },
  { id: 'chemin', nom: 'Chemin, sous-bois', reglage: 0.3, rubrique: 'CINTRE', texte: 'Sur les chemins cassants, baissez la pression pour le confort ; le cintre évasé aide à garder le contrôle.' },
  { id: 'boue', nom: 'Boue, rocaille', reglage: 0, rubrique: 'FREINAGE', texte: 'Dans la boue, la pression mini maximise l’accroche ; les freins hydrauliques restent réguliers mouillés.' },
  { id: 'voyage', nom: 'Voyage chargé', reglage: 0.85, rubrique: 'FOURCHE', texte: 'Chargé, restez dans le haut de la plage pour protéger les jantes ; les inserts de fourche portent des sacoches.' }
]
const terrain = ref('gravier')
const t = computed(() => TERRAINS.find(x => x.id === terrain.value))
// Poids total (cycliste + bagages), borné par la charge maximale de la fiche
const poidsTotal = ref(75)
const pression = computed(() => {
  const { min, max } = v.value.pression
  // Repère de l’équipe : le terrain fixe 75 % du réglage, le poids les 25 % restants
  const k = (Number(poidsTotal.value) - 45) / ((v.value.chargeMax ?? 110) - 45)
  const r = Math.min(1, Math.max(0, t.value.reglage * 0.75 + k * 0.25 + (t.value.reglage === 1 ? 0.25 : 0)))
  return Math.round((min + (max - min) * r) * 10) / 10
})
const posPression = computed(() => ((pression.value - v.value.pression.min) / (v.value.pression.max - v.value.pression.min)) * 100)
const rubriqueTerrain = computed(() => props.p.rubriques.find(r => r.titre.includes(t.value.rubrique)))
const accessoires = computed(() => {
  const l = []
  if (['chemin', 'boue'].includes(terrain.value) && v.value.refsTubeless.length) {
    l.push({ nom: 'Valves tubeless', ref: v.value.refsTubeless[0], pourquoi: 'Les pneus passent en tubeless : moins de crevaisons sur silex et racines.' })
    if (v.value.refsTubeless[1]) l.push({ nom: 'Liquide préventif', ref: v.value.refsTubeless[1], pourquoi: 'Il bouche seul les petites coupures du pneu.' })
  }
  if (terrain.value === 'voyage' && v.value.refProtection) l.push({ nom: 'Adhésifs de protection du cadre', ref: v.value.refProtection, pourquoi: 'Les sacoches frottent sur la peinture : la fiche conseille ces protections.' })
  if (pref.niveau !== 'decouverte') l.push({ nom: 'Pédales automatiques', ref: null, pourquoi: 'Livré avec des pédales plates ; la fiche conseille des automatiques pour exploiter le vélo.' })
  return l
})

/* ---------- 4. Composants ---------- */
const RUBRIQUES_TECH = computed(() => props.p.rubriques.filter(r => !/CHOISIR LA TAILLE|POIDS DU VELO|PETITES CHOSES|CONSEILS D'ENTRETIEN|PROTECTION DU CADRE/.test(r.titre)))
const titreLisible = s => s.charAt(0) + s.slice(1).toLowerCase().replace('sram', 'SRAM').replace('grvl af', 'GRVL AF').replace('gravel af', 'Gravel AF').replace('hutchinson touareg', 'Hutchinson Touareg').replace('1x12', '1×12')

/* ---------- 5. Atelier et seconde vie ---------- */
const entretien = computed(() => props.p.rubriques.find(r => /CONSEILS D'ENTRETIEN/.test(r.titre))?.texte ?? '')
const CHECK = computed(() => [
  { id: 'pression', texte: `Pression des pneus entre ${virgule(v.value.pression.min)} et ${virgule(v.value.pression.max)} bar` },
  { id: 'freins', texte: 'Freins : les leviers mordent avant de toucher le cintre' },
  { id: 'axes', texte: 'Axes de roue serrés' },
  { id: 'chaine', texte: 'Chaîne propre et lubrifiée' },
  { id: 'eclairage', texte: 'Éclairage avant et arrière (fourni) chargé' }
])
const coche = ref({})
const nbCoche = computed(() => CHECK.value.filter(c => coche.value[c.id]).length)
const garanties = computed(() => (props.p.garantie.detail ?? '').replace(/\.$/, '').split(/,\s*/).map(s => s.trim()).filter(Boolean))

const textes = computed(() => benefices(props.p, pref.niveau))
const mots = computed(() => lexique(props.p))
const chapo = computed(() => chapeau(props.p, pref.niveau))

// La fiche défile dans sa fenêtre : on fait défiler jusqu’à la section sans changer l’URL
function allerA(id) {
  const el = document.getElementById(id)
  el?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  el?.querySelector('h2')?.setAttribute('tabindex', '-1')
  el?.querySelector('h2')?.focus({ preventScroll: true })
}
const SECTIONS = [
  { id: 'taille', nom: 'Taille' }, { id: 'geometrie', nom: 'Géométrie' }, { id: 'terrain', nom: 'Terrain' },
  { id: 'composants', nom: 'Composants' }, { id: 'atelier', nom: 'Atelier' }, { id: 'avis-velo', nom: 'Avis' }
]
</script>

<template>
  <article class="fiche">
    <!-- En-tête produit -->
    <section class="hero" aria-labelledby="nom-produit">
      <div class="visuel">
        <img :src="image(modele.images[iImage], 1200)" :alt="`${p.nom}, coloris ${modele.couleur.nom}, vue ${iImage + 1}`" width="1200" height="1200" />
        <div class="vignettes secondaire" role="group" aria-label="Autres vues">
          <button v-for="(img, i) in modele.images.slice(0, 6)" :key="img" type="button" :aria-pressed="iImage === i" :aria-label="`Vue ${i + 1}`" @click="iImage = i">
            <img :src="image(img, 120)" alt="" width="120" height="120" loading="lazy" />
          </button>
        </div>
      </div>
      <div class="infos">
        <p class="surtitre">{{ p.marque }} · {{ p.nature }} · {{ modele.couleur.nom }}</p>
        <h1 id="nom-produit">{{ p.nom }}</h1>
        <p class="chapo">{{ chapo }}</p>
        <dl class="chiffres">
          <div><dt>Poids (M)</dt><dd>{{ v.poids.M?.replace(' Kg', ' kg') }}</dd></div>
          <div><dt>Transmission</dt><dd>1×12</dd></div>
          <div><dt>Pneus</dt><dd>45 mm</dd></div>
          <div><dt>Charge max.</dt><dd>{{ v.chargeMax }} kg</dd></div>
          <div><dt>Cadre</dt><dd>Garanti à vie</dd></div>
          <div><dt>Avis</dt><dd>{{ virgule(p.note) }}/5 <small>({{ p.nbAvis }})</small></dd></div>
        </dl>
        <a :href="modele.url" target="_blank" rel="noopener" class="bouton">Voir sur decathlon.fr <ExternalLink :size="16" :stroke-width="2" /><span class="sr">(nouvel onglet)</span></a>
      </div>
    </section>

    <nav class="sections" aria-label="Sections de la fiche">
      <a v-for="s in SECTIONS" :key="s.id" :href="`#${s.id}`" @click.prevent="allerA(s.id)">{{ s.nom }}</a>
    </nav>

    <!-- 1. Taille -->
    <section id="taille" class="bloc" aria-labelledby="t-taille">
      <p class="numero" aria-hidden="true">01</p>
      <h2 id="t-taille">Quelle taille pour vous ?</h2>
      <div class="deux">
        <div>
          <label for="stature" class="label">Votre taille : <strong>{{ stature }} cm</strong></label>
          <input id="stature" v-model.number="stature" type="range" min="145" max="205" step="1" :aria-valuetext="`${stature} centimètres`" @input="suivreStature" />
          <div class="graduations" aria-hidden="true"><span>145</span><span>175</span><span>205 cm</span></div>
          <p class="verdict" role="status">
            <template v-if="conseil.taille">
              Taille conseillée : <strong>{{ conseil.taille }}</strong>
              <template v-if="conseil.entreDeux"> (vous êtes entre {{ conseil.taille }} et {{ conseil.autre }})</template>
            </template>
            <template v-else-if="conseil.hors === 'petit'">En dessous de {{ gabarit('XS').min }} cm, ce vélo sera trop grand.</template>
            <template v-else>Au-dessus de {{ gabarit('XL').max }} cm, voyez la taille XXL en magasin pour un essai.</template>
          </p>
          <p v-if="conseil.entreDeux && v.conseilTaille" class="note-fiche">« {{ v.conseilTaille }} » — conseil de la fiche Decathlon.</p>
          <p v-else class="note-fiche">La longueur des jambes et des bras compte aussi : en cas de doute, un essai en magasin tranche.</p>
        </div>
        <div>
          <table class="tableau">
            <caption class="sr">Tailles, statures et disponibilité</caption>
            <thead><tr><th scope="col">Taille</th><th scope="col">Stature</th><th scope="col">Disponibilité</th></tr></thead>
            <tbody>
              <tr v-for="x in modele.tailles" :key="x.taille" :class="{ choisie: tailleAffichee === x.taille }" @click="taille = x.taille">
                <th scope="row"><button type="button" :aria-pressed="tailleAffichee === x.taille" @click.stop="taille = x.taille">{{ x.taille }}</button></th>
                <td>{{ gabarit(x.taille) ? `${gabarit(x.taille).min}–${gabarit(x.taille).max} cm` : 'hors tableau' }}</td>
                <td>
                  <span v-if="x.enLigne">En ligne<template v-if="delai">, {{ delai }}</template></span>
                  <span v-if="x.magasins"><template v-if="x.enLigne"> · </template>{{ x.magasins }} magasin{{ x.magasins > 1 ? 's' : '' }}</span>
                  <span v-if="!x.dispo" class="gris">Indisponible</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- 2. Géométrie -->
    <section id="geometrie" class="bloc" aria-labelledby="t-geo">
      <p class="numero" aria-hidden="true">02</p>
      <h2 id="t-geo">Taille {{ tailleAffichee }} : ce qui change avec la taille</h2>
      <div class="deux">
        <svg viewBox="0 0 520 300" class="velo" role="img" :aria-label="`Schéma du vélo en taille ${tailleAffichee}`">
          <circle cx="110" cy="200" r="78" class="roue" /><circle cx="410" cy="200" r="78" class="roue" />
          <path d="M110 200 L215 205 L355 95 L195 92 Z M215 205 L180 70 M355 95 L410 200 M355 95 L362 62" class="cadre" />
          <g :class="['c', { on: cote === 'cintre' }]"><path d="M350 62 L390 60 Q402 60 404 72 L404 84" class="piece" /><text x="410" y="52">cintre</text></g>
          <g :class="['c', { on: cote === 'potence' }]"><path d="M362 62 L350 62" class="piece epais" /><text x="300" y="50">potence</text></g>
          <g :class="['c', { on: cote === 'tige' }]"><path d="M195 92 L180 58" class="piece epais" /><path d="M155 54 L205 54" class="piece" /><text x="122" y="44">tige de selle</text></g>
          <g :class="['c', { on: cote === 'manivelle' }]"><circle cx="215" cy="205" r="14" class="piece" /><path d="M215 205 L240 240" class="piece epais" /><text x="246" y="258">manivelle</text></g>
          <g :class="['c', { on: cote === 'poids' }]"><text x="250" y="292" text-anchor="middle">{{ cotes.find(c => c.id === 'poids')?.val }}</text></g>
        </svg>
        <ul class="cotes">
          <li v-for="c in cotes" :key="c.id">
            <button type="button" :aria-pressed="cote === c.id" @click="cote = c.id" @focus="cote = c.id" @mouseenter="cote = c.id">
              <span>{{ c.nom }}</span><strong>{{ c.val }}</strong>
            </button>
          </li>
        </ul>
      </div>
    </section>

    <!-- 3. Terrain -->
    <section id="terrain" class="bloc" aria-labelledby="t-terrain">
      <p class="numero" aria-hidden="true">03</p>
      <h2 id="t-terrain">Où allez-vous rouler ?</h2>
      <div class="puces" role="group" aria-label="Choisir un terrain">
        <button v-for="x in TERRAINS" :key="x.id" type="button" :aria-pressed="terrain === x.id" @click="terrain = x.id">{{ x.nom }}</button>
      </div>
      <div class="deux terrain">
        <div>
          <p class="label">Pression conseillée (chambre à air)</p>
          <p class="pression" aria-live="polite"><strong>{{ virgule(pression) }}</strong> bar</p>
          <div class="jauge" aria-hidden="true">
            <span class="curseur" :style="{ left: posPression + '%' }" />
          </div>
          <div class="graduations" aria-hidden="true"><span>{{ virgule(v.pression.min) }} bar mini</span><span>{{ virgule(v.pression.max) }} bar maxi</span></div>
          <p class="texte">{{ t.texte }}</p>
          <label for="poids-total" class="label petit-label">Votre poids avec l’équipement : <strong>{{ poidsTotal }} kg</strong></label>
          <input id="poids-total" v-model.number="poidsTotal" type="range" min="45" :max="v.chargeMax ?? 110" step="1" :aria-valuetext="`${poidsTotal} kilos`" />
          <div class="graduations" aria-hidden="true"><span>45 kg</span><span>{{ v.chargeMax ?? 110 }} kg (charge max.)</span></div>
          <p class="note-fiche">Plage {{ virgule(v.pression.min) }}–{{ virgule(v.pression.max) }} bar et charge maximale tirées de la fiche ; le réglage selon le terrain et le poids est un repère de l’équipe.</p>
        </div>
        <div>
          <h3>À emporter pour ce terrain</h3>
          <ul class="accessoires">
            <li v-for="a in accessoires" :key="a.nom">
              <strong>{{ a.nom }}</strong><span>{{ a.pourquoi }}</span>
              <a v-if="a.ref" :href="recherche(a.ref)" target="_blank" rel="noopener">Réf. {{ a.ref }} sur decathlon.fr<span class="sr"> (nouvel onglet)</span></a>
            </li>
          </ul>
          <details v-if="rubriqueTerrain && pref.niveau !== 'decouverte'" class="detail">
            <summary>Ce qui compte ici : {{ titreLisible(rubriqueTerrain.titre) }}</summary>
            <p class="brut">{{ rubriqueTerrain.texte }}</p>
          </details>
        </div>
      </div>
    </section>

    <!-- 4. Composants -->
    <section id="composants" class="bloc" aria-labelledby="t-comp">
      <p class="numero" aria-hidden="true">04</p>
      <h2 id="t-comp">{{ pref.niveau === 'decouverte' ? 'Ce que ce vélo fait pour vous' : 'Composants' }}</h2>
      <ul class="benefices">
        <li v-for="b in textes" :key="b.titre"><h3>{{ b.titre }}</h3><p>{{ b.texte }}</p></li>
      </ul>
      <div v-if="pref.niveau !== 'decouverte'" class="rubriques">
        <details v-for="r in RUBRIQUES_TECH" :key="r.titre + pref.niveau" :open="pref.niveau === 'expert'">
          <summary>{{ titreLisible(r.titre) }}</summary>
          <p class="brut">{{ r.texte }}</p>
        </details>
      </div>
      <div v-if="mots.length && pref.niveau !== 'expert'" class="lexique-bloc secondaire">
        <h3>Les mots de la fiche</h3>
        <dl class="lexique"><template v-for="m in mots" :key="m.terme"><dt>{{ m.terme }}</dt><dd>{{ m.def }}</dd></template></dl>
      </div>
    </section>

    <!-- 5. Atelier et seconde vie -->
    <section id="atelier" class="bloc" aria-labelledby="t-atelier">
      <p class="numero" aria-hidden="true">05</p>
      <h2 id="t-atelier">Atelier, réparation et seconde vie</h2>
      <div class="trois">
        <div>
          <h3>Avant chaque sortie</h3>
          <ul class="check">
            <li v-for="c in CHECK" :key="c.id"><label><input v-model="coche[c.id]" type="checkbox" /> {{ c.texte }}</label></li>
          </ul>
          <p class="avancement" role="status">{{ nbCoche }} / {{ CHECK.length }} vérifié{{ nbCoche > 1 ? 's' : '' }}<template v-if="nbCoche === CHECK.length"> : bonne sortie !</template></p>
          <p class="note-fiche">{{ entretien.split('\n').filter(Boolean).slice(-1)[0] }}</p>
        </div>
        <div>
          <h3>Garanties</h3>
          <ul class="garanties">
            <li v-for="g in garanties" :key="g">{{ g.charAt(0).toUpperCase() + g.slice(1) }}</li>
          </ul>
          <h3 class="espace">Retrait et réglage en magasin</h3>
          <p class="texte">
            Taille {{ tailleAffichee }} :
            <template v-if="dispo(tailleAffichee)?.magasins">en stock dans {{ dispo(tailleAffichee).magasins }} magasin{{ dispo(tailleAffichee).magasins > 1 ? 's' : '' }}, où l’atelier peut faire le premier réglage.</template>
            <template v-else>pas en stock en magasin pour l’instant<template v-if="dispo(tailleAffichee)?.enLigne"> ; disponible en ligne</template>.</template>
          </p>
        </div>
        <div>
          <h3>Réparer plutôt que remplacer</h3>
          <ul class="liens">
            <li v-if="modele.piecesUrl"><a :href="modele.piecesUrl" target="_blank" rel="noopener"><Wrench :size="16" /> Pièces détachées de ce vélo<span class="sr"> (nouvel onglet)</span></a></li>
            <li v-if="p.notice"><a :href="p.notice" target="_blank" rel="noopener"><FileText :size="16" /> Notice de montage et d’entretien (PDF)<span class="sr"> (nouvel onglet)</span></a></li>
          </ul>
          <h3 class="espace">Dans la boîte</h3>
          <ul class="boite">
            <li v-for="b in v.boite" :key="b">{{ b.split(',')[0] }}</li>
          </ul>
          <p v-if="p.rangement" class="note-fiche">{{ p.rangement.split('\n')[0] }}</p>
        </div>
      </div>
    </section>

    <!-- 6. Avis -->
    <section id="avis-velo" class="bloc">
      <AvisIntelligents v-model:situation="terrain" v-model:taille="taille" :produit="p" :situations="TERRAINS.slice(0, 4)" libelle="terrain" />
    </section>
  </article>
</template>

<style scoped>
.fiche { padding-bottom: 72px; }
.hero { display: grid; grid-template-columns: 1.35fr 1fr; min-height: min(78vh, 720px); }
.visuel { position: relative; display: grid; place-items: center; background: radial-gradient(ellipse at 50% 55%, #ffffff 0%, #fbf9f6 45%, var(--fond-page) 78%); overflow: hidden; }
.visuel > img { width: 100%; max-height: 640px; object-fit: contain; }
.vignettes { position: absolute; left: var(--marge); bottom: 18px; display: flex; gap: 6px; }
.vignettes button { width: 52px; height: 52px; padding: 0; border: 1px solid var(--trait-page); background: #fff; cursor: pointer; opacity: .7; }
.vignettes button[aria-pressed='true'] { opacity: 1; outline: 2px solid var(--accent); }
.vignettes img { width: 100%; height: 100%; object-fit: contain; }
.infos { display: flex; flex-direction: column; justify-content: center; gap: 18px; padding: clamp(28px, 4vw, 56px) var(--marge); }
.surtitre { color: var(--accent-texte); }
h1 { margin: 0; font-size: clamp(1.75rem, 3.2vw, 2.6rem); font-weight: 600; letter-spacing: -.025em; line-height: 1.08; }
.chapo { margin: 0; font-size: 1.0625rem; line-height: 1.55; color: var(--gris-page); }
.chiffres { display: grid; grid-template-columns: repeat(3, 1fr); margin: 0; border-top: 1px solid var(--trait-page); border-left: 1px solid var(--trait-page); }
.chiffres div { padding: 12px 14px; border-right: 1px solid var(--trait-page); border-bottom: 1px solid var(--trait-page); }
.chiffres dt { font-size: .6875rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--gris-page); }
.chiffres dd { margin: 4px 0 0; font-size: 1.125rem; font-weight: 600; font-variant-numeric: tabular-nums; }
.chiffres small { font-weight: 400; color: var(--gris-page); }
.infos .bouton { align-self: start; background: var(--accent); color: var(--sur-accent); }

.sections { position: sticky; top: 64px; z-index: 5; display: flex; gap: 4px; padding: 0 var(--marge); background: var(--fond-page); border-top: 1px solid var(--trait-page); border-bottom: 1px solid var(--trait-page); overflow-x: auto; }
.sections a { padding: 14px 12px; font-size: .875rem; font-weight: 600; color: var(--gris-page); white-space: nowrap; }
.sections a:hover { color: var(--encre-page); }

.bloc { position: relative; max-width: 1200px; margin: 0 auto; padding: clamp(40px, 6vw, 72px) var(--marge) 0; scroll-margin-top: 120px; }
.numero { margin: 0; font-size: .75rem; font-weight: 600; letter-spacing: .18em; color: var(--accent-texte); }
h2 { margin: 6px 0 26px; font-size: clamp(1.5rem, 3vw, 2.1rem); font-weight: 600; letter-spacing: -.02em; }
h3 { margin: 0 0 10px; font-size: 1rem; font-weight: 600; }
.espace { margin-top: 22px; }
.deux { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(24px, 5vw, 64px); align-items: start; }
.trois { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(20px, 4vw, 48px); }
.label { display: block; margin: 0 0 12px; font-size: 1rem; }
input[type='range'] { width: 100%; accent-color: var(--accent); height: 36px; margin: 0; cursor: pointer; touch-action: pan-y; }
.petit-label { margin: 22px 0 4px; font-size: .9375rem; }
.graduations { display: flex; justify-content: space-between; font-size: .75rem; color: var(--gris-page); }
.verdict { margin: 22px 0 8px; font-size: 1.25rem; }
.verdict strong { font-size: 2rem; color: var(--accent-texte); }
.note-fiche { margin: 10px 0 0; font-size: .875rem; line-height: 1.5; color: var(--gris-page); }
.tableau { width: 100%; border-collapse: collapse; font-size: .9375rem; }
.tableau th, .tableau td { padding: 8px 10px; text-align: left; border-bottom: 1px solid var(--trait-page); }
.tableau thead th { font-size: .6875rem; letter-spacing: .1em; text-transform: uppercase; color: var(--gris-page); }
.tableau tbody tr { cursor: pointer; }
.tableau tr.choisie { background: color-mix(in srgb, var(--accent) 14%, transparent); }
.tableau button { min-width: 48px; min-height: 32px; border: 1px solid var(--trait-page); background: transparent; color: inherit; font: inherit; font-weight: 600; cursor: pointer; }
.tableau button[aria-pressed='true'] { background: var(--accent); color: var(--sur-accent); border-color: var(--accent); }
.gris { color: var(--gris-page); }

.velo { width: 100%; }
.roue { fill: none; stroke: var(--trait-page); stroke-width: 6; }
.cadre { fill: none; stroke: var(--accent); stroke-width: 7; stroke-linejoin: round; stroke-linecap: round; }
.c .piece { fill: none; stroke: var(--gris-page); stroke-width: 4; stroke-linecap: round; transition: stroke .2s; }
.c .epais { stroke-width: 7; }
.c text { fill: var(--gris-page); font-size: 14px; font-weight: 600; }
.c.on .piece { stroke: var(--encre-page); }
.c.on text { fill: var(--encre-page); }
.cotes { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }
.cotes button { display: flex; justify-content: space-between; width: 100%; min-height: 48px; padding: 10px 16px; border: 1px solid var(--trait-page); background: transparent; color: inherit; font: inherit; cursor: pointer; text-align: left; }
.cotes button span { color: var(--gris-page); }
.cotes button[aria-pressed='true'] { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 12%, transparent); }
.cotes button[aria-pressed='true'] span { color: var(--encre-page); }

.puces { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 26px; }
.puces button { min-height: 40px; padding: 6px 16px; border: 1px solid var(--trait-page); background: transparent; color: inherit; font: inherit; cursor: pointer; }
.puces button[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--sur-accent); font-weight: 600; }
.pression { margin: 0; font-size: 1.25rem; }
.pression strong { font-size: 3.2rem; font-weight: 600; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
.jauge { position: relative; height: 10px; margin: 12px 0 6px; background: linear-gradient(90deg, color-mix(in srgb, var(--accent) 30%, transparent), var(--accent)); }
.curseur { position: absolute; top: -6px; width: 4px; height: 22px; margin-left: -2px; background: var(--encre-page); transition: left .4s ease; }
.texte { margin: 14px 0 0; line-height: 1.6; }
.accessoires { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
.accessoires li { display: grid; gap: 4px; padding: 14px 16px; background: var(--surface-page); border-left: 3px solid var(--accent); }
.accessoires span { color: var(--gris-page); font-size: .9375rem; }
.accessoires a, .liens a { color: var(--accent-texte); font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
.detail { margin-top: 16px; }
summary { min-height: 40px; padding: 10px 0; cursor: pointer; font-weight: 600; }
.brut { margin: 0 0 12px; white-space: pre-line; line-height: 1.6; color: var(--gris-page); font-size: .9375rem; }

.benefices { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 24px; margin: 0 0 28px; padding: 0; list-style: none; }
.benefices p { margin: 0; line-height: 1.55; color: var(--gris-page); }
.rubriques { border-top: 1px solid var(--trait-page); }
.rubriques details { border-bottom: 1px solid var(--trait-page); }
.lexique-bloc { margin-top: 32px; }
.lexique { display: grid; grid-template-columns: max-content 1fr; gap: 10px 24px; margin: 0; }
.lexique dt { font-weight: 600; }
.lexique dd { margin: 0; color: var(--gris-page); }

.check { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
.check label { display: flex; gap: 10px; align-items: flex-start; min-height: 32px; cursor: pointer; line-height: 1.4; }
.check input { width: 20px; height: 20px; margin: 0; flex: none; accent-color: var(--accent); }
.avancement { margin: 12px 0 0; font-weight: 600; color: var(--accent-texte); }
.garanties, .boite { margin: 0; padding-left: 18px; line-height: 1.7; }
.liens { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
.liens a { display: inline-flex; align-items: center; gap: 8px; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
button:focus-visible, input:focus-visible, a:focus-visible, summary:focus-visible { outline: 2px solid var(--accent-texte); outline-offset: 2px; }

@media (max-width: 860px) {
  .hero, .deux, .trois { grid-template-columns: 1fr; }
  .hero { min-height: 0; }
  .visuel { min-height: 300px; }
  .vignettes { position: static; padding: 0 0 12px; justify-self: start; margin-left: var(--marge); }
  .sections { top: 56px; }
  .chiffres { grid-template-columns: repeat(2, 1fr); }
  .lexique { grid-template-columns: 1fr; gap: 2px; }
  .lexique dd { margin-bottom: 10px; }
}
</style>
