<script setup lang="ts">
import { useEventListener, useMediaQuery } from '@vueuse/core'
import { nanoid } from 'nanoid'
import { computed, nextTick, onMounted, reactive, ref, useTemplateRef, watch, watchEffect } from 'vue'
import AnnotationNumberIcon from './AnnotationNumberIcon.vue'
import ProjectSyncButton from './ProjectSyncButton.vue'
import AuthorAndReviewers from './AuthorAndReviewers.vue'
import { preferences, type Annotation } from './model.ts'
import { useProject } from './ProjectProvider.vue'

const props = defineProps<{
	projectId: string,
	pageId: string,
}>()

const {
	data: project,
	metadata,
	addOperation,
	commit,
	canUndo,
	undo,
	canRedo,
	redo,
	sync,
} = useProject()
const pageIndex = computed(() => project.value?.pages.findIndex(x => x.id === props.pageId) ?? -1)
const page = computed(() => project.value?.pages[pageIndex.value])
const annotationCategories = computed(() => project.value?.annotation_categories ?? [])
const categoryColorMap = computed(() => new Map(annotationCategories.value.map(x => [x.id, x.color])))
const activeCategoryId = ref('')
const selectedAnnotationId = ref('')
const allExpanded = ref(false)
const textareas = new Map<string, HTMLTextAreaElement>()
const categoriesVisible = ref(false)
const reviewedRatio = computed(() => {
	if (!page.value) return NaN
	let s = 0, n = 0
	for (const x of page.value.annotations) {
		const revision = x.revisions.at(-1)
		if (!revision) continue
		if (revision.author === preferences.author) continue
		n++
		s += +revision.reviewers.includes(preferences.author)
	}
	return s / n
})
watchEffect(() => {
	document.title = `${metadata.value?.title} / ${page.value?.filename} · ccblate`
})
async function selectAnnotation(annotation: Annotation, focus: boolean, center: boolean) {
	if (selectedAnnotationId.value === annotation.id) return
	selectedAnnotationId.value = annotation.id
	if (center && !pointers.size) {
		const rect = svg.value!.getBoundingClientRect()
		const { clientX, clientY } = normalizedToClient(annotation)
		if (clientX < rect.x + 30 || clientX > rect.x + rect.width - 30
			|| clientY < rect.y + 100 || clientY > rect.y + rect.height - 60) {
			transform.x += rect.x + rect.width / 2 - clientX
			transform.y += rect.y + rect.height / 2 - clientY
		}
	}
	await nextTick()
	if (selectedAnnotationId.value !== annotation.id) return
	const textarea = textareas.get(annotation.id)
	if (textarea) {
		if (focus) textarea.focus({ preventScroll: true })
		textarea.scrollIntoView({ block: 'nearest' })
	}
}

useEventListener('keydown', event => {
	if (!page.value) return
	if (event.ctrlKey || event.metaKey) {
		if (event.key === 'z' || event.key === 'Z' || event.key === 'y') {
			if (event.target instanceof HTMLInputElement && event.target.type !== 'checkbox' || event.target instanceof HTMLTextAreaElement) return
			event.key === 'z' ? undo() : redo()
		} else if (event.key === '-' || event.key === '_') {
			zoomTo(presetZoomFactors[Math.max(0, (presetZoomFactors.findIndex(x => x >= transform.scale) ?? presetZoomFactors.length) - 1)]!)
		} else if (event.key === '=' || event.key === '+') {
			zoomTo(presetZoomFactors.find(x => x > transform.scale) ?? presetZoomFactors.at(-1)!)
		} else if (event.key === '0') {
			zoomTo(1)
		} else return
	} else if (event.altKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
		const i = page.value.annotations.findIndex(x => x.id === selectedAnnotationId.value)
		if (i >= 0) {
			if (i && event.key === 'ArrowUp') {
				reorderAnnotation(i, i - 1)
			} else if (i < page.value.annotations.length - 1 && event.key === 'ArrowDown') {
				reorderAnnotation(i, i + 1)
			}
		}
	} else {
		if (event.target instanceof HTMLInputElement && event.target.type !== 'checkbox' || event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLSelectElement) return
		if (/^\d$/.test(event.key)) {
			const category = annotationCategories.value[(+event.key || 10) - 1]
			if (category) activeCategoryId.value = category.id
		} else if (event.key === 'Escape' || event.key === 'v') {
			activeCategoryId.value = ''
		} else return
	}
	event.preventDefault()
})

