<script setup lang="ts">
import { computed, watch } from 'vue'
import { StorageSerializers, useAsyncState, useLocalStorage } from '@vueuse/core'
import { apiUsername } from './api.ts';
import { fetchProject, type Project } from './model.ts'
import Form from './Form.vue'

const props = defineProps<{
	id: string,
}>()
const localProject = useLocalStorage<Project | undefined>(
	computed(() => apiUsername.value + 'project ' + props.id),
	undefined,
	{ serializer: StorageSerializers.object },
)

const refresh = useAsyncState(async () => {
	const id = props.id
	const { data } = await fetchProject(id)
	if (id === props.id) localProject.value = data
}, undefined)

watch(() => props.id, () => refresh.execute())
</script>

<template>
	<RouterLink to="/">项目列表</RouterLink>
	<Form submit-label="刷新" :effect="refresh" />
	<main v-if="localProject">
		<h1>{{ id }}</h1>
		{{ localProject }}
	</main>
	<div v-else-if="refresh.isLoading.value">
		Loading
	</div>
</template>
