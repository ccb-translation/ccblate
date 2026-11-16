import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { apiUsername } from './api'
import App from './App.vue'
import LoginView from './LoginView.vue'
import ProjectListView from './ProjectListView.vue'
import ProjectView from './ProjectView.vue'
import CreateProjectView from './CreateProjectView.vue'
import NotFound from './NotFound.vue'

const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	routes: [
		{
			path: '/',
			component: ProjectListView,
			beforeEnter: () => {
				if (!apiUsername.value) {
					return { name: 'Login' }
				}
			}
		},
		{ path: '/login', name: 'Login', component: LoginView },
		{ path: '/new', component: CreateProjectView },
		{ path: '/projects/:id', component: ProjectView, props: true },
		{ path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFound },
	],
})

const app = createApp(App)
app.use(router)
app.mount('#app')
