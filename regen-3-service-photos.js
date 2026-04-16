/**
 * Generate 3 new service tile photos:
 *  - service-emergency.jpg     (24/7 emergency tree response)
 *  - service-pruning.jpg       (precision pruning, distinct from trimming)
 *  - service-land-clearing.jpg (lot/land clearing)
 *
 * Same authentic working-photo style as the other action shots.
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
    name: 'service-emergency',
    prompt:
      'Authentic action photograph of a Sacramento tree service crew responding to an emergency tree damage situation in a residential front yard after a storm — a large oak tree limb has fallen across a driveway and partially onto a house. A worker with a chainsaw is mid-cut on the fallen limb, another worker is helping clear branches. White work truck visible. Dramatic but realistic lighting, urgency without chaos. Square 1:1 aspect ratio.',
  },
  {
    name: 'service-pruning',
    prompt:
      'Authentic close-up action photograph of a Sacramento certified arborist precision-pruning a single small ornamental tree branch with hand pruners or a small handsaw. Focus on the worker hands and the cut. Healthy green tree branches in soft focus background. Real working photograph, no posing. Square 1:1 aspect ratio.',
  },
  {
    name: 'service-land-clearing',
    prompt:
      'Authentic action photograph of a Sacramento tree service crew clearing a vacant lot with multiple small to medium trees and brush. A worker on a skid steer or compact loader is pushing brush into a pile, another worker with a chainsaw is cutting through small trees in the background. Cleared dirt area visible in foreground. Real working photograph, no posing. Square 1:1 aspect ratio.',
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
