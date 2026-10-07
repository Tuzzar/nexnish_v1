// SEO / help content shown below each tool (How to use, Features, FAQ).

export type ToolContent = {
  howTo: string[];
  features: string[];
  faq: { q: string; a: string }[];
};

const PRIVACY_FAQ = {
  q: "Are my files uploaded to a server?",
  a: "No. Everything runs locally in your browser. Your files never leave your device, so the tool is private and also works on slow connections once the page has loaded.",
};

export const TOOL_CONTENT: Record<string, ToolContent> = {
  "pdf-editor": {
    howTo: [
      "Upload a PDF — every page appears as a thumbnail.",
      "Drag pages to reorder, rotate them, or delete the ones you don't need.",
      "Optionally insert a PNG or JPG image as a new page at any position.",
      "Download the edited PDF, or export selected pages as PNG/JPG images.",
    ],
    features: [
      "Visual page thumbnails",
      "Reorder, rotate & delete pages",
      "Insert images as new pages",
      "Export selected pages as PDF, PNG or JPG",
      "No uploads — 100% in-browser",
      "No watermark, no signup",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "Can I edit the text inside a PDF?",
        a: "This tool edits pages — order, rotation, deletion and inserted images. It doesn't change the text inside a page.",
      },
      {
        q: "Is there a page limit?",
        a: "There's no fixed limit. Very large PDFs depend on your device's memory, so a modern browser on a laptop handles big files best.",
      },
    ],
  },
  "invoice-generator": {
    howTo: [
      "Fill in your business details and your client's details.",
      "Add line items with quantity and price — totals update automatically.",
      "Set tax, discount and currency (BDT, USD and more).",
      "Download the invoice as a PDF or print it directly.",
    ],
    features: [
      "Professional PDF invoices",
      "Multiple currencies including ৳ BDT",
      "Automatic subtotal, tax & total",
      "Print-ready layout",
      "No account needed",
      "Data stays in your browser",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "Can I use these invoices for my business?",
        a: "Yes. The invoices are free to use for freelancing, small businesses and client work, with no watermark.",
      },
      {
        q: "Does it support Bangladeshi Taka?",
        a: "Yes — BDT (৳) is the default currency, and you can switch to other currencies such as USD.",
      },
    ],
  },
  "pdf-tools": {
    howTo: [
      "Choose Merge to combine files, or Split to extract pages.",
      "Merge: add several PDFs and arrange them in the order you want.",
      "Split: upload one PDF and choose the page range to extract.",
      "Download the new PDF instantly.",
    ],
    features: [
      "Merge multiple PDFs into one",
      "Split by page range",
      "Reorder files before merging",
      "Works offline after loading",
      "No watermark",
      "Zero server uploads",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "Will merging reduce the quality of my PDF?",
        a: "No. Pages are copied as-is, so text, images and fonts keep their original quality.",
      },
    ],
  },
  "signature-pad": {
    howTo: [
      "Draw your signature with a mouse, trackpad, finger or stylus.",
      "Pick an ink colour and pen thickness.",
      "Undo or clear until it looks right.",
      "Download as a transparent PNG or SVG and place it in your documents.",
    ],
    features: [
      "Smooth, natural strokes",
      "Custom ink colour & pen width",
      "Transparent PNG export",
      "Scalable SVG export",
      "Works on phones & tablets",
      "Nothing is stored or uploaded",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "Is a drawn signature legally valid?",
        a: "Electronic signatures are accepted for many everyday documents, but requirements vary by country and document type. For legal contracts, check what the other party or your local law requires.",
      },
      {
        q: "How do I add the signature to a PDF?",
        a: "Download the transparent PNG, then insert it as an image in your PDF editor or word processor.",
      },
    ],
  },
  "image-compressor": {
    howTo: [
      "Drop one or more JPG, PNG or WebP images.",
      "Adjust the quality slider — the preview shows the new size.",
      "Compare the before/after file size and savings.",
      "Download each image or all of them at once.",
    ],
    features: [
      "Reduce file size by up to 80%",
      "JPG, PNG & WebP support",
      "Batch compression",
      "Adjustable quality",
      "Before/after size comparison",
      "No uploads — runs in your browser",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "What quality setting should I use?",
        a: "70–80% is a good balance for websites and social media — the size drops a lot while the image looks almost identical.",
      },
      {
        q: "Why should I compress images for my website?",
        a: "Smaller images load faster, which improves user experience and Core Web Vitals — both matter for SEO and conversions.",
      },
    ],
  },
  "image-converter": {
    howTo: [
      "Upload one or more images.",
      "Choose the output format — JPG, PNG, WebP or SVG.",
      "Convert and preview the results.",
      "Download the converted files.",
    ],
    features: [
      "JPG, PNG, WebP & SVG",
      "Bulk conversion",
      "Keeps transparency where supported",
      "Fast, in-browser conversion",
      "No signup",
      "Free forever",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "Which format is best for websites?",
        a: "WebP usually gives the smallest file size at good quality. Use PNG when you need transparency and JPG for photos where compatibility matters.",
      },
    ],
  },
  "bg-remover": {
    howTo: [
      "Upload a photo of a person, product or object.",
      "The AI model detects the subject and removes the background.",
      "Preview the result on a transparent background.",
      "Download a transparent PNG.",
    ],
    features: [
      "AI-powered subject detection",
      "Works on people, products & objects",
      "Transparent PNG output",
      "Runs on your device",
      "No signup or credits",
      "Unlimited use",
    ],
    faq: [
      {
        q: "Are my photos uploaded?",
        a: "No. The AI model is downloaded to your browser the first time you use the tool, and your photo is processed on your device.",
      },
      {
        q: "Why is the first run slower?",
        a: "The first time, your browser downloads the AI model. After that it's cached, so later images process much faster.",
      },
    ],
  },
  "word-counter": {
    howTo: [
      "Type or paste your text into the box.",
      "See words, characters, sentences and paragraphs update live.",
      "Check reading time, speaking time and keyword density.",
      "Use the limit bars to fit tweets, meta descriptions and titles.",
    ],
    features: [
      "Words, characters & sentences",
      "Reading & speaking time",
      "Top keyword density",
      "Platform limits (X, meta description, title)",
      "Bangla text support",
      "Nothing is saved or uploaded",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "How is reading time calculated?",
        a: "Reading time assumes about 200 words per minute and speaking time about 130 words per minute — common averages for adults.",
      },
      {
        q: "Does it count Bangla words correctly?",
        a: "Yes. Words are counted by spaces, so Bangla, English and mixed text are all supported.",
      },
    ],
  },
  "qr-generator": {
    howTo: [
      "Choose what the QR code should contain — a link, text, Wi-Fi, WhatsApp, email or phone.",
      "Fill in the details.",
      "Customise the colours, size and error correction level.",
      "Download as PNG or SVG.",
    ],
    features: [
      "URL, text, Wi-Fi, WhatsApp, email & phone",
      "Custom foreground & background colours",
      "Adjustable size & margin",
      "Error correction levels",
      "PNG & SVG export",
      "Static codes that never expire",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "Do these QR codes expire?",
        a: "No. They're static QR codes — the data is stored in the code itself, so they work forever and don't depend on our servers.",
      },
      {
        q: "Which error correction level should I use?",
        a: "Medium (M) works for most uses. Choose High (H) if the code will be printed small, on rough surfaces, or might get partly damaged.",
      },
      {
        q: "Should I download PNG or SVG?",
        a: "Use PNG for social media and documents. Use SVG for print — it stays sharp at any size.",
      },
    ],
  },
  "color-palette": {
    howTo: [
      "Pick a harmony mode or keep Random.",
      "Press Generate (or the spacebar) to get a new palette.",
      "Lock the colours you like — they stay when you regenerate.",
      "Copy hex codes or export the palette as CSS variables, Tailwind or JSON.",
    ],
    features: [
      "Harmony modes: analogous, complementary, triadic, monochrome",
      "Lock colours while regenerating",
      "WCAG contrast check for text",
      "Export CSS, Tailwind & JSON",
      "One-click copy",
      "Keyboard shortcut (Space)",
    ],
    faq: [
      {
        q: "What does the contrast rating mean?",
        a: "It shows whether white or black text on that colour meets WCAG accessibility guidelines — AA needs a ratio of 4.5:1 for normal text, AAA needs 7:1.",
      },
      {
        q: "Can I use these colours commercially?",
        a: "Yes. Colours can't be owned, so you're free to use any palette for personal or commercial work.",
      },
    ],
  },
  "slug-generator": {
    howTo: [
      "Type or paste a title — or many titles, one per line, in bulk mode.",
      "Choose the separator and whether to remove common stop words.",
      "Optionally transliterate Bangla to Latin letters.",
      "Copy one slug or all of them at once.",
    ],
    features: [
      "Clean, SEO-friendly URL slugs",
      "Bulk mode (one title per line)",
      "Hyphen or underscore separator",
      "Optional stop-word removal",
      "Bangla support & transliteration",
      "Max length control",
    ],
    faq: [
      {
        q: "What makes a good URL slug?",
        a: "Short, lowercase, words separated by hyphens, and containing your main keyword. Avoid dates and filler words so the URL stays relevant.",
      },
      {
        q: "Should I keep Bangla characters in my URL?",
        a: "Bangla URLs work, but they get encoded into long strings when shared. Transliterating to Latin letters gives shorter, cleaner links.",
      },
    ],
  },
  "passport-photo": {
    howTo: [
      "Upload a clear, front-facing photo.",
      "Pick the size — Bangladesh passport, 2×2 inch visa or stamp size.",
      "The AI removes the background; choose white, blue or another colour.",
      "Adjust zoom and position, then download a single photo or a printable 4×6 sheet.",
    ],
    features: [
      "Bangladesh passport, US visa & stamp sizes",
      "Automatic AI background removal",
      "White, blue & custom backgrounds",
      "Zoom & position controls",
      "Printable 4×6 sheet",
      "Processed on your device",
    ],
    faq: [
      {
        q: "Are my photos uploaded?",
        a: "No. Background removal runs in your browser using an AI model downloaded to your device. Your photo is never sent to a server.",
      },
      {
        q: "Will this photo be accepted for my passport?",
        a: "The tool produces the correct size and background, but always check the latest rules from the issuing authority — lighting, expression and glasses rules vary.",
      },
    ],
  },
  "photo-enhancer": {
    howTo: [
      "Upload a blurry or low-resolution photo.",
      "Choose an enhancement mode and an upscale level (1×, 2× or 4×).",
      "Fine-tune sharpness, contrast, denoise and brightness.",
      "Compare before/after and download the enhanced image.",
    ],
    features: [
      "Upscale up to 4×",
      "Sharpen & unblur details",
      "Noise reduction",
      "Brightness & contrast tuning",
      "Faces are never altered or regenerated",
      "Runs in your browser",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "Does it change faces like AI generators do?",
        a: "No. The enhancer sharpens and upscales the existing pixels — it doesn't invent or replace facial features, so identity is preserved.",
      },
    ],
  },
};
