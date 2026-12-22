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
	<svg height="100" viewBox="0 0 316 549">
		<path d="M32 534L17 497H158L143 534H32Z" fill="#636"/>
		<g fill="none" stroke="currentColor" stroke-width="8" stroke-opacity="1">
			<path d="M59 428C98 306 166 161 248 70" stroke-dasharray="230 18 16 22 70 30 300"/>
			<path d="M51 343C65 359 72 363 83 363C166 347 235 251 277 143C269 145 251 148 242 146C250 142 267 134 288 117C350 4 275-50 166 86C159 104 149 143 146 162C143 154 140 140 141 120C79 226 80 300 83 362C93 367 108 372 131 362M59 300C62 318 69 347 83 361M146 286C158 286 188 280 216 260M175 245C187 245 217 240 241 219M116 241C112 233 105 219 106 194M45 461V448L36 432H139L130 448V461M45 461L5 495L25 544H150L170 495L130 461M45 461H130"/>
		</g>
	</svg>

</template>

<style scoped>
svg {
	margin: auto;
}
</style>
