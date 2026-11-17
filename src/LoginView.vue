<script setup lang="ts">
import { ref, useId } from 'vue'
import { useRouter } from 'vue-router'
import { useAsyncState } from '@vueuse/core'
import { apiGET, apiPassword, apiUsername } from './api.ts'
import Form from './Form.vue'

const router = useRouter()

const login = useAsyncState(async () => {
	apiUsername.value = username.value
	apiPassword.value = password.value
	await (await apiGET('repository/branches')).json()
	await router.push('/')
}, undefined, { immediate: false })

const username = ref('')
const password = ref('')
const usernameId = useId()
const passwordId = useId()
</script>

<template>
	<Form title="登录" submit-label="登录" :effect="login">
		<label :for="usernameId">项目@域</label>
		<input v-model="username" :id="usernameId" type="text" autocomplete="username" required>
		<label :for="passwordId">令牌</label>
		<input v-model="password" :id="passwordId" type="password" autocomplete="current-password" required>
	</Form>
</template>
