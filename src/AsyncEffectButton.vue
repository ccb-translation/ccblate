<script setup lang="ts">
import { toRef, type MaybeRefOrGetter } from 'vue'

const props = defineProps<{
	effect: {
		isLoading: MaybeRefOrGetter<boolean>,
		execute: () => unknown,
	},
}>()

const isLoading = toRef(props.effect.isLoading)
</script>

<template>
	<button :disabled="isLoading" @click="effect.execute">
		<svg v-if="isLoading" class="icon" viewBox="0 0 24 24">
			<path fill="currentColor" d="M9 6h6v1l-3 3-3-3zm1 6L6 8V2h12v6l-4 4 4 4v6H6v-6zm-2 4.5V20h8v-3.5l-4-4zm0-9 4 4 4-4V4H8zM15 19H9v-1l3-3 3 3z" />
		</svg>
		<slot v-else />
	</button>
</template>

<style scoped>
</style>
