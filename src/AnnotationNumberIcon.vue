<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
	value: string | number,
	color?: string,
}>()

const fontSize = computed(() => 16 - String(props.value).length * 2)
</script>

<template>
	<svg class="icon" viewBox="-8 -8 16 16">
		<circle v-if="color" r="8" :fill="color" />
		<circle v-else r="7" fill="none" stroke="currentColor" stroke-width="2" />
		<text :font-size="fontSize">{{ value }}</text>
	</svg>
</template>

<style scoped>
text {
	text-anchor: middle;
	dominant-baseline: central;
	fill: white;
}
</style>
