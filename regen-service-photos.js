/**
 * Regenerate the 2 service photos that need to show actual crew action:
 *  - service-tree-removal.jpg
 *  - service-trimming-pruning.jpg
 *
 * Style reference: Tree Service Sacramento landing page — high-quality
 * photographic shots of REAL crew members working, hi-vis safety gear,
 * smiling professional vibe, action with actual trees.
 *
 * Stump grinding photo is kept as-is (user said it looks good).
 *
 * Run: node regen-service-photos.js
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');

const GEMINI_KEY = 'AIzaSyCeneInV1QPAD3z11FtPqspY4Zch8FkyIc';
const OUT_DIR = path.join(__dirname, 'assets', 'images');

const BRAND_SUFFIX =
  ' Workers wear simple matching dark green work t-shirts (no high-visibility vests, no yellow jackets), occasional climbing harness and helmet only when actively in the tree. Authentic candid documentary photograph style, NOT staged or stock-photo looking, NOT illustration, real people in real working conditions, natural midday sunlight, sharp focus, no text overlays, no watermarks, no visible logos.';

const IMAGES = [
  {
    name: 'service-tree-removal',
    prompt:
      'Authentic action photograph of a single Sacramento tree service worker actively removing a large mature oak tree. The worker is high in the canopy, harnessed and helmeted, mid-cut with a chainsaw, sawdust spraying. View from below looking up through the leaves at the worker against bright California sky. Real working photograph, no posing. Square 1:1 aspect ratio.',
  },
  {
    name: 'service-trimming-pruning',
    prompt:
      'Authentic action photograph of a single Sacramento certified arborist actively trimming branches on a healthy oak tree from a bucket truck cherry picker. The worker is mid-cut, chainsaw in hand, surrounded by green canopy leaves. Branches visible falling. Real working photograph, no posing. Square 1:1 aspect ratio.',
  },
  {
    name: 'service-stump-grinding',
    prompt:
      'Authentic action photograph of a single Sacramento tree service worker actively operating a large industrial stump grinder, grinding down a tree stump in a residential front yard. Wood chips spraying mid-air. The worker is focused on the machine, leaning into the work, NOT looking at the camera. Real working photograph, no posing. Square 1:1 aspect ratio.',
  },
  {
    name: 'gallery-3-crew-cleanup',
    prompt:
      'Authentic candid photograph of a Sacramento tree service crew of 4 multi-ethnic workers in their 20s, 30s, and 40s all wearing the SAME matching dark green work t-shirts (no safety vests, no helmets in this shot), standing together looking at the camera in a relaxed natural way after finishing a tree removal job. The owner/lead worker (latino man, mid-40s, beard) stands in the center. Behind them: freshly cut oak logs stacked, a wood chipper truck, the trimmed tree they removed. A real Sacramento residential job site, late afternoon golden sunlight. The photo looks like a real photo someone took on their phone — authentic, slightly imperfect, NOT a stock photo, NOT staged in matching cheesy hi-vis vests. Sharp focus on the workers. Square 1:1 aspect ratio.',
  },
];

async function generateImage(prompt) {
  const genAI = new GoogleGenerativeAI(GEMINI_KEY);
  const model = genAI.getGenerativeModel({
    model: 'gemini-3-pro-image-preview',
    generationConfig: { responseModalities: ['image', 'text'] },
  });
  const result = await model.generateContent(prompt);
  const parts = result.response.candidates[0].content.parts;
  for (const part of parts) {
    if (part.inlineData) return Buffer.from(part.inlineData.data, 'base64');
  }
  throw new Error('No image in response');
}

async function main() {
  for (let i = 0; i < IMAGES.length; i++) {
    const img = IMAGES[i];
    const dest = path.join(OUT_DIR, img.name + '.jpg');
    console.log(`[${i + 1}/${IMAGES.length}] ${img.name} ...`);
    try {
      const buf = await generateImage(img.prompt + BRAND_SUFFIX);
      fs.writeFileSync(dest, buf);
      console.log(`  ✓ ${(buf.length / 1024).toFixed(0)}KB`);
    } catch (e) {
      console.error(`  ✗ ${e.message}`);
    }
    if (i < IMAGES.length - 1) await new Promise((r) => setTimeout(r, 5000));
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
