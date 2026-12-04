<script setup>
/**
 * Avis triés pour le visiteur : même niveau, même usage, même taille d’abord,
 * avec la raison de chaque place. Un avis critique reste toujours visible en haut.
 * La note et le nombre d’avis viennent de la fiche ; les textes sont des illustrations.
 */
import { computed, ref } from 'vue'
import { Star } from 'lucide-vue-next'
import { AVIS, NIVEAUX, themesAvis, trierAvis } from '../../boutique/moteur'
import { preferences as pref } from '../../boutique/preferences'

const props = defineProps({
  produit: { type: Object, required: true },
  situations: { type: Array, required: true },        // [{ id, nom }]
  libelle: { type: String, default: 'usage' }          // « sport » ou « terrain »
})
const situation = defineModel('situation', { type: String, default: '' })
const taille = defineModel('taille', { type: String, default: '' })

const tous = ref(false)
const liste = computed(() => AVIS[props.produit.id] ?? [])
const tries = computed(() => trierAvis(liste.value, {
  niveau: pref.niveau, situation: situation.value, libelleSituation: props.libelle, taille: taille.value
}))
const visibles = computed(() => (tous.value ? tries.value : tries.value.slice(0, 4)))
const themes = computed(() => themesAvis(liste.value))
const tailles = computed(() => props.produit.modeles[props.produit.principal]?.tailles.map(t => t.taille) ?? [])
const nomNiveau = id => NIVEAUX.find(n => n.id === id)?.nom ?? id
const nomSituation = id => props.situations.find(s => s.id === id)?.nom ?? id
const date = d => new Date(d).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
const virgule = n => String(n).replace('.', ',')
</script>

<template>
  <section class="avis" aria-labelledby="titre-avis">
    <div class="tete">
      <div>
        <p class="surtitre">Avis clients</p>
        <h2 id="titre-avis">Les avis qui vous ressemblent d’abord</h2>
      </div>
      <p class="moyenne" :aria-label="`Note moyenne ${virgule(produit.note)} sur 5, ${produit.nbAvis} avis`">
        <strong aria-hidden="true">{{ virgule(produit.note) }}</strong>
        <span aria-hidden="true">
          <span class="etoiles"><Star v-for="i in 5" :key="i" :size="15" :stroke-width="0" fill="currentColor" :class="{ vide: i > Math.round(produit.note) }" /></span>
          {{ produit.nbAvis.toLocaleString('fr-FR') }} avis vérifiés sur decathlon.fr
        </span>
      </p>
    </div>

    <p class="mention" role="note">
      La note et le nombre d’avis viennent de la fiche Decathlon. La fiche ne contient pas les textes :
      les avis ci-dessous sont des <strong>illustrations rédigées par l’équipe</strong> pour montrer le tri.
    </p>

    <div class="filtres">
      <div class="groupe" role="group" :aria-label="`Votre ${libelle}`">
        <span class="etiquette">Votre {{ libelle }}</span>
        <button type="button" :aria-pressed="!situation" @click="situation = ''">Tous</button>
        <button v-for="s in situations" :key="s.id" type="button" :aria-pressed="situation === s.id" @click="situation = s.id">{{ s.nom }}</button>
      </div>
      <label class="choix-taille">
        <span class="etiquette">Votre taille</span>
        <select v-model="taille">
          <option value="">Toutes</option>
          <option v-for="t in tailles" :key="t" :value="t">{{ t }}</option>
        </select>
      </label>
      <p class="niveau-actuel">Niveau : <strong>{{ nomNiveau(pref.niveau) }}</strong> <span>(réglable en haut de page)</span></p>
    </div>

    <div class="themes secondaire" aria-label="Ce que disent les avis">
      <p><span class="etiquette">Souvent salué</span>
        <span v-for="t in themes.forts.slice(0, 4)" :key="t.nom" class="theme fort">{{ t.nom }} · {{ t.n }}</span></p>
      <p><span class="etiquette">Points de vigilance</span>
        <span v-for="t in themes.vigilance.slice(0, 4)" :key="t.nom" class="theme vigilance">{{ t.nom }} · {{ t.n }}</span></p>
    </div>

    <ol class="liste" aria-live="polite">
      <li v-for="a in visibles" :key="a.id" class="carte" :class="{ critique: a.note <= 3 }">
        <div class="ligne">
          <span class="etoiles" :aria-label="`${a.note} sur 5`"><Star v-for="i in 5" :key="i" :size="13" :stroke-width="0" fill="currentColor" :class="{ vide: i > a.note }" aria-hidden="true" /></span>
          <strong>{{ a.prenom }}</strong>
          <span class="meta">{{ nomNiveau(a.niveau) }} · {{ nomSituation(a.contexte) }} · taille {{ a.taille }} · utilisé {{ a.duree }}</span>
        </div>
        <p class="texte">{{ a.texte }}</p>
        <p class="pied">
          <span v-if="a.raisons.length" class="raisons"><span class="sr">Affiché ici car :</span>
            <span v-for="r in a.raisons" :key="r" class="raison">{{ r }}</span></span>
          <span class="date">{{ date(a.date) }} · {{ a.utiles }} personnes l’ont trouvé utile</span>
        </p>
      </li>
    </ol>
    <button v-if="tries.length > 4" type="button" class="plus" :aria-expanded="tous" @click="tous = !tous">
      {{ tous ? 'Afficher moins d’avis' : `Afficher les ${tries.length} avis` }}
    </button>
  </section>
