<script setup>
import RoomNavigation from '../components/museum/RoomNavigation.vue'
defineProps({year:String})
</script>
<template><section class="shell inner-page"><p class="eyebrow">{{ Number(year)>2026 ? 'FUTUR POSSIBLE' : 'EXPOSITION' }}</p><h1>{{ year }}</h1><p>Cette exposition est en préparation.</p><RoomNavigation/><RouterLink to="/museum">← Retour au hall</RouterLink></section></template>
