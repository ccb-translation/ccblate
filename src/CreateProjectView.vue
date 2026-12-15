<script setup lang="ts">
import LinkToHome from './LinkToHome.vue'
import { ref, useId } from 'vue'
import { useRouter } from 'vue-router'
import { useAsyncState } from '@vueuse/core'
import { apiPOST } from './api.ts'
import { fetchGlobalState, jsonify, type Project } from './model.ts'
import Form from './Form.vue'

const router = useRouter()
const id = ref('')
const title = ref('')

const create = useAsyncState(async () => {
	const { lastCommitId, data } = await fetchGlobalState()
	const existingIds = new Set(data.projects.map(project => project.id))
	if (!id.value) {
		let nextId = 1
		while (existingIds.has(String(nextId))) nextId++
		id.value = String(nextId)
	}
	if (existingIds.has(id.value)) throw '项目 ID 已被占用'

	const now = Date.now()
	data.projects.splice(0, 0, {
		id: id.value,
		title: title.value,
		created_at: now,
		updated_at: now,
		cover_image: '',
	})
	await apiPOST('repository/commits', {
		branch: 'main',
		commit_message: '\u{1f63e}',
		actions: [{
			action: 'update',
			file_path: 'ccblate.json',
			content: jsonify(data),
			last_commit_id: lastCommitId,
		}, {
			action: 'create',
			file_path: `${id.value}/ccblate.json`,
			content: jsonify({
				annotation_categories: [
					{ id: '0', name: '框内', color: '#ff0000' },
					{ id: '1', name: '框外', color: '#0000ff' },
				],
				pages: [],
			} satisfies Project),
		}],
		stats: false,
	})
	await router.push('/projects/' + encodeURIComponent(id.value))
}, undefined, { immediate: false })

const projectIdInputId = useId()
const titleInputId = useId()
</script>

<template>
	<ol class="breadcrumb">
		<li><LinkToHome /></li>
		<li class="active">创建项目</li>
	</ol>
	<Form title="创建项目" submit-label="创建" :effect="create">
		<label :for="titleInputId">标题</label>
		<input :id="titleInputId" v-model="title" type="text" class="form-input">
		<label :for="projectIdInputId">ID</label>
		<input :id="projectIdInputId" v-model="id" type="text" class="form-input" pattern="^[A-Za-z0-9_\-]+$">
	</Form>
</template>

<style scoped></style>
