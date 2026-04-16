/**
 * Generate a brighter hero background — a tree removal action scene
 * that's still soft enough behind the gradient overlay to keep
 * the white headline + form readable.
 *
 * Run: node regen-hero-bg.js
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');

const GEMINI_KEY = 'AIzaSyCeneInV1QPAD3z11FtPqspY4Zch8FkyIc';
const OUT = path.join(__dirname, 'assets', 'images', 'hero-bg.jpg');

const PROMPT =
  'Wide photograph of a Sacramento residential property showing a tree service crew actively working. A bright yellow wood chipper truck is parked on a suburban residential driveway in the right half of the frame, with fresh wood chips spraying out. Two crew members in dark green work shirts are visible — one feeding branches into the chipper, another carrying a section of cut tree trunk. The scene is BRIGHT and WELL-LIT with natural midday sunlight, vibrant green grass lawn, mature oak trees with full green canopies overhead, blue sky with a few white clouds. A nice suburban Sacramento home is partially visible in the background. The overall tone is BRIGHT, CLEAN, and PROFESSIONAL — not dark, not moody, not heavily shadowed. Think bright outdoor work scene like a real estate photo or home improvement magazine. Wide 16:9 aspect ratio, sharp focus, professional photography, NO text, NO logos, NO watermarks.';

async function main() {
  const genAI = new GoogleGenerativeAI(GEMINI_KEY);
  const model = genAI.getGenerativeModel({
    model: 'gemini-3-pro-image-preview',
    generationConfig: { responseModalities: ['image', 'text'] },
  });
  console.log('Generating new hero background…');
  const result = await model.generateContent(PROMPT);
  const parts = result.response.candidates[0].content.parts;
  for (const part of parts) {
    if (part.inlineData) {
      const buf = Buffer.from(part.inlineData.data, 'base64');
      fs.writeFileSync(OUT, buf);
      console.log(`✓ ${(buf.length / 1024).toFixed(0)}KB → assets/images/hero-bg.jpg`);
      return;
    }
  }
  throw new Error('No image in response');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
