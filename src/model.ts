import { apiGET } from './api.ts'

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

export async function fetchGlobalState(): Promise<GlobalState> {
	const data: Partial<GlobalState> = await (await apiGET('repository/files/ccblate.json/raw?ref=main')).json()
	return {
		projects: data.projects?.sort((a, b) => b.updated_at - a.updated_at) ?? [],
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

export async function fetchProject(projectId: string): Promise<Project> {
	const data: Partial<Project> = await (await apiGET(`repository/files/${encodeURIComponent(projectId + '/ccblate.json')}/raw?ref=main`)).json()
	return {
		annotation_categories: data.annotation_categories ?? [],
		pages: data.pages ?? [],
	}
}
