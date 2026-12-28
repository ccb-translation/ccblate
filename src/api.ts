import { computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'

export const apiUsername = useLocalStorage('apiUsername', '', { listenToStorageChanges: false })
export const apiPassword = useLocalStorage('apiPassword', '', { listenToStorageChanges: false })
const apiBase = computed(() => {
	const [project, domain] = apiUsername.value.split('@', 2)
	if (!project || !domain) return 'invalid username'
	return `https://${domain}/api/v4/projects/${encodeURIComponent(project)}/`
})

async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
	if (!apiUsername.value) {
		throw '未提供凭据'
	}
	const headers = new Headers(init.headers)
	headers.set('PRIVATE-TOKEN', apiPassword.value)
	init.headers = headers
	const response = await fetch(new URL(path, apiBase.value), init)
	if (!response.ok) {
		if (response.status === 401) {
			apiUsername.value = apiPassword.value = ''
			throw '凭据无效，请重新登录'
		}
		throw `${init.method ?? 'GET'} ${path}
${response.status} ${response.statusText}
${await response.text()}`
	}
	return response
}

export function apiGET(path: string, params?: Record<string, string>): Promise<Response> {
	return apiFetch(params ? path + '?' + new URLSearchParams(params) : path)
}

function apiJSON(method: string, path: string, body: unknown): Promise<Response> {
	return apiFetch(path, {
		method: method,
		body: JSON.stringify(body),
		headers: { 'Content-Type': 'application/json' },
	})
}

export function apiPOST(path: string, body: unknown): Promise<Response> {
	return apiJSON('POST', path, body)
}

export function apiPUT(path: string, body: unknown): Promise<Response> {
	return apiJSON('PUT', path, body)
}

export async function apiUpload(file: Blob, filename?: string): Promise<{
	id: number,
	url: URL,
	markdown: string,
}> {
	const formData = new FormData
	if (filename) {
		formData.append('file', file, filename)
	} else {
		formData.append('file', file)
	}
	const { id, url, full_path } = await (await apiFetch('uploads', {
		method: 'POST',
		body: formData,
	})).json()
	if (typeof id !== 'number' || typeof url !== 'string' || typeof full_path !== 'string') {
		throw 'uploads端点返回了错误的响应格式'
	}
	return {
		id,
		url: new URL(full_path, apiBase.value),
		markdown: `[${id}](${url})`,
	}
}

export async function apiDeleteUpload(url: string): Promise<Response> {
	const path = url.split(/\/-\/project\/\d+\//, 2)[1]
	if (!path) throw '图片URL不正确，不知道如何删除'
	return apiFetch(path, { method: 'DELETE' })
}
