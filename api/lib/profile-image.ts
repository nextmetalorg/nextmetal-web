import { promises as fs } from 'fs';
import { join } from 'path';

function randomColor() {
  return '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0');
}

export async function generateProfileImage() {
  const svgPath = join(process.cwd(), 'public', 'nextmetal_b.svg');
  const baseSvg = await fs.readFile(svgPath, 'utf8');
  const colors = [randomColor(), randomColor()];
  let i = 0;
  return baseSvg.replace(/<path class="cls-1"/g, () => {
    const color = colors[i++] ?? colors[colors.length - 1];
    return `<path fill="${color}"`;
  });
}
