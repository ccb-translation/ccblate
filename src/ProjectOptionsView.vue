<script setup lang="ts">
import { computed, ref, watchEffect, useId } from 'vue'
import { applyOperations, updateProject, preferences, exportProjectAsLabelPlus, exportProjectAsMeo, useLocalProject, jsonify, type Project } from './model.ts'
import { useAsyncEffect } from './composables.ts'
import Form from './Form.vue'
import LinkToHome from './LinkToHome.vue'

const props = defineProps<{
	projectId: string,
}>()
const {
	data: localProject,
	metadata: localProjectMetadata,
	pendingOperations,
} = useLocalProject(() => props.projectId)
watchEffect(() => {
	document.title = `${localProjectMetadata.value?.title} 项目选项 · ccblate`
})

const annotationCount = computed(() =>
	localProject.value?.pages.reduce((s, x) => s + x.annotations.length, 0))
const areaVariance = computed(() => {
	if (!localProject.value) return NaN
	let sum = 0
	for (const page of localProject.value.pages) {
		sum += page.width * page.height
	}
	const average = sum / localProject.value.pages.length
	sum = 0
	for (const page of localProject.value.pages) {
		const x = (page.width * page.height - average)
		sum += x * x
	}
	return Math.sqrt(sum / localProject.value.pages.length)
})

const newTitle = ref('')
const updateTitle = useAsyncEffect(async () => {
	const id = props.projectId
	const { project, metadata } = await updateProject(id, (_, metadata) => {
		metadata.title = newTitle.value
	})
	if (id === props.projectId) {
		localProject.value = project
		localProjectMetadata.value = metadata
	}
	newTitle.value = ''
})

function download(content: Blob | string, filename: string) {
	if (typeof content === 'string') {
		content = new Blob([content], { type: 'text/plain;charset=utf-8' })
	}
	const url = URL.createObjectURL(content)
	setTimeout(() => URL.revokeObjectURL(url), 114)
	const anchor = document.createElement('a')
	anchor.href = url
	anchor.download = filename
	anchor.click()
}

const useExportAndDownloadProject = (exportFunction: (project: Project) => string, extension: string) => useAsyncEffect(() => {
	download(exportFunction(
		applyOperations(localProject.value!, pendingOperations.value),
	), `${localProjectMetadata.value?.title}.${extension}`)
})

const exportProject = useExportAndDownloadProject(jsonify, 'json')
const exportLabelPlus = useExportAndDownloadProject(project =>
	exportProjectAsLabelPlus(project, preferences.labelPlusFractionDigits), 'txt')
const exportMeo = useExportAndDownloadProject(project =>
	JSON.stringify(exportProjectAsMeo(project), undefined, 2), 'json')

const newTitleInputId = useId()
const fractionDigitsInputId = useId()
</script>

<template>
	<ol class="breadcrumb">
		<li><LinkToHome /></li>
		<li><RouterLink :to="`/projects/${projectId}`">{{ localProjectMetadata?.title || projectId }}</RouterLink></li>
		<li class="active">项目选项</li>
	</ol>
	<template v-if="localProject">
		<h1>{{ localProjectMetadata?.title || projectId }}</h1>
		<h2>标题</h2>
		<Form submit-label="重命名项目" :effect="updateTitle">
			<label :for="newTitleInputId">新标题</label>
			<input
				:id="newTitleInputId"
				v-model="newTitle"
				type="text"
				:placeholder="localProjectMetadata?.title"
				required
				class="form-input"
			>
		</Form>
		<h2>导出</h2>
		不含图片
		<h3>ccblate项目数据</h3>
		<Form submit-label="导出ccblate项目数据" :effect="exportProject" />
		<h3>LabelPlus.txt</h3>
		<Form submit-label="导出为LabelPlus.txt" :effect="exportLabelPlus">
			<label :for="fractionDigitsInputId">小数位数</label>
			<div>
				<input
					:id="fractionDigitsInputId"
					v-model="preferences.labelPlusFractionDigits"
					type="number"
					min="1"
					max="20"
					step="1"
					class="form-input"
				>
			</div>
		</Form>
		<h3>LabelPlusFX Meo JSON</h3>
		<Form submit-label="导出为Meo JSON" :effect="exportMeo" />
		<h2>统计</h2>
		<dl>
			<dt>页面数</dt>
			<dd>{{ localProject.pages.length }}</dd>
			<dt>标号数</dt>
			<dd>{{ annotationCount }}</dd>
			<dt>图片面积总体标准差</dt>
			<dd>{{ areaVariance.toFixed(3) }}px²</dd>
		</dl>
	</template>
</template>

<style scoped>
.media-grid {
	padding: 16px;
	display: grid;
	grid-template-columns: repeat(auto-fill, 256px);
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
