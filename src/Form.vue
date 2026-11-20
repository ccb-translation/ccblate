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
			{{ submitLabel }}
		</button>
		<output>
			<svg v-show="isLoading" class="icon" viewBox="0 0 24 24">
				<path fill="currentColor" d="M9 6h6v1l-3 3-3-3zm1 6L6 8V2h12v6l-4 4 4 4v6H6v-6zm-2 4.5V20h8v-3.5l-4-4zm0-9 4 4 4-4V4H8zM15 19H9v-1l3-3 3 3z" />
			</svg>
			<span v-if="error" class="error">{{ String(error) }}</span>
		</output>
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
	display: flex;
	flex-direction: column;
	margin: 0;
	border: 0;
	padding: 0;
}

button {
	align-self: start;
}

.error {
	color: red;
	white-space: pre-wrap;
}
</style>
