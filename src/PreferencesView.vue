<script setup lang="ts">
import { preferences } from './model.ts'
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
	<div>修改作者名时，已有数据不会变化，曾经的自己将被视作其他用户。</div>
	<h2>同步</h2>
	<label>
		<input v-model="preferences.autoSync" type="checkbox">
		自动同步
	</label>
	<label>
		同步间隔
		<input
			v-model="preferences.autoSyncInterval"
			type="number"
			min="1"
			max="35791"
			step="1"
		>
		分钟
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
	<div>Ctrl+滚轮以使用另一功能</div>
	<br>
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
