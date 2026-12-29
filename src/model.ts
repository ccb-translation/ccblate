import { computed, ref, toValue, type MaybeRefOrGetter, type Ref } from 'vue'
import { StorageSerializers, toReactive, useLocalStorage, useSessionStorage } from '@vueuse/core'
import { klona } from 'klona/json'
import { apiGET, apiPOST, apiUsername } from './api.ts'
import { useAsyncEffect } from './composables.ts'

/**
 * 按某种钦定的格式序列化数据为JSON，用于保存的文件。
 * 保持数据格式一致有助于外部工具比较版本间差异。
 */
export function jsonify(data: unknown): string {
	return JSON.stringify(data, undefined, '\t') + '\n'
}

export type ProjectMetadata = {
	id: string,
	title: string,
	created_at: number,
	updated_at: number,
	cover_image: string,
}

export type GlobalState = {
	projects: ProjectMetadata[],
}

export function normalizeGlobalState(data: Partial<GlobalState>): GlobalState {
	return {
		projects: data.projects?.slice().sort((a, b) => b.updated_at - a.updated_at) ?? [],
	}
}

export async function fetchGlobalState(): Promise<{
	lastCommitId: string,
	data: GlobalState,
}> {
	const response = await apiGET('repository/files/ccblate.json/raw?ref=main')
	return {
		lastCommitId: response.headers.get('X-Gitlab-Last-Commit-Id') ?? '',
		data: normalizeGlobalState(await response.json()),
	}
}

export const localGlobalState = useLocalStorage<GlobalState>(computed(() => `ccblate ${apiUsername.value} globalState`), {
	projects: [],
}, { mergeDefaults: true })

export type AnnotationCategory = {
	id: string,
	name: string,
	color: string,
}

export type AnnotationRevision = {
	author: string,
	reviewers: string[],
	text: string,
}

export type Annotation = {
	id: string,
	x: number,
	y: number,
	category_id: string,
	revisions: AnnotationRevision[],
}

export type Page = {
	id: string,
	filename: string,
	url: string,
	width: number,
	height: number,
	annotations: Annotation[],
}

export type Project = {
	annotation_categories: AnnotationCategory[],
	pages: Page[],
}

// 文件名需要直观、稳定的排序方式。
// 标准字符串比较有'10' < '2'，对页码来说是灾难。
// 理论上，Intl的处理方式可能随软件升级而变化。
// 但我打赌没有人敢改en-US locale。
const compareFilename = Intl.Collator('en-US', { numeric: true }).compare
function normalizeProject(data: Partial<Project>): Project {
	return {
		annotation_categories: data.annotation_categories ?? [],
		pages: data.pages?.slice().sort((a, b) => compareFilename(a.filename, b.filename)) ?? [],
	}
}

export function exportProjectAsLabelPlus(project: Project, precision: number): string {
	const categoryIndexMap = new Map(project.annotation_categories.map((x, i) => [x.id, i + 1]))
	let y = `\ufeff1,0
-
${project.annotation_categories.map(group => group.name === '-' || group.name.trim() === '' ? `“${group.name}”` : group.name).join('\n')}
-
由 ccblate 导出


`
	for (const page of project.pages) {
		y += `>>>>>>>>[${page.filename}]<<<<<<<<\n`
		for (const [i, annotation] of page.annotations.entries()) {
			const categoryIndex = categoryIndexMap.get(annotation.category_id)
			if (!categoryIndex) throw new Error(`页面 ${page.filename} 的标号 ${i + 1} 所在分组已被删除`)
			y += `----------------[${i + 1}]----------------[${annotation.x.toFixed(precision)},${annotation.y.toFixed(precision)},${categoryIndex}]
${annotation.revisions.at(-1)?.text ?? ''}\n\n`
		}
		y += '\n'
	}
	return y.replaceAll('\n', '\r\n')
}

