const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const sourceDir = path.join(__dirname, 'source');
const outputDir = path.join(__dirname, 'png');
fs.mkdirSync(outputDir, { recursive: true });

async function render() {
  const files = fs.readdirSync(sourceDir).filter((file) => file.endsWith('.svg')).sort();
  for (const file of files) {
    const source = path.join(sourceDir, file);
    const output = path.join(outputDir, file.replace(/\.svg$/, '.png'));
    await sharp(source, { density: 144 })
      .resize(1600, 1200, { fit: 'fill' })
      .png({ compressionLevel: 9, quality: 100 })
      .toFile(output);
    console.log(`${file} -> ${path.basename(output)}`);
  }
}

render().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

