<script setup lang="ts">
import { onMounted } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { apiGET } from './api.ts'
import type { GlobalState, ProjectMetadata } from './model.ts'
import Form from './Form.vue'

const projects = useLocalStorage<ProjectMetadata[]>('projects', [])

async function refresh() {
	const data: GlobalState = await (await apiGET('repository/files/ccblate.json/raw?ref=main')).json()
	data.projects ??= []
	data.projects.sort((a, b) => b.updated_at - a.updated_at)
	projects.value = data.projects
}

onMounted(refresh)
</script>

<template>
	<RouterLink to="/new">创建</RouterLink>
	<Form submit-label="刷新" :submit="refresh" />
	<table border="1">
		<thead>
			<tr>
				<th>标题</th>
				<th>更新时间</th>
			</tr>
		</thead>
		<tbody>
			<tr v-for="row in projects">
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
