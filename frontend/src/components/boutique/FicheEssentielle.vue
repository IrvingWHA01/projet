<script setup>
/**
 * Fiche « essentielle » (textile simple, ex. chaussettes) :
 * une colonne claire, peu de chiffres, des questions concrètes —
 * quelle taille, combien de lots, comment les faire durer.
 */
import { computed, ref } from 'vue'
import { ExternalLink, Minus, Plus } from 'lucide-vue-next'
import { image } from '../../boutique/catalogue'
import { benefices, chapeau, lexique } from '../../boutique/moteur'
import { preferences as pref } from '../../boutique/preferences'
import AvisIntelligents from './AvisIntelligents.vue'

const props = defineProps({ p: { type: Object, required: true } })
const emit = defineEmits(['modele'])

/* Couleur et taille */
const iModele = ref(props.p.principal)
const modele = computed(() => props.p.modeles[iModele.value])
const iImage = ref(0)
function choisirModele(i) { iModele.value = i; iImage.value = 0; emit('modele', props.p.modeles[i]) }
const taille = ref('')
const pointure = ref(null)
const tailleConseillee = computed(() => {
  const n = Number(pointure.value)
  if (!n) return null
  return props.p.chaussettes.pointures.find(t => n >= t.min && n <= t.max) ?? null
})
function appliquerPointure() { if (tailleConseillee.value) taille.value = tailleConseillee.value.taille }
const dispoTaille = t => modele.value.tailles.find(x => x.taille === t)

/* Sport → zones sollicitées */
const SPORTS = [
  { id: 'tennis', nom: 'Tennis', zones: ['talon', 'plante', 'pointe'], phrase: 'Courses, arrêts et appuis latéraux : talon et plante travaillent à chaque échange.' },
  { id: 'padel', nom: 'Padel', zones: ['plante', 'pointe'], phrase: 'Beaucoup de démarrages courts : l’avant du pied frotte le plus.' },
  { id: 'squash', nom: 'Squash', zones: ['plante', 'pointe', 'talon'], phrase: 'Fentes et freinages brusques : la pointe vient taper la chaussure.' },
  { id: 'badminton', nom: 'Badminton', zones: ['talon', 'plante'], phrase: 'Fentes avant avec réception sur le talon.' },
  { id: 'pickleball', nom: 'Pickleball', zones: ['plante'], phrase: 'Petits déplacements rapides près du filet.' }
].filter(s => props.p.sports.includes(s.id))
const sport = ref('')
const sportChoisi = computed(() => SPORTS.find(s => s.id === sport.value))
const ZONES = {
  talon: { nom: 'Talon', texte: 'Renfort au talon : la zone s’use moins vite.' },
  pointe: { nom: 'Pointe', texte: 'Renfort à la pointe : protège quand les orteils touchent la chaussure.' },
  plante: { nom: 'Plante et orteils', texte: 'Bouclette sous la plante : amortit et limite les frottements.' }
}
const zone = ref('plante')
const actives = computed(() => sportChoisi.value?.zones ?? ['talon', 'pointe', 'plante'])

/* Combien de lots ? */
const seances = ref(3)
const lavages = ref(1)
const paires = computed(() => Math.ceil(seances.value / lavages.value) + 1)   // une paire par séance entre deux lavages, +1 de réserve
const lots = computed(() => Math.ceil(paires.value / props.p.chaussettes.paires))

/* Impact et entretien */
const climat = computed(() => props.p.climat)
const partUsage = computed(() => (climat.value ? Math.round((climat.value.usage / climat.value.total) * 100) : 0))
const kg = n => n.toLocaleString('fr-FR', { maximumFractionDigits: 2 })

const textes = computed(() => benefices(props.p, pref.niveau))
const mots = computed(() => lexique(props.p))
const chapo = computed(() => chapeau(props.p, pref.niveau))
const virgule = n => String(n).replace('.', ',')
</script>

