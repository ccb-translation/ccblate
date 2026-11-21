import { computed, toValue, type MaybeRefOrGetter, type Ref } from 'vue'
import { StorageSerializers, useLocalStorage } from '@vueuse/core'
import { apiGET, apiPOST, apiUsername } from './api.ts'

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

export async function fetchGlobalState(): Promise<{
	lastCommitId: string,
	data: GlobalState,
}> {
	const response = await apiGET('repository/files/ccblate.json/raw?ref=main')
	const data: Partial<GlobalState> = await response.json()
	return {
		lastCommitId: response.headers.get('X-Gitlab-Last-Commit-Id') ?? '',
		data: {
			projects: data.projects?.sort((a, b) => b.updated_at - a.updated_at) ?? [],
		},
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

export type Annotation = {
	id: string,
	x: number,
	y: number,
	category_id: string,
	revisions: {
		author: string,
		reviewers: string[],
		text: string,
	}[],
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

export async function fetchProject(projectId: string): Promise<{
	lastCommitId: string,
	data: Project,
}> {
	const response = await apiGET(`repository/files/${encodeURIComponent(projectId + '/ccblate.json')}/raw?ref=main`)
	const data: Partial<Project> = await response.json()
	return {
		lastCommitId: response.headers.get('X-Gitlab-Last-Commit-Id') ?? '',
		data: {
			annotation_categories: data.annotation_categories ?? [],
			pages: data.pages ?? [],
		},
	}
}

export function useLocalProject(projectId: MaybeRefOrGetter<string>): {
	data: Ref<Project | undefined>,
	metadata: Ref<ProjectMetadata | undefined>,
} {
	return {
		data: useLocalStorage<Project | undefined>(
			computed(() => `ccblate ${apiUsername.value} project ${toValue(projectId)}`),
			undefined,
			{ serializer: StorageSerializers.object },
		),
		metadata: computed(() =>
			localGlobalState.value.projects.find(x => x.id === toValue(projectId))),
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

export const preferences = useLocalStorage('ccblate preferences', {
	author: '',
	wheelZoom: true,
	wheelSpeed: 1,
	labelPlusPrecision: 2,
	autoSync: true,
	autoSyncInterval: 5,
}, { mergeDefaults: true })
