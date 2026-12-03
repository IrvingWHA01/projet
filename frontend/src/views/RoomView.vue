<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import Salle3D from '../components/museum/Salle3D.vue'
import FicheExposition from '../components/museum/FicheExposition.vue'
import { anneesDe, etages, expositionsDe, salleParId, salles } from '../data/salles'

const props = defineProps({ id: String })
const router = useRouter()

const salle = computed(() => salleParId(props.id))
const index = computed(() => salles.indexOf(salle.value))
const precedente = computed(() => salles[index.value - 1] ?? null)
const suivante = computed(() => salles[index.value + 1] ?? null)
const etage = computed(() => etages.find(e => e.numero === salle.value?.etage))
const expos = computed(() => (salle.value ? expositionsDe(salle.value) : []))
const toutFutur = computed(() => expos.value.length && expos.value.every(x => x.expo.concept))

const ouverte = ref(null)

watch(salle, s => { if (!s) router.replace('/museum') }, { immediate: true })
watch(() => props.id, () => { ouverte.value = null })
</script>

<template>
  <section v-if="salle" class="shell salle-page">
    <header class="entete">
      <div>
        <p class="eyebrow">
          ÉTAGE {{ salle.etage }} · {{ etage.titre.toUpperCase() }} · SALLE {{ index + 1 }}/{{ salles.length }}
          <span v-if="toutFutur" class="futur">FUTUR IMAGINÉ</span>
        </p>
        <h1>{{ salle.titre }}</h1>
        <p class="annees">{{ anneesDe(salle) }}</p>
      </div>
      <RouterLink class="ascenseur" :to="{ path: '/museum', query: { etage: salle.etage } }">
        <span aria-hidden="true">⇅</span> Ascenseur
      </RouterLink>
    </header>

    <Salle3D
      :key="salle.id"
      :salle="salle"
      :precedente="precedente"
      :suivante="suivante"
      @ouvrir="ouverte = $event"
      @aller="router.push($event)"
    />
    <p class="aide">Cliquez sur un objet pour l’examiner. Les portes mènent aux salles voisines.</p>

    <h2 class="sous-titre">Dans cette salle</h2>
    <ul class="cartes">
      <li v-for="{ expo } in expos" :key="expo.id">
        <button class="carte" :class="{ concept: expo.concept }" @click="ouverte = expo">
          <img :src="expo.image" alt="" />
          <span>
            <small>{{ expo.annee }}<template v-if="expo.concept"> · concept</template></small>
            <strong>{{ expo.titre }}</strong>
            <em>{{ expo.resume }}</em>
          </span>
        </button>
      </li>
    </ul>

    <nav class="voisines" aria-label="Salles voisines">
      <RouterLink v-if="precedente" :to="`/museum/salle/${precedente.id}`">← {{ anneesDe(precedente) }} · {{ precedente.titre }}</RouterLink>
      <RouterLink v-else to="/museum">← Hall du musée</RouterLink>
      <RouterLink v-if="suivante" :to="`/museum/salle/${suivante.id}`">{{ suivante.titre }} · {{ anneesDe(suivante) }} →</RouterLink>
      <RouterLink v-else to="/museum">Retour au hall →</RouterLink>
    </nav>

    <FicheExposition :expo="ouverte" @fermer="ouverte = null" />
  </section>
</template>

<style scoped>
.salle-page { padding-block: 34px 70px; }
.entete { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; margin-bottom: 22px; }
h1 { font-size: clamp(32px, 4.6vw, 56px); font-weight: 900; letter-spacing: -.045em; margin: 8px 0 2px; line-height: 1; }
.annees { font-size: 20px; font-weight: 700; color: #315bea; margin: 6px 0 0; }
.futur { margin-left: 10px; padding: 3px 9px; border-radius: 999px; background: #dff8ff; color: #0b5367; }
.ascenseur {
  display: inline-flex; align-items: center; gap: 8px; padding: 12px 18px; border-radius: 8px;
  background: #142133; color: #fff; font-weight: 700; white-space: nowrap;
}
.ascenseur:hover { background: #234bd4; }
.aide { font-size: 14px; color: #536278; margin-top: 12px; }
.sous-titre { font-size: 12px; letter-spacing: 1.3px; font-weight: 800; color: #536278; margin: 34px 0 12px; text-transform: uppercase; }
.cartes { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px; }
.carte {
  width: 100%; height: 100%; display: flex; gap: 14px; align-items: center; text-align: left;
  padding: 14px; border: 1px solid #d5dce5; border-radius: 10px; background: #fff; cursor: pointer; font: inherit; color: inherit;
  transition: transform .2s, box-shadow .2s;
}
.carte:hover { transform: translateY(-3px); box-shadow: 0 10px 24px #14213318; }
.carte img { width: 84px; height: 84px; object-fit: contain; flex: none; }
.carte.concept img { filter: drop-shadow(0 0 6px #42e8ff); }
.carte span { display: flex; flex-direction: column; gap: 3px; }
.carte small { color: #315bea; font-weight: 800; }
.carte em { font-style: normal; font-size: 13px; color: #536278; line-height: 1.4; }
.voisines { display: flex; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-top: 34px; }
.voisines a { color: #234bd4; font-weight: 700; }
@media (max-width: 760px) {
  .entete { flex-direction: column; align-items: flex-start; }
}
</style>