const presetZoomFactors = [
	.05, .125, .25, 1 / 3, .5, 2 / 3, .75,
	1, 1.5, 2, 3, 4, 8, 16,
]
const transform = reactive({ x: 0, y: 0, scale: 1 })
const svg = useTemplateRef('svg')

function clientToNormalized(event: { clientX: number, clientY: number }): { x: number, y: number } {
	const rect = svg.value!.getBoundingClientRect()
	return {
		x: (event.clientX - rect.left - transform.x) / transform.scale / page.value!.width,
		y: (event.clientY - rect.top - transform.y) / transform.scale / page.value!.height,
	}
}

function normalizedToClient(point: { x: number, y: number }): { clientX: number, clientY: number } {
	const rect = svg.value!.getBoundingClientRect()
	return {
		clientX: rect.left + transform.x + point.x * page.value!.width * transform.scale,
		clientY: rect.top + transform.y + point.y * page.value!.height * transform.scale,
	}
}

function zoomAt(x: number, y: number, factor: number) {
	factor = Math.min(Math.max(transform.scale * factor, 0.05), 16) / transform.scale
	transform.x -= (x - transform.x) * (factor - 1)
	transform.y -= (y - transform.y) * (factor - 1)
	transform.scale *= factor
	updateDraggedAnnotation()
}

function zoomTo(scale: number) {
	const rect = svg.value!.getBoundingClientRect()
	zoomAt(rect.width / 2, rect.height / 2, scale / transform.scale)
}

function zoomToFit() {
	const rect = svg.value!.getBoundingClientRect()
	transform.scale = Math.max(0.05, Math.min(16, rect.width / page.value!.width, rect.height / page.value!.height))
	transform.x = (rect.width - page.value!.width * transform.scale) / 2
	transform.y = (rect.height - page.value!.height * transform.scale) / 2
}

function zoomToWidth() {
	const rect = svg.value!.getBoundingClientRect()
	zoomAt(rect.width / 2, rect.height / 2, rect.width / page.value!.width / transform.scale)
	transform.x = 0
}

function resetTransform() {
	const rect = svg.value!.getBoundingClientRect()
	transform.x = Math.max(0, (rect.width - page.value!.width) / 2)
	transform.y = Math.max(0, (rect.height - page.value!.height) / 2)
	transform.scale = 1
}

const zoomSelectOptions = computed(() => presetZoomFactors.includes(transform.scale)
	? presetZoomFactors.slice().reverse()
	: [...presetZoomFactors, transform.scale].sort((a, b) => b - a))
function zoomSelectChange(event: Event) {
	const newValue = (event.target as HTMLSelectElement).value
	if (newValue === 'zoomToFit') {
		zoomToFit()
	} else if (newValue === 'zoomToWidth') {
		zoomToWidth()
	} else {
		zoomTo(+newValue)
	}
}

const pointers = reactive(new Map<number, {
	x0: number,
	y0: number,
	x: number,
	y: number,
	isClick: boolean,
}>)
const pointerGesture = computed(() => {
	const points = [...pointers.values()]
	return {
		x: points.reduce((s, { x }) => s + x, 0) / points.length,
		y: points.reduce((s, { y }) => s + y, 0) / points.length,
		d: points.length > 1
			? Math.hypot(points[0]!.x - points[1]!.x, points[0]!.y - points[1]!.y)
			: 0,
	}
})
const draggedAnnotation = ref<{
	pointerId: number,
	id: string,
	hasStarted: boolean,
	offsetX: number,
	offsetY: number,
	x: number,
	y: number,
}>()
const cursor = computed(() =>
	draggedAnnotation.value?.hasStarted ? 'move'
	: !draggedAnnotation.value && pointers.size ? 'grabbing'
	: activeCategoryId.value ? 'crosshair'
	: 'default')

