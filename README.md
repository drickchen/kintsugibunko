# 金繕文庫 Kintsugi Bunko 官網

Astro 純靜態網站，push 到 `main` 後由 Netlify 自動部署。

## 在本機預覽

```bash
npm install
npm run dev
```

打開 http://localhost:4321 。要看正式輸出的結果，用 `npm run build` 之後再 `npm run preview`。

## 新增一本書

1. 把封面圖放進 `src/assets/covers/`，例如 `newbook.jpg`（比例約 631 × 891，寬度最好有 1200px 以上，放大才清楚）。
2. 複製 `src/content/books/lowvalley.md`，改名為網址要用的名稱，例如 `newbook.md`，網址就會是 `/books/newbook/`。
3. 修改 frontmatter：`no` 填下一個編號（例如 `"003"`），`cover` 改成 `../../assets/covers/newbook.jpg`，其他欄位照著填，沒有的欄位直接刪掉。介紹文字寫在 `---` 下方的正文，一段一行，段落之間空一行。

4. 用 `theme` 決定這本書在網站上的樣子：
   - `background`：底色色碼，記得加引號，例如 `"#007070"`。
   - `text`：底色深就填 `light`（淺色字），底色淺就填 `dark`（深色字）。
   - `cover`：`object` 把封面當成一本實體書擺出來；`bleed` 讓封面融進底色、佔滿半個畫面，適合底色單純的插畫封面，這時 `background` 要填封面圖本身的底色。
   - `object` 的封面如果是實體書照片，請先去背存成 `.webp` 或 `.png`，圓角和影子才會貼著書形。

5. 下面這些欄位都可以省略，有填才會出現在單書頁，寫法參考 `lowvalley.md`：
   - `toc` 每一輯底下的 `essays`：篇名清單。
   - `excerpt`：章節試閱，段落之間空一行，可以附一張圖（放在 `src/assets/books/`）。
   - `praise` 名家推薦、`reviews` 讀者書評：`by` 是署名，`text` 是內容，書評可加 `href` 連到原文。
   - `author_bio`：作者介紹，一行一句，可附照片。
   - `buy.trade`：書店進貨的聯絡窗口。
   - 試閱、推薦、書評只出現在中文頁，有譯文檔的語言不會顯示。

首頁會自動多一個區塊，其他書頁的「也在書架上」與分享預覽圖也會自動更新。

## 語言（中文、英文、日文、韓文）

中文是預設語言，網址不變；其他語言在 `/en/`、`/ja/`、`/ko/` 底下，每一頁右上角與頁尾都可以切換，切換後會留在同一頁。

- 介面上的固定文字（選單、按鈕、「關於」、電子報、404、感謝頁）：`src/i18n/index.ts`，每個語言一組，改字直接改這裡。中文的「關於」與電子報文案仍在 `src/site.config.ts`。
- 書的譯文：`src/content/translations/<語言>/<書的檔名>.md`，例如 `src/content/translations/ja/y2kdict.md`。frontmatter 只寫要翻譯的欄位（書名、類別、一句話推薦、裝幀、目次、購買按鈕文字等），價格、ISBN、連結、封面都自動沿用中文原檔，正文寫譯文。
- 新增一本書時，譯文可以晚點補：還沒有譯文檔的語言會先顯示中文內容，不會壞掉。補的時候複製現有的譯文檔來改最快。
- 外語頁面會在譯名下方顯示中文原書名，「書籍資料」也會多一列「語言：繁體中文」，讓讀者知道書本身是中文書。
- 要再加一種語言：在 `src/i18n/index.ts` 的 `LANGS`、`LOCALES`、`UI` 各加一組，`astro.config.mjs` 的 sitemap 語言清單與 `netlify.toml` 的 404 轉址各加一筆，再放譯文檔。

## 更換首頁主視覺的書

把新書的 `featured` 改成 `true`，舊書改成 `false`，並在新書補上 `feature` 欄位（`blurb` 介紹段落、`meta` 規格小字）。

## 常改的設定

`src/site.config.ts`：網站名稱、英文名、聯絡信箱、關於文字、電子報文案、頁尾社群連結、備用網域。

共用的顏色與字體在 `src/styles/tokens.css`，每本書的底色在該書 Markdown 的 `theme`。

## 電子報

表單使用 Netlify Forms，第一次部署後在 Netlify 後台的 Forms 頁面可以看到 `newsletter` 表單與收到的信箱。

## SEO

全部自動產生，新增書籍時只要把 frontmatter 的 `description`（搜尋結果下方那段說明，建議 60 至 100 字）和 `book_format`（`Hardcover` 精裝或 `Paperback` 平裝）填好。

- 每頁都有 title、description、canonical 網址、Open Graph 與 Twitter 分享卡片。
- 單書頁的分享預覽圖由 `src/pages/og/[slug].jpg.ts` 在建置時用封面自動合成（1200 × 630）。
- 結構化資料（JSON-LD）在 `src/lib/seo.ts`：首頁是出版社與書目，單書頁是書籍（含 ISBN、定價、作者）與麵包屑。
- `sitemap-index.xml` 與 `robots.txt` 自動產生，感謝頁與 404 不列入、也不給搜尋引擎索引。

### 上線後要做一次的事

1. 到 Google Search Console 新增資源，選「網址前置字元」，填網站網址。
2. 驗證方式選「HTML 標記」，把 `content="..."` 裡的那串字貼到 `src/site.config.ts` 的 `googleSiteVerification`，部署後按驗證。
3. 驗證成功後，在「Sitemap」頁面提交 `sitemap-index.xml`。

換成正式網域時，記得重新提交一次。
