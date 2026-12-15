<script setup lang="ts">
import LinkToHome from './LinkToHome.vue'
import { ref, useId } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAsyncState } from '@vueuse/core'
import { apiPOST, apiPassword, apiUsername } from './api.ts'
import Form from './Form.vue'

const route = useRoute()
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
	await router.push(
		typeof route.query.redirect === 'string'
			&& route.query.redirect[0] === '/'
			&& route.query.redirect[1] !== '/'
			? route.query.redirect : '/'
	)
}, undefined, { immediate: false })

const username = ref('')
const password = ref('')

const passwordInputId = useId()
const usernameInputId = useId()
</script>

<template>
	<ol class="breadcrumb">
		<li><LinkToHome /></li>
		<li class="active">登录</li>
	</ol>
	<Form title="登录" submit-label="登录" :effect="login">
		<label :for="usernameInputId">项目@域</label>
		<input
			:id="usernameInputId"
			v-model="username"
			type="text"
			autocomplete="username"
			required
			class="form-input"
		>
		<label :for="passwordInputId">令牌</label>
		<input
			:id="passwordInputId"
			v-model="password"
			type="password"
			autocomplete="current-password"
			required
			class="form-input"
		>
	</Form>
</template>
