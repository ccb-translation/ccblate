<script setup lang="ts">
import LinkToHome from './LinkToHome.vue'
import { ref, useId } from 'vue'
import { useRouter } from 'vue-router'
import { useAsyncState } from '@vueuse/core'
import { apiUpload } from './api.ts'
import { type Page } from './model.ts'
import Form from './Form.vue'
import { useProject } from './ProjectProvider.vue'

const props = defineProps<{
	projectId: string,
}>()

const {
	update: updateProject,
	metadata,
} = useProject()
const router = useRouter()
const files = ref<{ file: File, status: number }[]>([])

function onFileInputChange(event: Event) {
	files.value = Array.from((event.target as HTMLInputElement).files!, file => ({ file, status: 0 }))
}

const upload = useAsyncState(async () => {
	if (!files.value.length) {
		throw '选择了0个文件'
	}
	const pages: Page[] = []
	for (const item of files.value) {
		item.status = 1
		const { file } = item
		// 在私有项目评论中上传的文件，只有媒体文件可以被公开访问。
		// > In private and internal projects, authorization checks for media files are turned on by default. When this setting is turned off, anyone with the URL can view media files uploaded to the project.
		// — https://docs.gitlab.com/security/user_file_uploads/#turn-off-authorization-checks-for-media-files
		// 虽然浏览器支持较新的图像格式（如AVIF），但是GitLab后端不认识，会被归类为非媒体文件从而限制公开访问。
		// 媒体文件按扩展名定义，因此只要上传时改变扩展名，就能使任意文件公开。
		// https://gitlab.com/gitlab-org/gitlab/-/blob/v18.11.13-ee/lib/gitlab/file_type_detection.rb
		let uploadName = file.name
		if (!/\.(png|jpg|jpeg|gif|bmp|tiff|ico|webp|mp4|m4v|mov|webm|ogv|mp3|oga|ogg|spx|wav)$/i.test(uploadName)) {
			if (uploadName.includes('.')) {
				uploadName = uploadName.slice(0, uploadName.lastIndexOf('.'))
			}
			uploadName += '.gif'
		}
		const bitmap = await createImageBitmap(file)
		const { width, height } = bitmap
		bitmap.close()
		// 上传的文件无需被引用，不会被垃圾回收。
		// > Attachments added to comments or descriptions are deleted only when the parent project or group is deleted. Attachments remain in file storage even when the comment or resource (like issue, merge request, epic) where they were uploaded is deleted.
		// — https://docs.gitlab.com/administration/uploads/
		const { id, url } = await apiUpload(file, uploadName)
		pages.push({
			id: String(id),
			filename: file.name,
			url: url.toString(),
			width,
			height,
			annotations: [],
		})
		item.status = 2
	}
	await updateProject(data => {
		data.pages = data.pages.concat(pages)
	})
	await router.push('/projects/' + props.projectId)
}, undefined, { immediate: false })

const filesInputId = useId()
</script>

<template>
	<ol class="breadcrumb">
		<li><LinkToHome /></li>
		<li><RouterLink :to="`/projects/${projectId}`">{{ metadata?.title || projectId }}</RouterLink></li>
		<li class="active">添加页面</li>
	</ol>
	<Form title="添加页面" submit-label="上传" :effect="upload">
		<label :for="filesInputId">图片文件</label>
		<div>
			<input
				:id="filesInputId"
				type="file"
				accept="image/*"
				multiple
				:disabled="upload.isLoading.value"
				@change="onFileInputChange"
			>
			<table border="1">
				<thead>
					<tr>
						<th>文件名</th>
						<th>大小</th>
						<th>进度</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="{ file, status } of files">
						<td>{{ file.name }}</td>
						<td>{{ file.size }}</td>
						<td>{{ ' …✓✗'[status] }}</td>
					</tr>
				</tbody>
			</table>
		</div>
	</Form>
</template>

<style scoped>
output {
	color: red;
}
</style>
