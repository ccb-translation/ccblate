<script setup lang="ts">
import { toRef, type MaybeRefOrGetter } from 'vue'

const props = defineProps<{
	title?: string,
	submitLabel: string,
	effect: {
		isLoading: MaybeRefOrGetter<boolean>,
		error: MaybeRefOrGetter<unknown>,
		execute: () => unknown,
	},
}>()

const isLoading = toRef(props.effect.isLoading)
const error = toRef(props.effect.error)
</script>

<template>
	<form @submit.prevent="props.effect.execute()">
		<h1 v-if="title">{{ title }}</h1>
		<fieldset v-if="$slots.default" :disabled="isLoading">
			<slot />
		</fieldset>
		<button :disabled="isLoading">
			<svg v-show="isLoading"><!--loading icon--></svg>
			{{ submitLabel }}
		</button>
		<output v-if="error">{{ String(error) }}</output>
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
