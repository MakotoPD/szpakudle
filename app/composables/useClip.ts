// Web Audio zamiast <audio>, bo <audio> nie zatrzyma się precyzyjnie po 0.2 s.
// url: adres pliku audio (dla rundy dziennej bez id utworu, żeby nie zdradzać odpowiedzi).
export function useClip(url: () => string | undefined) {
  let ctx: AudioContext | undefined
  let buffer: AudioBuffer | undefined
  let source: AudioBufferSourceNode | undefined
  const loading = ref(true)
  const error = ref(false)
  const playing = ref(false)
  const progress = ref(0)

  watch(url, async (v) => {
    stop()
    buffer = undefined
    loading.value = true
    error.value = false
    if (!v) return
    try {
      ctx ??= new AudioContext()
      const data = await $fetch<ArrayBuffer>(v, { responseType: 'arrayBuffer' })
      if (v !== url()) return
      buffer = await ctx.decodeAudioData(data)
    } catch {
      error.value = true
    }
    loading.value = false
  }, { immediate: true })

  async function play(seconds: number) {
    if (!ctx || !buffer) return
    stop()
    await ctx.resume()
    const s = ctx.createBufferSource()
    s.buffer = buffer
    s.connect(ctx.destination)
    const t0 = ctx.currentTime
    s.start(t0, 0, Math.min(seconds, buffer.duration))
    source = s
    playing.value = true
    s.onended = () => source === s && stop()
    const tick = () => {
      if (source !== s) return
      progress.value = ctx!.currentTime - t0
      requestAnimationFrame(tick)
    }
    tick()
  }

  function stop() {
    source?.stop()
    source = undefined
    playing.value = false
    progress.value = 0
  }

  onBeforeUnmount(stop)
  return { loading, error, playing, progress, play, stop }
}
