<script setup lang="ts">
import { apiUsername, apiPassword } from './api.ts'
import { preferences } from './model.ts'
import LinkToHome from './LinkToHome.vue'
import { useRouter } from 'vue-router'

const router = useRouter()
function logout() {
	apiUsername.value = apiPassword.value = ''
	return router.push('/login')
}
</script>

<template>
	<div class="page-wrapper">
		<ol class="breadcrumb">
			<li><LinkToHome /></li>
			<li class="active">偏好设置</li>
		</ol>
		<h1>偏好设置</h1>
		<p>保存在本地</p>
		<h2>翻译</h2>
		<label>
			作者名
			<input
				v-model="preferences.author"
				type="text"
				autocomplete="nickname"
				class="form-input"
			>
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
				class="form-input"
			>
			分钟
		</label>
		<h2>界面</h2>
		滚轮用于
		<label>
			<input v-model="preferences.wheelZoom" type="radio" :value="false">
			滚动
		</label>
		<label>
			<input v-model="preferences.wheelZoom" type="radio" :value="true">
			缩放
		</label>
		<div>Ctrl / ⌘ + 滚轮以使用另一功能</div>
		<br>
		<label>
			滚轮滚动速度
			<input
				v-model.number="preferences.wheelScrollSpeed"
				type="range"
				min="-10"
				max="10"
				step="any"
			>
			<input
				v-model="preferences.wheelScrollSpeed"
				type="number"
				min="-10"
				max="10"
				step="any"
				class="form-input"
			>
		</label>
		<button type="button" @click="preferences.wheelScrollSpeed = -preferences.wheelScrollSpeed">
			反转滚轮方向
		</button>
		<br>
		<label>
			滚轮缩放速度
			<input
				v-model.number="preferences.wheelZoomSpeed"
				type="range"
				min="-10"
				max="10"
				step="any"
			>
			<input
				v-model="preferences.wheelZoomSpeed"
				type="number"
				min="-10"
				max="10"
				step="any"
				class="form-input"
			>
		</label>
		<button type="button" @click="preferences.wheelZoomSpeed = -preferences.wheelZoomSpeed">
			反转滚轮方向
		</button>
		<h2>安全</h2>
		<button @click="logout">退出登录</button>
		<div>退出登录不会删除缓存的数据。要删除使用记录，请使用浏览器的清除数据功能。</div>
	</div>
</template>

<style scoped>
</style>
