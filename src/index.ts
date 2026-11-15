import { createVaporApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'

const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	routes: [],
})

const app = createVaporApp(App)
app.use(router)
app.mount('#app')
