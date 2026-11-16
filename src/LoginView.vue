<script setup lang="ts">
import { ref, useId } from 'vue'
import { useRouter } from 'vue-router'
import { apiGET, apiPassword, apiUsername } from './api.ts'
import Form from './Form.vue'

const router = useRouter()

async function login() {
	apiUsername.value = username.value
	apiPassword.value = password.value
	await (await apiGET('repository/branches')).json()
	await router.push('/')
}

const username = ref('')
const password = ref('')
const usernameId = useId()
const passwordId = useId()
</script>

<template>
	<Form title="登录" submit-label="登录" :submit="login">
		<label :for="usernameId">项目@域</label>
		<input v-model="username" :id="usernameId" type="text" autocomplete="username" required>
		<label :for="passwordId">令牌</label>
		<input v-model="password" :id="passwordId" type="password" autocomplete="current-password" required>
	</Form>
</template>
