import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { apiUsername } from './api'
import App from './App.vue'
import LoginView from './LoginView.vue'
import ProjectListView from './ProjectListView.vue'
import PageView from './PageView.vue'
import CreateProjectView from './CreateProjectView.vue'
import NotFound from './NotFound.vue'
import UploadView from './UploadView.vue'
import ProjectView from './ProjectView.vue'
import PreferencesView from './PreferencesView.vue'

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
		{ path: '/preferences', component: PreferencesView },
		{ path: '/new', component: CreateProjectView },
		{ path: '/projects/:projectId', component: ProjectView, props: true },
		{ path: '/projects/:projectId/:pageId', component: PageView, props: true },
		{ path: '/projects/:projectId/upload', component: UploadView, props: true },
		{ path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFound },
	],
})

const app = createApp(App)
app.use(router)
app.mount('#app')
