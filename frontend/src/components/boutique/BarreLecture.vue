<script setup>
/**
 * Réglages de lecture de la fiche : niveau du discours, taille du texte,
 * lecture épurée, contraste, espacement, et lecture à voix haute.
 * Sur téléphone, les réglages se replient derrière un bouton.
 */
import { ref } from 'vue'
import { Pause, SlidersHorizontal, Volume2 } from 'lucide-vue-next'
import { NIVEAUX } from '../../boutique/moteur'
import { arreter, enLecture, lireAVoixHaute, preferences as pref, voixDispo } from '../../boutique/preferences'

const props = defineProps({ texteOral: { type: Function, required: true } })
const ouvert = ref(false)

function ecouter() {
  if (enLecture.value) arreter()
  else lireAVoixHaute(props.texteOral())
}
const TAILLES = ['100 %', '115 %', '130 %']
</script>

<template>
  <section class="barre" aria-label="Affichage et lecture de la fiche">
    <div class="niveau" role="group" aria-label="Votre niveau : la fiche s’adapte">
      <span class="etiquette" aria-hidden="true">Votre niveau</span>
      <button
        v-for="n in NIVEAUX"
        :key="n.id"
        type="button"
        :aria-pressed="pref.niveau === n.id"
        :title="n.aide"
        :class="{ choisi: pref.niveau === n.id }"
        @click="pref.niveau = n.id"
      >{{ n.nom }}</button>
    </div>

    <button v-if="voixDispo" type="button" class="ecouter" :aria-pressed="enLecture" @click="ecouter">
      <Pause v-if="enLecture" :size="16" :stroke-width="2" /><Volume2 v-else :size="16" :stroke-width="2" />
      {{ enLecture ? 'Arrêter la lecture' : 'Écouter la fiche' }}
    </button>

    <button type="button" class="replier" :aria-expanded="ouvert" aria-controls="reglages" @click="ouvert = !ouvert">
      <SlidersHorizontal :size="16" :stroke-width="1.8" /> Affichage
    </button>

    <div id="reglages" class="reglages" :class="{ ouvert }">
      <div class="groupe" role="group" aria-label="Taille du texte">
        <button type="button" :disabled="pref.texte === 0" aria-label="Réduire le texte" @click="pref.texte--">A−</button>
        <span class="valeur" aria-live="polite">{{ TAILLES[pref.texte] }}</span>
        <button type="button" :disabled="pref.texte === 2" aria-label="Agrandir le texte" @click="pref.texte++">A+</button>
      </div>
      <button type="button" class="bascule" :aria-pressed="pref.epure" @click="pref.epure = !pref.epure">Lecture épurée</button>
      <button type="button" class="bascule" :aria-pressed="pref.contraste" @click="pref.contraste = !pref.contraste">Contraste renforcé</button>
      <button type="button" class="bascule" :aria-pressed="pref.espacement" @click="pref.espacement = !pref.espacement">Texte espacé</button>
    </div>
  </section>
</template>

<style scoped>
.barre { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; padding: 12px var(--marge); border-bottom: 1px solid var(--trait-page); background: var(--surface-page); font-size: .875rem; }
.etiquette { font-size: .75rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--gris-page); margin-right: 4px; }
.niveau { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.niveau button, .groupe button, .bascule, .ecouter, .replier {
  min-height: 36px; padding: 6px 12px; border: 1px solid var(--trait-page); border-radius: 2px; background: transparent; color: inherit; font: inherit; font-weight: 500; cursor: pointer;
}
.niveau button.choisi { background: var(--accent); border-color: var(--accent); color: var(--sur-accent); font-weight: 600; }
.ecouter { display: inline-flex; align-items: center; gap: 7px; font-weight: 600; border-color: var(--accent); color: var(--accent-texte); }
.ecouter[aria-pressed='true'] { background: var(--accent); color: var(--sur-accent); }
.reglages { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-left: auto; }
.groupe { display: flex; align-items: center; gap: 4px; }
.groupe button { padding: 6px 10px; font-weight: 600; }
.groupe button:disabled { opacity: .4; cursor: default; }
.valeur { min-width: 46px; text-align: center; font-variant-numeric: tabular-nums; color: var(--gris-page); }
.bascule[aria-pressed='true'] { background: var(--encre-page); color: var(--fond-page); border-color: var(--encre-page); }
.bascule[aria-pressed='true']::before { content: '✓ '; }
.replier { display: none; align-items: center; gap: 6px; }
button:focus-visible { outline: 2px solid var(--accent-texte); outline-offset: 2px; }

@media (max-width: 860px) {
  .barre { gap: 8px; padding-block: 10px; }
  .etiquette { display: none; }
  .niveau { flex: 1 1 100%; }
  .niveau button { flex: 1; padding-inline: 6px; }
  .replier { display: inline-flex; }
  .reglages { display: none; flex: 1 1 100%; margin-left: 0; }
  .reglages.ouvert { display: flex; }
}
</style>
