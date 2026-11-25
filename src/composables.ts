import { type Ref, shallowReadonly, shallowRef } from 'vue'

/**
 * Run an async function with reactive loading state and blocked reentrance.
 *
 * @param fn The async function to be called
 * @param options
 */
export function useAsyncEffect(
	fn: () => Promise<unknown>,
	options?: {
		/**
		 * Execute once right after the function is invoked.
		 *
		 * When set to false, you will need to execute it manually.
		 *
		 * @default true
		 */
		immediate?: boolean
	},
): {
	isReady: Ref<boolean>
	isLoading: Ref<boolean>
	error: Ref<unknown>
	execute: () => Promise<undefined>
} {
	const {
		immediate = true,
	} = options ?? {}
	const isReady = shallowRef(false)
	const isLoading = shallowRef(false)
	const error = shallowRef<unknown>(undefined)
	const execute = async (): Promise<undefined> => {
		if (isLoading.value) return
		isReady.value = false
		isLoading.value = true
		error.value = undefined
		try {
			await fn()
			isReady.value = true
		} catch (e) {
			error.value = e
		} finally {
			isLoading.value = false
		}
	}
	if (immediate) execute()
	return {
		isReady: shallowReadonly(isReady),
		isLoading: shallowReadonly(isLoading),
		error: shallowReadonly(error),
		execute,
	}
}
