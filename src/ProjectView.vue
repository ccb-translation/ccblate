<script setup lang="ts">
import { computed, ref } from 'vue'
import { StorageSerializers, useLocalStorage, watchImmediate } from '@vueuse/core'
import { fetchProject, type Project } from './model.ts'
import Form from './Form.vue'

const props = defineProps<{
	id: string,
}>()
const localProject = useLocalStorage<Project | undefined>(
	computed(() => 'project ' + props.id),
	undefined,
	{ serializer: StorageSerializers.object },
)
const lastError = ref('')

async function refresh() {
	lastError.value = ''
	const id = props.id
	const data = await fetchProject(id)
	if (id === props.id) localProject.value = data
}

watchImmediate(() => props.id, async () => {
	try {
		await refresh()
	} catch (error) {
		lastError.value = '错误：' + error
	}
})
</script>

<template>
	<RouterLink to="/">项目列表</RouterLink>
	<main v-if="localProject">
		<h1>{{ id }}</h1>
		<Form submit-label="刷新" :submit="refresh" />
		<output v-if="lastError" v-text="lastError" />
		{{ localProject }}
	</main>
	<div v-else>
		Loading
	</div>
</template>
