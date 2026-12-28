<script lang="ts">
import { useIntervalFn } from '@vueuse/core'
import { inject, onMounted, provide, watch, watchEffect, type InjectionKey } from 'vue'
import { preferences, useLocalOperations } from './model.ts'
import { useRoute } from 'vue-router'

const projectKey: InjectionKey<ReturnType<typeof useLocalOperations>> = Symbol('project')
export function useProject() {
	const project = inject(projectKey)
	if (!project) throw new Error('ProjectProvider??')
	return project
}
</script>

<script setup lang="ts">
const route = useRoute()
watch(() => route.params.projectId, () => {
	// 完全想不出怎么才能方便地处理这个情况。
	// 在传统多页应用中根本不需要考虑的问题，在SPA中源源不断地冒出。
	location.reload()
})
if (typeof route.params.projectId !== 'string') {
	throw new Error('projectId??')
}
const project = useLocalOperations(route.params.projectId)
provide(projectKey, project)
onMounted(project.sync.execute)
const { pause, resume } = useIntervalFn(
	project.sync.execute,
	() => preferences.autoSyncInterval * 60000,
	{ immediate: false },
)
watchEffect(() => preferences.autoSync ? resume() : pause())
</script>

<template>
	<RouterView />
</template>
