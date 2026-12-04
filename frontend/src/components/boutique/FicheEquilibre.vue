<script setup>
/**
 * Fiche « équilibre » (matériel simple à choisir mais à bien régler, ex. raquette) :
 * entre la fiche essentielle et la fiche technique. Page claire et sportive,
 * centrée sur une question : cette raquette va-t-elle avec MON jeu ?
 * Les échelles (« Pour vous repérer ») viennent de la fiche Decathlon.
 */
import { computed, ref } from 'vue'
import { ExternalLink, Recycle, ShieldCheck, Warehouse } from 'lucide-vue-next'
import { image } from '../../boutique/catalogue'
import { benefices, chapeau, lexique } from '../../boutique/moteur'
import { preferences as pref } from '../../boutique/preferences'
import AvisIntelligents from './AvisIntelligents.vue'

const props = defineProps({ p: { type: Object, required: true } })
const r = computed(() => props.p.raquette)
const iModele = ref(props.p.principal)
const modele = computed(() => props.p.modeles[iModele.value])
const iImage = ref(0)
function choisirModele(i) { iModele.value = i; iImage.value = 0 }
const recherche = t => `https://www.decathlon.fr/search?Ntt=${encodeURIComponent(t)}`

/* ---------- 1. Grip ---------- */
// Repère courant : grip 1 à 4 ≈ 10,5 / 10,8 / 11,1 / 11,4 cm de tour de manche.
// On mesure de la ligne du milieu de la paume au bout de l’annulaire.
const GRIPS = [{ t: 'GRIP 1', cm: 10.5 }, { t: 'GRIP 2', cm: 10.8 }, { t: 'GRIP 3', cm: 11.1 }, { t: 'GRIP 4', cm: 11.4 }]
const main = ref(null)
const grip = ref('')
const gripConseille = computed(() => {
  const m = Number(String(main.value ?? '').replace(',', '.'))
  if (!m) return null
  if (m < 10.2 || m > 11.8) return { hors: true }
  // entre deux grips : le plus petit (on peut épaissir avec un surgrip, pas l’inverse)
  const i = Math.max(0, GRIPS.findLastIndex(x => m >= x.cm - 0.05))
  return { t: GRIPS[i].t, entreDeux: i < GRIPS.length - 1 && m > GRIPS[i].cm + 0.1 }
})
function suivreMain() { if (gripConseille.value?.t) grip.value = gripConseille.value.t }

/* ---------- 2. Profil de jeu : les repères de la fiche ---------- */
const PRIORITES = [
  { id: 'maniabilite', nom: 'Maniabilité', aide: 'Volées, jeu rapide, bras fragile' },
  { id: 'polyvalence', nom: 'Polyvalence', aide: 'Un peu de tout, je progresse' },
  { id: 'puissance', nom: 'Puissance', aide: 'Fond de court, je veux que ça parte' }
]
const priorite = ref('polyvalence')
const echelles = computed(() => [
  { id: 'sw', nom: 'Swing weight', unite: 'kg·cm²', valeur: r.value.swingWeight, min: 200, max: 300, seuils: [250, 270],
    zones: ['maniable', 'polyvalente', 'puissante'], favorise: ['maniabilite', 'polyvalence', 'puissance'] },
  { id: 'poids', nom: 'Poids', unite: 'g', valeur: r.value.poids, min: 250, max: 310, seuils: [275, 290],
    zones: ['léger', 'intermédiaire', 'lourd'], favorise: ['maniabilite', 'polyvalence', 'puissance'] },
  { id: 'eq', nom: 'Équilibre', unite: 'cm', valeur: r.value.equilibre, min: 30, max: 35, seuils: [32, 33], inclus: true,
    zones: ['en manche', 'neutre', 'en tête'], favorise: ['maniabilite', 'polyvalence', 'puissance'] },
  { id: 'tamis', nom: 'Tamis', unite: 'cm²', valeur: r.value.tamis, min: 600, max: 720, seuils: [630, 660], inclus: true,
    zones: ['petit (contrôle)', 'moyen', 'grand (tolérance)'], favorise: ['maniabilite', 'polyvalence', 'puissance'] }
].map(e => {
  // zone de la valeur ; les bornes « 32 cm - 33 cm » et « 630 - 660 cm² » sont incluses dans la zone du milieu
  const i = e.valeur < e.seuils[0] ? 0 : (e.inclus ? e.valeur <= e.seuils[1] : e.valeur < e.seuils[1]) ? 1 : 2
  return { ...e, zone: i, pos: ((e.valeur - e.min) / (e.max - e.min)) * 100, ok: e.favorise[i] === priorite.value }
}))
const accord = computed(() => echelles.value.filter(e => e.ok).length)
const verdict = computed(() => {
  const n = accord.value
  if (n >= 3) return { ton: 'oui', texte: `Elle vous va : ${n} repères sur 4 vont dans le sens de votre jeu.` }
  if (n >= 1) return { ton: 'bof', texte: `Elle peut convenir : ${n} repère${n > 1 ? 's' : ''} sur 4 seulement. Elle reste une raquette polyvalente.` }
  return { ton: 'non', texte: 'Elle n’est pas taillée pour ce jeu : les 4 repères sont ailleurs.' }
})
const conseilPriorite = computed(() => ({
  maniabilite: 'Pour plus de maniabilité, la fiche conseille : swing weight sous 250, poids sous 275 g, équilibre en manche (sous 32 cm).',
  polyvalence: 'La polyvalence, c’est le milieu de chaque échelle : swing weight 250–270, 275–290 g, équilibre 32–33 cm, tamis 630–660 cm².',
  puissance: 'Pour plus de puissance, la fiche conseille : swing weight au-dessus de 270, poids au-dessus de 290 g, équilibre en tête (plus de 33 cm).'
})[priorite.value])

