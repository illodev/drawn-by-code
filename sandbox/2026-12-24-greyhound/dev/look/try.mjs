// A paint that works on the finished picture, alone: node dev/look/try.mjs <paint file> <Global> <in.png> <out.png> [json options]
import { execFileSync } from 'node:child_process'; import fs from 'node:fs';
const [, , mod, name, src, out, o] = process.argv, P = new Function(fs.readFileSync(mod, 'utf8') + `;return ${name}`)();
const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', src]).toString().trim().split(',').map(Number);
const px = new Uint8ClampedArray(execFileSync('ffmpeg', ['-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 28 })), t = Date.now(), n = P.paint(px, w, h, o ? JSON.parse(o) : {});
console.log(`${w}x${h}`, n, Date.now() - t, 'ms'); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-i', '-', out], { input: Buffer.from(px.buffer) });
