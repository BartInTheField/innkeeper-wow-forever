// Turns every .svg in assets/icons into a .png (256 px) and a Windows .ico (16 to 256 px), and draws
// sheet.png with all of them at desktop, taskbar and title-bar size. Run: npx electron tools/render-icons.js
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'assets', 'icons');
const SIZES = [16, 24, 32, 48, 64, 128, 256];

// One hidden window draws every page in turn: a new window per page made the second load fail.
let win = null;
async function capture(file, width, height) {
  win = win || new BrowserWindow({ width, height, useContentSize: true, show: false, frame: false, transparent: true });
  win.setContentSize(width, height);
  await win.loadFile(file);
  await new Promise((r) => setTimeout(r, 400));
  return win.webContents.capturePage();
}

process.on('unhandledRejection', (error) => {
  console.error(error);
  app.exit(1);
});

// An .ico file is a small directory followed by one image per size; each image may be a PNG file as is.
function ico(pngs) {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach(({ size, data }, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(size === 256 ? 0 : size, entry); // width; 0 stands for 256
    header.writeUInt8(size === 256 ? 0 : size, entry + 1); // height
    header.writeUInt16LE(1, entry + 4); // colour planes
    header.writeUInt16LE(32, entry + 6); // bits per pixel
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...pngs.map((p) => p.data)]);
}

app.whenReady().then(async () => {
  const names = fs.readdirSync(dir).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4));
  for (const name of names) {
    const page = path.join(dir, `${name}.render.html`);
    fs.writeFileSync(page, `<body style="margin:0;background:transparent"><img src="${name}.svg" width="256" height="256" style="display:block">`);
    const full = (await capture(page, 256, 256)).resize({ width: 256, height: 256, quality: 'best' });
    fs.unlinkSync(page);
    fs.writeFileSync(path.join(dir, `${name}.png`), full.toPNG());
    const pngs = SIZES.map((size) => ({ size, data: full.resize({ width: size, height: size, quality: 'best' }).toPNG() }));
    fs.writeFileSync(path.join(dir, `${name}.ico`), ico(pngs));
  }

  const cell = (name) =>
    `<div class="cell"><b>${name}</b><div class="row dark"><img src="${name}.png" width="160"><img src="${name}.png" width="48"><img src="${name}.png" width="32"><img src="${name}.png" width="16"></div>` +
    `<div class="row light"><img src="${name}.png" width="48"><img src="${name}.png" width="32"><img src="${name}.png" width="16"></div></div>`;
  const sheet = path.join(dir, 'sheet.html');
  fs.writeFileSync(
    sheet,
    `<style>body{margin:0;background:#16161a;color:#eee;font:16px "Segoe UI";display:flex;gap:16px;padding:16px}
     .cell{display:flex;flex-direction:column;gap:8px;align-items:center}.row{display:flex;gap:14px;align-items:flex-end;padding:12px;border-radius:8px}
     .dark{background:#24303c}.light{background:#e9e9ec}</style>${names.map(cell).join('')}`
  );
  const image = await capture(sheet, names.length * 340, 330);
  fs.unlinkSync(sheet);
  fs.writeFileSync(path.join(dir, 'sheet.png'), image.toPNG());
  app.quit();
});
