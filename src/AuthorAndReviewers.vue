<script setup lang="ts">
const props = defineProps<{
	author: string,
	reviewers: string[],
}>()
</script>

<template>
	<div>
		<div class="indent">
			<svg class="icon inline" viewBox="0 0 24 24">
				<path d="M20.8 7.2A1.131 1.131 0 0020.8 5.6L18.4 3.2A1.131 1.131 0 0016.8 3.2L15 5 19 9M3 17V21H7L18 10 14 6" fill="currentColor" />
			</svg>
			<template v-if="author">{{ author }}</template>
			<i v-else>无名氏</i>
		</div>
		<div v-if="reviewers.length" class="indent">
			<svg class="icon inline" viewBox="0 0 12 12">
				<path d="M2.1 6.4 4.5 8.8 10.1 3.2" fill="none" stroke="currentColor" />
			</svg>
			<template v-for="reviewer, i in reviewers">
				<br v-if="i" />
				<template v-if="reviewer">{{ reviewer }}</template>
				<i v-else>无名氏</i>
			</template>
		</div>
	</div>
</template>

<style scoped>
.indent {
	padding-inline-start: 1em;
	text-indent: -1em;
}
</style>
