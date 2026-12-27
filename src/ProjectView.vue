<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { preferences } from './model.ts'
import ProjectSyncButton from './ProjectSyncButton.vue'
import { useProject } from './ProjectProvider.vue'

defineProps<{
	projectId: string,
}>()
const {
	data: localProject,
	metadata: localProjectMetadata,
	statistics,
} = useProject()
watchEffect(() => {
	document.title = `${localProjectMetadata.value?.title} · ccblate`
})

const aspectRatioUpperMedian = computed(() => statistics.aspectRatioUpperMedian.value || 1)
const columnWidth = computed(() => (Math.sqrt(aspectRatioUpperMedian.value * 40000)) + 'px')
</script>

<template>
	<div class="toolbar a">
		<RouterLink :to="`/`" class="button" title="返回项目列表">
			<svg class="icon" viewBox="0 0 96 96">
				<path d="M80 48 22 48M51 19 22 48 51 77" fill="none" stroke-width="8" stroke="currentColor" />
			</svg>
		</RouterLink>
		<ProjectSyncButton />
		<button @click="$event.view!.scrollTo(0, 0)" title="项目标题（点击滚动到顶部）">
			{{ localProjectMetadata?.title || projectId }}
		</button>
	</div>
	<div class="toolbar b">
		<RouterLink :to="`/projects/${projectId}/upload`" class="button" title="添加页面">
			<svg class="icon inline" viewBox="0 0 12 12">
				<path d="M2.5 6h7M6 2.5v7" stroke="currentColor" />
			</svg>
		</RouterLink>
		<RouterLink :to="`/projects/${projectId}/options`" class="button" title="项目选项">
			<svg class="icon inline" viewBox="0 0 24 24">
				<path d="m13.6 9.9a6.5 6.5 0 00-8.9-8.2L9 6 6 9l-4.4-4.3a6.5 6.5 0 008.2 8.9l9.1 9.1a1 1 0 001.4 0l2.3-2.3a1 1 0 000-1.4" fill="currentColor" />
			</svg>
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
					<img
						:src="page.url"
						:style="{ filter: preferences.imageFilter }"
					>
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
	grid-template-columns: repeat(auto-fill, clamp(64px, v-bind(columnWidth), 100%));
	gap: 16px;
	justify-content: space-evenly;
}

.media-grid > * {
	padding: 4px;
	border-radius: 8px;
}

img {
	width: 100%;
	aspect-ratio: v-bind(aspectRatioUpperMedian) / 1;
	max-height: calc(100svh - 128px);
	object-fit: scale-down;
}
</style>
