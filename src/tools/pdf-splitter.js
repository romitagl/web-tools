import JSZip from 'jszip';
import { PDFDocument, PDFNull, PDFObjectCopier, PDFPage, PDFPageLeaf } from 'pdf-lib';

export async function loadPdf(file) {
  let bytes;
  try {
    bytes = await file.arrayBuffer();
  } catch (error) {
    throw new Error('The file could not be read. Choose the PDF again.', { cause: error });
  }

  let pdf;
  let pageCount;
  try {
    pdf = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
    if (!pdf.isEncrypted) {
      pageCount = pdf.getPageCount();
    }
  } catch (error) {
    throw new Error('This file could not be opened as a PDF. Choose a valid PDF file.', { cause: error });
  }

  if (pdf.isEncrypted) {
    throw new Error('This PDF is encrypted. Open it with its password and save an unlocked copy first.');
  }
  if (pageCount === 0) {
    throw new Error('This PDF has no pages to split.');
  }
  return pdf;
}

export function parsePageSelection(selection, pageCount) {
  const pages = new Set();

  for (const item of selection.split(',')) {
    const range = /^(\d+)(?:\s*[-–—]\s*(\d+))?$/.exec(item.trim());
    if (!range) {
      throw new Error('Enter page numbers or ranges separated by commas, such as 1, 3-5.');
    }

    const first = Number(range[1]);
    const last = Number(range[2] ?? range[1]);
    if (first < 1 || first > pageCount || last < 1 || last > pageCount) {
      throw new Error(`Use page numbers between 1 and ${pageCount}.`);
    }
    if (first > last) {
      throw new Error('Enter each range from the first page to the last, such as 3-5.');
    }

    for (let page = first; page <= last; page += 1) {
      pages.add(page);
    }
  }

  return [...pages].sort((a, b) => a - b);
}

function safeFilenamePrefix(prefix) {
  const cleaned = prefix.replace(/[<>:"/\\|?*\p{Cc}]/gu, '-').replace(/^[.\s]+|[.\s]+$/g, '');
  const encoder = new TextEncoder();
  let name = '';
  let byteLength = 0;

  // Leave room for the original page number and extension in filesystem names.
  for (const character of cleaned) {
    byteLength += encoder.encode(character).length;
    if (byteLength > 230) break;
    name += character;
  }

  if (/^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])\./i.test(name)) {
    return `_${name}`;
  }
  return name || 'document';
}

function copyPage(sourcePage, outputPdf) {
  const sourceContext = sourcePage.doc.context;
  const pageContext = Object.create(sourceContext);

  // A link to another page should not leave that page's contents in the output file.
  pageContext.lookup = (ref) => {
    const object = sourceContext.lookup(ref);
    return object instanceof PDFPageLeaf && object !== sourcePage.node ? PDFNull : object;
  };

  const copier = PDFObjectCopier.for(pageContext, outputPdf.context);
  const ref = copier.copy(sourcePage.ref);
  const page = PDFPage.of(outputPdf.context.lookup(ref, PDFPageLeaf), ref, outputPdf);
  outputPdf.addPage(page);
}

export async function splitPdfPages(sourcePdf, pageNumbers, filenamePrefix, downloadMode, onProgress) {
  const prefix = safeFilenamePrefix(filenamePrefix);
  const numberWidth = Math.max(3, String(sourcePdf.getPageCount()).length);
  const downloads = [];
  const archive = downloadMode === 'zip' ? new JSZip() : null;

  await sourcePdf.flush();
  let lastYield = performance.now();

  for (const [index, pageNumber] of pageNumbers.entries()) {
    const outputPdf = await PDFDocument.create();
    copyPage(sourcePdf.getPage(pageNumber - 1), outputPdf);
    const bytes = await outputPdf.save();
    const pageLabel = String(pageNumber).padStart(numberWidth, '0');
    const name = `${prefix}-page-${pageLabel}.pdf`;

    if (archive) {
      archive.file(name, bytes);
    } else {
      downloads.push({ name, blob: new Blob([bytes], { type: 'application/pdf' }) });
    }

    onProgress?.(index + 1);
    if (performance.now() - lastYield >= 40) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      lastYield = performance.now();
    }
  }

  if (archive) {
    const blob = await archive.generateAsync({ type: 'blob', compression: 'STORE' });
    downloads.push({ name: `${prefix}-pages.zip`, blob });
  }

  return downloads;
}
