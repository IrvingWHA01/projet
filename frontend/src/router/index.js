import { createRouter, createWebHistory } from 'vue-router'
const routes = [
 { path: '/', component: () => import('../views/HomeView.vue') },
 { path: '/timeline', component: () => import('../views/TimelineView.vue') },
 { path: '/era/:year', component: () => import('../views/EraView.vue') },
 { path: '/museum', component: () => import('../views/MuseumView.vue') },
 { path: '/casino', component: () => import('../views/CasinoView.vue') },
 { path: '/maze', component: () => import('../views/MazeView.vue') },
 { path: '/about', component: () => import('../views/AboutView.vue') },
 { path: '/:pathMatch(.*)*', redirect: '/' }
]
export default createRouter({ history: createWebHistory(), routes, scrollBehavior: () => ({ top: 0 }) })
