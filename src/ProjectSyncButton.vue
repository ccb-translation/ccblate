<script setup lang="ts">
import { useEventListener } from '@vueuse/core'
import AsyncEffectButton from './AsyncEffectButton.vue'
import { useProject } from './ProjectProvider.vue'

const {
	sync,
	pendingOperationCount,
} = useProject()

useEventListener('keydown', event => {
	if ((event.ctrlKey || event.metaKey) && event.key === 's') {
		event.preventDefault()
		sync.execute()
	}
})
</script>

<template>
	<AsyncEffectButton
		:effect="sync"
		:title="`立即同步（Ctrl+S / ⌘S）${pendingOperationCount ? `\n${pendingOperationCount} 次操作待同步` : ''}`"
	>
		<svg class="icon" viewBox="0 0 24 24">
			<path fill="currentColor" :d="pendingOperationCount
				? 'm12 18a6 6 90 005.3-8.8l1.46-1.46A8 8 90 0112 20v3l-4-4 4-4m0-14 4 4-4 4v-3a6 6 90 00-5.3 8.8l-1.46 1.46A8 8 90 0112 4'
				: 'M17.65 6.35A8 8 0 1019.73 14H17.65a6 6 0 11-1.43-6.22L13 11h7V4'" />
		</svg>
	</AsyncEffectButton>
</template>

<style scoped>
</style>
