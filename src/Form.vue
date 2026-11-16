<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
	title?: string
	submitLabel: string
	submit: () => unknown
}>()

const loading = ref(false)
const lastError = ref('')
async function submit() {
	lastError.value = ''
	try {
		loading.value = true
		await props.submit()
	} catch (error) {
		console.error(error)
		lastError.value = '错误：' + error
		return
	} finally {
		loading.value = false
	}
}
</script>

<template>
	<form @submit.prevent="submit">
		<h1 v-if="title">{{ title }}</h1>
		<fieldset v-if="$slots.default" :disabled="loading">
			<slot />
		</fieldset>
		<button :disabled="loading">{{ submitLabel }}</button>
		<svg v-show="loading"><!--loading icon--></svg>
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

fieldset {
	display: grid;
	grid-template-columns: auto auto;
	margin: 0;
	border: 0;
	padding: 0;
}

output {
	color: red;
	white-space: pre-wrap;
}
</style>
