<script setup lang="ts">
import { ref, useId } from 'vue'
import { useRouter } from 'vue-router'
import { apiGET, apiPassword, apiUsername } from './api'

const router = useRouter()

const loading = ref(false)
const lastError = ref('')
async function login() {
	lastError.value = ''
	apiUsername.value = username.value
	apiPassword.value = password.value
	try {
		loading.value = true
		await (await apiGET('repository/branches')).json()
	} catch (error) {
		lastError.value = '错误：' + error
		return
	} finally {
		loading.value = false
	}
	router.push('/')
}

const username = ref('')
const password = ref('')
const usernameId = useId()
const passwordId = useId()
</script>

<template>
	<form @submit.prevent="login">
		<h1>登录</h1>
		<div>
			<label :for="usernameId">项目@域</label>
			<input v-model="username" :id="usernameId" type="text" autocomplete="username" required>
			<label :for="passwordId">令牌</label>
			<input v-model="password" :id="passwordId" type="password" autocomplete="current-password" required>
		</div>
		<button :disabled="loading">登录</button>
		<output v-text="lastError" />
	</form>
</template>

<style scoped>
form {
	display: flex;
	flex-direction: column;
}

h1 {
	margin: 0;
}

div {
	display: grid;
	grid-template-columns: auto auto;
}

output {
	color: red;
	white-space: pre-wrap;
}
</style>