/* ---------- 3. Où et comment vous jouez → accessoires ---------- */
const PRATIQUES = computed(() => r.value.pratiques.map(x => ({ id: x === 'compétition' ? 'competition' : x, nom: x === 'entrainement' ? 'Entraînement' : x.charAt(0).toUpperCase() + x.slice(1) })))
const pratique = ref('loisir')
const lieu = ref('extérieur')
const accessoires = computed(() => {
  const reco = props.p.extra.recommandes
  const trouve = mot => reco.find(x => x.toLowerCase().includes(mot))
  const l = []
  const balles = trouve('balle')
  if (balles) l.push({ nom: balles, pourquoi: `Balles « all court » : elles conviennent ${lieu.value === 'intérieur' ? 'en salle' : 'en extérieur'} comme sur toutes les surfaces.` })
  const housse = trouve('housse')
  if (housse && lieu.value === 'extérieur') l.push({ nom: housse, pourquoi: `La fiche demande d’« ${props.p.rangement?.toLowerCase().replace(/\.$/, '')} » : une housse protège la raquette dans une voiture au soleil ou au froid.` })
  const sac = trouve('sac')
  if (sac && ['match', 'competition'].includes(pratique.value)) l.push({ nom: sac, pourquoi: 'En match ou en tournoi, on emporte une seconde raquette au cas où une corde casse.' })
  const anti = trouve('antivibrateur')
  if (anti && (pref.niveau === 'decouverte' || pratique.value === 'entrainement')) l.push({ nom: anti, pourquoi: 'Le cadre Soft Feel absorbe déjà une partie des vibrations ; l’antivibrateur adoucit encore le son et la sensation.' })
  return l
})

const textes = computed(() => benefices(props.p, pref.niveau))
const mots = computed(() => lexique(props.p))
const chapo = computed(() => chapeau(props.p, pref.niveau))
const virgule = n => String(n).replace('.', ',')
</script>

