// 字體題的題目字體從 Google Fonts 按需載入，只抓樣張需要的字元
const loaded = new Set()
export async function loadSpecimenFont(family, text) {
  if (!family) return
  const key = family + text
  if (!loaded.has(key)) {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(/%20/g, '+')}&text=${encodeURIComponent(text)}&display=block`
    document.head.appendChild(link)
    await new Promise((r) => { link.onload = r; link.onerror = r })
    loaded.add(key)
  }
  try { await Promise.race([document.fonts.load(`64px "${family}"`, text), new Promise((r) => setTimeout(r, 3000))]) } catch {}
}
