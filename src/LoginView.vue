<script setup lang="ts">
import { ref, useId } from 'vue'
import { useRouter } from 'vue-router'
import { apiPassword, apiUsername } from './api'

const router = useRouter()

async function login() {
	apiUsername.value = username.value
	apiPassword.value = password.value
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
		<button :disabled="false">登录</button>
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
</style>