<template>
  <article class="fiche">
    <!-- Le produit -->
    <section class="haut" aria-labelledby="nom-produit">
      <div class="galerie">
        <div class="image-principale">
          <img :src="image(modele.images[iImage], 900)" :alt="`${p.nom}, coloris ${modele.couleur.nom}, vue ${iImage + 1}`" width="900" height="900" />
          <svg class="lignes secondaire" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M8 0 V100 M92 0 V100 M8 50 H92" /></svg>
        </div>
        <div class="vignettes secondaire" role="group" aria-label="Autres vues">
          <button v-for="(img, i) in modele.images" :key="img" type="button" :aria-pressed="iImage === i" :aria-label="`Vue ${i + 1}`" @click="iImage = i">
            <img :src="image(img, 120)" alt="" width="120" height="120" loading="lazy" />
          </button>
        </div>
      </div>

      <div class="infos">
        <p class="surtitre">{{ p.marque }} · {{ p.nature }}</p>
        <h1 id="nom-produit">{{ p.nom }}</h1>
        <p class="chapo">{{ chapo }}</p>
        <ul class="cles" aria-label="En chiffres">
          <li><strong>{{ r.poids }} g</strong><span>poids</span></li>
          <li><strong>{{ r.tamis }} cm²</strong><span>tamis</span></li>
          <li><strong>{{ r.equilibre }} cm</strong><span>équilibre</span></li>
          <li><strong>{{ virgule(p.note) }}/5</strong><span>{{ p.nbAvis }} avis</span></li>
        </ul>

        <fieldset class="choix">
          <legend>Coloris : <strong>{{ modele.couleur.nom }}</strong></legend>
          <div class="pastilles">
            <button v-for="(m, i) in p.modeles" :key="m.id" type="button" class="pastille" :aria-pressed="iModele === i" :aria-label="m.couleur.nom" @click="choisirModele(i)">
              <span :style="{ background: m.couleur.hexa }" />
            </button>
          </div>
        </fieldset>

        <fieldset class="choix">
          <legend>Taille de manche (grip)</legend>
          <div class="aide-main">
            <label for="main">Votre main</label>
            <input id="main" v-model="main" type="text" inputmode="decimal" placeholder="ex. 10,9" aria-describedby="aide-main" @input="suivreMain" />
            <span>cm</span>
            <span v-if="gripConseille?.t" class="conseil" role="status">→ <strong>{{ gripConseille.t }}</strong><template v-if="gripConseille.entreDeux"> (entre deux : on prend le plus petit)</template></span>
            <span v-else-if="gripConseille?.hors" class="conseil" role="status">Hors des grips adultes : essayez en magasin.</span>
          </div>
          <p id="aide-main" class="aide">Mesurez du pli du milieu de la paume jusqu’au bout de l’annulaire. Repère courant, à confirmer en main : un manche trop fin s’épaissit avec un surgrip, pas l’inverse.</p>
          <div class="grips">
            <button v-for="g in GRIPS" :key="g.t" type="button" :aria-pressed="grip === g.t" :disabled="!modele.tailles.some(t => t.taille === g.t)" @click="grip = g.t">
              <strong>{{ g.t.replace('GRIP ', '') }}</strong><small>≈ {{ virgule(g.cm) }} cm</small>
            </button>
          </div>
          <p v-if="!modele.tailles.length" class="aide">Grips de ce coloris : voir sur decathlon.fr.</p>
        </fieldset>

        <a :href="modele.url" target="_blank" rel="noopener" class="bouton">Voir sur decathlon.fr <ExternalLink :size="16" :stroke-width="2" /><span class="sr">(nouvel onglet)</span></a>
      </div>
    </section>

    <!-- Profil de jeu -->
    <section class="bloc" aria-labelledby="t-jeu">
      <h2 id="t-jeu">Va-t-elle avec votre jeu ?</h2>
      <div class="puces" role="group" aria-label="Ce que vous cherchez">
        <button v-for="x in PRIORITES" :key="x.id" type="button" :aria-pressed="priorite === x.id" @click="priorite = x.id">
          <strong>{{ x.nom }}</strong><small>{{ x.aide }}</small>
        </button>
      </div>
      <p class="verdict" :class="verdict.ton" role="status">{{ verdict.texte }}</p>
      <ul class="echelles">
        <li v-for="e in echelles" :key="e.id" :class="{ ok: e.ok }">
          <div class="ligne-echelle">
            <span class="nom">{{ e.nom }}</span>
            <span class="val"><strong>{{ e.valeur }}</strong> {{ e.unite }} · {{ e.zones[e.zone] }}</span>
          </div>
          <div class="piste" role="img" :aria-label="`${e.nom} : ${e.valeur} ${e.unite}, zone ${e.zones[e.zone]}`">
            <span v-for="(z, i) in e.zones" :key="z" class="zone" :class="{ visee: e.favorise[i] === priorite }"
              :style="{ flex: (i === 0 ? e.seuils[0] - e.min : i === 1 ? e.seuils[1] - e.seuils[0] : e.max - e.seuils[1]) }">{{ z }}</span>
            <span class="marque" :style="{ left: e.pos + '%' }" />
          </div>
        </li>
      </ul>
      <p class="note-fiche">{{ conseilPriorite }} <em>Repères issus de la fiche Decathlon.</em></p>
    </section>

    <!-- Ce qu'elle apporte -->
    <section class="bloc" aria-labelledby="t-plus">
      <h2 id="t-plus">{{ pref.niveau === 'decouverte' ? 'En clair' : 'Ce qu’elle apporte' }}</h2>
      <ul class="benefices">
        <li v-for="b in textes" :key="b.titre"><h3>{{ b.titre }}</h3><p>{{ b.texte }}</p></li>
      </ul>
      <details v-if="pref.niveau !== 'decouverte'" class="detail" :open="pref.niveau === 'expert'">
        <summary>Caractéristiques et composition</summary>
        <dl class="carac">
          <template v-for="(v, k) in p.caracteristiques" :key="k"><dt>{{ k }}</dt><dd>{{ v.join(', ').replace(/entrainement/g, 'entraînement') }}</dd></template>
        </dl>
        <p class="brut">{{ p.modeles[p.principal].composition }}</p>
        <p class="brut">{{ p.rubriques.find(x => /SOFT FEEL/.test(x.titre))?.texte }}</p>
      </details>
    </section>

    <!-- Contexte → accessoires -->
    <section class="bloc" aria-labelledby="t-contexte">
      <h2 id="t-contexte">Où et comment jouez-vous ?</h2>
      <div class="deux-choix">
        <div class="puces petites" role="group" aria-label="Lieu">
          <button v-for="x in r.lieux" :key="x" type="button" :aria-pressed="lieu === x" @click="lieu = x">{{ x === 'intérieur' ? 'En salle' : 'Dehors' }}</button>
        </div>
        <div class="puces petites" role="group" aria-label="Pratique">
          <button v-for="x in PRATIQUES" :key="x.id" type="button" :aria-pressed="pratique === x.id" @click="pratique = x.id">{{ x.nom }}</button>
        </div>
      </div>
      <ul class="accessoires">
        <li v-for="a in accessoires" :key="a.nom">
          <strong>{{ a.nom }}</strong><span>{{ a.pourquoi }}</span>
          <a :href="recherche(a.nom)" target="_blank" rel="noopener">Voir sur decathlon.fr<span class="sr"> (nouvel onglet)</span></a>
        </li>
      </ul>
      <p class="note-fiche">Accessoires tirés des « produits recommandés » de la fiche Decathlon, choisis selon votre contexte.</p>
    </section>

    <!-- Durer et seconde vie -->
    <section class="bloc" aria-labelledby="t-duree">
      <h2 id="t-duree">La garder longtemps, puis lui donner une seconde vie</h2>
      <div class="trois">
        <div><ShieldCheck :size="22" :stroke-width="1.6" aria-hidden="true" /><h3>Garantie {{ p.garantie.annees }} ans</h3><p>{{ p.rangement }} Ne la laissez pas dans un coffre au soleil ou au gel.</p></div>
        <div><Warehouse :size="22" :stroke-width="1.6" aria-hidden="true" /><h3>Atelier et pièces</h3><p>La fiche propose l’atelier Decathlon et des pièces détachées : grip, cordage et bumper se remplacent sans changer de raquette.</p></div>
        <div><Recycle :size="22" :stroke-width="1.6" aria-hidden="true" /><h3>Reprise</h3><p>{{ p.extra.reprise }} {{ p.extra.environnement }}.</p></div>
      </div>
    </section>

    <section v-if="mots.length && pref.niveau !== 'expert'" class="bloc secondaire" aria-labelledby="t-mots">
      <h2 id="t-mots">Les mots de la fiche</h2>
      <dl class="lexique"><template v-for="m in mots" :key="m.terme"><dt>{{ m.terme }}</dt><dd>{{ m.def }}</dd></template></dl>
    </section>

    <div class="bloc">
      <AvisIntelligents v-model:situation="pratique" v-model:taille="grip" :produit="p" :situations="PRATIQUES" libelle="pratique" />
    </div>
    <p class="source">{{ p.extra.source }}</p>
  </article>