function pointerDown(event: PointerEvent, annotation?: Annotation) {
	// 本事件不调用preventDefault，按下后编辑框失焦、收起键盘是预期行为。
	// 如果当前在svg上且事件发生在.marker上，即已处理过此事件，则穿透。
	// 谨记：勿用stopPropagation。
	if (!annotation && (event.target as HTMLElement).closest('.marker')) return
	// 触摸屏会自动捕获指针，但鼠标和笔还是需要手动捕获。
	svg.value!.setPointerCapture(event.pointerId)
	if (annotation && !draggedAnnotation.value && event.button === 0) {
		const annotationClient = normalizedToClient(annotation)
		selectAnnotation(annotation, false, false)
		if (activeCategoryId.value && annotation.category_id !== activeCategoryId.value) {
			addOperation({
				type: 'updateAnnotation',
				pageId: props.pageId,
				annotation: {
					id: annotation.id,
					category_id: activeCategoryId.value,
				},
			})
		}
		draggedAnnotation.value = {
			pointerId: event.pointerId,
			id: annotation.id,
			hasStarted: false,
			offsetX: event.clientX - annotationClient.clientX,
			offsetY: event.clientY - annotationClient.clientY,
			x: annotation.x,
			y: annotation.y,
		}
		if (event.pointerType === 'touch') {
			const draggedAnnotationValueCaptured = draggedAnnotation.value
			setTimeout(() => draggedAnnotationValueCaptured.hasStarted = true, 400)
		}
	} else {
		draggedAnnotation.value = undefined
	}
	// 鼠标左中右键都可触发平移。
	pointers.set(event.pointerId, {
		x0: event.clientX,
		y0: event.clientY,
		x: event.clientX,
		y: event.clientY,
		isClick: true,
	})
}

function updateDraggedAnnotation() {
	if (!draggedAnnotation.value) return
	const p = pointers.get(draggedAnnotation.value.pointerId)
	if (!p) return
	if (!p.isClick) draggedAnnotation.value.hasStarted = true
	if (!draggedAnnotation.value.hasStarted) return
	const point = clientToNormalized({
		clientX: p.x - draggedAnnotation.value.offsetX,
		clientY: p.y - draggedAnnotation.value.offsetY,
	})
	draggedAnnotation.value.x = Math.min(Math.max(point.x, 0), 1)
	draggedAnnotation.value.y = Math.min(Math.max(point.y, 0), 1)
}

function pointerMove(event: PointerEvent) {
	const p = pointers.get(event.pointerId)
	if (!p) return
	const { x: x0, y: y0, d: d0 } = pointerGesture.value
	p.x = event.clientX
	p.y = event.clientY
	if (Math.hypot(p.x - p.x0, p.y - p.y0) > 4) p.isClick = false
	if (draggedAnnotation.value?.pointerId === event.pointerId) {
		if (event.pointerType === 'touch' && !p.isClick && !draggedAnnotation.value.hasStarted) {
			draggedAnnotation.value = undefined
		} else {
			updateDraggedAnnotation()
			return
		}
	}
	const { x: x1, y: y1, d: d1 } = pointerGesture.value
	if (d0 && d1) {
		const rect = svg.value!.getBoundingClientRect()
		zoomAt(x0 - rect.left, y0 - rect.top, d1 / d0)
	}
	transform.x += x1 - x0
	transform.y += y1 - y0
}

function pointerEnd(event: PointerEvent) {
	const p = pointers.get(event.pointerId)
	if (!p) return
	if (draggedAnnotation.value?.pointerId === event.pointerId) {
		if (event.type === 'pointerup' && !p.isClick && draggedAnnotation.value.hasStarted) {
			addOperation({
				type: 'updateAnnotation',
				pageId: props.pageId,
				annotation: {
					id: draggedAnnotation.value.id,
					x: draggedAnnotation.value.x,
					y: draggedAnnotation.value.y,
				},
			})
		}
		draggedAnnotation.value = undefined
	} else if (event.type === 'pointerup' && event.button === 0 && p.isClick && activeCategoryId.value) {
		const id = nanoid(8)
		const rect = svg.value!.getBoundingClientRect()
		const annotation: Annotation = {
			id,
			x: Math.min(Math.max((event.clientX - rect.left - transform.x) / transform.scale / page.value!.width, 0), 1),
			y: Math.min(Math.max((event.clientY - rect.top - transform.y) / transform.scale / page.value!.height, 0), 1),
			category_id: activeCategoryId.value,
			revisions: [],
		}
		addOperation({
			type: 'createAnnotation',
			pageId: props.pageId,
			annotation,
		})
		selectAnnotation(annotation, false, false)
	}
	pointers.delete(event.pointerId)
}

