<script lang="ts">
import { useIntervalFn } from '@vueuse/core'
import { inject, onMounted, provide, watch, watchEffect, type InjectionKey } from 'vue'
import { preferences, useLocalOperations } from './model.ts'

const projectKey: InjectionKey<ReturnType<typeof useLocalOperations>> = Symbol('project')
export function useProject() {
	const project = inject(projectKey)
	if (!project) throw new Error('ProjectProvider??')
	return project
}
</script>

<script setup lang="ts">
const props = defineProps<{
	projectId: string,
}>()
watch(() => props.projectId, () => {
	// 完全想不出怎么才能方便地处理这个情况。
	// 在传统多页应用中根本不需要考虑的问题，在SPA中源源不断地冒出。
	location.reload()
})
const project = useLocalOperations(props.projectId)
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
