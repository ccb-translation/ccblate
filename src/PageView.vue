<script setup lang="ts">
import { computed, reactive, watch, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import { StorageSerializers, useAsyncState, useLocalStorage } from '@vueuse/core'
import { apiUsername } from './api.ts';
import { fetchProject, localGlobalState, preferences, type Project } from './model.ts'
import AsyncEffectButton from './AsyncEffectButton.vue'

const router = useRouter()
const props = defineProps<{
	projectId: string,
	pageId: string,
}>()
const localProject = useLocalStorage<Project | undefined>(
	computed(() => `ccblate ${apiUsername.value} project ${props.projectId}`),
	undefined,
	{ serializer: StorageSerializers.object },
)
const localProjectMetadata = computed(() =>
	localGlobalState.value.projects.find(x => x.id === props.projectId))
const localPageIndex = computed(() =>
	localProject.value ? localProject.value.pages.findIndex(x => x.id === props.pageId) : -1)
const localPage = computed(() => localProject.value?.pages[localPageIndex.value])
const localPageCount = computed(() => localProject.value?.pages.length ?? 0)
const documentTitle = computed(() =>
	`${localProjectMetadata.value?.title} / ${localPage.value?.filename} · ccblate`)
watchEffect(() => {
	document.title = documentTitle.value
})

const transform = reactive({ x: 0, y: 0, scale: 1 })
const pointers = reactive(new Map<number, { x: number, y: number }>())

function pointerGesture() {
	const points = [...pointers.values()]
	return {
		x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
		y: points.reduce((sum, point) => sum + point.y, 0) / points.length,
		distance: points.length === 2
			? Math.hypot(points[0]!.x - points[1]!.x, points[0]!.y - points[1]!.y)
			: 0,
	}
}

function zoomAt(x: number, y: number, factor: number) {
	factor = Math.min(16, Math.max(0.05, transform.scale * factor)) / transform.scale
	transform.x -= (x - transform.x) * (factor - 1)
	transform.y -= (y - transform.y) * (factor - 1)
	transform.scale *= factor
}

function pointerDown(event: PointerEvent) {
	(event.currentTarget as SVGSVGElement).setPointerCapture(event.pointerId)
	pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
}

function pointerMove(event: PointerEvent) {
	if (!pointers.has(event.pointerId)) return
	const before = pointerGesture()
	pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
	const after = pointerGesture()
	if (before.distance > 0 && after.distance > 0) {
		const rect = (event.currentTarget as SVGSVGElement).getBoundingClientRect()
		zoomAt(before.x - rect.left, before.y - rect.top, after.distance / before.distance)
	}
	transform.x += after.x - before.x
	transform.y += after.y - before.y
}

function pointerUp(event: PointerEvent) {
	pointers.delete(event.pointerId)
}

function wheel(event: WheelEvent) {
	if (preferences.value.wheelZoom) {
		const rect = (event.currentTarget as SVGSVGElement).getBoundingClientRect()
		zoomAt(event.clientX - rect.left, event.clientY - rect.top,
			Math.exp(-event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rect.height : 1) * preferences.value.wheelSpeed / 1000))
	} else {
		transform.x += -event.deltaX * preferences.value.wheelSpeed
		transform.y += -event.deltaY * preferences.value.wheelSpeed
		// todo transform scale with deltaZ
	}
}

watch(() => [props.projectId, props.pageId], () => {
	Object.assign(transform, { x: 0, y: 0, scale: 1 })
	pointers.clear()
})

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
				<svg
					:class="{ dragging: !!pointers.size }"
					@pointerdown.prevent="pointerDown"
					@pointermove="pointerMove"
					@pointerup="pointerUp"
					@pointercancel="pointerUp"
					@lostpointercapture="pointerUp"
					@wheel.prevent="wheel"
					@contextmenu.prevent
				>
					<g :transform="`translate(${transform.x} ${transform.y}) scale(${transform.scale})`">
						<image
							:key="pageId"
							:href="localPage.url"
							:width="localPage.width"
							:height="localPage.height"
							preserveAspectRatio="none"
						/>
					</g>
				</svg>
				<div class="toolbar a">
					<RouterLink :to="`/projects/${projectId}`">
						<svg class="icon" viewBox="0 0 96 96">
							<path d="M80 48 22 48 51 19 22 48 51 77" fill="none" stroke-width="8" stroke="black" />
						</svg>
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
					<select :value="props.pageId" @change="goToPage(($event.target as HTMLSelectElement).value)">
						<option v-for="(page, i) in localProject.pages" :key="page.id" :value="page.id">{{ page.filename }}</option>
					</select>
					<button @click="goToPageRelative(1)">
						<svg class="icon" viewBox="0 0 16 16">
							<path fill="currentColor" d="m11 8-5-5v10"/>
						</svg>
					</button>
				</div>
				<div class="toolbar c">
					<span>{{ (transform.scale * 100).toFixed(0) }}%</span>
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
	min-width: 0;
	min-height: 0;
	overflow: hidden;
}

.canvas > svg {
	position: absolute;
	width: 100%;
	height: 100%;
	touch-action: none;
	user-select: none;
	cursor: default;
}

.canvas > svg.dragging {
	cursor: grabbing;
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

.annotations {
	flex: 0 0 400px;
}

@media (min-aspect-ratio: 1 / 1) {
	.container {
		flex-direction: row;
	}
}
</style>
