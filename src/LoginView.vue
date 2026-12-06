<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAsyncState } from '@vueuse/core'
import { apiPOST, apiPassword, apiUsername } from './api.ts'
import { preferences } from './model.ts'
import Form from './Form.vue'

const router = useRouter()

const login = useAsyncState(async () => {
	apiUsername.value = username.value
	apiPassword.value = password.value
	try {
		await apiPOST('repository/files/ccblate.json', {
			branch: 'main',
			commit_message: '\u{1f63e}',
			content: '{}',
		})
	} catch (error) {
		if (!(typeof error === 'string' && error.includes('A file with this name already exists'))) {
			throw error;
		}
	}
	await router.push(preferences.author ? '/' : '/preferences/author')
}, undefined, { immediate: false })

const username = ref('')
const password = ref('')
</script>

<template>
	<Form title="登录" submit-label="登录" :effect="login">
		<label>
			项目@域
			<input v-model="username" type="text" autocomplete="username" required>
		</label>
		<label>
			令牌
			<input v-model="password" type="password" autocomplete="current-password" required>
		</label>
	</Form>
</template>
