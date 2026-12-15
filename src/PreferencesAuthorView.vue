<script setup lang="ts">
import { useId } from 'vue'
import LinkToHome from './LinkToHome.vue'
import { useRouter } from 'vue-router'
import { useAsyncEffect } from './composables.ts'
import { preferences } from './model.ts'
import Form from './Form.vue'

const router = useRouter()

const goHome = useAsyncEffect(() => router.push('/'))

const authorInputId = useId()
</script>

<template>
	<ol class="breadcrumb">
		<li><LinkToHome /></li>
		<li class="active">设置作者名</li>
	</ol>
	<Form title="设置作者名" submit-label="确定" :effect="goHome">
		<p>设置此浏览器中翻译与校对行为的用户。在发生这些行为之前，仍可随时修改。</p>
		<div class="form">
			<label :for="authorInputId">作者名</label>
			<input
				:id="authorInputId"
				v-model="preferences.author"
				type="text"
				required
				autocomplete="nickname"
				class="form-input"
			>
		</div>
	</Form>
</template>

<style scoped>
</style>
