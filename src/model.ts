import { apiGET } from './api.ts'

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
		text: string,
	}[][],
}

export type Page = {
	id: string,
	filename: string,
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