function wheel(event: WheelEvent) {
	const rect = svg.value!.getBoundingClientRect()
	let s = -[1, 20, rect.height][event.deltaMode]!
	if (preferences.wheelZoom !== (event.ctrlKey || event.metaKey)) {
		s *= preferences.wheelZoomSpeed
		zoomAt(
			event.clientX - rect.left,
			event.clientY - rect.top,
			Math.pow(1.2, event.deltaY * s / 120),
		)
	} else {
		s *= preferences.wheelScrollSpeed
		transform.x += event.deltaX * s
		transform.y += event.deltaY * s
	}
	updateDraggedAnnotation()
}

onMounted(() => {
	resetTransform()
})
watch(() => props.pageId, () => {
	resetTransform()
	pointers.clear()
	draggedAnnotation.value = undefined
	selectedAnnotationId.value = ''
	categoriesVisible.value = false
})

function getRelativePageId(offset: number) {
	if (!project.value?.pages.length) return props.pageId
	return project.value.pages[((pageIndex.value + offset) % project.value.pages.length + project.value.pages.length) % project.value.pages.length]!.id
}
const previousPageId = computed(() => getRelativePageId(-1))
const nextPageId = computed(() => getRelativePageId(1))

function updateAnnotationText(annotation: Annotation, newText: string) {
	const oldText = annotation.revisions.at(-1)?.text ?? ''
	if (oldText === newText) return
	addOperation({
		type: 'updateAnnotationText',
		pageId: props.pageId,
		annotationId: annotation.id,
		oldText,
		newText,
	})
}

function setAnnotationReviewed(annotations: Annotation[], reviewed: boolean) {
	const targets = annotations.filter(x => x.revisions.length
		&& x.revisions.at(-1)!.author !== preferences.author
		&& x.revisions.at(-1)!.reviewers.includes(preferences.author) !== reviewed)
		.map(x => ({
			annotationId: x.id,
			text: x.revisions.at(-1)!.text,
		}))
	if (targets.length) addOperation({ type: 'setAnnotationReviewed', pageId: props.pageId, reviewed, targets })
}

async function reorderAnnotation(from: number, to: number) {
	if (from === to) return
	const fromAnnotation = page.value?.annotations[from]
	if (!fromAnnotation) return
	to -= +(from > to)
	addOperation({
		type: 'moveAnnotation',
		pageId: props.pageId,
		annotationId: fromAnnotation.id,
		after: page.value?.annotations[to]?.id,
	})
	selectedAnnotationId.value = ''
	selectAnnotation(fromAnnotation, false, false)
}

const isLargeScreen = useMediaQuery('(min-width: 800px)')
</script>

