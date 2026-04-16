/**
 * Replaces all <img src="..."> tags in section files with local asset paths.
 * Run after generate-images.js completes.
 */

const fs = require('fs');
const path = require('path');

const SECTIONS_DIR = path.join(__dirname, 'sections');

// Section-specific ordered image lists
const whyUsIcons = [
  'assets/images/why-fast-service.jpg',
  'assets/images/why-protection.jpg',
  'assets/images/why-flexible-scheduling.jpg',
  'assets/images/why-cleanup.jpg',
  'assets/images/why-insurance.jpg',
  'assets/images/why-equipment.jpg',
  'assets/images/why-experience.jpg',
  'assets/images/why-satisfaction.jpg',
];

const stepIcons = [
  'assets/images/step-1-quote.jpg',
  'assets/images/step-2-calendar.jpg',
  'assets/images/step-3-relax.jpg',
];

const gallery = [
  'assets/images/gallery-1-truck-driveway.jpg',
  'assets/images/gallery-2-climber-chainsaw.jpg',
  'assets/images/gallery-3-crew-cleanup.jpg',
  'assets/images/gallery-4-night-emergency.jpg',
  'assets/images/gallery-5-bucket-truck.jpg',
  'assets/images/gallery-6-stacked-logs.jpg',
  'assets/images/gallery-7-truck-loaded.jpg',
  'assets/images/gallery-8-crane-tree.jpg',
];

// Map image alt text → local file
const altToLocal = [
  { alt: /alt="George Salinas Tree Service"/, src: 'assets/images/gstp-logo.png' },
  { alt: /alt="Pyramid Tree Service"/, src: 'assets/images/gstp-logo.png' },
  { alt: /alt="Trust badges[^"]*"/, src: 'assets/images/trust-badges.jpg' },
  { alt: /alt="Tree Removal"/, src: 'assets/images/service-tree-removal.jpg' },
  { alt: /alt="Trimming &amp; Pruning"/, src: 'assets/images/service-trimming-pruning.jpg' },
  { alt: /alt="Stump Grinding"/, src: 'assets/images/service-stump-grinding.jpg' },
  { alt: /alt="Landscaping"/, src: 'assets/images/service-landscaping.jpg' },
  { alt: /alt="Curb Edging"/, src: 'assets/images/service-curb-edging.jpg' },
  { alt: /alt="Full Cleanup"/, src: 'assets/images/service-full-cleanup.jpg' },
  { alt: /alt="Sacramento service area map"/, src: 'assets/images/sacramento-map.jpg' },
];

function replaceImgSrc(html, srcReplaceFn) {
  // Replace <img ...src="..."...> by passing the existing src to srcReplaceFn
  return html.replace(/<img\b([^>]*?)\bsrc="([^"]*)"([^>]*)>/g, (match, before, oldSrc, after) => {
    const newSrc = srcReplaceFn(oldSrc, before + after);
    if (newSrc === null) return match;
    return `<img${before}src="${newSrc}"${after}>`;
  });
}

let totalChanges = 0;

for (const f of fs.readdirSync(SECTIONS_DIR).filter((x) => x.endsWith('.html'))) {
  const fp = path.join(SECTIONS_DIR, f);
  let html = fs.readFileSync(fp, 'utf8');
  let changes = 0;

  // 1. Section-specific ordered replacements (must run BEFORE alt-based)
  if (f === 'section-05-why-us.html') {
    let i = 0;
    html = replaceImgSrc(html, (oldSrc, attrs) => {
      // Match by alt="" (empty alt, used in why-us cards)
      if (/alt=""/.test(attrs) && i < whyUsIcons.length) {
        const newSrc = whyUsIcons[i++];
        changes++;
        return newSrc;
      }
      return null;
    });
  } else if (f === 'section-07-how-it-works.html') {
    let i = 0;
    html = replaceImgSrc(html, (oldSrc, attrs) => {
      if (/alt=""/.test(attrs) && i < stepIcons.length) {
        const newSrc = stepIcons[i++];
        changes++;
        return newSrc;
      }
      return null;
    });
  } else if (f === 'section-10-gallery.html') {
    let i = 0;
    html = replaceImgSrc(html, (oldSrc, attrs) => {
      if (/alt=""/.test(attrs) && i < gallery.length) {
        const newSrc = gallery[i++];
        changes++;
        return newSrc;
      }
      return null;
    });
  }

  // 2. Alt-text-based replacements for the rest
  for (const { alt, src } of altToLocal) {
    html = replaceImgSrc(html, (oldSrc, attrs) => {
      if (alt.test(attrs)) {
        changes++;
        return src;
      }
      return null;
    });
  }

  // 3. Replace any leftover background-image: none with hero photo on section 2
  if (f === 'section-02-hero.html') {
    html = html.replace(
      /background-color: #1a3a25;\s*background-image: linear-gradient\(180deg, #1a3a25 0%, #0f2618 100%\);/,
      `background-image: linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.55)), url('assets/images/hero-bg-night-emergency.jpg');\n    background-repeat: no-repeat;\n    background-position: center center;\n    background-size: cover;`
    );
    changes++;
  }

  fs.writeFileSync(fp, html);
  console.log(`✓ ${f} — ${changes} changes`);
  totalChanges += changes;
}

console.log(`\nTotal: ${totalChanges} image references updated`);
