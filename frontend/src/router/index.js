import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '../layouts/MainLayout.vue'
import HomeView from '../views/HomeView.vue'
export default createRouter({history:createWebHistory(),scrollBehavior:()=>({top:0}),routes:[{path:'/',component:MainLayout,children:[{path:'',name:'home',component:HomeView},{path:'museum',component:()=>import('../views/MuseumHallView.vue')},{path:'museum/:year(2006|2016|2026|2036|2046)',component:()=>import('../views/RoomView.vue'),props:true},{path:'about',component:()=>import('../views/AboutView.vue')}]},{path:'/:pathMatch(.*)*',redirect:'/'}]})
