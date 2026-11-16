<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
	<h1>¿?</h1>
	<pre>{{ route.params.pathMatch }}</pre>
</template>

<style scoped>
</style>
