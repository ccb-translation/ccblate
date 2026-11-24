<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
	<h1>¿?</h1>
	<pre><code>{{ route.params.pathMatch }}</code></pre>
	<RouterLink to="/">← ⌂</RouterLink>
</template>

<style scoped>
</style>
