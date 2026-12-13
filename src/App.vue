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

	#app::before {
		content: "";
		display: table;
	}

	:root {
		line-height: 1.25;
		overflow-wrap: anywhere;
		text-autospace: normal;
	}

	table:not([border]) {
		border-spacing: 0;
	}

	pre {
		margin: 0;
		font: inherit;
		white-space: pre-wrap;
		text-autospace: inherit;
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

	.router-link-active {
		font-weight: bold;
	}
}

@layer generic-components {
	.page-wrapper {
		margin: 8px auto;
		padding: 0 8px;
		max-width: 816px;
	}

	.icon {
		width: 1em;
		height: 1em;
	}

	.icon.inline {
		display: inline-block;
		vertical-align: -.15em;
	}

	.error {
		color: red;
		white-space: pre-wrap;
	}

	.breadcrumb {
		display: flex;
		margin-block: 8px;
		padding: 0;
		flex-wrap: wrap;
		list-style: none;
	}

	.breadcrumb > li + li {
		padding-inline-start: .5em;
	}

	.breadcrumb > li + li::before {
		content: "/";
		padding-inline-end: .5em;
	}

	.breadcrumb > .active {
		font-weight: bold;
	}

	.toolbar {
		display: flex;
		height: 40px;
		overflow: auto hidden;
		scrollbar-width: thin;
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
		position: relative;
		margin: 0;
		border: 0;
		padding: 0 12px;
		background: none;
		align-content: center;
	}

	.toolbar :disabled {
		opacity: .5;
	}

	.toolbar a {
		color: inherit;
	}

	.toolbar > :is(a, button, select):not(:disabled, .active):hover {
		background: #7777;
	}

	.toolbar > :is(a, button, select):not(:disabled, .active):active {
		box-shadow:
			inset 0 4px 24px -4px #0008,
			inset 0 16px 32px -16px #0004;
	}

	.toolbar > .active {
		box-shadow:
			inset 0 -4px,
			inset 0 -10px 6px -8px;
	}

	.toolbar .shortcut {
		position: absolute;
		left: 4px;
		top: 4px;
		opacity: .5;
		font-size: 12px;
		line-height: 1;
	}

	@media (prefers-color-scheme: dark) {
		.toolbar {
			background: #333d;
			color: white;
		}
	}
}
</style>
