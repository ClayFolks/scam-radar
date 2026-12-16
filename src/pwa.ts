export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  window.addEventListener('load', () => {
    const workerUrl = new URL(/* @vite-ignore */ '../sw.js', import.meta.url)
    navigator.serviceWorker.register(workerUrl).catch(() => {
      // The checker still runs online if the worker cannot install.
    })
  })
}
