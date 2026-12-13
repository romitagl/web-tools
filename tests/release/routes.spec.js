import { test, expect } from '@playwright/test';
import JSZip from 'jszip';
import { PDFDocument } from 'pdf-lib';
import { buildPublicUrl, getSeoData } from '../../src/seoData.js';

const routes = [
  ['/', 'Essential Web Tools'],
  ['/gif-maker/', 'Animated GIF Maker'],
  ['/pdf-merger/', 'Merge PDFs & Images Instantly'],
  ['/pdf-splitter/', 'PDF Splitter'],
  ['/pdf-compressor/', 'Compress PDFs Locally'],
  ['/qr-code-tool/', 'QR Code Generator & Scanner'],
  ['/cidr-calculator/', 'CIDR Subnet Calculator'],
  ['/code-formatter/', 'Code Formatter & Beautifier'],
  ['/base64-encoder-decoder/', 'Base64 Encoder/Decoder'],
  ['/video-speed-controller/', 'Video Speed Controller'],
  ['/website-scraper/', 'Website Scraper & Archiver'],
];

test.beforeEach(async ({ page }) => {
  await page.route('https://github.com/sponsors/**', (route) => route.abort());
});

for (const [route, heading] of routes) {
  test(`release route ${route} serves its static shell and loads without script or asset errors`, async ({ page, request }) => {
    const response = await request.get(route);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain(`<link rel="canonical" href="${buildPublicUrl(route)}" />`);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('response', (response) => {
      if (response.url().startsWith('http://127.0.0.1:4173') && response.status() >= 400) {
        errors.push(`${response.status()} ${response.url()}`);
      }
    });
    await page.goto(route);
    await expect(page.getByRole('heading', { name: heading, exact: true, level: 1 })).toBeVisible();
    await expect(page).toHaveTitle(getSeoData(route).title);
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
  });
}

test('PDF splitter exposes crawlable content and the same canonical on its HTML alias', async ({ page, request }) => {
  const route = '/pdf-splitter/';
  const url = buildPublicUrl(route);
  const seo = getSeoData(route);
  const [htmlResponse, homeResponse, sitemapResponse, robotsResponse] = await Promise.all([
    request.get(route), request.get('/'), request.get('/sitemap.xml'), request.get('/robots.txt'),
  ]);
  for (const response of [htmlResponse, homeResponse, sitemapResponse, robotsResponse]) {
    expect(response.ok()).toBe(true);
  }
  const html = await htmlResponse.text();
  expect(html).toContain(`<title>${seo.title}</title>`);
  expect(html).toContain(`<meta property="og:url" content="${url}" />`);
  expect(html).toContain(`<meta name="twitter:url" content="${url}" />`);
  expect(html).toContain(`<h1>${seo.heading}</h1>`);
  expect(html).toContain(`<h2>${seo.guide.heading}</h2>`);
  expect(html).toContain(`<script id="route-schema" type="application/ld+json">${JSON.stringify(seo.schema)}</script>`);
  expect(await homeResponse.text()).toContain(`<a href="${route}">${seo.heading}</a>`);
  expect(await sitemapResponse.text()).toContain(`<loc>${url}</loc>`);
  expect(await robotsResponse.text()).toMatch(/Disallow:[ \t]*\r?\n/);

  await page.goto(`${route}index.html?ref=alias`);
  await expect(page.getByRole('button', { name: 'Split PDF', exact: true })).toBeVisible();
  await expect(page).toHaveTitle(seo.title);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', url);
  await expect(page.locator('meta[name=description]')).toHaveAttribute('content', seo.description);
});

async function samplePdf(name, width, pages = 1) {
  return pdfWithPageWidths(name, Array(pages).fill(width));
}

async function pdfWithPageWidths(name, widths) {
  const pdf = await PDFDocument.create();
  for (const [index, width] of widths.entries()) {
    pdf.addPage([width, 200]).drawText(`Release test page ${index + 1}`, { x: 20, y: 100, size: 14 });
  }
  return { name, mimeType: 'application/pdf', buffer: Buffer.from(await pdf.save()) };
}

async function downloadBytes(download) {
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return Buffer.concat(chunks);
}

async function downloadArchive(page, expectedName) {
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: /Download ZIP/i }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe(expectedName);
  return JSZip.loadAsync(await downloadBytes(download));
}

async function expectArchivedPages(archive, expectedWidths) {
  expect(Object.keys(archive.files)).toEqual(Object.keys(expectedWidths));
  for (const [name, width] of Object.entries(expectedWidths)) {
    const pdf = await PDFDocument.load(await archive.file(name).async('uint8array'));
    expect(pdf.getPages().map((page) => page.getWidth())).toEqual([width]);
  }
}

test('PDF merger still combines PDFs in filename order', async ({ page }) => {
  await page.goto('/pdf-merger/');
  await page.locator('input[type=file]').setInputFiles([
    await samplePdf('b.pdf', 300), await samplePdf('a.pdf', 200, 2),
  ]);
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Merge PDFs', exact: true }).last().click();
  const pdf = await PDFDocument.load(await downloadBytes(await downloadPromise));
  expect(pdf.getPages().map((page) => page.getWidth())).toEqual([200, 200, 300]);
});

