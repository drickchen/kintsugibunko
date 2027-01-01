/**
 * 多語系：語言清單、網址規則，以及介面上所有固定文字的翻譯。
 * 中文是預設語言，網址不加前綴；其他語言放在 /en/、/ja/、/ko/ 底下。
 * 書籍內容的譯文不在這裡，在 src/content/translations/。
 */

import { SITE } from '../site.config';

export const LANGS = ['zh', 'en', 'ja', 'ko'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'zh';
/** 需要網址前綴的語言 */
export const PREFIXED_LANGS = LANGS.filter((l) => l !== DEFAULT_LANG);

export const LOCALES: Record<Lang, { label: string; htmlLang: string; ogLocale: string; /** 書名、推薦語與目次可以直排 */ vertical: boolean }> = {
  zh: { label: '中文', htmlLang: 'zh-Hant-TW', ogLocale: 'zh_TW', vertical: true },
  en: { label: 'English', htmlLang: 'en', ogLocale: 'en_US', vertical: false },
  ja: { label: '日本語', htmlLang: 'ja', ogLocale: 'ja_JP', vertical: true },
  ko: { label: '한국어', htmlLang: 'ko', ogLocale: 'ko_KR', vertical: false },
};

const isPrefixed = (s: string): s is Lang => (PREFIXED_LANGS as readonly string[]).includes(s);

/** 從網址判斷目前語言：/en/books/… → en，其餘都是中文 */
export function getLang(url: URL | string): Lang {
  const pathname = typeof url === 'string' ? url : url.pathname;
  const first = pathname.split('/')[1] ?? '';
  return isPrefixed(first) ? first : DEFAULT_LANG;
}

/** 去掉語言前綴：/en/books/y2kdict/ → /books/y2kdict/ */
export function stripLang(pathname: string): string {
  const lang = getLang(pathname);
  if (lang === DEFAULT_LANG) return pathname;
  return pathname.slice(lang.length + 1) || '/';
}

/** 把站內路徑換成指定語言的版本：('/books/y2kdict/', 'ja') → /ja/books/y2kdict/ */
export function localizePath(path: string, lang: Lang): string {
  if (lang === DEFAULT_LANG || !path.startsWith('/')) return path;
  return `/${lang}${path}`;
}

type Dict = {
  /** 並列資訊之間的分隔符號 */
  sep: string;
  /** 網頁標題裡，頁名與站名之間的分隔符號 */
  titleSep: string;
  /** 內文裡提到出版社時用的名稱 */
  siteName: string;
  about: string;
  skip: string;
  navMain: string;
  navLang: string;
  navSocial: string;
  books: string;
  aboutTitle: string;
  /** 選單上的「關於」，標題太長、手機放不下時才需要另外給短的 */
  navAbout?: string;
  newsletter: string;
  newsletterLead: string;
  honeypot: string;
  email: string;
  subscribe: string;
  more: string;
  orderIndie: string;
  nextBook: string;
  coverOf: (title: string) => string;
  buy: string;
  ebook: string;
  specs: string;
  aboutAuthor: string;
  excerpt: string;
  praise: string;
  reviews: string;
  also: string;
  home: string;
  notFoundTitle: string;
  notFoundHeading: string;
  notFoundText: string;
  thanksTitle: string;
  thanksDescription: string;
  thanksHeading: string;
  /** 感謝頁內文，分成「You've got mail」前後兩段 */
  thanksBefore: string;
  thanksAfter: string;
  date: (year: string, month?: number, opts?: { yearSuffix?: boolean }) => string;
  editedBy: (name: string) => string;
  writtenBy: (name: string) => string;
  /** 目次自動編號 */
  numeral: (n: number) => string;
  spec: {
    author: string;
    editor: string;
    published: string;
    category: string;
    language: string;
    /** 非中文頁面才會顯示的「語言」一列 */
    languageValue: string;
    binding: string;
    size: string;
    pages: string;
    entries: string;
    coverDesign: string;
    price: string;
    account: string;
    publishedValue: (publisher: string, date: string, edition?: string) => string;
    pagesValue: (n: number) => string;
    priceValue: (price: number, ebook?: number) => string;
  };
};

const CJK_NUMERALS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

/** 1 →「一」，11 →「十一」，20 →「二十」 */
export function toChineseNumeral(n: number): string {
  if (n <= 10) return CJK_NUMERALS[n];
  if (n < 20) return `十${CJK_NUMERALS[n - 10]}`;
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return `${CJK_NUMERALS[tens]}十${CJK_NUMERALS[ones]}`;
}

const EN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const UI: Record<Lang, Dict> = {
  zh: {
    sep: '．',
    titleSep: '｜',
    // 中文的站名、「關於」與電子報文案在 src/site.config.ts
    siteName: SITE.name,
    about: SITE.about,
    skip: '跳到主要內容',
    navMain: '主選單',
    navLang: '語言',
    navSocial: '社群連結',
    books: '書目',
    aboutTitle: '關於',
    newsletter: SITE.newsletter.title,
    newsletterLead: SITE.newsletter.lead,
    honeypot: '請勿填寫這一欄',
    email: '電子信箱',
    subscribe: '訂閱',
    more: '了解更多',
    orderIndie: '到獨立書店訂購',
    nextBook: '下一本，還在裂開中。',
    coverOf: (title) => `${title}書封`,
    buy: '哪裡買',
    ebook: '電子書',
    specs: '書籍資料',
    aboutAuthor: '作者介紹',
    excerpt: '章節試閱',
    praise: '名家推薦',
    reviews: '書評分享',
    also: '也在書架上',
    home: '回首頁',
    notFoundTitle: '這一頁不見了',
    notFoundHeading: '這一頁不見了。',
    notFoundText: '可能正在送修，描金需要一點時間。先回首頁，看看其他書吧。',
    thanksTitle: '訂閱成功',
    thanksDescription: '電子報訂閱成功。',
    thanksHeading: '收到了，謝謝你。',
    thanksBefore: '信不常寄，所以每一封都值得等。哪天它出現在收件匣，希望你會想起撥接年代那一聲「',
    thanksAfter: '」，心跳漏了半拍的那一瞬間。',
    date: (y, m, { yearSuffix = false } = {}) => (m ? `${y} 年 ${m} 月` : yearSuffix ? `${y} 年` : y),
    editedBy: (name) => `${name} 編`,
    writtenBy: (name) => `${name} 著`,
    numeral: toChineseNumeral,
    spec: {
      author: '作者',
      editor: '編者',
      published: '出版',
      category: '類別',
      language: '語言',
      languageValue: '繁體中文',
      binding: '裝幀',
      size: '尺寸',
      pages: '頁數',
      entries: '收錄',
      coverDesign: '封面設計',
      price: '定價',
      account: '官方帳號',
      publishedValue: (publisher, date, edition) => `${publisher}，${date}${edition ?? ''}`,
      pagesValue: (n) => `${n} 頁`,
      priceValue: (price, ebook) =>
        ebook ? `紙本 新台幣 ${price} 元．電子書 ${ebook} 元` : `新台幣 ${price} 元`,
    },
  },

  en: {
    sep: ' · ',
    titleSep: ' | ',
    siteName: 'Kintsugi Bunko',
    about:
      'Kintsugi Bunko is a one-person independent publishing imprint based in Taipei, Taiwan, founded by the writer and editor Ian Chen (消化餅) to turn oddly shaped ideas into print. Named after the Japanese art of mending broken pottery with gold, the imprint finds beauty in the cracks, oddities and overlooked corners of everyday life.',
    skip: 'Skip to main content',
    navMain: 'Main menu',
    navLang: 'Language',
    navSocial: 'Social links',
    books: 'Books',
    aboutTitle: 'About',
    newsletter: 'Newsletter',
    newsletterLead: 'News of new books and events, written in Chinese and sent only once in a while.',
    honeypot: 'Leave this field empty',
    email: 'Email',
    subscribe: 'Subscribe',
    more: 'Learn more',
    orderIndie: 'Order from an indie bookshop',
    nextBook: 'The next one is still cracking.',
    coverOf: (title) => `Cover of ${title}`,
    buy: 'Where to buy',
    ebook: 'E-book',
    specs: 'Book details',
    aboutAuthor: 'About the author',
    excerpt: 'An excerpt',
    praise: 'Praise',
    reviews: 'Reader reviews',
    also: 'Also on the shelf',
    home: 'Back to home',
    notFoundTitle: 'This page has gone missing',
    notFoundHeading: 'This page has gone missing.',
    notFoundText:
      'It may be out for repair; mending with gold takes a little time. Head back to the home page and have a look at the other books.',
    thanksTitle: 'Subscribed',
    thanksDescription: 'You are now subscribed to the newsletter.',
    thanksHeading: 'Got it. Thank you.',
    thanksBefore:
      'The letters don’t come often, so each one is worth the wait. When one does land in your inbox, I hope it brings back that dial-up-era voice saying “',
    thanksAfter: ',” and the half-beat your heart skipped.',
    date: (y, m) => (m ? `${EN_MONTHS[m - 1]} ${y}` : y),
    editedBy: (name) => `Edited by ${name}`,
    writtenBy: (name) => `By ${name}`,
    numeral: String,
    spec: {
      author: 'Author',
      editor: 'Editor',
      published: 'Published',
      category: 'Category',
      language: 'Language',
      languageValue: 'Traditional Chinese',
      binding: 'Binding',
      size: 'Size',
      pages: 'Pages',
      entries: 'Contents',
      coverDesign: 'Cover design',
      price: 'Price',
      account: 'Official account',
      publishedValue: (publisher, date, edition) => `${publisher}, ${date}${edition ? ` (${edition})` : ''}`,
      pagesValue: (n) => `${n} pages`,
      priceValue: (price, ebook) => (ebook ? `Print NT$${price} · E-book NT$${ebook}` : `NT$${price}`),
    },
  },

  ja: {
    sep: '・',
    titleSep: '｜',
    siteName: '金繕文庫',
    about:
      '金繕文庫は、台北にあるひとり出版社です。代表の消化餅が、いびつな思いつきを本というかたちに刷り上げるための場所で、金継ぎにちなんだ名のとおり、あらゆるものの中にある、歪んでいながらもじっくり眺める価値のある不思議な美しさを、言葉で描き出そうとしています。',
    skip: 'メインコンテンツへ移動',
    navMain: 'メインメニュー',
    navLang: '言語',
    navSocial: 'SNS',
    books: '刊行書目',
    aboutTitle: '金繕文庫について',
    navAbout: '紹介',
    newsletter: 'ニュースレター',
    newsletterLead: '新刊とイベントのお知らせを、たまにお届けします（中国語でお送りします）。',
    honeypot: 'この欄には入力しないでください',
    email: 'メールアドレス',
    subscribe: '登録する',
    more: '詳しく見る',
    orderIndie: '独立書店で注文する',
    nextBook: '次の一冊は、ただいまひび割れ中。',
    coverOf: (title) => `『${title}』の書影`,
    buy: '購入先',
    ebook: '電子書籍',
    specs: '書誌情報',
    aboutAuthor: '著者紹介',
    excerpt: '試し読み',
    praise: '推薦の言葉',
    reviews: '読者の声',
    also: '本棚にはこちらも',
    home: 'トップページへ',
    notFoundTitle: 'このページは見つかりません',
    notFoundHeading: 'このページは見つかりません。',
    notFoundText:
      '修理に出しているのかもしれません。金継ぎには少し時間がかかります。ひとまずトップページで、ほかの本をご覧ください。',
    thanksTitle: '登録完了',
    thanksDescription: 'ニュースレターの登録が完了しました。',
    thanksHeading: '受け取りました。ありがとうございます。',
    thanksBefore:
      'めったに届かないぶん、一通一通が待つに値する手紙です。いつか受信トレイに現れたとき、ダイヤルアップ時代のあの「',
    thanksAfter: '」の声と、心臓が半拍とんだあの一瞬を思い出してもらえたら嬉しいです。',
    date: (y, m, { yearSuffix = false } = {}) => (m ? `${y}年${m}月` : yearSuffix ? `${y}年` : y),
    editedBy: (name) => `${name} 編`,
    writtenBy: (name) => `${name} 著`,
    numeral: toChineseNumeral,
    spec: {
      author: '著者',
      editor: '編者',
      published: '出版',
      category: 'ジャンル',
      language: '言語',
      languageValue: '繁体字中国語',
      binding: '装丁',
      size: 'サイズ',
      pages: 'ページ数',
      entries: '収録',
      coverDesign: 'カバーデザイン',
      price: '定価',
      account: '公式アカウント',
      publishedValue: (publisher, date, edition) => `${publisher}、${date}${edition ?? ''}`,
      pagesValue: (n) => `${n}ページ`,
      priceValue: (price, ebook) => (ebook ? `紙の本 NT$${price}・電子書籍 NT$${ebook}` : `NT$${price}`),
    },
  },

  ko: {
    sep: ' · ',
    titleSep: ' | ',
    siteName: 'Kintsugi Bunko',
    about:
      'Kintsugi Bunko(金繕文庫)는 타이베이의 1인 독립출판사입니다. ‘다이제스티브 비스킷’이라는 뜻의 필명을 쓰는 대표 消化餅이 기묘하게 생긴 생각들을 출판물로 찍어 내는 곳으로, 깨진 그릇을 금으로 이어 붙이는 ‘킨츠기’에서 이름을 따와, 세상 모든 것 속의 비뚤지만 찬찬히 들여다볼 만한 기이한 아름다움을 글로 그려 내고자 합니다.',
    skip: '본문으로 건너뛰기',
    navMain: '주 메뉴',
    navLang: '언어',
    navSocial: '소셜 링크',
    books: '도서 목록',
    aboutTitle: '소개',
    newsletter: '뉴스레터',
    newsletterLead: '신간과 행사 소식을 가끔 보내 드립니다(중국어로 발송됩니다).',
    honeypot: '이 칸은 비워 두세요',
    email: '이메일',
    subscribe: '구독',
    more: '자세히 보기',
    orderIndie: '독립서점에서 주문하기',
    nextBook: '다음 책은 아직 금이 가는 중입니다.',
    coverOf: (title) => `《${title}》 표지`,
    buy: '구입처',
    ebook: '전자책',
    specs: '도서 정보',
    aboutAuthor: '저자 소개',
    excerpt: '미리 읽기',
    praise: '추천사',
    reviews: '독자 서평',
    also: '서가의 다른 책',
    home: '홈으로',
    notFoundTitle: '이 페이지가 사라졌습니다',
    notFoundHeading: '이 페이지가 사라졌습니다.',
    notFoundText:
      '수리를 맡긴 모양입니다. 금으로 이어 붙이는 데는 시간이 조금 걸립니다. 우선 홈으로 돌아가 다른 책을 둘러보세요.',
    thanksTitle: '구독 완료',
    thanksDescription: '뉴스레터 구독이 완료되었습니다.',
    thanksHeading: '잘 받았습니다. 고맙습니다.',
    thanksBefore:
      '자주 보내지 않는 만큼, 한 통 한 통이 기다릴 만한 편지입니다. 언젠가 받은편지함에 도착하면, 전화 접속 시절의 그 “',
    thanksAfter: '” 소리와 심장이 반 박자 건너뛰던 그 순간이 떠오르기를 바랍니다.',
    date: (y, m, { yearSuffix = false } = {}) => (m ? `${y}년 ${m}월` : yearSuffix ? `${y}년` : y),
    editedBy: (name) => `${name} 엮음`,
    writtenBy: (name) => `${name} 지음`,
    numeral: String,
    spec: {
      author: '저자',
      editor: '엮은이',
      published: '출판',
      category: '분류',
      language: '언어',
      languageValue: '중국어 번체',
      binding: '장정',
      size: '크기',
      pages: '쪽수',
      entries: '수록',
      coverDesign: '표지 디자인',
      price: '정가',
      account: '공식 계정',
      publishedValue: (publisher, date, edition) => `${publisher}, ${date}${edition ? ` ${edition}` : ''}`,
      pagesValue: (n) => `${n}쪽`,
      priceValue: (price, ebook) => (ebook ? `종이책 NT$${price} · 전자책 NT$${ebook}` : `NT$${price}`),
    },
  },
};

export const useT = (lang: Lang) => UI[lang];
