import { defineConfig } from 'vite';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/minesweeper-roguelike/' : '/',
  server: {
    port: 8095,
    open: false
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets'
  }
}));
