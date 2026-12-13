const SITE_URL = 'https://web-tools.romitagl.com';
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;

export function normalizeSeoPath(pathname = '/') {
  const cleanPath = (pathname || '/').split(/[?#]/, 1)[0].replace(/\/+$/, '');
  return cleanPath.replace(/\/index\.html$/i, '') || '/';
}

export function buildPublicUrl(pathname = '/') {
  const normalizedPath = normalizeSeoPath(pathname);
  return normalizedPath === '/' ? `${SITE_URL}/` : `${SITE_URL}${normalizedPath}/`;
}

export const seoData = {
  '/': {
    title: 'Free Web Tools: PDF Merger, PDF Compressor, QR Code Generator & More',
    description:
      'Free, private browser tools to merge, split, and compress PDFs, generate QR codes, format code, and more.',
    keywords:
      'free web tools, pdf merger, pdf splitter, pdf compressor, qr code generator, compress pdf online, merge pdf online, browser-based tools, privacy-first tools',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      url: buildPublicUrl('/'),
      name: 'Web Tools by romitagl.com',
      description:
        'Free, private web tools including PDF merging, splitting, and compression, QR code generation, and code formatting.',
    },
  },
  '/pdf-merger': {
    title: 'Merge PDFs and Images Online Free, Private, No Upload',
    description:
      'Merge PDF files and images into one document directly in your browser. Free, private, and no uploads required.',
    keywords:
      'merge pdf online, combine pdf files, merge pdf and images, free pdf merger, private pdf merger, browser pdf merger',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'PDF & Image Merger',
      applicationCategory: 'UtilityApplication',
      operatingSystem: 'Web browser',
      description:
        'Combine multiple PDFs and images into a single document directly in your browser.',
      url: buildPublicUrl('/pdf-merger'),
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
      },
    },
  },
  '/pdf-splitter': {
    title: 'Split PDF into Individual Pages | Free PDF Splitter',
    heading: 'PDF Splitter',
    description:
      'Split a PDF into one file per page. Extract all pages or selected ranges, then download a ZIP or individual PDFs. Free, with no uploads.',
    keywords:
      'split pdf online, extract pdf pages, separate pdf pages, free pdf splitter, browser pdf splitter',
    guide: {
      heading: 'How to split a PDF',
      steps: [
        'Choose a PDF or drop it into the tool. A password-protected PDF needs to be unlocked first.',
        'Split all pages or enter a selection like 1, 3-5 to export pages 1, 3, 4, and 5.',
        'Select ZIP archive to get all the resulting files in one download, or Individual PDFs to download them one at a time.',
      ],
    },
    schema: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'PDF Splitter',
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Web browser',
      description: 'Save every page or selected pages of a PDF as individual files directly in your browser.',
      url: buildPublicUrl('/pdf-splitter'),
      featureList: ['Split every page or selected page ranges', 'Download as a ZIP or individual PDFs', 'Custom filename prefix'],
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
      },
    },
  },
  '/pdf-compressor': {
    title: 'Compress PDF Online Free, Private, No Upload',
    description:
      'Reduce PDF file size directly in your browser. Best for scanned and image-heavy PDFs, with no uploads and full privacy.',
    keywords:
      'compress pdf online, reduce pdf size, free pdf compressor, private pdf compressor, scanned pdf compression, no upload pdf compressor',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'PDF Compressor',
      applicationCategory: 'UtilityApplication',
      operatingSystem: 'Web browser',
      description:
        'Reduce the size of scanned and image-heavy PDF files directly in your browser for easier sharing.',
      url: buildPublicUrl('/pdf-compressor'),
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
      },
    },
  },
  '/gif-maker': {
    title: 'Animated GIF Maker Online Free, Private, No Upload',
    description:
      'Create animated GIFs from images sorted by filename or video clips. Adjust timing, size, and looping, then preview and download in your browser. No uploads.',
    keywords:
      'animated gif maker, images to gif, video to gif, free gif creator, private gif maker, browser gif maker, no upload gif maker',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Animated GIF Maker',
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'Web browser',
      description: 'Turn images or video clips into animated GIFs locally in your browser, with timing, size, and looping controls.',
      url: buildPublicUrl('/gif-maker'),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    },
  },
  '/qr-code-tool': {
    title: 'QR Code Generator for WiFi, URLs and Contact Info',
    description:
      'Create QR codes for WiFi, URLs, text, and contact details directly in your browser. Great for Airbnb hosts, hotels, and restaurants.',
    keywords:
      'qr code generator, wifi qr code, airbnb qr code, hotel qr code, contact qr code, free qr code generator',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'QR Code Generator',
      applicationCategory: 'UtilityApplication',
      operatingSystem: 'Web browser',
      description:
        'Create scannable QR codes for WiFi, URLs, text, and contact information in your browser.',
      url: buildPublicUrl('/qr-code-tool'),
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
      },
    },
  },
  '/cidr-calculator': {
    title: 'CIDR Calculator Online for Subnetting and IP Ranges',
    description:
      'Calculate subnet masks, network addresses, broadcast addresses, and IP ranges with this free online CIDR calculator.',
    keywords:
      'cidr calculator, subnet calculator, ip range calculator, network calculator, broadcast address calculator',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'CIDR Calculator',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Web browser',
      description:
        'Calculate network addresses, broadcast addresses, and IP ranges for subnet planning and troubleshooting.',
      url: buildPublicUrl('/cidr-calculator'),
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
      },
    },
  },
  '/code-formatter': {
    title: 'Code Formatter Online for HTML, CSS, JavaScript and JSON',
    description:
      'Format and beautify HTML, CSS, JavaScript, JSON, YAML, Markdown, and more directly in your browser.',
    keywords:
      'code formatter online, html formatter, css formatter, javascript formatter, json beautifier, code beautifier',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Code Formatter',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Web browser',
      description:
        'Format and beautify code with support for HTML, CSS, JavaScript, JSON, YAML, Markdown, and more.',
      url: buildPublicUrl('/code-formatter'),
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
      },
    },
  },
  '/base64-encoder-decoder': {
    title: 'Base64 Encoder and Decoder Online',
    description:
      'Encode and decode Base64 text directly in your browser with this free online Base64 tool.',
    keywords:
      'base64 encoder, base64 decoder, base64 encode online, base64 decode online',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Base64 Encoder/Decoder',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Web browser',
      description:
        'Convert text or binary data to and from Base64 directly in your browser.',
      url: buildPublicUrl('/base64-encoder-decoder'),
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
      },
    },
  },
  '/website-scraper': {
    title: 'Website Scraper and Offline Archive Tool',
    description:
      'Archive websites locally by downloading HTML, CSS, JavaScript, and images into a ZIP file directly in your browser.',
    keywords:
      'website scraper, offline website downloader, archive website, website to zip, browser website scraper',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Website Scraper',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Web browser',
      description:
        'Archive websites locally by saving HTML, CSS, JavaScript, and images into a downloadable ZIP file.',
      url: buildPublicUrl('/website-scraper'),
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
      },
    },
  },
  '/video-speed-controller': {
    title: 'Video Speed Controller Online for Slow Motion and Time-Lapse',
    description:
      'Adjust video playback speed directly in your browser to create slow-motion or time-lapse effects with no uploads.',
    keywords:
      'video speed controller, slow motion video online, time lapse video online, change video speed, browser video editor',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Video Speed Controller',
      applicationCategory: 'UtilityApplication',
      operatingSystem: 'Web browser',
      description:
        'Modify video playback speed to create slow-motion or time-lapse effects directly in your browser.',
      url: buildPublicUrl('/video-speed-controller'),
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
      },
    },
  },
};

export function getSeoData(pathname) {
  return seoData[normalizeSeoPath(pathname)] || seoData['/'];
}

export const defaultOgImage = DEFAULT_OG_IMAGE;
export const siteUrl = SITE_URL;
