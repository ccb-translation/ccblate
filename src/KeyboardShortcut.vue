<script lang="ts">
const isMac = /^Mac|^iPhone$/.test(navigator.platform)
</script>

<script setup lang="ts">
defineProps<{
	pc: string,
	mac?: string,
}>()
</script>

<template>
	<kbd><template v-for="key, i in (isMac ? mac ?? pc : pc).split('  ')"><template v-if="i && !isMac">+</template><kbd>{{ key }}</kbd></template></kbd>
</template>

<style scoped>
kbd > kbd {
	border: 1px solid;
}
</style>
