import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Menggabungkan seluruh bundle JS (format IIFE) dan CSS ke dalam satu file dist/index.html mandiri
 * yang 100% kompatibel dibuka langsung lewat protokol file:// (tanpa type="module", tanpa crossorigin,
 * tanpa error CORS, dan aman terhadap karakter khusus '$' pada kode React).
 */
function standaloneSingleFile(): Plugin {
  return {
    name: 'standalone-single-file',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlAsset = bundle['index.html'];
      if (!htmlAsset || htmlAsset.type !== 'asset' || typeof htmlAsset.source !== 'string') {
        return;
      }

      const jsChunks: string[] = [];
      const cssAssets: string[] = [];

      for (const [fileName, item] of Object.entries(bundle)) {
        if (item.type === 'chunk' && fileName.endsWith('.js')) {
          jsChunks.push(item.code);
          delete bundle[fileName];
        } else if (item.type === 'asset' && fileName.endsWith('.css')) {
          cssAssets.push(typeof item.source === 'string' ? item.source : item.source.toString());
          delete bundle[fileName];
        }
      }

      let html = htmlAsset.source;

      // 1. Hapus blok redirect file:// yang hanya diperuntukkan bagi root index.html
      html = html.replace(
        /\s*<!-- FILE_REDIRECT_START -->[\s\S]*?<!-- FILE_REDIRECT_END -->\s*/g,
        '\n'
      );

      // 2. Hapus tag script & stylesheet eksternal hasil default Vite
      html = html.replace(/<script\b[^>]*\bsrc="[^"]*"[^>]*><\/script>\s*/gi, '');
      html = html.replace(/<link\b[^>]*\brel="stylesheet"[^>]*>\s*/gi, '');
      html = html.replace(/<link\b[^>]*\brel="modulepreload"[^>]*>\s*/gi, '');

      // 3. Sisipkan CSS inline di akhir <head> (gunakan callback agar karakter '$' tidak terproses)
      if (cssAssets.length > 0) {
        const combinedCss = cssAssets.join('\n').replace(/<\/style>/gi, '<\\/style>');
        html = html.replace('</head>', () => `    <style>${combinedCss}</style>\n  </head>`);
      }

      // 4. Sisipkan JS IIFE inline di akhir <body> setelah <div id="root"></div>
      if (jsChunks.length > 0) {
        const combinedJs = jsChunks.join('\n').replace(/<\/script>/gi, '<\\/script>');
        html = html.replace('</body>', () => `    <script>${combinedJs}</script>\n  </body>`);
      }

      htmlAsset.source = html;
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), standaloneSingleFile()],
  build: {
    cssCodeSplit: false,
    assetsInlineLimit: 100000000,
    modulePreload: false,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
      },
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});
