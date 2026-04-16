const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');
const GEMINI_KEY = 'AIzaSyCeneInV1QPAD3z11FtPqspY4Zch8FkyIc';
const OUT = path.join(__dirname, 'assets', 'images', 'service-area-map.jpg');
const PROMPT =
  'Clean, modern, stylized service area map for a tree service company in Sacramento, California. The map shows Sacramento at the center with a green pin marker labeled "GSTP". Surrounding cities shown as smaller dots with labels: Roseville, Folsom, Elk Grove, Davis, Citrus Heights, Rancho Cordova, Woodland, West Sacramento. The service area is indicated by a soft green shaded circle covering the Sacramento metropolitan area. Clean white background, green (#038435) accents, professional business map style like you would see on a company website. Rivers (Sacramento River, American River) shown as thin blue lines. Major highways (I-5, I-80, Highway 50) shown as thin gray lines. No photos, no 3D, flat 2D map illustration style. 4:3 aspect ratio.';

async function main() {
  const genAI = new GoogleGenerativeAI(GEMINI_KEY);
  const model = genAI.getGenerativeModel({
    model: 'gemini-3-pro-image-preview',
    generationConfig: { responseModalities: ['image', 'text'] },
  });
  console.log('Generating service area map...');
  const result = await model.generateContent(PROMPT);
  for (const part of result.response.candidates[0].content.parts) {
    if (part.inlineData) {
      const buf = Buffer.from(part.inlineData.data, 'base64');
      fs.writeFileSync(OUT, buf);
      console.log(`✓ ${(buf.length / 1024).toFixed(0)}KB`);
      return;
    }
  }
}
main().catch(e => { console.error(e); process.exit(1); });
