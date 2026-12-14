<script setup lang="ts">
import { watch, watchEffect } from 'vue'
import { useAsyncState } from '@vueuse/core'
import { fetchProject, useLocalProject } from './model.ts'
import Form from './Form.vue'

const props = defineProps<{
	projectId: string,
}>()
const {
	data: localProject,
	metadata: localProjectMetadata,
} = useLocalProject(() => props.projectId)
watchEffect(() => {
	document.title = `${localProjectMetadata.value?.title} · ccblate`
})

const refresh = useAsyncState(async () => {
	const id = props.projectId
	const { data } = await fetchProject(id)
	if (id === props.projectId) localProject.value = data
}, undefined)

watch(() => props.projectId, () => refresh.execute())
</script>

<template>
	<div class="toolbar a">
		<RouterLink :to="`/`" class="button">
			返回
		</RouterLink>
		<Form submit-label="刷新" :effect="refresh" />
		<span>{{ localProjectMetadata?.title || projectId }}</span>
	</div>
	<div class="toolbar b">
		<RouterLink :to="`/projects/${projectId}/upload`" class="button">
			上传
		</RouterLink>
		<RouterLink :to="`/projects/${projectId}/options`" class="button">
			项目选项
		</RouterLink>
	</div>
	<template v-if="localProject">
		<div class="media-grid">
			<div v-for="(page, i) in localProject.pages" :key="page.id">
				<label>
					<input type="checkbox">
					{{ i + 1 }}
				</label>
				<RouterLink :to="`/projects/${projectId}/${page.id}`">
					<img :src="page.url">
					{{ page.filename }}
					{{ page.annotations.length }}
				</RouterLink>
				<a title="在新标签页中打开图片" :href="page.url" target="_blank">
					<svg class="icon inline" viewBox="0 0 24 24">
						<path d="m12.79 15.83-2.75-3.54L6.5 17h11l-2.75-3.53" fill="currentColor"/>
						<path d="m12 4H5a1 1 0 00-1 1v14a1 1 0 001 1h14a1 1 0 001-1v-7M20 10V4h-6m6 0-7.5 7.5" fill="none" stroke="currentColor" stroke-width="2" />
					</svg>
				</a>
			</div>
		</div>
	</template>
</template>

<style scoped>
.toolbar {
	position: fixed;
	margin: 8px;
}

.toolbar.a {
	left: 0;
	top: 0;
}

.toolbar.b {
	right: 0;
	top: 0;
}

.media-grid {
	padding: 64px 16px 16px;
	display: grid;
	grid-template-columns: repeat(auto-fill, 192px);
	gap: 16px;
	justify-content: space-evenly;
}

.media-grid > * {
	padding: 4px;
	border-radius: 8px;
}

img {
	width: 100%;
	aspect-ratio: 1 / 1;
	object-fit: cover;
	object-position: left top;
}
</style>
