<script setup lang="ts">
import { computed } from 'vue'
import { useAsyncState, useLocalStorage } from '@vueuse/core'
import { apiUsername } from './api.ts'
import { fetchGlobalState, type ProjectMetadata } from './model.ts'
import Form from './Form.vue'

const projects = useLocalStorage<ProjectMetadata[]>(computed(() => apiUsername.value + ' projects'), [])

const refresh = useAsyncState(async () => {
	projects.value = (await fetchGlobalState()).data.projects
}, undefined)
</script>

<template>
	<RouterLink to="/">
		<img src="/src/favicon.svg" width="32" height="32">
		ccblate
	</RouterLink>
	<RouterLink to="/new">
		<svg class="icon" viewBox="0 0 24 24">
			<path d="M13 21H5V3H19V13m0 2v8m-4-4h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
			<path d="m8 12V3h5v9l-2.5-2.5" fill="currentColor"/>
		</svg>
		创建
	</RouterLink>
	<RouterLink to="/preferences">
		<svg class="icon" viewBox="0 0 24 24">
			<path fill="currentColor" d="m12 15.5a3.5 3.5 0 0 1 0-7 3.5 3.5 0 0 1 0 7m7.43-2.53V11l2.11-1.63.12-.64-2-3.46-.61-.22-2.49 1-1.69-.98-.37-2.65L14 2h-4l-.5.42-.37 2.65-1.69.98-2.49-1-.61.22-2 3.46.12.64L4.57 11v1.97l-2.11 1.66-.12.64 2 3.46.61.22 2.49-1.01 1.69.99.37 2.65.5.42h4l.5-.42.37-2.65 1.69-.99 2.49 1.01.61-.22 2-3.46-.12-.64Z" />
		</svg>
		设置
	</RouterLink>
	<Form submit-label="刷新" :effect="refresh" />
	<table border="1">
		<thead>
			<tr>
				<th>标题</th>
				<th>更新时间</th>
			</tr>
		</thead>
		<tbody>
			<tr v-for="row in projects" :key="row.id">
				<td>
					<RouterLink :to="'/projects/' + encodeURIComponent(row.id)">
						<template v-if="row.title">{{ row.title }}</template>
						<i v-else>无标题</i>
					</RouterLink>
				</td>
				<td :title="'创建于 ' + new Date(row.created_at).toLocaleDateString()">
					{{ new Date(row.updated_at).toLocaleDateString() }}
					{{ new Date(row.updated_at).toLocaleTimeString() }}
				</td>
			</tr>
		</tbody>
	</table>
</template>

<style scoped>
</style>
