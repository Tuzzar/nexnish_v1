# Image Format Converter — Plan

Password Generator ke shoriye notun tool: **Image Format Converter**. User image upload korbe, then convert korbe JPG / PNG / WEBP / SVG e. Sob kichu browser-er bhitorei hobe (privacy-friendly, no upload).

## Route & Navigation
- Notun route: `src/routes/tools.image-converter.tsx` → `/tools/image-converter`
- `src/lib/tools.ts` update — password-generator entry remove, image-converter add (icon: `Repeat` / `FileImage`)
- `src/routes/tools.password-generator.tsx` delete (file ta sorabo)
- `src/routes/tools.index.tsx` auto update hobe (TOOLS array theke render hoy)
- `PopularTools.tsx` o auto update hobe

## Features (Phase 1 — ekhon banabo)
- Drag-and-drop + click upload (existing `Dropzone` reuse korbo)
- Multi-image support (bulk convert)
- Target format select: **JPG, PNG, WEBP**
- Per-image preview + size before/after
- Quality slider (JPG/WEBP er jonno)
- Background color picker (PNG → JPG conversion er somoy transparent area fill)
- Individual download + "Download All as ZIP"
- Existing sunset orange theme + Dropzone/ThumbnailStrip reuse

## SVG Handling (special case)
SVG vector, raster (jpg/png/webp) theke alada:
- **Raster → SVG**: true vector trace browser e impractical. Amra image ke SVG e embed kore debo (base64 `<image>` tag e wrap kora SVG). User pabe valid `.svg` file, but bhitore raster data thakbe. Plan e clearly note kora hobe UI te.
- **SVG → Raster (jpg/png/webp)**: SVG ke `<img>` e load kore canvas e draw kore export — full support.

## Technical Approach
- **Canvas API** diye conversion: `Image` load → `canvas.drawImage` → `canvas.toBlob(type, quality)`
- Koi extra dependency lagbe na (jszip already installed)
- File structure:
  ```
  src/routes/tools.image-converter.tsx       (main page)
  src/components/converter/
    ├─ FormatPicker.tsx                       (format select buttons)
    └─ converter.ts                           (convert utility function)
  ```
- Reuse: `Dropzone`, `ThumbnailStrip`, `formatBytes`, `ToolShell` pattern

## UI Layout
Image Compressor er moto pattern follow korbo:
1. Hero section (title + subtitle + privacy badge)
2. Dropzone (jodi kono image na thake)
3. Workspace (image thakle):
   - Format picker (JPG / PNG / WEBP / SVG buttons)
   - Quality slider (conditional)
   - Background color (PNG→JPG conversion er somoy)
   - Thumbnail strip
   - Preview + per-image download
   - Bulk download ZIP button
4. Features section (Instant / Private / All Formats)

## Files to Change
- ✏️ `src/lib/tools.ts` — swap entry
- 🗑️ `src/routes/tools.password-generator.tsx` — delete
- ✨ `src/routes/tools.image-converter.tsx` — new
- ✨ `src/components/converter/FormatPicker.tsx` — new
- ✨ `src/components/converter/converter.ts` — new

## Out of Scope (future)
- True SVG vectorization (potrace ityadi)
- HEIC, AVIF, TIFF, BMP, GIF input
- Resize / crop
- EXIF metadata stripping option

---

Plan approve korle ami implement kore debo. Kichu change korte chao?