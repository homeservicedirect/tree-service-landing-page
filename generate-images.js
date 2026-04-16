/**
 * Generate all landing page images for pyramid-style-sacramento via Gemini.
 * Saves to assets/images/{name}.jpg locally — no WordPress upload.
 *
 * Run: node generate-images.js
 *
 * Brand: George Salinas Tree Service — Sacramento, CA
 * Crew: branded green & black work shirts with white "GSTP" tree logo,
 *       hard hats, harnesses, and chainsaws/equipment.
 * Vehicles: white pickup trucks with green Pyramid Tree Service logo decals.
 * Location: Sacramento, California — oak trees, suburban residential streets,
 *           clear blue California sky, dry warm climate.
 * Style: bright, professional photographic, action shots.
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');

const GEMINI_KEY = 'AIzaSyCeneInV1QPAD3z11FtPqspY4Zch8FkyIc';
const OUT_DIR = path.join(__dirname, 'assets', 'images');

const BRAND_SUFFIX =
  ' Crew wears matching green & black work shirts with white "GSTP" tree logo, hard hats, harnesses, and chainsaws. Setting: Sacramento, California suburban residential street with mature oak trees, clear blue California sky, dry warm climate. Photographic, bright daylight, professional landscaping company action shot, no text overlays, no watermarks.';

// All images to generate
const IMAGES = [
  // ============== HERO PHOTO ==============
  {
    name: 'hero-bg-night-emergency',
    prompt: 'Wide panoramic dramatic photo of professional tree service crew responding to emergency tree damage at dusk in a Sacramento residential neighborhood. A massive oak tree limb has fallen across a driveway. Crew is illuminated by truck headlights and floodlights working safely with chainsaws. Dramatic moody lighting, deep shadows, urgent but controlled scene. Wide aspect 16:9.',
    aspect: '16:9',
  },

  // ============== SERVICE TILES (6) ==============
  {
    name: 'service-tree-removal',
    prompt: 'Professional tree service worker in Sacramento safely removing a large oak tree from a residential property using climbing harness and chainsaw. Bright sunny day. Square 1:1 aspect.',
    aspect: '1:1',
  },
  {
    name: 'service-trimming-pruning',
    prompt: 'Certified arborist precision trimming branches on a healthy oak tree in a Sacramento backyard. Worker on extension ladder using pole pruner. Suburban residential setting. Square 1:1 aspect.',
    aspect: '1:1',
  },
  {
    name: 'service-stump-grinding',
    prompt: 'Industrial stump grinder grinding down a large tree stump in a Sacramento residential front yard. Wood chips spraying. Worker operating equipment safely. Square 1:1 aspect.',
    aspect: '1:1',
  },
  {
    name: 'service-landscaping',
    prompt: 'Beautifully landscaped Sacramento residential front yard with mature oak trees, manicured lawn, and decorative shrubs. Crisp clean curb appeal. Bright sunny day. Square 1:1 aspect.',
    aspect: '1:1',
  },
  {
    name: 'service-curb-edging',
    prompt: 'Crisp, clean curb edging along a walkway with fresh mulch and trimmed grass at a Sacramento residence. Professional finish. Bright sunny day. Square 1:1 aspect.',
    aspect: '1:1',
  },
  {
    name: 'service-full-cleanup',
    prompt: 'Pristine spotless Sacramento residential yard after tree service cleanup. Three large blue tarp bags filled with leaves and branches stacked neatly at the curb. No debris remaining on lawn. Square 1:1 aspect.',
    aspect: '1:1',
  },

  // ============== HOW IT WORKS (3 step icons) ==============
  {
    name: 'step-1-quote',
    prompt: 'Modern flat-style line icon illustration of a clipboard with a checkmark and a price tag. Minimalist black line drawing on white background. Square format. No text.',
    aspect: '1:1',
    skipBrand: true,
  },
  {
    name: 'step-2-calendar',
    prompt: 'Modern flat-style line icon illustration of a calendar with a checkmark on a date. Minimalist black line drawing on white background. Square format. No text.',
    aspect: '1:1',
    skipBrand: true,
  },
  {
    name: 'step-3-relax',
    prompt: 'Modern flat-style line icon illustration of a person relaxing in a lounge chair with a tree in the background. Minimalist black line drawing on white background. Square format. No text.',
    aspect: '1:1',
    skipBrand: true,
  },

  // ============== WHY US 8 ICONS ==============
  {
    name: 'why-fast-service',
    prompt: 'Modern flat-style line icon illustration of a stopwatch showing 24 hours. Minimalist black line drawing on white background. Square format. No text.',
    aspect: '1:1',
    skipBrand: true,
  },
  {
    name: 'why-protection',
    prompt: 'Modern flat-style line icon illustration of a worker wearing a hard hat with a protective shield around them. Minimalist black line drawing on white background. Square format. No text.',
    aspect: '1:1',
    skipBrand: true,
  },
  {
    name: 'why-flexible-scheduling',
    prompt: 'Modern flat-style line icon illustration of a calendar with clock arrows. Minimalist black line drawing on white background. Square format. No text.',
    aspect: '1:1',
    skipBrand: true,
  },
  {
    name: 'why-cleanup',
    prompt: 'Modern flat-style line icon illustration of a broom and dustpan with sparkles. Minimalist black line drawing on white background. Square format. No text.',
    aspect: '1:1',
    skipBrand: true,
  },
  {
    name: 'why-insurance',
    prompt: 'Modern flat-style line icon illustration of a hand holding a small house with a dollar sign shield. Minimalist black line drawing on white background. Square format. No text.',
    aspect: '1:1',
    skipBrand: true,
  },
  {
    name: 'why-equipment',
    prompt: 'Modern flat-style line icon illustration of a wood chipper truck. Minimalist black line drawing on white background. Square format. No text.',
    aspect: '1:1',
    skipBrand: true,
  },
  {
    name: 'why-experience',
    prompt: 'Modern flat-style line icon illustration of a person standing on top of a star with a checkmark. Minimalist black line drawing on white background. Square format. No text.',
    aspect: '1:1',
    skipBrand: true,
  },
  {
    name: 'why-satisfaction',
    prompt: 'Modern flat-style line icon illustration of a thumbs up with a heart. Minimalist black line drawing on white background. Square format. No text.',
    aspect: '1:1',
    skipBrand: true,
  },

  // ============== BEHIND THE SCENES GALLERY (8) ==============
  {
    name: 'gallery-1-truck-driveway',
    prompt: 'White Pyramid Tree Service pickup truck with green logo parked in a Sacramento residential driveway, equipment loaded in the back. Crew member walking toward the truck with chainsaw. Square 1:1 aspect.',
    aspect: '1:1',
  },
  {
    name: 'gallery-2-climber-chainsaw',
    prompt: 'Tree climber high in an oak tree in Sacramento using a chainsaw, harness clipped securely. View from below looking up. Bright California sky. Square 1:1 aspect.',
    aspect: '1:1',
  },
  {
    name: 'gallery-3-crew-cleanup',
    prompt: 'Three Sacramento tree service crew members raking and bagging branches and leaves in a residential yard after a tree removal. Teamwork shot. Square 1:1 aspect.',
    aspect: '1:1',
  },
  {
    name: 'gallery-4-night-emergency',
    prompt: 'Night-time emergency tree response in a Sacramento residential street. Crew working under truck-mounted floodlights to clear a fallen tree. Dramatic lighting. Square 1:1 aspect.',
    aspect: '1:1',
  },
  {
    name: 'gallery-5-bucket-truck',
    prompt: 'Bucket truck with arm extended into a Sacramento oak tree, worker in the bucket trimming high branches. Sunny California day. Square 1:1 aspect.',
    aspect: '1:1',
  },
  {
    name: 'gallery-6-stacked-logs',
    prompt: 'Neatly stacked freshly cut oak logs in a Sacramento residential driveway after a tree removal job. Wood chips on the ground. Square 1:1 aspect.',
    aspect: '1:1',
  },
  {
    name: 'gallery-7-truck-loaded',
    prompt: 'Pyramid Tree Service truck fully loaded with massive oak tree branches and trunks, parked in a Sacramento neighborhood. Two crew members securing the load. Square 1:1 aspect.',
    aspect: '1:1',
  },
  {
    name: 'gallery-8-crane-tree',
    prompt: 'Large crane carefully lowering a section of removed oak tree to the ground in a tight Sacramento backyard. Crew member spotting from below. Square 1:1 aspect.',
    aspect: '1:1',
  },

  // ============== TRUST BADGES STRIP ==============
  {
    name: 'trust-badges',
    prompt: 'Horizontal row of four trust badges side by side: BBB Accredited Business badge, A+ Rating badge, HomeAdvisor Elite Service badge, and 100% Satisfaction Guaranteed badge. Clean professional badge design with simple icons. Solid colors. Wide horizontal aspect ratio.',
    aspect: '16:9',
    skipBrand: true,
  },

  // ============== SACRAMENTO MAP ==============
  {
    name: 'sacramento-map',
    prompt: 'Stylized illustrated map of the Sacramento, California metropolitan area showing the American River, downtown Sacramento, and surrounding suburbs. Clean modern map design with green parks, blue rivers, and grey streets. Pin marker labeled "Sacramento" in the center. No watermarks. Wide aspect 4:3.',
    aspect: '4:3',
    skipBrand: true,
  },
];

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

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
  fs.mkdirSync(OUT_DIR, { recursive: true });
  console.log(`\n=== Generating ${IMAGES.length} images for pyramid-style-sacramento ===\n`);

  let success = 0,
    skip = 0,
    fail = 0;

  for (let i = 0; i < IMAGES.length; i++) {
    const img = IMAGES[i];
    const dest = path.join(OUT_DIR, img.name + '.jpg');

    if (fs.existsSync(dest)) {
      console.log(`[${i + 1}/${IMAGES.length}] ${img.name} — already exists, skipping`);
      skip++;
      continue;
    }

    const fullPrompt = img.skipBrand ? img.prompt : img.prompt + BRAND_SUFFIX;
    console.log(`[${i + 1}/${IMAGES.length}] ${img.name} ...`);

    try {
      const buffer = await generateImage(fullPrompt);
      fs.writeFileSync(dest, buffer);
      console.log(`  ✓ ${(buffer.length / 1024).toFixed(0)}KB → ${img.name}.jpg`);
      success++;
    } catch (err) {
      console.error(`  ✗ ${err.message}`);
      fail++;
    }

    // Rate limit
    if (i < IMAGES.length - 1) await delay(5000);
  }

  console.log(`\n=== Done: ${success} new, ${skip} skipped, ${fail} failed ===`);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
