<script setup lang="ts">
import { useLocalStorage } from '@vueuse/core'
import { apiGET } from './api'
import { onMounted } from 'vue'

type Project = {
	id: string,
	title: string,
	created_at: number,
	updated_at: number,
	cover_image: string,
}
const projects = useLocalStorage<Project[]>('projects', [])

async function refresh() {
	const data = await (await apiGET('repository/files/ccblate.json?ref=main')).json()
	projects.value = data.projects ?? []
	// apiPUT('repository/files/ccblate.json', {branch:'main',commit_message:'.',content: "{}"})
}

onMounted(refresh)
</script>

<template>
	<RouterLink to="/new">创建</RouterLink>
	<button @click="refresh">刷新</button>
	<table border="1">
		<thead>
			<tr>
				<th>标题</th>
				<th>更新时间</th>
			</tr>
		</thead>
		<tbody>
			<tr v-for="row in projects">
				<td><RouterLink :to="'/projects/' + row.id">{{ row.title }}</RouterLink></td>
				<td>{{ row.updated_at }}</td>
			</tr>
		</tbody>
	</table>
</template>

<style scoped>
</style>
