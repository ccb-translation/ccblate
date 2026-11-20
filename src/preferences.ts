import { useLocalStorage } from '@vueuse/core'

export const preferences = useLocalStorage('ccblate preferences', {
	author: '',
	wheelZoom: true,
	wheelSpeed: 1,
	labelPlusPrecision: 2,
}, { mergeDefaults: true })
