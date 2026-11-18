<script setup lang="ts">
import { computed, watch } from 'vue'
import { StorageSerializers, useAsyncState, useLocalStorage } from '@vueuse/core'
import { apiUsername } from './api.ts';
import { fetchProject, type Project } from './model.ts'
import Form from './Form.vue'

const props = defineProps<{
	projectId: string,
}>()
const localProject = useLocalStorage<Project | undefined>(
	computed(() => apiUsername.value + 'project ' + props.projectId),
	undefined,
	{ serializer: StorageSerializers.object },
)

const refresh = useAsyncState(async () => {
	const id = props.projectId
	const { data } = await fetchProject(id)
	if (id === props.projectId) localProject.value = data
}, undefined)

watch(() => props.projectId, () => refresh.execute())
</script>

<template>
	<main>
		<nav>
			<RouterLink to="/">
				<img src="/src/favicon.svg" alt="ccblate">
			</RouterLink>
			<Form submit-label="刷新" :effect="refresh" />
		</nav>
		<template v-if="localProject">
			<div>
				<h1>{{ projectId }}</h1>
				<RouterLink :to="`/projects/${projectId}/upload`">
					上传
				</RouterLink>
				{{ localProject.pages }}
			</div>
			<RouterView v-slot="{ Component }">
				<component
					:is="Component"
					:project-id="projectId"
				/>
			</RouterView>
		</template>
	</main>
</template>

<style scoped>
main {
	background: gray;
	display: flex;
	flex-direction: column;
}

nav {
	display: flex;
}

@media (min-aspect-ratio: 1 / 1) {
	main {
		flex-direction: row;
	}

	nav {
		flex-direction: column;
	}
}
</style>
