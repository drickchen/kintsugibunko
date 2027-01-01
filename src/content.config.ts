import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** 目次項目：寫成字串會自動編號（一、二、三⋯⋯），也可以自己指定 label 與說明 */
const tocItem = z.union([
  z.string(),
  z.object({
    label: z.string().optional(),
    title: z.string(),
    desc: z.string().optional(),
    /** 這一輯收錄的篇名 */
    essays: z.array(z.string()).optional(),
  }),
]);

const books = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/books' }),
  schema: ({ image }) =>
    z.object({
      no: z.string(), // 三位數編號，例如 "003"
      title: z.string(),
      category: z.string(),
      author: z.string().optional(), // 著
      editor: z.string().optional(), // 編
      publisher: z.string().default('金繕文庫'),
      published: z.union([z.string(), z.number()]).transform(String), // "2026-10" 或 "2024"
      edition: z.string().optional(), // 例如「初版」，接在出版日期後面
      featured: z.boolean().default(false),

      hook: z.string(), // 一句話推薦
      shelf_line: z.string(), // 書目卡片上的一句話
      description: z.string().optional(), // 搜尋引擎與分享用的描述，沒填就用 hook

      cover: image(),
      cover_alt: z.string(),

      /** 這本書在網站上的樣子：首頁區塊、單書頁上半部、分享預覽圖都用這組設定 */
      theme: z
        .object({
          /** 底色。cover 用 bleed 時，請填封面圖本身的底色 */
          background: z.string().regex(/^#[0-9a-fA-F]{6}$/),
          /** 底色上的文字：light 淺色字、dark 深色字 */
          text: z.enum(['light', 'dark']),
          /** object：封面當成一本實體書擺出來；bleed：封面融進底色，佔滿半個畫面 */
          cover: z.enum(['object', 'bleed']),
        })
        .default({ background: '#f2eee5', text: 'dark', cover: 'object' }),

      binding: z.string().optional(),
      /** 給搜尋引擎的裝幀類型：Hardcover 精裝、Paperback 平裝 */
      book_format: z.enum(['Hardcover', 'Paperback']).optional(),
      size: z.string().optional(),
      pages: z.number().optional(),
      entries: z.string().optional(),
      cover_design: z.string().optional(),
      cover_design_url: z.string().url().optional(),
      price: z.number(),
      ebook_price: z.number().optional(),
      isbn: z.string().optional(),
      eisbn: z.string().optional(),
      social: z
        .object({ threads: z.string().url().optional() })
        .optional(),

      /** 首頁主視覺用的文字，只有 featured 的書需要 */
      feature: z
        .object({
          blurb: z.string(),
          meta: z.string(),
        })
        .optional(),

      /** 目次：附錄、圖版、分輯等 */
      toc: z
        .array(z.object({ heading: z.string(), items: z.array(tocItem) }))
        .default([]),

      /** 作者介紹：一行一句，照片可省略 */
      author_bio: z
        .object({
          lines: z.array(z.string()),
          photo: image().optional(),
          photo_alt: z.string().optional(),
        })
        .optional(),

      /** 章節試閱：text 段落之間空一行 */
      excerpt: z
        .object({
          title: z.string(),
          text: z.string(),
          image: image().optional(),
          image_alt: z.string().optional(),
        })
        .optional(),

      /** 名家推薦 */
      praise: z.array(z.object({ by: z.string(), text: z.string() })).default([]),

      /** 讀者書評，href 是原文連結 */
      reviews: z
        .array(z.object({ by: z.string(), text: z.string(), href: z.string().url().optional() }))
        .default([]),

      buy: z.object({
        note: z.string().optional(),
        links: z
          .array(
            z.object({
              label: z.string(),
              href: z.string().url(),
              style: z.enum(['primary', 'secondary']).default('primary'),
            }),
          )
          .default([]),
        ebooks: z.record(z.string(), z.string().url()).optional(),
        crowdfunding: z
          .object({ note: z.string(), href: z.string().url(), label: z.string() })
          .optional(),
        /** 書店進貨的聯絡窗口 */
        trade: z
          .object({ note: z.string(), href: z.string().url(), label: z.string() })
          .optional(),
      }),
    }),
});

/**
 * 書籍的外語譯文：src/content/translations/<語言>/<書的檔名>.md。
 * 只需要寫要翻譯的欄位，沒寫的欄位（價格、ISBN、連結等）沿用中文原檔；
 * 整個檔案都沒有的話，該語言的頁面會直接顯示中文內容。
 * 章節試閱、名家推薦、讀者書評只出現在中文頁，有譯文檔的語言不會顯示。
 */
const translations = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/translations' }),
  schema: z.object({
    title: z.string().optional(),
    category: z.string().optional(),
    author: z.string().optional(),
    editor: z.string().optional(),
    edition: z.string().optional(),
    hook: z.string().optional(),
    shelf_line: z.string().optional(),
    description: z.string().optional(),
    cover_alt: z.string().optional(),
    binding: z.string().optional(),
    size: z.string().optional(),
    entries: z.string().optional(),
    feature: z
      .object({ blurb: z.string(), meta: z.string() })
      .optional(),
    toc: z.array(z.object({ heading: z.string(), items: z.array(tocItem) })).optional(),
    author_bio: z.object({ lines: z.array(z.string()), photo_alt: z.string().optional() }).optional(),
    buy: z
      .object({
        note: z.string().optional(),
        /** 購買按鈕的文字，順序與中文原檔的 buy.links 相同 */
        links: z.array(z.string()).optional(),
        /** 電子書通路的譯名：中文原檔的名稱 → 這個語言的名稱，沒列到的維持原名 */
        ebooks: z.record(z.string(), z.string()).optional(),
        crowdfunding: z.object({ note: z.string(), label: z.string() }).optional(),
        trade: z.object({ note: z.string(), label: z.string() }).optional(),
      })
      .optional(),
  }),
});

export const collections = { books, translations };
