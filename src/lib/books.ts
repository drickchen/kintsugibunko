import { getCollection, type CollectionEntry } from 'astro:content';
import { DEFAULT_LANG, localizePath, useT, type Lang } from '../i18n';
import { SITE } from '../site.config';

type BookEntry = CollectionEntry<'books'>;
type TranslationEntry = CollectionEntry<'translations'>;

/**
 * 一本書在某個語言下的樣子：data 已經把譯文蓋在中文資料上，
 * 元件直接讀 book.data 就好，不必管語言。
 */
export type Book = Omit<BookEntry, 'data'> & {
  data: BookEntry['data'];
  lang: Lang;
  /** 外語頁面上顯示的中文原書名；中文頁面或沒有譯名時是 undefined */
  originalTitle?: string;
  /** 正文要 render 的那一份（有譯文就用譯文） */
  content: BookEntry | TranslationEntry;
};

function localize(book: BookEntry, lang: Lang, tr?: TranslationEntry): Book {
  if (!tr) return { ...book, lang, content: book };

  const base = book.data;
  const { buy: trBuy, author_bio: trBio, ...fields } = tr.data;
  const translated = Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined));

  const buy: BookEntry['data']['buy'] = {
    ...base.buy,
    note: trBuy?.note ?? base.buy.note,
    links: base.buy.links.map((l, i) => ({ ...l, label: trBuy?.links?.[i] ?? l.label })),
    ebooks:
      base.buy.ebooks &&
      Object.fromEntries(
        Object.entries(base.buy.ebooks).map(([name, href]) => [trBuy?.ebooks?.[name] ?? name, href]),
      ),
    crowdfunding: base.buy.crowdfunding && { ...base.buy.crowdfunding, ...trBuy?.crowdfunding },
    trade: base.buy.trade && { ...base.buy.trade, ...trBuy?.trade },
  };

  return {
    ...book,
    data: {
      ...base,
      ...translated,
      buy,
      author_bio: base.author_bio && { ...base.author_bio, ...trBio },
      // 這三項是中文原文，不放進外語頁面
      excerpt: undefined,
      praise: [],
      reviews: [],
    },
    lang,
    originalTitle: tr.data.title && tr.data.title !== base.title ? base.title : undefined,
    content: tr.body?.trim() ? tr : book,
  };
}

/** 依編號由新到舊 */
export async function getBooks(lang: Lang = DEFAULT_LANG): Promise<Book[]> {
  const books = await getCollection('books');
  const translations =
    lang === DEFAULT_LANG ? [] : await getCollection('translations', (t) => t.id.startsWith(`${lang}/`));
  return books
    .sort((a, b) => Number(b.data.no) - Number(a.data.no))
    .map((book) =>
      localize(
        book,
        lang,
        translations.find((t) => t.id === `${lang}/${book.id}`),
      ),
    );
}

/** 首頁主視覺：featured: true 的書；有多本時取編號最新的，都沒有就取最新一本 */
export function getFeatured(books: Book[]): Book {
  return books.find((b) => b.data.featured) ?? books[0];
}

/** 書的底色與文字色，放在 style 上給 .themed 使用 */
export function themeStyle(book: Book): string {
  const { background, text } = book.data.theme;
  return `--bg:${background};--fg:var(--color-${text === 'light' ? 'page' : 'ink'})`;
}

export const bookUrl = (book: Book) => localizePath(`/books/${book.id}/`, book.lang);

/** 「2026-10」→「2026 年 10 月」（英文是 October 2026），「2024」→「2024」 */
export function dateLabel(published: string, lang: Lang = DEFAULT_LANG, opts: { yearSuffix?: boolean } = {}): string {
  const [y, m] = published.split('-');
  return useT(lang).date(y, m ? Number(m) : undefined, opts);
}

export const year = (published: string) => published.split('-')[0];

/** 「消化餅 編」或「消化餅 著」 */
export function byline(book: Book): string {
  const { editor, author } = book.data;
  const t = useT(book.lang);
  if (editor) return t.editedBy(editor);
  if (author) return t.writtenBy(author);
  return '';
}

export type SpecRow = { label: string; value: string; href?: string };

export function specRows(book: Book): SpecRow[] {
  const d = book.data;
  const t = useT(book.lang);
  const s = t.spec;
  // 出版社就是本社時，用該語言的社名
  const publisher = d.publisher === SITE.name ? t.siteName : d.publisher;
  const rows: (SpecRow | false | undefined)[] = [
    d.author && { label: s.author, value: d.author },
    d.editor && { label: s.editor, value: d.editor },
    {
      label: s.published,
      value: s.publishedValue(publisher, dateLabel(d.published, book.lang, { yearSuffix: true }), d.edition),
    },
    { label: s.category, value: d.category },
    // 書本身是中文書，外語頁面要講清楚
    book.lang !== DEFAULT_LANG && { label: s.language, value: s.languageValue },
    d.binding && { label: s.binding, value: d.binding },
    d.size && { label: s.size, value: d.size },
    d.pages && { label: s.pages, value: s.pagesValue(d.pages) },
    d.entries && { label: s.entries, value: d.entries },
    d.cover_design && { label: s.coverDesign, value: d.cover_design, href: d.cover_design_url },
    { label: s.price, value: s.priceValue(d.price, d.ebook_price) },
    d.isbn && { label: 'ISBN', value: d.isbn },
    d.eisbn && { label: 'EISBN', value: d.eisbn },
    d.social?.threads && {
      label: s.account,
      value: `Threads @${d.social.threads.split('@').pop()}`,
      href: d.social.threads,
    },
  ];
  return rows.filter((r): r is SpecRow => Boolean(r));
}
