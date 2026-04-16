/**
 * Downloads the original Pyramid Tree Service icons used in section 3 (trust strip)
 * and section 5 (why us 8-grid). These icons match the live Pyramid page style
 * and look much better than the AI-generated alternatives I tried.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

const OUT = path.join(__dirname, 'assets', 'images');

const downloads = [
  // Section 3 trust strip (3 icons)
  ['trust-local-business.png', 'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/KV0NDkmW2AUALf5cSeb5/media/66dbb28e06b025b3f00e845f.png'],
  ['trust-certified-arborists.png', 'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/KV0NDkmW2AUALf5cSeb5/media/66dbb28c06b0251d940e845e.png'],
  ['trust-fast-quotes.png', 'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/KV0NDkmW2AUALf5cSeb5/media/66da8d6684ef2936b9e7ead4.png'],
  // Section 5 why-us (8 icons) — replaces the Gemini-generated ones
  ['why-fast-service.png', 'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/KV0NDkmW2AUALf5cSeb5/media/66da8208cccab2fa4b54bdf1.png'],
  ['why-protection.png', 'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/KV0NDkmW2AUALf5cSeb5/media/66da8208f10da48fe0e7fcc2.png'],
  ['why-flexible-scheduling.png', 'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/KV0NDkmW2AUALf5cSeb5/media/66daaba7f10da43f22e824f4.png'],
  ['why-cleanup.png', 'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/KV0NDkmW2AUALf5cSeb5/media/66daabd584ef29770de7fe2a.png'],
  ['why-insurance.png', 'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/KV0NDkmW2AUALf5cSeb5/media/66da8208766f981f023034b8.png'],
  ['why-equipment.png', 'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/KV0NDkmW2AUALf5cSeb5/media/66da82f7766f98ac95303500.png'],
  ['why-experience.png', 'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/KV0NDkmW2AUALf5cSeb5/media/66da810ff10da429f2e7fc3a.png'],
  ['why-satisfaction.png', 'https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/KV0NDkmW2AUALf5cSeb5/media/66da8290766f983cf63034ea.png'],
];

function dl(url, dest) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        if (res.statusCode === 301 || res.statusCode === 302) {
          return dl(res.headers.location, dest).then(resolve).catch(reject);
        }
        if (res.statusCode !== 200) return reject(new Error('HTTP ' + res.statusCode));
        const f = fs.createWriteStream(dest);
        res.pipe(f);
        f.on('finish', () => f.close(() => resolve()));
        f.on('error', reject);
      })
      .on('error', reject);
  });
}

(async () => {
  // Delete the old AI-generated versions of the why-* icons first
  const oldGemini = [
    'why-fast-service.jpg',
    'why-protection.jpg',
    'why-flexible-scheduling.jpg',
    'why-cleanup.jpg',
    'why-insurance.jpg',
    'why-equipment.jpg',
    'why-experience.jpg',
    'why-satisfaction.jpg',
  ];
  for (const f of oldGemini) {
    const p = path.join(OUT, f);
    if (fs.existsSync(p)) {
      fs.unlinkSync(p);
      console.log('  - removed old', f);
    }
  }

  // Download originals
  for (const [name, url] of downloads) {
    const dest = path.join(OUT, name);
    try {
      await dl(url, dest);
      const size = fs.statSync(dest).size;
      console.log(`  ✓ ${name} (${(size / 1024).toFixed(0)}KB)`);
    } catch (e) {
      console.error(`  ✗ ${name}: ${e.message}`);
    }
  }
  console.log('Done.');
})();
