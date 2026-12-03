<script setup>
import { Orbit } from 'lucide-vue-next'
</script>
<template>
<a href="#main" class="sr-only focus:not-sr-only">Aller au contenu</a>
<header class="border-b border-slate-800"><nav aria-label="Navigation principale" class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5"><RouterLink to="/" class="flex items-center gap-2 font-bold tracking-widest"><Orbit class="text-sky-400"/> CHRONOS</RouterLink><div class="flex flex-wrap gap-5 text-sm text-slate-300"><RouterLink to="/timeline">Voyage</RouterLink><RouterLink to="/museum">Musée</RouterLink><RouterLink to="/casino">Jeux</RouterLink><RouterLink to="/about">À propos</RouterLink></div></nav></header>
<main id="main" class="min-h-[75vh]"><slot /></main><footer class="border-t border-slate-800 px-6 py-6 text-center text-sm text-slate-400">CHRONOS · Nuit de l’Info 2026</footer>
</template>
