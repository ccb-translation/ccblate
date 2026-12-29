<script setup lang="ts">
import { computed, ref, useId, useTemplateRef, watchEffect } from 'vue'
import { useAsyncEffect } from './composables.ts'
import { preferences } from './model.ts'
import Form from './Form.vue'
import AsyncEffectButton from './AsyncEffectButton.vue'
import ProjectSyncButton from './ProjectSyncButton.vue'
import { useProject } from './ProjectProvider.vue'
import { apiDeleteUpload } from './api.ts'

defineProps<{
	projectId: string,
}>()
const {
	data: localProject,
	metadata: localProjectMetadata,
	statistics,
	update: updateProject,
} = useProject()
watchEffect(() => {
	document.title = `${localProjectMetadata.value?.title} · ccblate`
})

const selectedPages = ref(new Set<string>)
const renameDialog = useTemplateRef('renameDialog')
const renamingPage = ref('')
const oldFilename = ref('')
const newFilename = ref('')
function renameButtonClick() {
	renamingPage.value = selectedPages.value.keys().next().value!
	oldFilename.value = newFilename.value = localProject.value!.pages.find(page => page.id === renamingPage.value)!.filename
	renameDialog.value!.showModal()
}
const rename = useAsyncEffect(async () => {
	const id = renamingPage.value
	const filename = newFilename.value
	await updateProject(project => {
		const page = project.pages.find(x => x.id === id)
		if (!page) throw '找不到欲重命名的页面'
		page.filename = filename
	})
	renameDialog.value!.close()
	selectedPages.value.delete(id)
})
const deletePages = useAsyncEffect(async () => {
	if (!window.confirm(`是否删除选中的 ${selectedPages.value.size} 页及其中全部标号？\n此操作不可撤销。`)) return
	const pages = [...selectedPages.value]
	for (const page of pages) {
		const url = localProject.value!.pages.find(x => x.id === page)?.url
		if (url) try {
			await apiDeleteUpload(url)
		} catch {
		}
	}
	await updateProject(project => {
		project.pages = project.pages.filter(x => !pages.includes(x.id))
	})
	for (const page of pages) selectedPages.value.delete(page)
})

const aspectRatioUpperMedian = computed(() => statistics.aspectRatioUpperMedian.value || 1)
const columnWidth = computed(() => (Math.sqrt(aspectRatioUpperMedian.value * 40000)) + 'px')

const newFilenameInputId = useId()
</script>

<template>
	<div class="toolbar a">
		<template v-if="selectedPages.size">
			<button @click="selectedPages.clear()" title="取消选择">
				<svg class="icon" viewBox="0 0 24 24">
					<path d="M3 7V20a1 1 0 001 1H16m5-17A1 1 0 0020 3H8A1 1 0 007 4V16a1 1 0 001 1H20a1 1 0 001-1Z" fill="none" stroke="currentColor" stroke-width="2" />
				</svg>
			</button>
			<button @click="localProject?.pages.forEach(page => selectedPages.add(page.id))" title="全选">
				<svg class="icon" viewBox="0 0 24 24">
					<path d="M22 16a2 2 0 01-2 2H8a2 2 0 01-2-2V4a2 2 0 012-2H20a2 2 0 012 2M16 20v2H4a2 2 0 01-2-2V7H4V20M13 14 20 7 18.59 5.59 13 11.17 9.91 8.09 8.5 9.5" fill="currentColor" />
				</svg>
			</button>
			<button @click="$event.view!.scrollTo(0, 0)" title="选择项目统计（点击滚动到顶部）">已选择 {{ selectedPages.size }} 页</button>
		</template>
		<template v-else>
			<RouterLink :to="`/`" class="button" title="返回项目列表">
				<svg class="icon" viewBox="0 0 96 96">
					<path d="M80 48 22 48M51 19 22 48 51 77" fill="none" stroke-width="8" stroke="currentColor" />
				</svg>
			</RouterLink>
			<ProjectSyncButton />
			<button @click="$event.view!.scrollTo(0, 0)" title="项目标题（点击滚动到顶部）">
				{{ localProjectMetadata?.title || projectId }}
			</button>
		</template>
	</div>
	<div class="toolbar b">
		<template v-if="selectedPages.size">
			<button
				:disabled="selectedPages.size !== 1 || renameDialog?.open"
				@click="renameButtonClick"
			>
				<svg class="icon inline" viewBox="0 0 24 24">
					<path d="M11 20H21V16H15M3 16v4h4l9-9-4-4m7 1a.7.7 0 000-1l-3-3a.7.7 0 00-1 0l-2 2 4 4" fill="currentColor" />
				</svg>
				重命名
			</button>
			<AsyncEffectButton
				:effect="deletePages"
				title="删除"
			>
				<svg class="icon" viewBox="0 0 24 24">
					<path d="m6 19a2 2 0 002 2h8a2 2 0 002-2V7H6M8.46 11.88 9.87 10.47 12 12.59 14.12 10.47 15.53 11.88 13.41 14 15.53 16.12 14.12 17.53 12 15.41 9.88 17.53 8.47 16.12 10.59 14M14.5 3h-5l-1 1H5V6H19V4H15.5" fill="currentColor" />
				</svg>
			</AsyncEffectButton>
		</template>
		<template v-else>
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
		</template>
	</div>
	<dialog ref="renameDialog" closedby="any">
		<Form title="重命名页面" submit-label="重命名" :effect="rename">
			<span>原文件名</span>
			<span>{{ oldFilename }}</span>
			<label :for="newFilenameInputId">新文件名</label>
			<input :id="newFilenameInputId" v-model="newFilename" type="text" class="form-input" required autofocus>
		</Form>
	</dialog>
	<template v-if="localProject">
		<div class="media-grid">
			<div v-for="(page, i) in localProject.pages" :key="page.id">
				<label>
					<input v-model="selectedPages" type="checkbox" :value="page.id">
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
