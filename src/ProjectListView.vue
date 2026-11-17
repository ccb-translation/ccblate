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
	<RouterLink to="/new">创建</RouterLink>
	<Form submit-label="刷新" :effect="refresh" />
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
