import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from "vite-tsconfig-paths";
import { traeBadgePlugin } from 'vite-plugin-trae-solo-badge';
import * as path from 'path';

// https://vite.dev/config/
export default defineConfig({
  build: {
    sourcemap: 'hidden',
    commonjsOptions: {
      transformMixedEsModules: true,
      esmExternals: true,
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    allowedHosts: ['localhost', '127.0.0.1', 'xg1978bo2987.vicp.fun'],
    proxy: {
      '/api': {
        target: 'http://localhost:3030',
        changeOrigin: true,
        secure: false
      }
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@generated': path.resolve(__dirname, './generated'),
      '@prisma/client/runtime/client': path.resolve(__dirname, './node_modules/@prisma/client/runtime/client'),
    },
    extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json'],
    conditions: ['browser', 'module', 'import'],
    preserveSymlinks: true,
  },
  define: {
    'process.env': {},
    'global': {},
  },
  optimizeDeps: {
    include: ['xlsx'],
    esbuildOptions: {
      define: {
        global: 'globalThis'
      }
    }
  },
  plugins: [
    react(),
    traeBadgePlugin({
      variant: 'dark',
      position: 'bottom-right',
      prodOnly: true,
      clickable: true,
      clickUrl: 'https://www.trae.ai/solo?showJoin=1',
      autoTheme: true,
      autoThemeTarget: '#root'
    }), 
    tsconfigPaths()
  ],
})
