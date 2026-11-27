// Linki podglądu Deezera wygasają, więc pobieramy świeży przy każdym żądaniu
// i oddajemy bajty z naszej domeny (Web Audio wymaga CORS, którego dzcdn nie daje).
export async function previewAudio(id: number) {
  const { preview } = await $fetch<{ preview?: string }>(`https://api.deezer.com/track/${id}`)
  if (!preview) throw createError({ statusCode: 404, statusMessage: 'Brak podglądu' })
  return new Uint8Array(await $fetch<ArrayBuffer>(preview, { responseType: 'arrayBuffer' }))
}
