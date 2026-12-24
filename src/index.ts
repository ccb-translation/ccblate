import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { apiUsername } from './api'
import App from './App.vue'
import LoginView from './LoginView.vue'
import ProjectListView from './ProjectListView.vue'
import PageView from './PageView.vue'
import CreateProjectView from './CreateProjectView.vue'
import NotFound from './NotFound.vue'
import ProjectProvider from './ProjectProvider.vue'
import UploadView from './UploadView.vue'
import ProjectView from './ProjectView.vue'
import PreferencesView from './PreferencesView.vue'
import PreferencesAuthorView from './PreferencesAuthorView.vue'
import { preferences } from './model'
import HelpView from './HelpView.vue'
import ProjectOptionsView from './ProjectOptionsView.vue'

declare module 'vue-router' {
	interface RouteMeta {
		title?: string,
		layout?: 'fluid',
	}
}
const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	routes: [
		{
			path: '/',
			component: ProjectListView,
			meta: { title: '项目列表' },
			beforeEnter: () => {
				if (!apiUsername.value) {
					return { path: '/login' }
				}
				if (!preferences.author) {
					return { path: '/preferences/author' }
				}
			}
		},
		{ path: '/login', component: LoginView, meta: { title: '登录' } },
		{ path: '/preferences', component: PreferencesView, meta: { title: '偏好设置' } },
		{ path: '/preferences/author', component: PreferencesAuthorView, meta: { title: '设置作者名' } },
		{ path: '/new', component: CreateProjectView, meta: { title: '创建项目' } },
		{
			path: '/projects/:projectId',
			component: ProjectProvider,
			props: true,
			children: [
				{ path: '', component: ProjectView, props: true, meta: { layout: 'fluid' } },
				{ path: ':pageId', component: PageView, props: true, meta: { layout: 'fluid' } },
				{ path: 'upload', component: UploadView, props: true, meta: { title: '添加页面' } },
				{ path: 'options', component: ProjectOptionsView, props: true },
			],
		},
		{ path: '/help', component: HelpView, meta: { title: '帮助' } },
		{ path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFound, meta: { title: '¿404?' } },
	],
})
router.afterEach(to => {
	if (typeof to.meta.title === 'string') {
		document.title = `${to.meta.title} · ccblate`
	}
	document.documentElement.classList.toggle('measure', to.meta.layout !== 'fluid')
})

const app = createApp(App)
app.use(router)
app.mount('#app')
