<script setup lang="ts">
import { preferences } from './preferences.ts'
</script>

<template>
	<RouterLink to="/">
		<img src="/src/favicon.svg" width="32" height="32">
		ccblate
	</RouterLink>
	<h1>偏好设置</h1>
	<p>保存在本地</p>
	<h2>翻译</h2>
	<label>
		作者名
		<input v-model="preferences.author" type="text" autocomplete="nickname">
	</label>
	<h2>界面</h2>
	滚轮用于
	<label>
		<input v-model="preferences.wheelZoom" type="radio" :value="true">
		缩放
	</label>
	<label>
		<input v-model="preferences.wheelZoom" type="radio" :value="false">
		滚动
	</label>
	<div class="row">
		<label>
			滚轮速度
			<input
				v-model.number="preferences.wheelSpeed"
				type="range"
				min="-10"
				max="10"
				step="any"
			>
			<input
				v-model="preferences.wheelSpeed"
				type="number"
				min="-10"
				max="10"
				step="any"
			>
		</label>
		<button type="button" @click="preferences.wheelSpeed = -preferences.wheelSpeed">
			反转滚轮方向
		</button>
	</div>
	<h2>导出</h2>
	<h3>LabelPlus.txt</h3>
	<label>
		小数位数
		<input
			v-model="preferences.labelPlusPrecision"
			type="number"
			min="1"
			max="20"
			step="1"
		>
	</label>
</template>

<style scoped>
</style>