<template>
	<div class="root">
		<template v-if="project && page">
			<div class="canvas">
				<svg
					ref="svg"
					:class="cursor"
					:style="{ cursor }"
					@pointerdown="pointerDown($event)"
					@pointermove="pointerMove"
					@pointerup="pointerEnd"
					@pointercancel="pointerEnd"
					@lostpointercapture="pointerEnd"
					@wheel.prevent="wheel"
					@contextmenu.prevent
				>
					<defs>
						<pattern id="missing-texture" width="32" height="32" patternUnits="userSpaceOnUse">
							<rect width="32" height="32" fill="black" />
							<path d="m0 0h16v32h16v-16h-32" fill="magenta" />
						</pattern>
					</defs>
					<g :transform="`translate(${transform.x} ${transform.y}) scale(${transform.scale})`">
						<image
							:key="pageId"
							:href="page.url"
							:width="page.width"
							:height="page.height"
							preserveAspectRatio="none"
							:style="{ filter: preferences.imageFilter }"
						/>
						<g
							v-for="(annotation, i) in page.annotations"
							:key="annotation.id"
							class="marker"
							:class="{
								selected: selectedAnnotationId === annotation.id,
								ghost: draggedAnnotation?.hasStarted && draggedAnnotation.id === annotation.id,
							}"
							:transform="`translate(${
								(draggedAnnotation?.id === annotation.id ? draggedAnnotation.x : annotation.x) * page.width
							} ${
								(draggedAnnotation?.id === annotation.id ? draggedAnnotation.y : annotation.y) * page.height
							}) scale(${1 / transform.scale})`"
							@pointerdown="pointerDown($event, annotation)"
							:fill="categoryColorMap.get(annotation.category_id) ?? 'url(#missing-texture)'"
						>
							<circle cy="-25" r="15" />
							<text y="-25">{{ i + 1 }}</text>
							<path d="m5-5-5 5-5-5" />
						</g>
					</g>
				</svg>
				<div class="toolbar a">
					<RouterLink class="button" title="返回项目" :to="`/projects/${projectId}`">
						<svg class="icon" viewBox="0 0 96 96">
							<path d="M80 48 22 48M51 19 22 48 51 77" fill="none" stroke-width="8" stroke="currentColor" />
						</svg>
					</RouterLink>
					<ProjectSyncButton />
					<button title="撤销（Ctrl+Z / ⌘Z）" :disabled="!canUndo" @click="undo">
						<svg class="icon" viewBox="0 0 24 24">
							<path fill="currentColor"
								d="M12.5,8C9.85,8 7.45,9 5.6,10.6L2,7V16H11L7.38,12.38C8.77,11.22 10.54,10.5 12.5,10.5C16.04,10.5 19.05,12.81 20.1,16L22.47,15.22C21.08,11.03 17.15,8 12.5,8Z" />
						</svg>
					</button>
					<button title="重做（Ctrl+Y / ⌘⇧Z）" :disabled="!canRedo" @click="redo">
						<svg class="icon" viewBox="0 0 24 24">
							<path fill="currentColor"
								d="M18.4,10.6C16.55,9 14.15,8 11.5,8C6.85,8 2.92,11.03 1.54,15.22L3.9,16C4.95,12.81 7.95,10.5 11.5,10.5C13.45,10.5 15.23,11.22 16.62,12.38L13,16H22V7L18.4,10.6Z" />
						</svg>
					</button>
				</div>
				<div class="toolbar b">
					<RouterLink class="button" title="上一页" :to="`/projects/${projectId}/${previousPageId}`" replace>
						<svg class="icon" viewBox="0 0 16 16">
							<path fill="currentColor" d="m5 8 5-5v10" />
						</svg>
					</RouterLink>
					<select :value="props.pageId" @change="$router.replace(`/projects/${projectId}/${($event.target as HTMLSelectElement).value}`)">
						<option v-for="(item, i) in project.pages" :key="item.id" :value="item.id">
							{{ isLargeScreen ? `${i + 1}/${project.pages.length}\u2003${item.filename}` : i + 1 }}
						</option>
					</select>
					<RouterLink class="button" title="下一页" :to="`/projects/${projectId}/${nextPageId}`" replace>
						<svg class="icon" viewBox="0 0 16 16">
							<path fill="currentColor" d="m11 8-5-5v10" />
						</svg>
					</RouterLink>
				</div>
				<div class="toolbar c">
					<button
						title="选择工具"
						:class="{ active: !activeCategoryId }"
						@click="activeCategoryId = ''"
					>
						<svg class="icon" viewBox="16 16 160 160">
							<path d="m56 144v-120l92 77-35 7 21 47-28 13-22-46" fill="currentColor" />
						</svg>
						<span class="shortcut">V</span>
					</button>
					<button
						v-for="({ id, name, color }, i) in annotationCategories"
						:key="id"
						:class="{ active: id === activeCategoryId }"
						@click="activeCategoryId = id"
					>
						<AnnotationNumberIcon class="inline" :color value="" />
						{{ name }}
						<span class="shortcut" v-if="i < 9">{{ i + 1 }}</span>
						<span class="shortcut" v-else-if="i === 9">0</span>
					</button>
					<button title="编辑分组" @click="categoriesVisible = !categoriesVisible">
						<svg class="icon" viewBox="0 0 6 6">
							<path d="m3 1v5" stroke="currentColor" stroke-linecap="round" stroke-dasharray=".01 2" />
						</svg>
					</button>
				</div>
				<div class="toolbar d" v-if="isLargeScreen">
					<button title="图片尺寸（点击恢复初始视图）" @click="resetTransform">
						{{ page.width }} × {{ page.height }}
					</button>
					<select :value="transform.scale" @change="zoomSelectChange">
						<option value="zoomToFit">适应页面</option>
						<option value="zoomToWidth">适应宽度</option>
						<option v-for="factor in zoomSelectOptions" :key="factor" :value="factor">{{ (factor * 100).toFixed(0) }}%</option>
					</select>
				</div>
				<dialog class="categories" :open="categoriesVisible" @focusout="commit">
					<template v-for="category in annotationCategories" :key="category.id">
						<input
							type="color"
							:value="category.color"
							@input="addOperation({ type: 'updateAnnotationCategory', category: { id: category.id, color: ($event.target as HTMLInputElement).value } })"
							class="form-input"
						>
						<input
							type="text"
							:value="category.name"
							@input="addOperation({ type: 'updateAnnotationCategory', category: { id: category.id, name: ($event.target as HTMLInputElement).value } })"
							class="form-input"
						>
						<button
							@click="project.pages.some(item => item.annotations.some(x => x.category_id === category.id)) ? $event.view!.alert('请先处理掉该分组下的标签！') : addOperation({ type: 'deleteAnnotationCategory', categoryId: category.id })"
						>删除</button>
					</template>
					<button
						@click="addOperation({ type: 'createAnnotationCategory', category: { id: nanoid(8), name: '', color: '#114514' } })"
					>添加</button>
				</dialog>
			</div>
			<div class="splitter"></div>
			<div
				class="annotations"
				:class="{ expanded: allExpanded }"
				@focusout="commit"
			>
				<div class="annotation-header" v-if="page.annotations.length">
					<div>#</div>
					<div>
						文本
						<label title="显示修订历史记录与作者">
							<input v-model="allExpanded" type="checkbox">
							<svg class="icon inline" viewBox="0 0 24 24">
								<path fill="currentColor" d="M13.5 8H12v5l4.28 2.54L17 14.33 13.5 12.25M1 12l4 4 4-4H6a7 7 0 112.06 4.94l-1.42 1.42A9 9 0 104 12" />
							</svg>
						</label>
					</div>
					<div v-if="allExpanded">作者</div>
					<label class="review">
						<span>阅</span>
						<input
							type="checkbox"
							:disabled="!Number.isFinite(reviewedRatio)"
							:checked="!!reviewedRatio"
							:indeterminate="!Number.isInteger(reviewedRatio)"
							@change="setAnnotationReviewed(page.annotations, ($event.target as HTMLInputElement).checked)"
						>
					</label>
				</div>
				<div
					v-for="(annotation, i) in page.annotations"
					:key="annotation.id"
					class="annotation"
					:class="{
						selected: selectedAnnotationId === annotation.id,
					}"
					@mousedown="selectAnnotation(annotation, true, true)"
					@focusin="selectAnnotation(annotation, false, true)"
				>
					<span class="number">
						<AnnotationNumberIcon
							class="inline"
							:color="categoryColorMap.get(annotation.category_id)"
							:value="i + 1"
						/>
					</span>
					<textarea
						:ref="el => {
							if (el) {
								textareas.set(annotation.id, el as HTMLTextAreaElement)
							} else {
								textareas.delete(annotation.id)
							}
						}"
						:value="annotation.revisions.at(-1)?.text ?? ''"
						@input="updateAnnotationText(annotation, ($event.target as HTMLTextAreaElement).value)"
					/>
					<AuthorAndReviewers v-for="revision in allExpanded ? annotation.revisions.slice(-1) : []" v-bind="revision" class="author" />
					<label v-for="revision in annotation.revisions.slice(-1)" class="review">
						<input
							type="checkbox"
							:checked="revision.author === preferences.author || revision.reviewers.includes(preferences.author)"
							:disabled="revision.author === preferences.author"
							@change="setAnnotationReviewed([annotation], ($event.target as HTMLInputElement).checked)"
						>
					</label>
					<template v-if="allExpanded">
						<template v-for="revision in annotation.revisions.slice(0, -1).reverse()">
							<pre>{{ revision.text }}</pre>
							<AuthorAndReviewers v-bind="revision" class="author" />
							<span
								class="review"
								v-if="revision.author === preferences.author || revision.reviewers.includes(preferences.author)"
							>✓</span>
						</template>
					</template>
				</div>
				<div class="help" v-if="!page.annotations.length">
					<h1>本页无标号</h1>
					<p>选择一个分组，然后点击画布创建标号。</p>
				</div>
			</div>
		</template>
		<div v-else-if="sync.error.value" class="error">
			{{ sync.error }}
		</div>
	</div>
</template>

<style scoped>
.root {
	height: 100vh;
	height: 100dvh;
	display: flex;
	flex-direction: column;
}

.canvas {
	position: relative;
	flex: 2 0 0;
	min-width: 0;
	min-height: 0;
}

.canvas > svg {
	position: absolute;
	width: 100%;
	height: 100%;
	touch-action: none;
	user-select: none;
	background: gray;
}

.marker circle {
	fill-opacity: .67;
	stroke: white;
	stroke-width: 1;
}

.marker:hover circle {
	fill-opacity: 1;
}

.marker text {
	text-anchor: middle;
	dominant-baseline: central;
	font-size: 18px;
	fill: white;
}

.marker.selected circle {
	fill-opacity: 1;
	stroke: black;
	stroke-width: 3;
}

.marker.ghost {
	opacity: .5;
}

.canvas > svg.crosshair .marker {
	cursor: url("brush.svg") 5 5, crosshair;
}

.toolbar {
	position: absolute;
	white-space: nowrap;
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

.toolbar.c {
	left: 0;
	bottom: 0;
	max-width: calc(100% - 16px);
}

.toolbar.d {
	right: 0;
	bottom: 0;
}

.toolbar.d > select {
	field-sizing: content;
}

.categories {
	position: absolute;
	left: 8px;
	bottom: 50px;
	margin: 0;
	border: 1px solid #aaa;
	padding: 12px;
	max-width: calc(100% - 16px);
	max-height: calc(100% - 112px);
	grid-template-columns: auto 160px auto;
	gap: 4px;
	overflow: auto;
	overscroll-behavior: contain;
	border-radius: 8px;
	box-shadow: 0 4px 20px #0003;
}

.categories[open] {
	display: grid;
}

.splitter {
	flex: 0 0 2px;
	background: gray;
	border: 1px outset silver;
}

.annotations {
	flex: 1 0 0;
	min-width: 0;
	display: grid;
	align-content: start;
	overflow: auto scroll;
	overscroll-behavior: contain;
}

.annotation-header,
.annotation {
	display: grid;
	grid-template-columns: 2ch 1fr 0 24px;
	align-items: baseline;
	padding: 0 8px;
}

.annotations.expanded .annotation-header,
.annotations.expanded .annotation {
	grid-template-columns: 2ch 1fr 6em 24px;
}

.annotation-header > *,
.annotation > * {
	min-width: 0;
	padding: 4px;
}

.annotation-header {
	font-weight: bold;
	background: #6663;
}

.annotation.selected {
	background: #a4a4;
	box-shadow: inset 3px 0 #a4a;
}

.annotations .number {
	grid-column: 1;
	padding: 0;
}

.annotations textarea {
	grid-column: 2;
	resize: vertical;
	background: transparent;
	border: none;
	outline-offset: -2px;
}

@supports (field-sizing: content) {
	.annotations textarea {
		field-sizing: content;
		resize: none;
	}
}

.annotations textarea:focus {
	background: var(--bg0);
}

.annotations pre {
	grid-column: 2;
	opacity: .75;
}

.annotations .author {
	grid-column: 3;
	font-size: 75%;
}

.annotations .review {
	grid-column: 4;
	text-align: center;
}

.annotations .review > input {
	margin: 0;
	width: 1em;
	height: 1em;
}

.annotation-header > .review {
	position: relative;
}

.annotation-header > .review > span {
	position: absolute;
	right: 100%;
}

.annotation-header > .review > input {
	vertical-align: -.15em;
}

.history {
	color: gray;
}

.help {
	padding-block: 4px;
	padding-inline: 8px;
}

.help h1 {
	margin: 0;
	font-size: inherit;
}

.help p {
	font-size: 80%;
	margin-block: 8px;
}

@media (min-aspect-ratio: 1 / 1) {
	.root {
		flex-direction: row;
	}
}
</style>
