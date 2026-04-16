/**
 * Generate 6 service tile icons matching the "why-us" line-art style:
 * thick black line drawing on a mint-green circle background, transparent outside.
 *
 * Run: node regen-service-icons.js
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');

const GEMINI_KEY = 'AIzaSyCeneInV1QPAD3z11FtPqspY4Zch8FkyIc';
const OUT_DIR = path.join(__dirname, 'assets', 'images');

const STYLE =
  ' The icon should be LARGE and CENTERED, filling about 80 percent of the square canvas. Style: thick bold black outline line-art illustration (outline only, not filled), with a soft pale mint-green radial gradient glow/halo behind the icon (color similar to #C6F0D2 fading to transparent at the edges). Pure white background outside the halo, no solid hard circle frame, no text, no labels, no numbers, no letters, no other colors. Minimalist flat icon, Noun Project style, monochrome black strokes, consistent stroke weight. The icon must be perfectly centered both horizontally and vertically. Square 1:1 aspect ratio, 1024x1024 pixels.';

const ICONS = [
  { name: 'icon-service-removal', subject: 'a single tall tree being cut at its trunk by a chainsaw blade' },
  { name: 'icon-service-trimming', subject: 'a pair of hand pruning shears cutting a small leafy branch' },
  { name: 'icon-service-emergency', subject: 'an exclamation mark inside a shield with a small tree beside it' },
  { name: 'icon-service-pruning', subject: 'a healthy tree with small scissors trimming its canopy' },
  { name: 'icon-service-stump', subject: 'a round tree stump with rings on top and a small sprout' },
  { name: 'icon-service-land-clearing', subject: 'a bulldozer clearing brush and small trees from a lot' },
];

async function gen(prompt) {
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
  for (let i = 0; i < ICONS.length; i++) {
    const ic = ICONS[i];
    const dest = path.join(OUT_DIR, ic.name + '.png');
    const prompt = 'Flat minimalist icon of ' + ic.subject + '.' + STYLE;
    console.log(`[${i + 1}/${ICONS.length}] ${ic.name} ...`);
    try {
      const buf = await gen(prompt);
      fs.writeFileSync(dest, buf);
      console.log(`  ✓ ${(buf.length / 1024).toFixed(0)}KB`);
    } catch (e) {
      console.error(`  ✗ ${e.message}`);
    }
    if (i < ICONS.length - 1) await new Promise((r) => setTimeout(r, 5000));
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
