<script setup>
import { eras } from '../data/eras'
</script>
<template><section class="mx-auto max-w-4xl px-6 py-16"><h1 class="mb-10 text-4xl font-bold">Voyage temporel</h1><div class="space-y-5 border-l border-sky-500 pl-6"><RouterLink v-for="era in eras" :key="era.year" :to="`/era/${era.year}`" class="block rounded-xl bg-chronos-panel p-6 hover:ring-1 hover:ring-sky-400"><h2 class="text-2xl font-bold text-sky-400">{{ era.year }} · {{ era.title }}</h2><p class="mt-2">{{ era.description }}</p><small v-if="era.future">Projection fictive</small></RouterLink></div></section></template>
