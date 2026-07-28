import { defineConfig } from '@piajs/kit/node';

export default defineConfig({
  bundler: 'rspack',
  devtool: {
    enablePerformanceMark: false,
  },
  output: {
    assetPrefix: '../',
    sourceMap: false,
  },
  pages: [{ name: 'index', entry: 'src/pages/index/index.tsx' }],
  html: {
    titleByEntries: {
      index: '生日愿望吹蜡烛',
    },
  },
  dev: {
    port: 5588,
  },
});
