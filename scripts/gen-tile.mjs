// Generates a simple 256x256 solid-color PNG tile used by the e2e test server.
import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.join(__dirname, '..', '.e2e-build', 'tile.png');

const width = 256;
const height = 256;
// Solid blue-ish tile with slight vertical variation so tiles are distinguishable.
const raw = Buffer.alloc((width * 4 + 1) * height);
for (let y = 0; y < height; y++) {
	const rowStart = y * (width * 4 + 1);
	raw[rowStart] = 0; // filter none
	for (let x = 0; x < width; x++) {
		const offset = rowStart + 1 + x * 4;
		raw[offset] = 60;
		raw[offset + 1] = 120;
		raw[offset + 2] = 200;
		raw[offset + 3] = 255;
	}
}

function crc32(buffer) {
	let table = crc32.table;
	if (!table) {
		table = crc32.table = new Int32Array(256);
		for (let n = 0; n < 256; n++) {
			let c = n;
			for (let k = 0; k < 8; k++) {
				c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
			}
			table[n] = c;
		}
	}
	let crc = -1;
	for (let i = 0; i < buffer.length; i++) {
		crc = (crc >>> 8) ^ table[(crc ^ buffer[i]) & 0xff];
	}
	return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
	const length = Buffer.alloc(4);
	length.writeUInt32BE(data.length);
	const typeBuf = Buffer.from(type, 'ascii');
	const crcBuf = Buffer.alloc(4);
	crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
	return Buffer.concat([length, typeBuf, data, crcBuf]);
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(width, 0);
ihdr.writeUInt32BE(height, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 6; // color type RGBA
ihdr[10] = 0;
ihdr[11] = 0;
ihdr[12] = 0;

const png = Buffer.concat([
	Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
	chunk('IHDR', ihdr),
	chunk('IDAT', zlib.deflateSync(raw)),
	chunk('IEND', Buffer.alloc(0)),
]);

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, png);
console.log(`tile written to ${outPath}`);
