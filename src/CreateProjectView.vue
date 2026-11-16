<script setup lang="ts">
import { ref, useId } from 'vue'
import { useRouter } from 'vue-router'
import { apiGET, apiPOST } from './api.ts'
import type { GlobalState, Project } from './types.ts'
import Form from './Form.vue'

const router = useRouter()
const id = ref('')
const title = ref('')

async function createProject() {
	const data: GlobalState = await (await apiGET('repository/files/ccblate.json/raw?ref=main')).json()
	data.projects ??= []
	const existingIds = new Set(data.projects.map(project => project.id))
	if (!id.value) {
		let nextId = 1
		while (existingIds.has(String(nextId))) nextId++
		id.value = String(nextId)
	}
	if (existingIds.has(id.value)) throw '项目 ID 已被占用'

	const now = Date.now()
	data.projects.push({
		id: id.value,
		title: title.value,
		created_at: now,
		updated_at: now,
	})
	await apiPOST('repository/commits', {
		branch: 'main',
		commit_message: '.',
		actions: [{
			action: 'update',
			file_path: 'ccblate.json',
			content: JSON.stringify(data, undefined, '\t'),
		}, {
			action: 'create',
			file_path: `${id.value}/ccblate.json`,
			content: JSON.stringify({
				annotation_categories: [],
				pages: [],
			} satisfies Project, undefined, '\t'),
		}],
	})
	await router.push('/projects/' + encodeURIComponent(id.value))
}

const idId = useId()
const titleId = useId()
</script>

<template>
	<Form title="创建项目" submit-label="创建" :submit="createProject">
		<label :for="titleId">标题</label>
		<input v-model="title" :id="titleId" type="text">
		<label :for="idId">ID</label>
		<input v-model="id" :id="idId" type="text" pattern="[A-Za-z0-9_-]+">
	</Form>
</template>

<style scoped></style>
