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
	computed(() => `ccblate ${apiUsername.value} project ${props.projectId}`),
	undefined,
	{ serializer: StorageSerializers.object },
)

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

function exportLabelPlus() {
	alert('还没做')
}
</script>

<template>
	<RouterLink to="/">
		<img src="/src/favicon.svg" width="32" height="32">
		ccblate
	</RouterLink>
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
					<th>标注数量</th>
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
			<dt>标注数</dt>
			<dd>{{ annotationCount }}</dd>
			<dt>图片面积总体标准差</dt>
			<dd>{{ areaVariance.toFixed(3) }}px²</dd>
		</dl>
		<h2>导出</h2>
		<button @click="exportLabelPlus">导出为LabelPlus.txt</button>
	</template>
</template>

<style scoped>
img {
	max-width: 256px;
	max-height: 256px;
}
</style>
