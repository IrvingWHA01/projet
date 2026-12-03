<script setup>
import { rooms } from '../../data/rooms'
</script>
<template><nav class="room-navigation" aria-label="Accès direct aux époques"><h2>ACCÈS DIRECT AUX ÉPOQUES</h2><div class="year-links"><RouterLink v-for="room in rooms" :key="room.id" :to="room.path">{{ room.year }}</RouterLink></div></nav></template>
