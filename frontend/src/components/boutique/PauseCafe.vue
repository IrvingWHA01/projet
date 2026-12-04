<script setup>
/** Exposition « Pause café » de la boutique (défi Litha Espresso) : la tasse sur son socle, puis la machine. */
import { nextTick, ref, watch } from 'vue'
import { X } from 'lucide-vue-next'
import AtelierCafe from './AtelierCafe.vue'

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
  <dialog ref="dialog" class="fenetre" aria-labelledby="cafe-titre" @close="emit('fermer')" @pointerdown="debutFond" @click="clicFond">
    <article v-if="expo" class="contenu">
      <figure class="visuel">
        <img :src="expo.image" alt="Tasse noire imprimée « Je ne suis pas un robot (ou si ?) »">
      </figure>
      <div class="texte">
        <header>
          <p class="meta">Défi Litha Espresso · Nuit de l’Info 2026</p>
          <button type="button" class="fermer" aria-label="Fermer et revenir dans la boutique" autofocus @click="dialog.close()"><X :size="22" :stroke-width="1.6" /></button>
        </header>
        <h2 id="cafe-titre">Pause café</h2>
        <p class="resume">« Je ne suis pas un robot (ou si ?) ». Ici, attendre un chargement, c’est regarder son café couler.</p>
        <p class="corps">
          Choisissez une boisson et lancez la machine : un verre vide apparaît, puis se remplit au rythme du chargement.
          Quand tout est chargé, le café est prêt et la fenêtre peut être fermée.
        </p>
        <AtelierCafe />
        <p class="note">
          Composant JavaScript indépendant et réutilisable, publié sur npm :
          <code>npm install chronos-litha-coffee-loader</code> ·
          <RouterLink to="/cafe">documentation et démo</RouterLink>
        </p>
      </div>
    </article>
  </dialog>
</template>

<style scoped>
.fenetre {
  width: min(1080px, 94vw); max-height: 92vh; max-width: none; margin: auto; padding: 0; border: 0; border-radius: 2px; overflow: hidden;
  background: var(--surface); color: var(--graphite); box-shadow: 0 40px 100px rgba(20, 22, 26, .28); user-select: text;
}
.fenetre::backdrop { background: rgba(30, 32, 36, .42); }
.fenetre[open] { animation: ouvre .35s cubic-bezier(.2, .7, .2, 1); }
@keyframes ouvre { from { opacity: 0; transform: translateY(14px); } }
.contenu { display: grid; grid-template-columns: minmax(0, 9fr) minmax(0, 11fr); max-height: 92vh; }
.visuel { margin: 0; display: grid; place-items: center; padding: clamp(28px, 5vw, 64px); background: radial-gradient(ellipse 65% 60% at 50% 48%, #fbfaf8, #e8cbae55 70%, var(--pierre)); }
.visuel img { width: 100%; max-width: 420px; height: auto; filter: drop-shadow(0 24px 22px rgba(30, 32, 36, .16)); }
.texte { overflow: auto; padding: 24px clamp(24px, 3.5vw, 48px) 28px; display: grid; gap: 16px; align-content: start; }
header { display: flex; justify-content: space-between; align-items: center; gap: 16px; }
.meta { margin: 0; font-size: 13px; font-weight: 600; color: #165c2e; letter-spacing: .02em; }
.fermer { display: grid; place-items: center; width: 42px; height: 42px; margin-right: -10px; border: 0; background: none; cursor: pointer; border-radius: 2px; color: inherit; }
.fermer:hover { background: var(--pierre); }
h2 { margin: 0; font-size: clamp(30px, 3.2vw, 44px); font-weight: 650; line-height: 1.04; letter-spacing: -.035em; }
.resume { margin: 0; font-size: 18px; line-height: 1.5; }
.corps { margin: 0; font-size: 15px; line-height: 1.65; color: #3b3f45; }
.note { margin: 0; padding-top: 14px; border-top: 1px solid var(--trait); font-size: 13.5px; line-height: 1.6; color: var(--gris); }
.note code { font-size: 12.5px; padding: 1px 5px; background: var(--pierre); border-radius: 3px; color: var(--graphite); }
.note a { color: var(--cobalt); }
@media (max-width: 760px) {
  .fenetre { width: 100vw; max-height: 100dvh; height: 100dvh; }
  .contenu { grid-template-columns: 1fr; max-height: 100dvh; overflow: auto; }
  .visuel { padding: 20px; } .visuel img { max-width: 220px; }
  .texte { overflow: visible; }
}
</style>
