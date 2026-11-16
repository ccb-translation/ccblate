export type ProjectMetadata = {
	id: string,
	title: string,
	created_at: number,
	updated_at: number,
	cover_image?: string,
}

export type GlobalState = {
	projects?: ProjectMetadata[],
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
