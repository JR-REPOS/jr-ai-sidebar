import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const srcImage = './src/assets/images/logo_ai_sidebar_1785215640988.jpg';
const destDir = './public';

if (!fs.existsSync(destDir)){
    fs.mkdirSync(destDir, { recursive: true });
}

async function resize() {
  try {
    if (!fs.existsSync(srcImage)) {
      console.error(`Source image not found at ${srcImage}`);
      process.exit(1);
    }
    await sharp(srcImage).resize(16, 16).png().toFile(path.join(destDir, 'icon16.png'));
    await sharp(srcImage).resize(48, 48).png().toFile(path.join(destDir, 'icon48.png'));
    await sharp(srcImage).resize(128, 128).png().toFile(path.join(destDir, 'icon128.png'));
    console.log('Chrome Extension PNG icons generated successfully in /public!');
  } catch (err) {
    console.error('Error generating icons:', err);
    process.exit(1);
  }
}

resize();
