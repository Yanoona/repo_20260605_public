import { onMounted, onUnmounted } from 'vue'

export function useKeyboardShortcut(
  key: string,
  callback: () => void,
  options: { ctrl?: boolean; shift?: boolean; alt?: boolean } = {}
) {
  const handler = (event: KeyboardEvent) => {
    const matchCtrl = options.ctrl ? event.ctrlKey || event.metaKey : true
    const matchShift = options.shift ? event.shiftKey : !event.shiftKey
    const matchAlt = options.alt ? event.altKey : !event.altKey

    if (event.key.toLowerCase() === key.toLowerCase() && matchCtrl && matchShift && matchAlt) {
      event.preventDefault()
      callback()
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', handler)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handler)
  })
}

export function useGlobalShortcuts() {
  const { useAppStore } = require('@/stores')
  const appStore = useAppStore()

  useKeyboardShortcut('k', () => appStore.showCommandPalette(), { ctrl: true })
  useKeyboardShortcut('?', () => appStore.showShortcutHelp())
}
