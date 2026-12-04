<script setup>
/** Création originale du musée (pas un produit Decathlon) : le t-shirt « J’ai visité 2046 ». */
import { nextTick, ref, watch } from 'vue'
import { X } from 'lucide-vue-next'

const props = defineProps({ expo: { type: Object, default: null } })
const emit = defineEmits(['fermer'])
const dialog = ref(null)

watch(() => props.expo, async e => {
  await nextTick()
  if (e && !dialog.value.open) dialog.value.showModal()
  if (!e && dialog.value?.open) dialog.value.close()
})

let departFond = false
function debutFond(ev) { departFond = ev.target === dialog.value }
function clicFond(ev) { if (departFond && ev.target === dialog.value) dialog.value.close(); departFond = false }
</script>

<template>
  <dialog ref="dialog" class="fenetre" aria-labelledby="souvenir-titre" @close="emit('fermer')" @pointerdown="debutFond" @click="clicFond">
    <article v-if="expo" class="contenu">
      <figure class="visuel">
        <img :src="expo.image" alt="T-shirt gris imprimé « J’ai visité 2046 »">
      </figure>
      <div class="texte">
        <header>
          <p class="meta"><span class="badge">Création du musée</span></p>
          <button type="button" class="fermer" aria-label="Fermer et revenir dans la boutique" autofocus @click="dialog.close()"><X :size="22" :stroke-width="1.6" /></button>
        </header>
        <h2 id="souvenir-titre">T-shirt « J’ai visité 2046 »</h2>
        <p class="prix">15 €<span> · prix indicatif</span></p>
        <p class="resume">Le souvenir de la visite : un t-shirt gris, avec la phrase que tous les visiteurs du futur pourront dire.</p>
        <p class="corps">
          Une pièce dessinée par l’équipe CHRONOS pour la boutique du musée.
          Ce n’est pas un produit Decathlon : il n’a donc pas de fiche caméléon.
        </p>
      </div>
    </article>
  </dialog>
</template>

<style scoped>
.fenetre {
  width: min(900px, 94vw); max-height: 92vh; max-width: none; margin: auto; padding: 0; border: 0; border-radius: 2px; overflow: hidden;
  background: var(--surface); color: var(--graphite); box-shadow: 0 40px 100px rgba(20, 22, 26, .28); user-select: text;
}
.fenetre::backdrop { background: rgba(30, 32, 36, .42); }
.fenetre[open] { animation: ouvre .35s cubic-bezier(.2, .7, .2, 1); }
@keyframes ouvre { from { opacity: 0; transform: translateY(14px); } }
.contenu { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); max-height: 92vh; }
.visuel { margin: 0; display: grid; place-items: center; padding: clamp(28px, 5vw, 56px); background: radial-gradient(ellipse 65% 60% at 50% 48%, #fbfaf8, var(--pierre)); }
.visuel img { width: 100%; max-width: 400px; height: auto; filter: drop-shadow(0 24px 22px rgba(30, 32, 36, .14)); }
.texte { overflow: auto; padding: 24px clamp(24px, 3.5vw, 44px) 32px; display: grid; gap: 14px; align-content: start; }
header { display: flex; justify-content: space-between; align-items: center; gap: 16px; }
.meta { margin: 0; }
.badge { display: inline-block; padding: 3px 9px; border: 1px solid var(--cobalt); color: var(--cobalt); font-size: 11px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; }
.fermer { display: grid; place-items: center; width: 42px; height: 42px; margin-right: -10px; border: 0; background: none; cursor: pointer; border-radius: 2px; color: inherit; }
.fermer:hover { background: var(--pierre); }
h2 { margin: 8px 0 0; font-size: clamp(28px, 3vw, 40px); font-weight: 650; line-height: 1.06; letter-spacing: -.03em; }
.prix { margin: 0; font-size: 26px; font-weight: 700; font-variant-numeric: tabular-nums; }
.prix span { font-size: 14px; font-weight: 500; color: var(--gris); }
.resume { margin: 0; font-size: 18px; line-height: 1.5; }
.corps { margin: 0; font-size: 15px; line-height: 1.65; color: #3b3f45; }
@media (max-width: 680px) {
  .fenetre { width: 100vw; max-height: 100dvh; }
  .contenu { grid-template-columns: 1fr; overflow: auto; }
  .visuel { padding: 20px; } .visuel img { max-width: 240px; }
  .texte { overflow: visible; }
}
</style>
