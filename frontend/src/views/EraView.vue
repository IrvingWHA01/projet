<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { eras } from '../data/eras'
const route = useRoute()
const era = computed(() => eras.find(e => e.year === route.params.year))
</script>
<template><section class="mx-auto max-w-4xl px-6 py-16"><template v-if="era"><p class="text-sky-400">{{ era.future ? 'SCÉNARIO PROSPECTIF FICTIF' : 'ARCHIVES' }}</p><h1 class="mt-4 text-5xl font-bold">{{ era.year }} — {{ era.title }}</h1><p class="mt-6 text-xl">{{ era.description }}</p><p class="mt-8 text-slate-400">Espace réservé aux expositions interactives de cette époque.</p></template><h1 v-else>Époque introuvable</h1><RouterLink to="/timeline" class="mt-8 inline-block text-sky-400">Retour au voyage</RouterLink></section></template>
