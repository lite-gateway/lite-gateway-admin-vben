import { resolve } from 'node:path';

import { defineConfig } from '@vben/vite-config';

export default defineConfig(async () => {
  return {
    application: {
      // 禁用 Nitro Mock 服务器，使用真实后端接口
      nitroMock: false,
    },
    vite: {
      resolve: {
        alias: {
          '@': resolve(import.meta.dirname, './src'),
          '#': resolve(import.meta.dirname, './src'),
        },
      },
      server: {
        proxy: {
          '/api': {
            changeOrigin: true,
            // 代理到真实后端服务
            target: 'http://localhost:8080',
            ws: true,
          },
        },
      },
      build: {
        rollupOptions: {
          external: ['jiti'],
        },
      },
    },
  };
});
