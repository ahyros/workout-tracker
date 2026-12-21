const { generateSW } = require('workbox-build');
const config = require('../workbox-config.cjs');

generateSW(config)
  .then(({ count, size }) => {
    console.log(`Offline cache generated for ${count} files (${size} bytes).`);
  })
  .catch((error) => {
    console.error('Failed to generate the offline service worker:', error);
    process.exitCode = 1;
  });
