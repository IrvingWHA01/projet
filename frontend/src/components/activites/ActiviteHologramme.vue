<script setup>
/**
 * Étage 5 · 2046 · Musée holographique — « Projetez votre première salle ».
 * Au-dessus d’un projecteur rond apparaît la maquette de la salle 1 :
 * le même socle avec l’iPhone, et les deux œuvres encadrées du mur du fond.
 */
import { ref } from 'vue'
import { expositionsDe, salles } from '../../data/salles'

const emit = defineEmits(['termine'])

const premiere = salles[0]
const objets = Object.fromEntries(expositionsDe(premiere).map(x => [x.place, x.expo]))
const actif = ref(false)
const projetee = ref(false)

function activer() {
  if (actif.value) return
  actif.value = true
  setTimeout(() => { projetee.value = true; emit('termine') }, 2200)
}
</script>

<template>
  <div class="activite" :class="{ actif }">
    <div class="scene">
      <!-- Maquette de la première salle -->
      <div class="maquette" role="img" :aria-label="`Maquette de la salle 1, ${premiere.titre} : ${objets.socle?.titre} sur le socle, ${objets.murGauche?.titre} et ${objets.murDroit?.titre} au mur`">
        <div class="mur">
          <div v-if="objets.murGauche" class="cadre gauche"><img :src="objets.murGauche.image" alt="" /></div>
          <div v-if="objets.murDroit" class="cadre droite"><img :src="objets.murDroit.image" alt="" /></div>
          <span class="porte" />
        </div>
        <div class="sol" />
        <div class="socle">
          <img v-if="objets.socle" :src="objets.socle.image" alt="" class="objet" />
          <span class="dessus" /><span class="face" />
        </div>
        <span class="balayage" aria-hidden="true" />
      </div>
      <span class="faisceau" aria-hidden="true" />

      <!-- Projecteur -->
      <div class="projecteur" aria-hidden="true"><span class="lentille" /></div>
    </div>

    <p class="legende" :class="{ visible: actif }">Salle 1 · {{ premiere.titre }}</p>
    <button type="button" class="bouton" :disabled="actif" @click="activer">
      {{ projetee ? 'Salle projetée' : actif ? 'Projection en cours' : 'Activer la projection' }}
    </button>
  </div>
</template>

<style scoped>
.activite { width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 4% 5% 5%; box-sizing: border-box; background: radial-gradient(ellipse 80% 70% at 50% 60%, #f4f2ee, #e3dfd8); }
.scene { position: relative; width: min(100%, 78cqh); aspect-ratio: 1 / .85; }

/* Maquette */
.maquette {
  position: absolute; left: 8%; right: 8%; top: 0; height: 66%;
  opacity: 0; transform: translateY(8%) scale(.92); filter: blur(6px);
  clip-path: inset(100% 0 0 0);
  transition: opacity 1.4s ease .35s, transform 1.6s cubic-bezier(.2, .7, .2, 1) .35s, filter 1.4s ease .35s, clip-path 1.6s cubic-bezier(.4, 0, .2, 1) .35s;
}
.actif .maquette { opacity: .97; transform: none; filter: none; clip-path: inset(0 0 0 0); }
.mur { position: absolute; left: 0; right: 0; top: 0; height: 64%; background: linear-gradient(#f6f4f0, #ebe7e0); box-shadow: inset 0 -1px 0 #d8d4cc; }
.cadre { position: absolute; top: 18%; width: 19%; aspect-ratio: 1.32 / 1.48; padding: 2.3%; box-sizing: border-box; background: #f9f7f2; border: 4px solid #4a3426; box-shadow: 0 3px 6px rgba(30, 32, 36, .2); }
.cadre img { width: 100%; height: 100%; object-fit: contain; }
.cadre.gauche { left: 13%; }
.cadre.droite { right: 13%; }
.porte { position: absolute; right: 2%; bottom: 0; width: 8%; height: 58%; background: #3b3e43; }
.sol { position: absolute; left: -6%; right: -6%; top: 64%; bottom: 0; background: linear-gradient(#d6d1c8, #cdc8bf); clip-path: polygon(6% 0, 94% 0, 100% 100%, 0 100%); }
.socle { position: absolute; left: 50%; bottom: 8%; width: 13%; height: 34%; transform: translateX(-50%); }
.socle .face { position: absolute; inset: 12% 0 0; background: linear-gradient(90deg, #f3f1ec, #fbfaf7 40%, #e8e5df); }
.socle .dessus { position: absolute; left: 0; right: 0; top: 0; height: 12%; background: #fff; clip-path: polygon(10% 0, 90% 0, 100% 100%, 0 100%); }
.objet { position: absolute; left: 50%; bottom: 112%; width: 170%; transform: translateX(-50%); animation: flotte 3.4s ease-in-out infinite; }
@keyframes flotte { 50% { transform: translate(-50%, -4%); } }
.balayage { position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgba(120, 170, 255, .10) 0 1px, transparent 1px 4px); mix-blend-mode: multiply; opacity: 0; transition: opacity .8s ease .2s; pointer-events: none; }
.actif .balayage { opacity: 1; animation: estompe 2.6s ease 1.2s forwards; }
@keyframes estompe { to { opacity: .25; } }

/* Faisceau et projecteur */
.faisceau {
  position: absolute; left: 30%; right: 30%; top: 58%; bottom: 14%;
  background: linear-gradient(to top, rgba(140, 180, 255, .55), rgba(140, 180, 255, 0));
  clip-path: polygon(40% 100%, 60% 100%, 100% 0, 0 0); opacity: 0; transform-origin: 50% 100%; transform: scaleY(.2);
  transition: opacity .6s ease, transform .8s cubic-bezier(.2, .7, .2, 1);
}
.actif .faisceau { opacity: .7; transform: none; }
.projecteur {
  position: absolute; left: 50%; bottom: 0; width: 46%; height: 15%; transform: translateX(-50%);
  border-radius: 50%; background: linear-gradient(#cfd3d8, #8e949c 55%, #6f757d); box-shadow: 0 10px 18px rgba(30, 32, 36, .25), inset 0 2px 0 rgba(255, 255, 255, .6);
}
.projecteur::before { content: ''; position: absolute; left: 6%; right: 6%; top: 8%; height: 58%; border-radius: 50%; background: linear-gradient(#5f656d, #2f3338); }
.lentille { position: absolute; left: 50%; top: 22%; width: 22%; height: 30%; transform: translateX(-50%); border-radius: 50%; background: #1d2230; box-shadow: inset 0 0 6px rgba(0, 0, 0, .6); transition: background .4s, box-shadow .4s; }
.actif .lentille { background: #cfe0ff; box-shadow: 0 0 14px 4px rgba(140, 180, 255, .8); }

.legende { margin: 0; font-size: 13px; color: var(--gris); opacity: 0; transition: opacity .6s ease 1.6s; }
.legende.visible { opacity: 1; }
.bouton:disabled { background: var(--gris); cursor: default; }

@media (prefers-reduced-motion: reduce) { .objet, .actif .balayage { animation: none; } }
</style>
