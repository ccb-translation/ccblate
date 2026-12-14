<script setup lang="ts">
import { computed, watch, watchEffect } from 'vue'
import { useAsyncState } from '@vueuse/core'
import { applyOperations, fetchProject, preferences, exportProjectAsLabelPlus, exportProjectAsMeo, useLocalProject, jsonify, type Project } from './model.ts'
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
	document.title = `${localProjectMetadata.value?.title} · ccblate`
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

const refresh = useAsyncState(async () => {
	const id = props.projectId
	const { data } = await fetchProject(id)
	if (id === props.projectId) localProject.value = data
}, undefined)

watch(() => props.projectId, () => refresh.execute())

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
</script>

<template>
	<ol class="breadcrumb">
		<li><LinkToHome /></li>
		<li class="active">{{ localProjectMetadata?.title || projectId }}</li>
	</ol>
	<Form submit-label="刷新" :effect="refresh" />
	<template v-if="localProject">
		<h1>{{ projectId }}</h1>
		<h2>页面</h2>
		<RouterLink :to="`/projects/${projectId}/upload`">
			上传
		</RouterLink>
		<table border="1">
			<thead>
				<tr>
					<th>#</th>
					<th>页面</th>
					<th>文件名</th>
					<th>标号数</th>
				</tr>
			</thead>
			<tbody>
				<tr v-for="(page, i) in localProject.pages" :key="page.id">
					<td>{{ i + 1 }}</td>
					<td>
						<RouterLink :to="`/projects/${projectId}/${page.id}`">
							<img :src="page.url">
						</RouterLink>
					</td>
					<td>
						<RouterLink :to="`/projects/${projectId}/${page.id}`">
							{{ page.filename }}
						</RouterLink>
						{{ ' ' }}
						<a title="在新标签页中打开图片" :href="page.url" target="_blank">
							<svg class="icon inline" viewBox="0 0 24 24">
								<path d="m12.79 15.83-2.75-3.54L6.5 17h11l-2.75-3.53" fill="currentColor"/>
								<path d="m12 4H5a1 1 0 00-1 1v14a1 1 0 001 1h14a1 1 0 001-1v-7M20 10V4h-6m6 0-7.5 7.5" fill="none" stroke="currentColor" stroke-width="2" />
							</svg>
						</a>
					</td>
					<td>
						{{ page.annotations.length }}
					</td>
				</tr>
			</tbody>
		</table>
		<h2>统计</h2>
		<dl>
			<dt>页面数</dt>
			<dd>{{ localProject.pages.length }}</dd>
			<dt>标号数</dt>
			<dd>{{ annotationCount }}</dd>
			<dt>图片面积总体标准差</dt>
			<dd>{{ areaVariance.toFixed(3) }}px²</dd>
		</dl>
		<h2>导出</h2>
		不含图片
		<h3>ccblate项目数据</h3>
		<Form submit-label="导出ccblate项目数据" :effect="exportProject" />
		<h3>LabelPlus.txt</h3>
		<Form submit-label="导出为LabelPlus.txt" :effect="exportLabelPlus">
			<label>
				小数位数
				<input
					v-model="preferences.labelPlusFractionDigits"
					type="number"
					min="1"
					max="20"
					step="1"
					class="form-input"
				>
			</label>
		</Form>
		<h3>LabelPlusFX Meo JSON</h3>
		<Form submit-label="导出为Meo JSON" :effect="exportMeo" />
	</template>
</template>

<style scoped>
img {
	max-width: 256px;
	max-height: 256px;
}
</style>