</template>

<style scoped>
.avis { display: grid; gap: 20px; }
.tete { display: flex; justify-content: space-between; align-items: end; gap: 20px; flex-wrap: wrap; }
h2 { margin: 6px 0 0; font-size: clamp(1.5rem, 3vw, 2rem); font-weight: 600; letter-spacing: -.02em; }
.moyenne { display: flex; align-items: center; gap: 12px; margin: 0; }
.moyenne strong { font-size: 2.6rem; font-weight: 600; letter-spacing: -.03em; line-height: 1; }
.moyenne > span { display: grid; gap: 4px; font-size: .8125rem; color: var(--gris-page); }
.etoiles { display: inline-flex; gap: 1px; color: var(--etoile, #d39b1f); }
.etoiles .vide { color: var(--trait-page); }
.mention { margin: 0; padding: 12px 16px; border-left: 3px solid var(--accent); background: var(--surface-page); font-size: .875rem; line-height: 1.5; color: var(--gris-page); }
.mention strong { color: var(--encre-page); }
.filtres { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; }
.groupe { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.etiquette { margin-right: 6px; font-size: .75rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--gris-page); }
.groupe button, select, .plus { min-height: 36px; padding: 6px 12px; border: 1px solid var(--trait-page); border-radius: 2px; background: transparent; color: inherit; font: inherit; font-size: .875rem; cursor: pointer; }
.groupe button[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--sur-accent); font-weight: 600; }
select { background: var(--surface-page); }
.choix-taille { display: flex; align-items: center; }
.niveau-actuel { margin: 0; font-size: .875rem; }
.niveau-actuel span { color: var(--gris-page); }
.themes { display: grid; gap: 8px; }
.themes p { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0; }
.theme { padding: 3px 10px; border-radius: 99px; font-size: .8125rem; border: 1px solid var(--trait-page); }
.theme.vigilance { border-style: dashed; }
.liste { display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; }
.carte { padding: 18px 20px; background: var(--surface-page); border: 1px solid var(--trait-page); }
.carte.critique { border-left: 3px solid var(--vigilance, #b4532a); }
.ligne { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; }
.meta { font-size: .8125rem; color: var(--gris-page); }
.texte { margin: 10px 0; font-size: 1rem; line-height: 1.6; }
.pied { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; margin: 0; font-size: .75rem; color: var(--gris-page); }
.raisons { display: flex; flex-wrap: wrap; gap: 6px; }
.raison { padding: 2px 8px; background: var(--accent-doux, rgba(0,0,0,.06)); color: var(--accent-texte); font-weight: 600; border-radius: 2px; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
.plus { justify-self: start; font-weight: 600; }
button:focus-visible, select:focus-visible { outline: 2px solid var(--accent-texte); outline-offset: 2px; }
</style>
