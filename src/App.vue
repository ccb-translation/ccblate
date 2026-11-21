<script setup lang="ts">
</script>

<template>
	<RouterView />
</template>

<style>
@layer base {
	*,
	*::before,
	*::after {
		box-sizing: border-box;
	}

	html,
	body,
	#app {
		margin: 0;
		height: 100%;
	}

	:root {
		line-height: 1.25;
	}

	table:not([border]) {
		border-spacing: 0;
	}

	img,
	svg,
	canvas {
		display: block;
	}

	input,
	button,
	select,
	textarea {
		font: inherit;
		color: inherit;
	}
}

@layer generic-components {
	.icon {
		width: 1em;
		height: 1em;
		vertical-align: -.2em;
	}

	.toolbar {
		display: flex;
		height: 40px;
		align-items: center;
		overflow: hidden;
		background: #fffc;
		border-radius: 8px;
		backdrop-filter: blur(4px);
		box-shadow:
			0 3px 6px -4px #0002,
			0 6px 16px #0001,
			0 9px 28px 8px #0001;
		color: black;
	}

	.toolbar > * {
		margin: 0;
		border: 0;
		padding: 12px;
		background: none;
	}

	.toolbar :disabled {
		color: gray;
	}

	.toolbar > :is(a, button, select):not(:disabled):hover {
		background: #aaaa;
	}

	.toolbar > :is(a, button, select):not(:disabled):active {
		box-shadow:
			inset 0 4px 24px -4px #0008,
			inset 0 16px 32px -16px #0004;
	}
}
</style>