export function exportProjectAsMeo(project: Project) {
	const categoryIndexMap = new Map(project.annotation_categories.map((x, i) => [x.id, i]))
	if (new Set(project.pages.map(page => page.filename)).size !== project.pages.length) {
		throw new Error('存在同名图片')
	}
	return {
		version: [1, 0],
		comment: '由 ccblate 导出',
		groupList: project.annotation_categories.map(category => ({
			name: category.name,
			color: category.color.replace(/^#/, '').toUpperCase(),
		})),
		transMap: Object.fromEntries(project.pages.map(page => [page.filename, page.annotations.map((annotation, i) => {
			const groupId = categoryIndexMap.get(annotation.category_id)
			if (groupId === undefined) throw new Error(`页面 ${page.filename} 的标号 ${i + 1} 所在分组已被删除`)
			return {
				index: i + 1,
				groupId,
				x: annotation.x,
				y: annotation.y,
				text: annotation.revisions.at(-1)?.text ?? '',
			}
		})])),
	}
}

export async function fetchProject(projectId: string): Promise<{
	lastCommitId: string,
	data: Project,
}> {
	const response = await apiGET(`repository/files/${encodeURIComponent(projectId + '/ccblate.json')}/raw?ref=main`)
	return {
		lastCommitId: response.headers.get('X-Gitlab-Last-Commit-Id') ?? '',
		data: normalizeProject(await response.json()),
	}
}

export async function updateProject(projectId: string, callback: (data: Project, metadata: ProjectMetadata) => void | Promise<void>): Promise<{
	metadata: ProjectMetadata,
	project: Project,
}> {
	const [globalState, project] = await Promise.all([fetchGlobalState(), fetchProject(projectId)])
	const metadata = globalState.data.projects.find(x => x.id === projectId)
	if (!metadata) throw `数据不一致？！（在全局状态中找不到id = ${projectId}的项目）`
	const oldMetadataJSON = jsonify(metadata)
	const oldProjectJSON = jsonify(project.data)
	await callback(project.data, metadata)
	project.data = normalizeProject(project.data)
	const newMetadataJSON = jsonify(metadata)
	const newProjectJSON = jsonify(project.data)
	if (oldMetadataJSON !== newMetadataJSON || oldProjectJSON !== newProjectJSON) {
		metadata.updated_at = Date.now()
		await apiPOST('repository/commits', {
			branch: 'main',
			commit_message: '\u{1f63e}',
			actions: [{
				action: 'update',
				file_path: 'ccblate.json',
				content: jsonify(globalState.data),
				last_commit_id: globalState.lastCommitId,
			}, {
				action: 'update',
				file_path: `${projectId}/ccblate.json`,
				content: jsonify(project.data),
				last_commit_id: project.lastCommitId,
			}],
			stats: false,
		})
	}
	return {
		metadata,
		project: project.data,
	}
}

export type Operation =
	| { type: 'createAnnotation', pageId: string, annotation: Annotation }
	| { type: 'updateAnnotation', pageId: string, annotation: Partial<Omit<Annotation, 'revisions'>> }
	| { type: 'moveAnnotation', pageId: string, annotationId: string, after?: string }
	| {
		type: 'updateAnnotationText',
		pageId: string,
		annotationId: string,
		oldText: string,
		newText: string,
	}
	| {
		type: 'setAnnotationReviewed',
		pageId: string,
		targets: {
			annotationId: string,
			text: string,
		}[],
		reviewed: boolean,
	}
	| { type: 'createAnnotationCategory', category: AnnotationCategory }
	| { type: 'updateAnnotationCategory', category: Partial<AnnotationCategory> }
	| { type: 'deleteAnnotationCategory', categoryId: string }

const editableRevisions = new WeakSet<AnnotationRevision>
function applyOperation(project: Project, operation: Operation): void {
	switch (operation.type) {
		case 'createAnnotation': {
			const page = project.pages.find(x => x.id === operation.pageId)
			const annotation = page?.annotations.find(x => x.id === operation.annotation.id)
			if (page && !annotation) page.annotations.push(klona(operation.annotation))
			break
		}
		case 'updateAnnotation': {
			const annotation = project.pages.find(x => x.id === operation.pageId)
				?.annotations.find(x => x.id === operation.annotation.id)
			if (annotation) Object.assign(annotation, operation.annotation)
			break
		}
		case 'moveAnnotation': {
			const annotations = project.pages.find(x => x.id === operation.pageId)?.annotations
			if (!annotations) break
			const from = annotations.findIndex(x => x.id === operation.annotationId)
			if (from < 0) break
			const to = operation.after ? annotations.findIndex(x => x.id === operation.after) : -1
			annotations.splice(to + +(from > to), 0, annotations.splice(from, 1)[0]!)
			break
		}
		case 'updateAnnotationText': {
			const annotation = project.pages.find(x => x.id === operation.pageId)
				?.annotations.find(x => x.id === operation.annotationId)
			if (annotation) {
				let index = annotation.revisions.length
				while (--index >= 0) {
					if (annotation.revisions[index]!.text === operation.oldText) break
				}
				if (index >= 0) {
					const revision = annotation.revisions[index]!
					if (
						(index === annotation.revisions.length - 1 || editableRevisions.has(revision))
						&& revision.author === preferences.author
						&& !revision.reviewers.length
					) {
						revision.text = operation.newText
						break
					}
					index++
				} else {
					index = annotation.revisions.length
				}
				const revision: AnnotationRevision = {
					author: preferences.author,
					reviewers: [],
					text: operation.newText,
				}
				editableRevisions.add(revision)
				annotation.revisions.splice(index, 0, revision)
			}
			break
		}
		case 'setAnnotationReviewed':
			const page = project.pages.find(x => x.id === operation.pageId)
			if (page) for (const target of operation.targets) {
				const revisions = page.annotations.find(x => x.id === target.annotationId)?.revisions
				let revision: AnnotationRevision | undefined
				if (revisions) for (let i = revisions.length - 1; i >= 0; i--) if (revisions[i]!.text === target.text) {
					revision = revisions[i]
					break
				}
				if (revision) {
					const authorIndex = revision.reviewers.indexOf(preferences.author)
					if (operation.reviewed) {
						if (authorIndex < 0) revision.reviewers.push(preferences.author)
					} else {
						if (authorIndex >= 0) revision.reviewers.splice(authorIndex, 1)
					}
				}
			}
			break
		case 'createAnnotationCategory': {
			const category = project.annotation_categories.find(x => x.id === operation.category.id)
			if (!category) project.annotation_categories.push(klona(operation.category))
			break
		}
		case 'updateAnnotationCategory': {
			const category = project.annotation_categories.find(x => x.id === operation.category.id)
			if (category) Object.assign(category, operation.category)
			break
		}
		case 'deleteAnnotationCategory':
			project.annotation_categories = project.annotation_categories.filter(x => x.id !== operation.categoryId)
			break
	}
}

function mergeOperations(a: Operation, b: Operation): Operation | undefined {
	if (a.type === 'updateAnnotationText' && b.type === 'updateAnnotationText') {
		if (a.pageId === b.pageId && a.annotationId === b.annotationId) {
			return { ...a, newText: b.newText }
		}
	} else if (a.type === 'updateAnnotationCategory' && b.type === 'updateAnnotationCategory') {
		if (a.category.id === b.category.id) {
			return { ...a, category: { ...a.category, ...b.category } }
		}
	}
}

export function applyOperations(project: Project, operations: readonly Operation[]): Project {
	project = klona(project)
	for (const operation of operations) applyOperation(project, operation)
	return project
}

export function useLocalProject(projectId: MaybeRefOrGetter<string>): {
	data: Ref<Project | undefined>,
	metadata: Ref<ProjectMetadata | undefined>,
	pendingOperations: Ref<Operation[]>,
	redoStack: Ref<Operation[]>,
} {
	const key = computed(() => `ccblate ${apiUsername.value} project ${toValue(projectId)}`)
	const projectIndex = computed(() => localGlobalState.value.projects.findIndex(x => x.id === toValue(projectId)))
	return {
		data: useLocalStorage<Project | undefined>(
			key,
			undefined,
			{ serializer: StorageSerializers.object, writeDefaults: false },
		),
		metadata: computed({
			get: () => localGlobalState.value.projects[projectIndex.value],
			set: newValue => {
				if (!newValue) return
				if (projectIndex.value < 0) {
					localGlobalState.value.projects.splice(0, 0, newValue)
				} else {
					localGlobalState.value.projects[projectIndex.value] = newValue
				}
			},
		}),
		pendingOperations: useLocalStorage<Operation[]>(
			computed(() => key.value + ' operations'),
			[],
			{ writeDefaults: false },
		),
		redoStack: useSessionStorage<Operation[]>(
			computed(() => key.value + ' redo stack'),
			[],
		),
	}
}

export function useLocalOperations(projectId: string) {
	const {
		data: localProject,
		metadata: localMetadata,
		pendingOperations,
		redoStack,
	} = useLocalProject(projectId)
	const optimisticProject = computed(() => {
		if (!localProject.value) return undefined
		const project: Project = klona(localProject.value)
		for (const operation of pendingOperations.value) {
			applyOperation(project, operation)
		}
		return project
	})
	let committed = true
	const operationCountInFlight = ref(0)
	const canUndo = computed(() => pendingOperations.value.length > operationCountInFlight.value)
	const canRedo = computed(() => !!redoStack.value.length)
	let updatePromise: Promise<unknown> | undefined
	const update = (callback: (data: Project, metadata: ProjectMetadata) => void | Promise<void>) => updatePromise = (async () => {
		try {
			await updatePromise
		} catch {
		}
		const result = await updateProject(projectId, callback)
		localProject.value = result.project
		localMetadata.value = result.metadata
	})()
	return {
		data: optimisticProject,
		metadata: localMetadata,
		pendingOperationCount: computed(() => pendingOperations.value.length),
		commit() {
			committed = true
		},
		addOperation(operation: Operation) {
			const last = pendingOperations.value.at(-1)
			let merged: Operation | undefined
			if (!committed && last && (merged = mergeOperations(last, operation))) {
				pendingOperations.value[pendingOperations.value.length - 1] = merged
			} else {
				pendingOperations.value.push(operation)
			}
			committed = false
			redoStack.value = []
		},
		canUndo,
		undo() {
			if (!canUndo.value) return
			committed = true
			redoStack.value.push(pendingOperations.value.pop()!)
		},
		canRedo,
		redo() {
			if (!canRedo.value) return
			committed = true
			pendingOperations.value.push(redoStack.value.pop()!)
		},
		update,
		sync: useAsyncEffect(async () => {
			committed = true
			const n = operationCountInFlight.value = pendingOperations.value.length
			await update(project => {
				for (let i = 0; i < n; i++) applyOperation(project, pendingOperations.value[i]!)
			})
			pendingOperations.value.splice(0, n)
			operationCountInFlight.value = 0
		}),
		statistics: {
			annotationCount: computed(() =>
				optimisticProject.value?.pages.reduce((s, x) => s + x.annotations.length, 0)),
			aspectRatioUpperMedian: computed(() => {
				const a = optimisticProject.value?.pages.map(x => x.width / x.height).sort((a, b) => a - b)
				if (!a?.length) return NaN
				return a[a.length >> 1]!
			}),
			areaStandardDeviation: computed(() => {
				if (!optimisticProject.value) return NaN
				let sum = 0
				for (const page of optimisticProject.value.pages) {
					sum += page.width * page.height
				}
				const average = sum / optimisticProject.value.pages.length
				sum = 0
				for (const page of optimisticProject.value.pages) {
					const x = (page.width * page.height - average)
					sum += x * x
				}
				return Math.sqrt(sum / optimisticProject.value.pages.length)
			}),
		},
	}
}

const defaultPreferences = {
	author: '',
	wheelZoom: true,
	wheelScrollSpeed: 1,
	wheelZoomSpeed: 1,
	imageFilter: '',
	labelPlusFractionDigits: 3,
	autoSync: true,
	autoSyncInterval: 5,
}
export const preferences = toReactive<typeof defaultPreferences>(useLocalStorage(
	'ccblate preferences',
	defaultPreferences,
	{ mergeDefaults: true, writeDefaults: false },
))
