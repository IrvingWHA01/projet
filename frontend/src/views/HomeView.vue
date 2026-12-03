<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import gsap from 'gsap'
import { eras } from '../data/eras'
const hero = ref(null)
let ctx
onMounted(() => { if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) ctx = gsap.context(() => gsap.from('.intro', { opacity: 0, y: 18, duration: .7, stagger: .12 }), hero.value) })
onUnmounted(() => ctx?.revert())
</script>
<template><section ref="hero" class="relative overflow-hidden px-6 py-24 text-center" style="background:radial-gradient(ellipse at 50% 30%, #203a66, #080f1e 65%)"><p class="intro text-sm tracking-[.3em] text-sky-300">2006 — 2046 · MUSÉE NUMÉRIQUE</p><h1 class="intro mx-auto mt-6 max-w-4xl text-5xl font-black tracking-tight sm:text-7xl">Le futur a déjà <span class="text-sky-400">commencé.</span></h1><p class="intro mx-auto mt-6 max-w-xl text-lg text-slate-300">Quarante ans de technologie. Une humanité en transformation.</p><RouterLink to="/timeline" class="intro mx-auto mt-9 inline-flex items-center gap-3 rounded-full bg-sky-400 px-7 py-3 font-bold text-slate-950">Entrer dans le musée <ArrowRight :size="20"/></RouterLink></section><section class="mx-auto grid max-w-6xl gap-4 px-6 pb-16 sm:grid-cols-2 lg:grid-cols-4"><RouterLink v-for="era in eras" :key="era.year" :to="`/era/${era.year}`" class="rounded-2xl border border-slate-700 bg-chronos-panel p-6 transition hover:border-sky-400"><span class="text-3xl font-bold text-sky-400">{{ era.year }}</span><h2 class="mt-3 font-semibold">{{ era.title }}</h2><p class="mt-2 text-sm text-slate-300">{{ era.description }}</p><p v-if="era.future" class="mt-3 text-xs text-violet-300">Scénario fictif</p></RouterLink></section></template>
