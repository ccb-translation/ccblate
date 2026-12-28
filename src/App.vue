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

	body {
		margin: 0;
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

	fieldset {
		margin: 0;
		border: 0;
		padding: 0;
	}
}

@layer theme {
	:root {
		--bg0: white;
		background: var(--bg0);
		color: #222;
		accent-color: #a6c;
	}

	:root.measure {
		background: url("pattern-light.svg") 0 0 / 96px 96px;
	}

	:root.measure #app {
		margin: 32px auto;
		padding: 32px;
		max-width: 864px;
		min-height: calc(100svh - 64px);
		background: var(--bg0);
		box-shadow: 0 0 16px #0004;
	}

	@media (max-width: 600px) {
		:root.measure #app {
			padding: 24px;
		}
	}

	h1 {
		margin-block: 1em .5em;
		font-size: 2em;
		font-weight: 300;
	}

	a {
		color: #b6e;
	}

	a:hover {
		color: #c8f;
	}

	@media (prefers-color-scheme: dark) {
		:root {
			--bg0: #19161c;
			color: #e4e0e4;
		}

		:root.measure {
			background-image: url("pattern-dark.svg");
		}

		a {
			color: #c8f;
		}

		a:hover {
			color: #cae;
		}
	}

	a:active {
		color: #94c;
	}

	dialog h1 {
		margin-block-start: 0;
	}

	dialog:modal {
		border: 0;
		padding: 32px;
		background: var(--bg0);
		box-shadow: 0 0 16px #0004;
	}

	dialog::backdrop {
		background: #8884;
		backdrop-filter: blur(4px);
	}
}

@layer generic-components {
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

	.button, button, select {
		display: inline-block;
		min-height: 32px;
		border: 1px solid #848084;
		padding: 0 8px;
		align-content: center;
		background: linear-gradient(#fffc, #dddc);
		color: #333;
		border-radius: 8px;
		text-decoration: none;
	}

	:is(.button, button, select):not(:disabled, .active, :active):hover {
		background: linear-gradient(#eeec, #cccc);
	}

	:is(.button, button, select):not(:disabled, .active):active {
		box-shadow:
			inset 0 4px 24px -4px #0008,
			inset 0 16px 32px -16px #0004;
	}

	:is(.button, button, select):disabled {
		color: #3337;
	}

	.form {
		margin-block: 1em;
		display: grid;
		grid-template-columns: 160px 1fr;
		align-items: baseline;
		gap: 8px;
	}

	.form-input {
		min-height: 32px;
		border: 1px solid #848084;
		padding: 0 8px;
		background: none;
		border-radius: 8px;
	}

	.form-text {
		font-size: 90%;
		margin-block-start: 4px;
	}

	@media (max-width: 800px) {
		.form {
			grid-template-columns: 1fr;
			gap: 4px;
		}

		.form > :nth-child(2n+3) {
			margin-block-start: 12px;
		}
	}

	.breadcrumb {
		display: flex;
		margin-block: 0 8px;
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
		opacity: .5;
	}

	.breadcrumb > .active {
		font-weight: bold;
	}

	.toolbar {
		display: flex;
		height: 40px;
		overflow: auto hidden;
		scrollbar-width: thin;
		border-radius: 8px;
		backdrop-filter: blur(4px);
		box-shadow:
			0 3px 6px -4px #0002,
			0 6px 16px #0001,
			0 9px 28px 8px #0001;
	}

	.toolbar > * {
		position: relative;
		margin: 0;
		padding: 0 12px;
		align-content: center;
	}

	.toolbar > :not(:first-child) {
		border-top-left-radius: 0;
		border-bottom-left-radius: 0;
		border-left: 0;
	}

	.toolbar > :not(:last-child) {
		border-top-right-radius: 0;
		border-bottom-right-radius: 0;
		border-right: 0;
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
		.button, button, select {
			background: linear-gradient(#333d, #222d);
			color: #eee;
		}

		:is(.button, button, select):not(:disabled, .active, :active):hover {
			background: linear-gradient(#444d, #333d);
		}

		:is(.button, button, select):disabled {
			color: #eee7;
		}
	}
}
</style>
