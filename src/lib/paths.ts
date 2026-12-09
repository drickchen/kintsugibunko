/** 各語言頁面共用的 getStaticPaths */
import { PREFIXED_LANGS, type Lang } from '../i18n';
import { getBooks } from './books';

/** /en/、/ja/、/ko/ 底下的固定頁面（首頁、404、感謝頁） */
export const langPaths = () => PREFIXED_LANGS.map((lang) => ({ params: { lang } }));

/** 每個語言、每本書各一頁 */
export async function bookPaths(langs: readonly Lang[] = PREFIXED_LANGS) {
  const perLang = await Promise.all(
    langs.map(async (lang) => {
      const books = await getBooks(lang);
      return books.map((book) => ({
        params: { lang, slug: book.id },
        props: { book, others: books.filter((b) => b.id !== book.id) },
      }));
    }),
  );
  return perLang.flat();
}