test('PDF splitter exports every page as a separate PDF in a ZIP by default', async ({ page }) => {
  await page.goto('/pdf-splitter/');
  await page.locator('input[type=file]').setInputFiles(await pdfWithPageWidths('source.pdf', [200, 225, 250]));
  await expect(page.getByRole('radio', { name: 'All pages' })).toBeChecked();
  await expect(page.getByRole('radio', { name: 'ZIP archive' })).toBeChecked();
  await page.getByRole('button', { name: 'Split PDF', exact: true }).click();
  const archive = await downloadArchive(page, 'source-pages.zip');
  await expectArchivedPages(archive, {
    'source-page-001.pdf': 200,
    'source-page-002.pdf': 225,
    'source-page-003.pdf': 250,
  });
});

test('PDF splitter exports selected pages in source order using a custom prefix', async ({ page }) => {
  await page.goto('/pdf-splitter/');
  await page.locator('input[type=file]').setInputFiles(await pdfWithPageWidths('source.pdf', [200, 225, 250, 275]));
  await page.getByRole('radio', { name: 'Selected pages' }).check();
  await page.getByRole('textbox', { name: 'Pages', exact: true }).fill('4, 1-2, 2');
  await page.getByRole('textbox', { name: 'Filename prefix' }).fill('appendix');
  await page.getByRole('button', { name: 'Split PDF', exact: true }).click();
  const archive = await downloadArchive(page, 'appendix-pages.zip');
  await expectArchivedPages(archive, {
    'appendix-page-001.pdf': 200,
    'appendix-page-002.pdf': 225,
    'appendix-page-004.pdf': 275,
  });
});

test('PDF splitter validates page selection and allows an individual PDF download', async ({ page }) => {
  await page.goto('/pdf-splitter/');
  await page.locator('input[type=file]').setInputFiles(await pdfWithPageWidths('source.pdf', [200, 225, 250]));
  await page.getByRole('radio', { name: 'Selected pages' }).check();
  await page.getByRole('radio', { name: 'Individual PDFs' }).check();
  const selection = page.getByRole('textbox', { name: 'Pages', exact: true });
  const split = page.getByRole('button', { name: 'Split PDF', exact: true });
  const error = page.getByRole('alert');
  await selection.fill('1,,2');
  await split.click();
  await expect(error).toBeVisible();
  const formatMessage = await error.textContent();

  await selection.fill('4');
  await split.click();
  await expect(error).toBeVisible();
  await expect(error).not.toHaveText(formatMessage);

  await selection.fill('2');
  await split.click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: /source-page-002\.pdf/ }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('source-page-002.pdf');
  const pdf = await PDFDocument.load(await downloadBytes(download));
  expect(pdf.getPages().map((page) => page.getWidth())).toEqual([225]);
  await expect(error).not.toBeVisible();
});

test('PDF compressor loads its bundled worker and produces a readable PDF', async ({ page }) => {
  await page.goto('/pdf-compressor/');
  await page.locator('input[type=file]').setInputFiles(await samplePdf('source.pdf', 300, 2));
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Compress PDF', exact: true }).click();
  const pdf = await PDFDocument.load(await downloadBytes(await downloadPromise));
  expect(pdf.getPageCount()).toBe(2);
});

test('QR code, Base64, CIDR, and code formatting remain functional', async ({ page }) => {
  await page.goto('/qr-code-tool/');
  await page.getByLabel('URL:', { exact: true }).fill('https://example.com');
  await page.getByRole('button', { name: 'Generate QR Code', exact: true }).last().click();
  await expect(page.getByRole('img', { name: 'Generated QR Code' })).toBeVisible();

  await page.goto('/base64-encoder-decoder/');
  await page.getByPlaceholder('Enter text to encode to Base64...').fill('Release test');
  await expect(page.locator('.text-output')).toHaveValue('UmVsZWFzZSB0ZXN0');
  await page.getByRole('button', { name: 'Decode from Base64', exact: true }).click();
  await page.getByPlaceholder('Enter Base64 to decode...').fill('UmVsZWFzZSB0ZXN0');
  await expect(page.locator('.text-output')).toHaveValue('Release test');

  await page.goto('/cidr-calculator/');
  await page.getByLabel('IP Address', { exact: true }).fill('192.168.1.10');
  await page.getByLabel('CIDR Prefix', { exact: true }).fill('24');
  await page.getByRole('button', { name: 'Calculate', exact: true }).click();
  await expect(page.locator('.result-grid')).toContainText('192.168.1.0');
  await expect(page.locator('.result-grid')).toContainText('192.168.1.255');

  await page.goto('/code-formatter/');
  await page.getByLabel('Language:', { exact: true }).selectOption('json');
  await page.locator('.code-input').fill('{"release":true}');
  await page.getByRole('button', { name: 'Format Code', exact: true }).click();
  await expect(page.locator('.code-output-container')).toContainText('"release": true');
});
