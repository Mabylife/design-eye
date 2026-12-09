# 設計眼力比一比

自然與人工智慧導論期末專題，A 班第 14 組。限時判斷字體、找出版面錯誤、比較設計優劣的互動測驗。

視覺規範見 [DESIGN.md](DESIGN.md)。

## 本機開發

```bash
npm install
cp .env.example .env.local   # 填入 Supabase URL 與 anon key
npm run dev
```

沒有 `.env.local` 也能跑，會使用範例題，但所有變更都不會保存。

## Supabase

在 Supabase 專案的 SQL Editor 執行 `supabase/schema.sql`，會建立 `questions`、`scores` 兩張表、RLS 規則，並開啟 Realtime。接著執行 `supabase/seed.sql` 匯入初版題庫 20 題（內容與 `src/data/seed-questions.js` 相同）。

## 部署（Vercel）

匯入 GitHub repo，Framework 選 Vite，在 Environment Variables 填 `VITE_SUPABASE_URL` 與 `VITE_SUPABASE_ANON_KEY`。`vercel.json` 已處理前端路由。

## 頁面

| 路徑 | 內容 |
|---|---|
| `/` | 首頁 |
| `/play` | 作答 |
| `/board` | 排行榜 |
| `/stage` | 投影用：QR code 加即時排行 |
| `/admin` | 題庫管理（新增、編輯、刪除） |
