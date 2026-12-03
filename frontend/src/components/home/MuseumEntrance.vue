<script setup>
import { DoorOpen } from 'lucide-vue-next'
</script>
<template><section aria-label="Entrée du musée" class="entrance flex flex-col items-center justify-center gap-5 rounded-xl"><DoorOpen :size="96" :stroke-width="1" aria-hidden="true"/><p class="text-sm">Emplacement de la future représentation du musée</p><button disabled class="rounded-lg bg-blue-900 text-white px-6 py-3 disabled:opacity-70">Entrer dans le musée</button><p class="text-sm">Ouverture de la salle 2006 à venir.</p></section></template>