<template>
  <article class="fiche">
    <!-- 1. Le produit -->
    <section class="haut" aria-labelledby="nom-produit">
      <div class="galerie">
        <div class="image-principale">
          <img :src="image(modele.images[iImage], 900)" :alt="`${p.nom}, coloris ${modele.couleur.nom}, vue ${iImage + 1}`" width="900" height="900" />
        </div>
        <div class="vignettes secondaire" role="group" aria-label="Autres vues">
          <button v-for="(img, i) in modele.images.slice(0, 5)" :key="img" type="button" :aria-pressed="iImage === i" :aria-label="`Vue ${i + 1}`" @click="iImage = i">
            <img :src="image(img, 120)" alt="" width="120" height="120" loading="lazy" />
          </button>
        </div>
      </div>

      <div class="infos">
        <p class="surtitre">{{ p.marque }} · {{ p.nature }}</p>
        <h1 id="nom-produit">{{ p.nom }}</h1>
        <p class="chapo">{{ chapo }}</p>
        <p class="lot">Lot de {{ p.chaussettes.paires }} paires · Garantie {{ p.garantie.annees }} an</p>

        <fieldset class="choix">
          <legend>Coloris : <strong>{{ modele.couleur.nom }}</strong></legend>
          <div class="pastilles">
            <button v-for="(m, i) in p.modeles" :key="m.id" type="button" class="pastille" :aria-pressed="iModele === i"
              :aria-label="`${m.couleur.nom}${m.tailles.some(t => t.dispo) ? '' : ', épuisé'}`" @click="choisirModele(i)">
              <span :style="{ background: m.couleur.hexa }" />
              <s v-if="!m.tailles.some(t => t.dispo)" aria-hidden="true" />
            </button>
          </div>
        </fieldset>

        <fieldset class="choix">
          <legend>Taille</legend>
          <div class="aide-pointure">
            <label for="pointure">Votre pointure</label>
            <input id="pointure" v-model="pointure" type="number" inputmode="numeric" min="30" max="50" placeholder="ex. 41" @input="appliquerPointure" />
            <span v-if="pointure && tailleConseillee" class="conseil" role="status">→ prenez le <strong>{{ tailleConseillee.taille }}</strong></span>
            <span v-else-if="pointure" class="conseil" role="status">Pas de taille pour cette pointure</span>
          </div>
          <div class="tailles">
            <button v-for="t in modele.tailles" :key="t.taille" type="button" :aria-pressed="taille === t.taille" :class="{ epuise: !t.dispo }" @click="taille = t.taille">
              <strong>{{ t.taille }}</strong>
              <small>{{ t.dispo ? (t.enLigne ? 'en ligne' : 'en magasin') : 'épuisé' }}</small>
            </button>
          </div>
          <p v-if="taille" class="dispo" role="status">
            <template v-if="dispoTaille(taille)?.dispo">
              {{ taille }} en {{ modele.couleur.nom }} :
              <template v-if="dispoTaille(taille).enLigne">disponible en ligne<template v-if="modele.delai === 'ud-0-48'">, expédié sous 48 h</template></template>
              <template v-if="dispoTaille(taille).magasins"><template v-if="dispoTaille(taille).enLigne"> et </template>en stock dans {{ dispoTaille(taille).magasins }} magasin{{ dispoTaille(taille).magasins > 1 ? 's' : '' }}</template>.
            </template>
            <template v-else>Cette taille est épuisée dans ce coloris. Essayez un autre coloris.</template>
          </p>
        </fieldset>

        <a :href="modele.url" target="_blank" rel="noopener" class="bouton">Voir sur decathlon.fr <ExternalLink :size="16" :stroke-width="2" /><span class="sr">(nouvel onglet)</span></a>
      </div>
    </section>

    <!-- 2. Pour quel sport ? -->
    <section class="bloc" aria-labelledby="t-sport">
      <h2 id="t-sport">Pour quel sport ?</h2>
      <div class="puces" role="group" aria-label="Choisir un sport">
        <button v-for="s in SPORTS" :key="s.id" type="button" :aria-pressed="sport === s.id" @click="sport = sport === s.id ? '' : s.id">{{ s.nom }}</button>
      </div>
      <div class="pied-schema">
        <svg viewBox="0 0 320 150" class="schema secondaire" role="img" :aria-label="`Zones protégées : ${actives.map(z => ZONES[z].nom).join(', ')}`">
          <path d="M30 95 C 30 60, 70 48, 120 52 L 230 58 C 270 60, 300 75, 300 98 C 300 118, 275 126, 240 124 L 70 122 C 45 121, 30 112, 30 95 Z" class="contour" />
          <g v-for="(z, k) in { talon: [62, 92, 30], plante: [185, 98, 42], pointe: [272, 95, 24] }" :key="k" @click="zone = k" class="zone" :class="{ active: actives.includes(k), choisie: zone === k }">
            <ellipse :cx="z[0]" :cy="z[1]" :rx="z[2]" :ry="z[2] * 0.62" />
          </g>
        </svg>
        <div>
          <p v-if="sportChoisi" class="phrase">{{ sportChoisi.phrase }}</p>
          <ul class="zones">
            <li v-for="z in actives" :key="z"><button type="button" :aria-pressed="zone === z" @click="zone = z">{{ ZONES[z].nom }}</button></li>
          </ul>
          <p class="explication" aria-live="polite">{{ ZONES[zone].texte }}</p>
        </div>
      </div>
    </section>

    <!-- 3. Combien de lots ? -->
    <section class="bloc" aria-labelledby="t-lots">
      <h2 id="t-lots">Combien de lots vous faut-il ?</h2>
      <div class="calcul">
        <div class="compteur">
          <span id="l-seances">Séances par semaine</span>
          <div role="group" aria-labelledby="l-seances">
            <button type="button" aria-label="Une séance de moins" :disabled="seances <= 1" @click="seances--"><Minus :size="16" /></button>
            <output aria-live="polite">{{ seances }}</output>
            <button type="button" aria-label="Une séance de plus" :disabled="seances >= 7" @click="seances++"><Plus :size="16" /></button>
          </div>
        </div>
        <div class="compteur">
          <span id="l-lavages">Lessives par semaine</span>
          <div role="group" aria-labelledby="l-lavages">
            <button type="button" aria-label="Une lessive de moins" :disabled="lavages <= 1" @click="lavages--"><Minus :size="16" /></button>
            <output aria-live="polite">{{ lavages }}</output>
            <button type="button" aria-label="Une lessive de plus" :disabled="lavages >= 3" @click="lavages++"><Plus :size="16" /></button>
          </div>
        </div>
        <p class="resultat" role="status">
          <strong>{{ lots }} lot{{ lots > 1 ? 's' : '' }}</strong>
          <span>{{ paires }} paires : une par séance entre deux lessives, plus une de réserve.</span>
        </p>
      </div>
    </section>

    <!-- 4. Pourquoi elles tiennent -->
    <section class="bloc" aria-labelledby="t-plus">
      <h2 id="t-plus">{{ pref.niveau === 'decouverte' ? 'En deux mots' : 'Ce qui fait la différence' }}</h2>
      <ul class="benefices">
        <li v-for="b in textes" :key="b.titre"><h3>{{ b.titre }}</h3><p>{{ b.texte }}</p></li>
      </ul>
      <details v-if="pref.niveau !== 'decouverte'" class="detail" :open="pref.niveau === 'expert'">
        <summary>Composition et caractéristiques</summary>
        <p>{{ modele.composition }}</p>
        <dl class="carac">
          <template v-for="(v, k) in p.caracteristiques" :key="k"><dt>{{ k }}</dt><dd>{{ v.join(', ') }}</dd></template>
        </dl>
        <p v-if="p.tests" class="tests">{{ p.tests.split('\n').slice(1).join(' ') }}</p>
      </details>
    </section>

    <!-- 5. Les faire durer -->
    <section class="bloc" aria-labelledby="t-duree">
      <h2 id="t-duree">Les faire durer, puis leur donner une seconde vie</h2>
      <div class="duree">
        <div>
          <h3>Entretien</h3>
          <ul class="liste-simple">
            <li v-for="e in p.entretien" :key="e">{{ e }}</li>
            <li v-for="s in p.symboles" :key="s">{{ s.split('.')[0] }}.</li>
          </ul>
        </div>
        <div v-if="climat">
          <h3>Impact climat</h3>
          <p class="gros">{{ kg(climat.total) }} kg <small>CO₂e par lot</small></p>
          <div class="barre-impact" role="img" :aria-label="`Dont ${partUsage} % liés aux lavages`">
            <span :style="{ width: partUsage + '%' }" />
          </div>
          <p class="petit">{{ partUsage }} % de cet impact vient des lavages ({{ kg(climat.usage) }} kg). Lancer une machine pleine, à 30 ou 40 °C, est le premier geste utile.</p>
        </div>
        <div>
          <h3>Seconde vie</h3>
          <p class="petit">Une paire trouée ne va pas à la poubelle : déposez-la dans un point de collecte textile. Les fibres de coton y sont triées pour être réutilisées ou recyclées.</p>
        </div>
      </div>
    </section>

    <!-- 6. Lexique -->
    <section v-if="mots.length && pref.niveau !== 'expert'" class="bloc secondaire" aria-labelledby="t-mots">
      <h2 id="t-mots">Les mots de la fiche</h2>
      <dl class="lexique"><template v-for="m in mots" :key="m.terme"><dt>{{ m.terme }}</dt><dd>{{ m.def }}</dd></template></dl>
    </section>

    <!-- 7. Avis -->
    <div class="bloc">
      <AvisIntelligents v-model:situation="sport" v-model:taille="taille" :produit="p" :situations="SPORTS" libelle="sport" />
    </div>
  </article>
