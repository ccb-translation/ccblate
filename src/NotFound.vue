<script setup lang="ts">
import LinkToHome from './LinkToHome.vue'
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
	<ol class="breadcrumb">
		<li><LinkToHome /></li>
		<template v-if="Array.isArray(route.params.pathMatch)">
			<li v-for="segment in route.params.pathMatch">{{ segment }}</li>
		</template>
		<li v-else>{{ route.params.pathMatch }}</li>
	</ol>
	<h1>¿?</h1>
	<RouterLink to="/">← ⌂</RouterLink>
</template>

<style scoped>
</style>
