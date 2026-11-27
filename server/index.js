// Requires LibreOffice installed on the server (apt install libreoffice) for Office/PDF conversions.
const express = require('express'),
  multer = require('multer'),
  cors = require('cors'),
  fs = require('fs'),
  path = require('path'),
  crypto = require('crypto');
const lo = require('libreoffice-convert');
const { PDFDocument, StandardFonts } = require('pdf-lib');
const app = express();
app.use(cors());
const up = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 },
});
const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });
app.use('/files', express.static(OUT));
const office = (buf, ext) =>
  new Promise((res, rej) =>
    lo.convert(buf, ext, undefined, (e, d) => (e ? rej(e) : res(d)))
  );
const handlers = {
  doc2pdf: (b) => office(b, '.pdf'),
  xls2pdf: (b) => office(b, '.pdf'),
  ppt2pdf: (b) => office(b, '.pdf'),
  pdf2doc: (b) => office(b, '.docx'),
  pdf2xls: (b) => office(b, '.xlsx'),
  pdf2txt: (b) => office(b, '.txt'),
  async img2pdf(b, f) {
    const d = await PDFDocument.create();
    const img = /png$/i.test(f.originalname)
      ? await d.embedPng(b)
      : await d.embedJpg(b);
    const p = d.addPage([img.width, img.height]);
    p.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
    return Buffer.from(await d.save());
  },
  async txt2pdf(b) {
    const d = await PDFDocument.create();
    const font = await d.embedFont(StandardFonts.Courier);
    let page = d.addPage(),
      y = 800;
    for (const line of b.toString('utf8').split(/\r?\n/)) {
      if (y < 40) {
        page = d.addPage();
        y = 800;
      }
      page.drawText(line.slice(0, 90), { x: 40, y, size: 10, font });
      y -= 14;
    }
    return Buffer.from(await d.save());
  },
};
const EXT = {
  doc2pdf: 'pdf',
  xls2pdf: 'pdf',
  ppt2pdf: 'pdf',
  img2pdf: 'pdf',
  txt2pdf: 'pdf',
  pdf2doc: 'docx',
  pdf2xls: 'xlsx',
  pdf2txt: 'txt',
};
app.post('/convert', up.single('file'), async (req, res) => {
  try {
    const h = handlers[req.body.tool];
    if (!h || !req.file)
      return res.status(400).json({ error: 'Invalid request' });
    const out = await h(req.file.buffer, req.file);
    const name = crypto.randomUUID() + '.' + EXT[req.body.tool];
    fs.writeFileSync(path.join(OUT, name), out);
    setTimeout(() => fs.unlink(path.join(OUT, name), () => {}), 10 * 60 * 1000);
    res.json({ url: '/files/' + name });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Conversion failed on server' });
  }
});
app.listen(4000, () => console.log('Converter API on :4000'));