</template>

<style scoped>
.fiche { max-width: 1120px; margin: 0 auto; padding: 0 var(--marge) 64px; }
.haut { display: grid; grid-template-columns: 1.05fr 1fr; gap: clamp(24px, 5vw, 64px); padding: clamp(24px, 4vw, 48px) 0; }
.image-principale { aspect-ratio: 1; background: #fff; border: 1px solid var(--trait-page); display: grid; place-items: center; }
.image-principale img { width: 86%; height: 86%; object-fit: contain; }
.vignettes { display: flex; gap: 8px; margin-top: 10px; }
.vignettes button { width: 64px; height: 64px; padding: 0; border: 1px solid var(--trait-page); background: #fff; cursor: pointer; }
.vignettes button[aria-pressed='true'] { border: 2px solid var(--accent); }
.vignettes img { width: 100%; height: 100%; object-fit: contain; }
.infos { display: flex; flex-direction: column; gap: 14px; }
h1 { margin: 0; font-size: clamp(1.75rem, 3.4vw, 2.5rem); font-weight: 600; letter-spacing: -.025em; line-height: 1.1; }
.chapo { margin: 0; font-size: 1.125rem; line-height: 1.55; }
.lot { margin: 0; font-weight: 600; color: var(--accent-texte); }
.choix { margin: 6px 0 0; padding: 0; border: 0; }
legend { padding: 0; margin-bottom: 10px; font-size: .9375rem; }
.pastilles { display: flex; gap: 10px; }
.pastille { position: relative; width: 40px; height: 40px; padding: 3px; border: 1px solid var(--trait-page); border-radius: 50%; background: transparent; cursor: pointer; }
.pastille span { display: block; width: 100%; height: 100%; border-radius: 50%; border: 1px solid rgba(0,0,0,.18); }
.pastille[aria-pressed='true'] { border: 2px solid var(--encre-page); }
.pastille s { position: absolute; left: 50%; top: 4px; bottom: 4px; width: 2px; background: #c0392b; transform: rotate(45deg); }
.aide-pointure { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 12px; font-size: .9375rem; }
.aide-pointure input { width: 90px; min-height: 40px; padding: 6px 10px; border: 1px solid var(--trait-page); background: var(--surface-page); color: inherit; font: inherit; }
.conseil { color: var(--accent-texte); }
.tailles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.tailles button { display: grid; gap: 2px; min-height: 56px; border: 1px solid var(--trait-page); background: var(--surface-page); color: inherit; font: inherit; cursor: pointer; }
.tailles button strong { font-size: 1rem; }
.tailles button small { font-size: .75rem; color: var(--gris-page); }
.tailles button[aria-pressed='true'] { border: 2px solid var(--accent); }
.tailles .epuise strong { text-decoration: line-through; color: var(--gris-page); }
.dispo { margin: 10px 0 0; font-size: .9375rem; }
.infos .bouton { align-self: start; margin-top: 8px; background: var(--accent); color: var(--sur-accent); }

.bloc { padding: clamp(28px, 4vw, 48px) 0; border-top: 1px solid var(--trait-page); }
h2 { margin: 0 0 18px; font-size: clamp(1.375rem, 2.6vw, 1.75rem); font-weight: 600; letter-spacing: -.02em; }
h3 { margin: 0 0 6px; font-size: 1rem; font-weight: 600; }
.puces { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
.puces button, .zones button, .compteur button { min-height: 40px; padding: 6px 14px; border: 1px solid var(--trait-page); background: var(--surface-page); color: inherit; font: inherit; cursor: pointer; }
.puces button[aria-pressed='true'], .zones button[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--sur-accent); font-weight: 600; }
.pied-schema { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px; align-items: center; }
.schema { width: 100%; max-width: 420px; }
.contour { fill: var(--surface-page); stroke: var(--encre-page); stroke-width: 2; }
.zone ellipse { fill: transparent; stroke: var(--trait-page); stroke-dasharray: 4 4; transition: fill .3s; cursor: pointer; }
.zone.active ellipse { fill: color-mix(in srgb, var(--accent) 28%, transparent); stroke: var(--accent); stroke-dasharray: none; }
.zone.choisie ellipse { fill: color-mix(in srgb, var(--accent) 60%, transparent); }
.phrase { margin: 0 0 12px; font-size: 1.0625rem; line-height: 1.5; }
.zones { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none; }
.explication { margin: 12px 0 0; color: var(--gris-page); }
.calcul { display: grid; grid-template-columns: auto auto 1fr; align-items: center; gap: 24px; }
.compteur { display: grid; gap: 8px; font-size: .875rem; color: var(--gris-page); }
.compteur > div { display: flex; align-items: center; gap: 6px; color: var(--encre-page); }
.compteur button { padding: 6px 10px; display: grid; place-items: center; }
.compteur button:disabled { opacity: .35; cursor: default; }
.compteur output { min-width: 36px; text-align: center; font-size: 1.5rem; font-weight: 600; font-variant-numeric: tabular-nums; }
.resultat { display: grid; gap: 4px; margin: 0; padding: 16px 20px; background: var(--surface-page); border-left: 3px solid var(--accent); }
.resultat strong { font-size: 1.75rem; letter-spacing: -.02em; }
.resultat span { color: var(--gris-page); font-size: .9375rem; }
.benefices { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin: 0; padding: 0; list-style: none; }
.benefices p { margin: 0; line-height: 1.55; color: var(--gris-page); }
.detail { margin-top: 22px; }
summary { cursor: pointer; font-weight: 600; min-height: 32px; }
.carac { display: grid; grid-template-columns: max-content 1fr; gap: 6px 18px; font-size: .9375rem; }
.carac dt { color: var(--gris-page); }
.carac dd { margin: 0; }
.tests { color: var(--gris-page); font-size: .9375rem; line-height: 1.55; }
.duree { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; }
.liste-simple { margin: 0; padding-left: 18px; line-height: 1.6; }
.gros { margin: 0; font-size: 1.75rem; font-weight: 600; letter-spacing: -.02em; }
.gros small { font-size: .875rem; font-weight: 400; color: var(--gris-page); }
.barre-impact { height: 8px; margin: 10px 0; background: var(--trait-page); }
.barre-impact span { display: block; height: 100%; background: var(--accent); }
.petit { margin: 0; font-size: .9375rem; line-height: 1.55; color: var(--gris-page); }
.lexique { display: grid; grid-template-columns: max-content 1fr; gap: 10px 24px; margin: 0; }
.lexique dt { font-weight: 600; }
.lexique dd { margin: 0; color: var(--gris-page); }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
button:focus-visible, input:focus-visible, a:focus-visible, summary:focus-visible { outline: 2px solid var(--accent-texte); outline-offset: 2px; }

@media (max-width: 760px) {
  .haut, .pied-schema, .duree, .benefices { grid-template-columns: 1fr; }
  .calcul { grid-template-columns: 1fr 1fr; }
  .resultat { grid-column: 1 / -1; }
  .lexique, .carac { grid-template-columns: 1fr; gap: 2px; }
  .lexique dd, .carac dd { margin-bottom: 10px; }
}
</style>
