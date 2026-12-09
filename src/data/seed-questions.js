// 初版題庫：沒接資料庫時直接使用；接上 Supabase 後由 supabase/seed.sql 匯入。
// 版面題與比較題的錯誤類型，整理自常見的新手排版錯誤清單（對齊、間距、層級、字體數量、變形、孤字、對比、置中長文）。
const Q = import.meta.env.BASE_URL + 'questions/'
const AUTHOR = '初版題庫'
const LAYOUT = ['對齊', '間距', '層級', '沒有錯誤']

export const seedQuestions = [
  // ── 判斷字體：只用經典字體。畫面上的字型是各經典字體的開源復刻版 ──
  {
    id: 'seed-font-garamond', type: 'font', author: AUTHOR,
    prompt: '這段字樣是哪一套經典字體？',
    options: ['Garamond', 'Helvetica', 'Futura', 'Courier'], answer: 0,
    explanation: 'Garamond 是 16 世紀法國的襯線體，筆畫粗細對比溫和、襯線帶弧度，整體柔和好讀。Helvetica 與 Futura 都沒有襯線，Courier 每個字母一樣寬。畫面使用的是復刻版 EB Garamond。',
    media: { font_family: 'EB Garamond', specimen: 'Hamburgefonstiv' },
  },
  {
    id: 'seed-font-bodoni', type: 'font', author: AUTHOR,
    prompt: '這段字樣是哪一套經典字體？',
    options: ['Garamond', 'Bodoni', 'Helvetica', 'Courier'], answer: 1,
    explanation: 'Bodoni 的特徵是極粗的直筆配上髮絲般的細橫筆，襯線平直沒有弧度，常見於時尚雜誌標題。Garamond 雖然也有襯線，但粗細對比小得多。畫面使用的是復刻版 Bodoni Moda。',
    media: { font_family: 'Bodoni Moda', specimen: 'Hamburgefonstiv' },
  },
  {
    id: 'seed-font-courier', type: 'font', author: AUTHOR,
    prompt: '這段字樣是哪一套經典字體？',
    options: ['Times New Roman', 'Helvetica', 'Courier', 'Bodoni'], answer: 2,
    explanation: 'Courier 是打字機字體，每個字母佔一樣的寬度，所以 i 和 m 一樣寬，襯線是粗方塊狀。看到字母間距忽大忽小，多半就是等寬字。畫面使用的是復刻版 Courier Prime。',
    media: { font_family: 'Courier Prime', specimen: 'Hamburgefonstiv' },
  },
  {
    id: 'seed-font-baskerville', type: 'font', author: AUTHOR,
    prompt: '這段字樣是哪一套經典字體？',
    options: ['Futura', 'Helvetica', 'Comic Sans', 'Baskerville'], answer: 3,
    explanation: 'Baskerville 是 18 世紀英國的襯線體，粗細對比介於 Garamond 和 Bodoni 之間，字形端正、偏寬。其他三個選項都沒有襯線。畫面使用的是復刻版 Libre Baskerville。',
    media: { font_family: 'Libre Baskerville', specimen: 'Hamburgefonstiv' },
  },
  {
    id: 'seed-font-ming', type: 'font', author: AUTHOR,
    prompt: '這段中文屬於哪一類字體？',
    options: ['黑體', '明體', '楷體', '圓體'], answer: 1,
    explanation: '明體（又稱宋體）橫細直粗，橫筆收尾有三角形的「字腳」，是書籍內文最常用的字體。黑體筆畫粗細一致、沒有字腳。畫面使用的是思源宋體。',
    media: { font_family: 'Noto Serif TC', specimen: '天地玄黃' },
  },
  {
    id: 'seed-font-kai', type: 'font', author: AUTHOR,
    prompt: '這段中文屬於哪一類字體？',
    options: ['黑體', '明體', '楷體', '圓體'], answer: 2,
    explanation: '楷體保留毛筆書寫的筆勢，起筆、轉折和收筆都有輕重變化，常用在教科書和需要手寫感的地方。畫面使用的是霞鶩文楷。',
    media: { font_family: 'LXGW WenKai TC', specimen: '天地玄黃' },
  },
  {
    id: 'seed-font-round', type: 'font', author: AUTHOR,
    prompt: '這段中文屬於哪一類字體？',
    options: ['黑體', '明體', '楷體', '圓體'], answer: 3,
    explanation: '圓體是黑體的變形，筆畫粗細一致，但筆畫末端和轉角都是圓的，給人親切、可愛的感覺，常見於童書與生活用品包裝。畫面使用的是 jf open 粉圓。',
    media: { font_family: 'Huninn', specimen: '天地玄黃' },
  },

  // ── 找出版面錯誤 ──
  {
    id: 'seed-layout-align', type: 'layout', author: AUTHOR,
    prompt: '這個版面最主要的問題是？', options: LAYOUT, answer: 0,
    explanation: '內文區塊的左緣比標題往右偏了一點，沒有落在同一條垂直線上。差距小到不像刻意縮排，看起來就像失誤。元素要對齊到同一條線，不要讓它們「漂浮」。',
    media: { image: Q + 'layout-align.svg' },
  },
  {
    id: 'seed-layout-hierarchy', type: 'layout', author: AUTHOR,
    prompt: '這個版面最主要的問題是？', options: LAYOUT, answer: 2,
    explanation: '每段的標題和內文同樣大小、同樣顏色，讀者分不出哪一行是標題，視線沒有起點。用字級、字重或顏色拉開差距，才能建立閱讀順序。',
    media: { image: Q + 'layout-hierarchy.svg' },
  },
  {
    id: 'seed-layout-fonts', type: 'layout', author: AUTHOR,
    prompt: '這張海報最主要的問題是？', options: ['字體用太多種', '對齊', '間距', '沒有錯誤'], answer: 0,
    explanation: '一張海報用了宋體、手寫斜體、打字機字、楷體和粗黑體，每一行都在搶注意力，看起來雜亂。一般建議一份設計用一到兩套字體，靠字重和大小做變化。',
    media: { image: Q + 'layout-too-many-fonts.svg' },
  },
  {
    id: 'seed-layout-stretched', type: 'layout', author: AUTHOR,
    prompt: '這個版面最主要的問題是？', options: ['文字被拉長變形', '對齊', '層級', '沒有錯誤'], answer: 0,
    explanation: '標題被水平拉寬，橫筆變粗、直筆變細，字形比例全毀了。要更醒目應該換更粗的字重或放大字級；在設計軟體裡縮放時按住 Shift 保持比例。',
    media: { image: Q + 'layout-stretched.svg' },
  },
  {
    id: 'seed-layout-orphan', type: 'layout', author: AUTHOR,
    prompt: '這段內文最主要的問題是？', options: ['最後一行只剩一個字', '對齊', '字體用太多種', '沒有錯誤'], answer: 0,
    explanation: '段落最後一行只剩「解。」一個字，形成孤字，讀起來斷裂、版面也像缺了一角。可以微調欄寬、字距，或改寫句子讓最後一行至少有幾個字。',
    media: { image: Q + 'layout-orphan.svg' },
  },
  {
    id: 'seed-layout-contrast', type: 'layout', author: AUTHOR,
    prompt: '這張公告最主要的問題是？', options: ['文字與背景對比不足', '間距', '對齊', '沒有錯誤'], answer: 0,
    explanation: '淺灰字放在米白底上，對比太低，在投影或陽光下幾乎看不見。內文和背景的對比度至少要 4.5:1，重要資訊更不能用淡色。',
    media: { image: Q + 'layout-low-contrast.svg' },
  },
  {
    id: 'seed-layout-proximity', type: 'layout', author: AUTHOR,
    prompt: '這個版面最主要的問題是？', options: LAYOUT, answer: 1,
    explanation: '圖說和上下兩張圖的距離差不多，讀者分不出「圖一」是在說上面還是下面那張。相關的東西要靠近、不相關的要拉開，這就是「親密性」原則。',
    media: { image: Q + 'layout-proximity.svg' },
  },
  {
    id: 'seed-layout-good', type: 'layout', author: AUTHOR,
    prompt: '這個版面最主要的問題是？', options: LAYOUT, answer: 3,
    explanation: '這張沒有明顯錯誤：所有元素對齊同一條左邊線，標題、副標、內文大小層次分明，段落之間的距離一致，紅色只用在一個小裝飾上。不是每一張都有錯，看不出問題時要敢選「沒有錯誤」。',
    media: { image: Q + 'layout-good.svg' },
  },

  // ── 比較優劣（正確答案 A、B 交錯） ──
  {
    id: 'seed-compare-card', type: 'compare', author: AUTHOR,
    prompt: '哪一張名片的設計比較好？', options: ['A', 'B'], answer: 1,
    explanation: 'B 留出足夠的邊界，資訊靠左對齊並分成名字與聯絡方式兩組。A 全部置中、貼著上緣，資訊量相同卻顯得擁擠。',
    media: { image_a: Q + 'compare-card-a.svg', image_b: Q + 'compare-card-b.svg' },
  },
  {
    id: 'seed-compare-leading', type: 'compare', author: AUTHOR,
    prompt: '哪一段內文比較好讀？', options: ['A', 'B'], answer: 0,
    explanation: 'A 的行距約為字高的兩倍，眼睛換行時不容易跳錯行。B 的行距太小，行與行幾乎黏在一起。',
    media: { image_a: Q + 'compare-leading-b.svg', image_b: Q + 'compare-leading-a.svg' },
  },
  {
    id: 'seed-compare-align', type: 'compare', author: AUTHOR,
    prompt: '哪一段長文的對齊方式比較好讀？', options: ['A', 'B'], answer: 0,
    explanation: 'A 靠左對齊，每一行都從同一個位置開始，眼睛換行時很好找。B 整段置中，每行起點都不一樣，讀長文很累。置中只適合標題或兩三行的短句。',
    media: { image_a: Q + 'compare-align-a.svg', image_b: Q + 'compare-align-b.svg' },
  },
  {
    id: 'seed-compare-buttons', type: 'compare', author: AUTHOR,
    prompt: '哪一個對話框的按鈕設計比較好？', options: ['A', 'B'], answer: 0,
    explanation: 'A 只把真正要執行的「刪除」做成實心紅色，「取消」用外框，主次一眼就分得出來。B 兩個按鈕長得一樣，使用者得停下來讀字，還容易按錯。',
    media: { image_a: Q + 'compare-buttons-a.svg', image_b: Q + 'compare-buttons-b.svg' },
  },
  {
    id: 'seed-compare-grid', type: 'compare', author: AUTHOR,
    prompt: '哪一組圖片排列比較整齊？', options: ['A', 'B'], answer: 1,
    explanation: 'B 的圖片之間距離完全一致，左右邊緣也對齊。A 每一格的間距都不一樣，兩排的右邊緣也沒對齊，看起來像隨手拖拉。網格排列時，間距要統一。',
    media: { image_a: Q + 'compare-grid-a.svg', image_b: Q + 'compare-grid-b.svg' },
  },
]

export const typeLabels = { font: '判斷字體', layout: '找出錯誤', compare: '比較優劣' }
