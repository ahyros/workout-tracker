module.exports = {
  globDirectory: 'dist',
  globPatterns: ['**/*.{html,js,css,json,ico,png,svg,webp,jpg,jpeg,ttf,woff,woff2}'],
  globIgnores: ['service-worker.js', '**/*.map'],
  swDest: 'dist/service-worker.js',
  navigateFallback: '/index.html',
  cleanupOutdatedCaches: true,
  inlineWorkboxRuntime: true,
  maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
};