</template>

<style scoped>
.fiche { max-width: 1140px; margin: 0 auto; padding: 0 var(--marge) 56px; }
.haut { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(24px, 5vw, 60px); padding: clamp(24px, 4vw, 44px) 0; }
.image-principale { position: relative; aspect-ratio: 1; background: #fff; border-radius: 4px; display: grid; place-items: center; overflow: hidden; border: 1px solid var(--trait-page); }
.image-principale img { position: relative; z-index: 1; width: 88%; height: 88%; object-fit: contain; }
.lignes { position: absolute; inset: 0; width: 100%; height: 100%; }
.lignes path { fill: none; stroke: color-mix(in srgb, var(--accent) 16%, transparent); stroke-width: .6; vector-effect: non-scaling-stroke; }
.vignettes { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
.vignettes button { width: 60px; height: 60px; padding: 0; border: 1px solid var(--trait-page); background: #fff; cursor: pointer; border-radius: 3px; }
.vignettes button[aria-pressed='true'] { border: 2px solid var(--accent); }
.vignettes img { width: 100%; height: 100%; object-fit: contain; }
.infos { display: flex; flex-direction: column; gap: 16px; }
.surtitre { color: var(--accent-texte); }
h1 { margin: 0; font-size: clamp(1.75rem, 3.2vw, 2.4rem); font-weight: 700; letter-spacing: -.03em; line-height: 1.08; }
.chapo { margin: 0; font-size: 1.0625rem; line-height: 1.55; }
.cles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 0; padding: 0; list-style: none; }
.cles li { display: grid; gap: 2px; padding: 10px 12px; background: var(--surface-page); border-radius: 4px; border-top: 3px solid var(--accent); }
.cles strong { font-size: 1.0625rem; font-variant-numeric: tabular-nums; }
.cles span { font-size: .75rem; color: var(--gris-page); }
.choix { margin: 0; padding: 0; border: 0; }
legend { padding: 0; margin-bottom: 10px; font-size: .9375rem; }
.pastilles { display: flex; gap: 10px; }
.pastille { width: 40px; height: 40px; padding: 3px; border: 1px solid var(--trait-page); border-radius: 50%; background: transparent; cursor: pointer; }
.pastille span { display: block; width: 100%; height: 100%; border-radius: 50%; }
.pastille[aria-pressed='true'] { border: 2px solid var(--encre-page); }
.aide-main { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: .9375rem; }
.aide-main input { width: 84px; min-height: 40px; padding: 6px 10px; border: 1px solid var(--trait-page); border-radius: 3px; background: var(--surface-page); color: inherit; font: inherit; }
.conseil { color: var(--accent-texte); }
.aide { margin: 8px 0 12px; font-size: .8125rem; line-height: 1.5; color: var(--gris-page); }
.grips { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.grips button { display: grid; gap: 2px; min-height: 54px; border: 1px solid var(--trait-page); border-radius: 3px; background: var(--surface-page); color: inherit; font: inherit; cursor: pointer; }
.grips button small { font-size: .75rem; color: var(--gris-page); }
.grips button[aria-pressed='true'] { border: 2px solid var(--accent); }
.grips button:disabled { opacity: .4; cursor: default; }
.infos .bouton { align-self: start; background: var(--accent); color: var(--sur-accent); border-radius: 3px; }

.bloc { padding: clamp(28px, 4vw, 48px) 0; border-top: 1px solid var(--trait-page); }
h2 { margin: 0 0 20px; font-size: clamp(1.375rem, 2.6vw, 1.85rem); font-weight: 700; letter-spacing: -.02em; }
h3 { margin: 6px 0; font-size: 1rem; font-weight: 600; }
.puces { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 18px; }
.puces button { display: grid; gap: 2px; padding: 12px 14px; min-height: 48px; border: 1px solid var(--trait-page); border-radius: 4px; background: var(--surface-page); color: inherit; font: inherit; text-align: left; cursor: pointer; }
.puces button small { color: var(--gris-page); font-size: .8125rem; }
.puces button[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--sur-accent); }
.puces button[aria-pressed='true'] small { color: inherit; opacity: .85; }
.puces.petites { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; }
.puces.petites button { padding: 6px 14px; min-height: 40px; }
.deux-choix { display: flex; flex-wrap: wrap; gap: 12px 28px; margin-bottom: 20px; }
.verdict { margin: 0 0 18px; padding: 14px 18px; border-radius: 4px; font-size: 1.0625rem; font-weight: 600; background: var(--surface-page); border-left: 4px solid var(--gris-page); }
.verdict.oui { border-left-color: #2f7d4a; }
.verdict.bof { border-left-color: #c58a12; }
.verdict.non { border-left-color: #b4532a; }
.echelles { display: grid; gap: 16px; margin: 0; padding: 0; list-style: none; }
.ligne-echelle { display: flex; justify-content: space-between; gap: 10px; margin-bottom: 6px; font-size: .9375rem; }
.nom { font-weight: 600; }
.val { color: var(--gris-page); }
.val strong { color: var(--encre-page); }
.piste { position: relative; display: flex; height: 30px; border-radius: 3px; overflow: hidden; background: var(--surface-page); border: 1px solid var(--trait-page); }
.zone { display: grid; place-items: center; font-size: .6875rem; color: var(--gris-page); border-right: 1px solid var(--trait-page); white-space: nowrap; overflow: hidden; }
.zone:last-of-type { border-right: 0; }
.zone.visee { background: color-mix(in srgb, var(--accent) 16%, transparent); color: var(--accent-texte); font-weight: 600; }
.marque { position: absolute; top: -2px; bottom: -2px; width: 4px; margin-left: -2px; background: var(--encre-page); border-radius: 2px; transition: left .4s; }
.echelles li.ok .marque { background: var(--accent); box-shadow: 0 0 0 2px var(--surface-page); }
.note-fiche { margin: 16px 0 0; font-size: .875rem; line-height: 1.55; color: var(--gris-page); }
.benefices { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 20px; margin: 0; padding: 0; list-style: none; }
.benefices p { margin: 0; line-height: 1.55; color: var(--gris-page); }
.detail { margin-top: 22px; }
summary { min-height: 40px; padding: 8px 0; cursor: pointer; font-weight: 600; }
.carac { display: grid; grid-template-columns: max-content 1fr; gap: 6px 18px; font-size: .9375rem; }
.carac dt { color: var(--gris-page); }
.carac dd { margin: 0; }
.brut { color: var(--gris-page); line-height: 1.6; font-size: .9375rem; }
.accessoires { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; margin: 0; padding: 0; list-style: none; }
.accessoires li { display: grid; gap: 6px; align-content: start; padding: 14px 16px; background: var(--surface-page); border-radius: 4px; border-top: 3px solid var(--accent); }
.accessoires span { color: var(--gris-page); font-size: .9375rem; line-height: 1.5; }
.accessoires a { color: var(--accent-texte); font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
.trois { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.trois > div { padding: 18px; background: var(--surface-page); border-radius: 4px; }
.trois svg { color: var(--accent-texte); }
.trois p { margin: 0; line-height: 1.55; color: var(--gris-page); font-size: .9375rem; }
.lexique { display: grid; grid-template-columns: max-content 1fr; gap: 10px 24px; margin: 0; }
.lexique dt { font-weight: 600; }
.lexique dd { margin: 0; color: var(--gris-page); }
.source { margin: 0; font-size: .75rem; line-height: 1.5; color: var(--gris-page); }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
button:focus-visible, input:focus-visible, a:focus-visible, summary:focus-visible { outline: 2px solid var(--accent-texte); outline-offset: 2px; }

@media (max-width: 760px) {
  .haut, .trois { grid-template-columns: 1fr; }
  .cles { grid-template-columns: repeat(2, 1fr); }
  .puces { grid-template-columns: 1fr; }
  .zone { font-size: .5625rem; }
  .lexique, .carac { grid-template-columns: 1fr; gap: 2px; }
  .lexique dd, .carac dd { margin-bottom: 10px; }
}
</style>
