import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '../layouts/MainLayout.vue'
import HomeView from '../views/HomeView.vue'
export default createRouter({ history: createWebHistory(), routes: [{ path: '/', component: MainLayout, children: [{ path: '', name: 'home', component: HomeView }] }] })
