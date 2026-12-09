import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const gtmId = env.GTM_ID || 'GTM-PSHPXNPQ'
  if (!/^GTM-[A-Z0-9]+$/.test(gtmId)) {
    throw new Error('GTM_ID must be a valid GTM container ID.')
  }

  return {
    envPrefix: ['VITE_'],
    plugins: [
      react(),
      {
        name: 'gtm-container-id',
        transformIndexHtml(html) {
          return html.replaceAll('__GTM_ID__', gtmId)
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      watch: {
        // Exclude large directories from watching to reduce memory usage
        ignored: [
          '**/node_modules/**',
          '**/dist/**',
          '**/.git/**',
          '**/build/**',
          '**/coverage/**',
        ],
      },
    },
    build: {
      // NOTE: cssCodeSplit must remain true (Vite default) to allow the
      // HTML/CSS asset pipeline to function correctly. Setting it to false
      // breaks the build with "No matching HTML proxy module found".
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          landingLeadForm: path.resolve(__dirname, 'src/landingLeadForm.jsx'),
        },
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom', 'react-router-dom'],
            // Icons are used by the shared header; animations are route-level.
            'vendor-icons': ['lucide-react'],
            'vendor-supabase': ['@supabase/supabase-js'],
          },
        },
      },
      // Use esbuild for minification. Unlike Terser, esbuild never mangles
      // object property names, so it is inherently safe for React projects.
      minify: 'esbuild',
      sourcemap: false,
      chunkSizeWarningLimit: 250, // Smaller chunks = better caching
      target: 'es2020', // Modern browser target for smaller bundles
    },

    // Optimize for production build
    // Note: To drop console statements in production, use `esbuild.drop: ['console', 'debugger']`
    // when using esbuild minifier. The top-level esbuild config is for the transform plugin,
    // so we only include options valid for esbuild's transform() API here.
    esbuild: {
      treeShaking: true,
      legalComments: 'none', // Remove comments in production
    },
  }
})
