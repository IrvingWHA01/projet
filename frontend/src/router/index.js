import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '../layouts/MainLayout.vue'
import HomeView from '../views/HomeView.vue'
import { salleDeLAnnee } from '../data/salles'

export default createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    {
      path: '/',
      component: MainLayout,
      children: [
        { path: '', name: 'home', component: HomeView },
        { path: 'museum', component: () => import('../views/MuseumHallView.vue') },
        { path: 'museum/salle/:id', component: () => import('../views/RoomView.vue'), props: true },
        // Ancien lien par année (/museum/2016) : ouvre la salle qui contient cette année.
        {
          path: 'museum/:annee(\\d{4})',
          redirect: to => {
            const salle = salleDeLAnnee(to.params.annee)
            return salle ? `/museum/salle/${salle.id}` : '/museum'
          }
        },
        { path: 'about', component: () => import('../views/AboutView.vue') }
      ]
    },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})
