<script setup lang="ts">
import { useId } from 'vue'
import { apiUsername, apiPassword } from './api.ts'
import { preferences } from './model.ts'
import LinkToHome from './LinkToHome.vue'
import { useRouter } from 'vue-router'

const router = useRouter()
function logout() {
	apiUsername.value = apiPassword.value = ''
	return router.push('/login')
}

const autoSyncInputId = useId()
const wheelZoomSpeedRangeId = useId()
const authorInputId = useId()
const autoSyncIntervalInputId = useId()
const wheelScrollSpeedInputId = useId()
const wheelZoomSpeedInputId = useId()
const imageFilterInputId = useId()
</script>

<template>
	<ol class="breadcrumb">
		<li><LinkToHome /></li>
		<li class="active">偏好设置</li>
	</ol>
	<h1>偏好设置</h1>
	<p>保存在本地</p>
	<h2>翻译</h2>
	<div class="form">
		<label :for="authorInputId">作者名</label>
		<div>
			<input
				:id="authorInputId"
				v-model="preferences.author"
				type="text"
				autocomplete="nickname"
				class="form-input"
			>
			<div class="form-text">修改作者名时，已有数据不会变化，曾经的自己将被视作其他用户。</div>
		</div>
	</div>
	<h2>同步</h2>
	<div class="form">
		<label :for="autoSyncInputId">自动同步</label>
		<div>
			<label>
				<input :id="autoSyncInputId" v-model="preferences.autoSync" type="checkbox">
				启用
			</label>
		</div>
		<label :for="autoSyncIntervalInputId">自动同步间隔</label>
		<div>
			<input
				:id="autoSyncIntervalInputId"
				v-model="preferences.autoSyncInterval"
				type="number"
				min="1"
				max="35791"
				step="1"
				class="form-input"
			>
			分钟
		</div>
	</div>
	<h2>界面</h2>
	<div class="form">
		<div>滚轮用于</div>
		<div>
			<label>
				<input v-model="preferences.wheelZoom" type="radio" :value="false">
				滚动
			</label>
			<label>
				<input v-model="preferences.wheelZoom" type="radio" :value="true">
				缩放
			</label>
			<div class="form-text">Ctrl / ⌘ + 滚轮以使用另一功能</div>
		</div>
		<label :for="wheelScrollSpeedInputId">滚轮滚动速度</label>
		<div>
			<input
				v-model.number="preferences.wheelScrollSpeed"
				type="range"
				min="-10"
				max="10"
				step="any"
			>
			<input
				:id="wheelScrollSpeedInputId"
				v-model="preferences.wheelScrollSpeed"
				type="number"
				min="-10"
				max="10"
				step="any"
				class="form-input"
			>
			<button type="button" @click="preferences.wheelScrollSpeed = -preferences.wheelScrollSpeed">
				反转滚轮方向
			</button>
		</div>
		<label :for="wheelZoomSpeedInputId">滚轮缩放速度</label>
		<div>
			<input
				:id="wheelZoomSpeedRangeId"
				v-model.number="preferences.wheelZoomSpeed"
				type="range"
				min="-10"
				max="10"
				step="any"
			>
			<input
				:id="wheelZoomSpeedInputId"
				v-model="preferences.wheelZoomSpeed"
				type="number"
				min="-10"
				max="10"
				step="any"
				class="form-input"
			>
			<button type="button" @click="preferences.wheelZoomSpeed = -preferences.wheelZoomSpeed">
				反转滚轮方向
			</button>
		</div>
		<label :for="imageFilterInputId">图像滤镜</label>
		<div>
			<input
				:id="imageFilterInputId"
				v-model="preferences.imageFilter"
				type="text"
				placeholder="none"
				class="form-input"
			>
			<button type="button" @click="preferences.imageFilter = ''">
				清除
			</button>
			<button type="button" @click="preferences.imageFilter += 'invert(1)'">
				反色
			</button>
			<button type="button" @click="preferences.imageFilter += 'hue-rotate(180deg)'">
				反色相
			</button>
			<div class="form-text">使用CSS <a href="https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/filter">filter属性</a>语法。</div>
		</div>
	</div>
	<h2>安全</h2>
	<div class="form">
		<span>退出登录</span>
		<div>
			<button @click="logout">退出登录</button>
			<div class="form-text">退出登录不会删除缓存的数据。要删除使用记录，请使用浏览器的清除数据功能。</div>
		</div>
	</div>
</template>

<style scoped>
</style>
