/**
 * 每本書的分享預覽圖（1200 × 630）：用書自己的底色，封面置中，建置時自動產生。
 * 新增書籍不需要另外做圖。
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { getBooks, type Book } from '../../lib/books';

const W = 1200;
const H = 630;
const COVER_H = 520;

export const getStaticPaths = (async () => {
  const books = await getBooks();
  return books.map((book) => ({ params: { slug: book.id }, props: { book } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { book } = props as { book: Book };
  const coverPath = (book.data.cover as unknown as { fsPath?: string }).fsPath;
  if (!coverPath) throw new Error(`找不到 ${book.id} 的封面檔案路徑`);

  const { background, cover: coverStyle } = book.data.theme;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(background.slice(i, i + 2), 16));
  const PANEL = { r, g, b };

  const source = sharp(coverPath);
  if (book.data.cover_trim) {
    // 裁掉照片邊緣的白邊，比例和網頁上相同
    const { width: w = 0, height: h = 0 } = await sharp(coverPath).metadata();
    const [x, y] = [Math.round(w * 0.012), Math.round(h * 0.01)];
    source.extract({ left: x, top: y, width: w - 2 * x, height: h - 2 * y });
  }
  const cover = await source.resize({ height: COVER_H }).jpeg({ quality: 95 }).toBuffer();
  const { width: cw = 0 } = await sharp(cover).metadata();
  const left = Math.round((W - cw) / 2);
  const top = Math.round((H - COVER_H) / 2);

  // 實體書才有陰影；封面融進底色的書不需要
  const opacity = coverStyle === 'object' ? 0.3 : 0;
  const shadow = await sharp({
    create: { width: W, height: H, channels: 4, background: { ...PANEL, alpha: 0 } },
  })
    .composite([
      {
        input: Buffer.from(
          `<svg width="${W}" height="${H}"><rect x="${left + 6}" y="${top + 18}" width="${cw - 12}" height="${COVER_H - 10}" fill="rgba(31,29,26,${opacity})"/></svg>`,
        ),
      },
    ])
    .png()
    .toBuffer();
  const blurred = await sharp(shadow).blur(18).toBuffer();

  const png = await sharp({ create: { width: W, height: H, channels: 3, background: PANEL } })
    .composite([{ input: blurred }, { input: cover, left, top }])
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();

  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/jpeg' } });
};
