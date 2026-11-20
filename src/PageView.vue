<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { StorageSerializers, useAsyncState, useLocalStorage } from '@vueuse/core'
import { apiUsername } from './api.ts';
import { fetchProject, type Project } from './model.ts'
import AsyncEffectButton from './AsyncEffectButton.vue'

const router = useRouter()
const props = defineProps<{
	projectId: string,
	pageId: string,
}>()
const localProject = useLocalStorage<Project | undefined>(
	computed(() => apiUsername.value + 'project ' + props.projectId),
	undefined,
	{ serializer: StorageSerializers.object },
)
const localPageIndex = computed(() =>
	localProject.value ? localProject.value.pages.findIndex(x => x.id === props.pageId) : -1)
const localPage = computed(() => localProject.value?.pages[localPageIndex.value])
const localPageCount = computed(() => localProject.value?.pages.length ?? 0)

function goToPage(pageId: string) {
	return router.replace(`/projects/${props.projectId}/${pageId}`)
}

function goToPageRelative(offset: number) {
	if (!localProject.value) return
	const n = localPageCount.value
	const i = ((localPageIndex.value + offset) % n + n) % n
	return goToPage(localProject.value.pages[i]!.id)
}

const refresh = useAsyncState(async () => {
	const id = props.projectId
	const { data } = await fetchProject(id)
	if (id === props.projectId) localProject.value = data
}, undefined)

watch(() => props.projectId, () => refresh.execute())
</script>

<template>
	<div class="container">
		<template v-if="localProject && localPage">
			<div class="canvas">
				<svg>
					<image :xlink:href="localPage.url" :key="pageId"></image>
				</svg>
				<div class="toolbar a">
					<RouterLink to="/" class="logo">
						<img src="/src/favicon.svg" alt="ccblate" width="32" height="32">
					</RouterLink>
					<AsyncEffectButton :effect="refresh">
						<svg class="icon" viewBox="0 0 24 24">
							<path fill="currentColor" d="M12 18a6 6 90 0 0 6-6c0-1-.25-1.97-.7-2.8l1.46-1.46A7.93 7.93 0 0 1 20 12a8 8 90 0 1-8 8v3l-4-4 4-4m0-11V1l4 4-4 4V6a6 6 90 0 0-6 6c0 1 .25 1.97.7 2.8l-1.46 1.46A7.93 7.93 0 0 1 4 12a8 8 90 0 1 8-8"/>
						</svg>
					</AsyncEffectButton>
					<span>最后更新</span>
				</div>
				<div class="toolbar b">
					<button @click="goToPageRelative(-1)">
						<svg class="icon" viewBox="0 0 16 16">
							<path fill="currentColor" d="m5 8 5-5v10"/>
						</svg>
					</button>
					<span>
						{{ localPageIndex + 1 }}/{{ localPageCount }}
					</span>
					<select :value="props.pageId" @change="event => goToPage((event.target as HTMLSelectElement).value)">
						<option v-for="(page, i) in localProject.pages" :key="page.id" :value="page.id">{{ page.filename }}</option>
					</select>
					<button @click="goToPageRelative(1)">
						<svg class="icon" viewBox="0 0 16 16">
							<path fill="currentColor" d="m11 8-5-5v10"/>
						</svg>
					</button>
				</div>
				<div class="toolbar c">
					<span>{{ localPage.width }} × {{ localPage.height }}</span>
				</div>
			</div>
			<div class="annotations">
				{{ localProject.pages }}
			</div>
		</template>
	</div>
</template>

<style scoped>
.container {
	height: 100%;
	display: flex;
	flex-direction: column;
}

.canvas {
	position: relative;
	flex: 1 0 0;
}

.canvas > svg {
	width: 100%;
	height: 100%;
}

.toolbar {
	position: absolute;
	white-space: nowrap;
	margin: 10px;
}

.toolbar.a {
	left: 0;
	top: 0;
}

.toolbar.b {
	right: 0;
	top: 0;
}

.toolbar.c {
	left: 0;
	bottom: 0;
}

.logo {
	padding: 4px;
}

.annotations {
	flex: 0 0 400px;
}

@media (min-aspect-ratio: 1 / 1) {
	.container {
		flex-direction: row;
	}
}
</style>
