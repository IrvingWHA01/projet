<script setup>
/**
 * Étage 5 · 2043 · Traducteur universel — « Écoutez le traducteur universel ».
 * Une guide du musée prononce une phrase en français ; chaque visiteur choisi
 * l’entend aussitôt dans sa langue, à travers ses lunettes.
 */
import { computed, ref } from 'vue'

const props = defineProps({ expo: Object })
const emit = defineEmits(['termine'])

const PHRASE = 'Bienvenue au musée Chronos. Bonne visite !'
const personnes = [
  { id: 'ja', ville: 'Tokyo', langue: 'japonais', texte: 'クロノス博物館へようこそ。ごゆっくりお楽しみください。' },
  { id: 'uk', ville: 'Kyiv', langue: 'ukrainien', texte: 'Ласкаво просимо до музею Хронос. Приємного перегляду!' },
  { id: 'ar', ville: 'Le Caire', langue: 'arabe', texte: 'مرحبًا بكم في متحف كرونوس. زيارة ممتعة!', rtl: true },
  { id: 'es', ville: 'Mexico', langue: 'espagnol', texte: '¡Bienvenidos al museo Chronos! Que disfruten la visita.' },
  { id: 'sw', ville: 'Nairobi', langue: 'swahili', texte: 'Karibu kwenye makumbusho ya Chronos. Furahia ziara yako!' }
]
const BUT = 3
const entendus = ref([])
const parle = ref(null)          // personne en cours de traduction (onde animée)

function ecouter(id) {
  if (entendus.value.includes(id) || parle.value) return
  parle.value = id
  setTimeout(() => {
    entendus.value = [...entendus.value, id]
    parle.value = null
    if (entendus.value.length === BUT) setTimeout(() => emit('termine'), 900)
  }, 650)
}
const reste = computed(() => Math.max(0, BUT - entendus.value.length))
</script>

<template>
  <div class="activite">
    <div class="source">
      <img :src="expo.image" alt="" class="lunettes" draggable="false" />
      <div class="bulle fr" lang="fr">
        <small>Guide · français</small>
        <p>« {{ PHRASE }} »</p>
        <span class="onde" :class="{ active: parle }" aria-hidden="true"><i v-for="k in 9" :key="k" :style="{ animationDelay: `${k * .07}s` }" /></span>
      </div>
    </div>

    <p class="compte" aria-live="polite">{{ reste ? `Choisissez encore ${reste} personne${reste > 1 ? 's' : ''}` : 'Tout le monde a compris' }}</p>

    <div class="personnes">
      <button
        v-for="x in personnes"
        :key="x.id"
        type="button"
        :class="{ entendu: entendus.includes(x.id), parle: parle === x.id }"
        :aria-pressed="entendus.includes(x.id)"
        @click="ecouter(x.id)"
      >
        <span class="qui"><span class="avatar">{{ x.ville[0] }}</span>{{ x.ville }}<small>{{ x.langue }}</small></span>
        <span v-if="entendus.includes(x.id)" class="traduction" :lang="x.id" :dir="x.rtl ? 'rtl' : 'ltr'">{{ x.texte }}</span>
        <span v-else class="attente">{{ parle === x.id ? 'Traduction…' : 'Écouter' }}</span>
      </button>
    </div>
    <p class="legende">Traductions proposées par l’équipe du musée</p>
  </div>
</template>

<style scoped>
.activite { width: 100%; height: 100%; display: flex; flex-direction: column; justify-content: center; gap: 12px; padding: 5% 6%; box-sizing: border-box; }
.source { display: flex; align-items: center; gap: 16px; }
.lunettes { width: 26%; max-width: 150px; flex: none; filter: drop-shadow(0 10px 14px rgba(30, 32, 36, .15)); }
.bulle { position: relative; flex: 1; padding: 12px 16px 14px; background: var(--surface); border-left: 2px solid var(--cobalt); box-shadow: 0 8px 20px rgba(30, 32, 36, .08); }
.bulle small { font-size: 11px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--cobalt); }
.bulle p { margin: 4px 0 0; font-size: 18px; font-weight: 600; color: var(--graphite); line-height: 1.3; }
.onde { position: absolute; right: 14px; top: 12px; display: flex; align-items: center; gap: 2px; height: 14px; }
.onde i { width: 2px; height: 4px; background: var(--cobalt); opacity: .4; border-radius: 1px; }
.onde.active i { opacity: 1; animation: onde .5s ease-in-out infinite alternate; }
@keyframes onde { to { height: 14px; } }

.compte { margin: 4px 0 0; font-size: 13px; font-weight: 600; color: var(--gris); }
.personnes { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 8px; }
.personnes button {
  display: flex; flex-direction: column; align-items: stretch; gap: 6px; min-height: 84px; padding: 10px 12px; text-align: left;
  border: 1px solid var(--trait); border-radius: 2px; background: var(--surface); cursor: pointer; color: var(--graphite); transition: border-color .2s, background .2s;
}
.personnes button:hover { border-color: var(--cobalt); }
.personnes button.entendu { background: #eef1fa; border-color: transparent; cursor: default; }
.personnes button.parle { border-color: var(--cobalt); }
.qui { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; }
.qui small { font-size: 12px; font-weight: 400; color: var(--gris); }
.avatar { display: grid; place-items: center; width: 24px; height: 24px; flex: none; border-radius: 50%; background: var(--pierre); font-size: 12px; color: var(--gris); }
.entendu .avatar { background: var(--cobalt); color: #fff; }
.traduction { font-size: 14px; line-height: 1.4; color: var(--graphite); animation: apparait .4s ease; }
.attente { font-size: 13px; color: var(--cobalt); }
@keyframes apparait { from { opacity: 0; transform: translateY(3px); } }
.legende { margin: 0; font-size: 12px; color: var(--gris); }

@media (prefers-reduced-motion: reduce) { .onde.active i, .traduction { animation: none; } }
@container (max-width: 560px) {
  .activite { gap: 8px; padding: 14px 16px; }
  .lunettes { width: 22%; }
  .bulle { padding: 9px 12px 10px; }
  .bulle p { font-size: 15px; }
  .personnes { grid-template-columns: 1fr 1fr; gap: 6px; }
  .personnes button { min-height: 0; padding: 7px 9px; gap: 3px; }
  .qui { font-size: 13px; }
  .qui small { display: none; }
  .traduction { font-size: 12px; }
  .attente { font-size: 12px; }
  .legende { display: none; }
}
</style>
