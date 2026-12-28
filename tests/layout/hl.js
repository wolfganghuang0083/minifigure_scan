// what the layout checks need on top of h.js: a browser with a fake camera, a local stand-in for the recognition service, and a count of camera requests
const h = require('./h.js');
const { chromium } = h;
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAFklEQVR4nGP8z8Dwn4EIwESMolGF1FMIAD2cAg7DsKOeAAAAAElFTkSuQmCC', 'base64');
const item = (id, name, score) => ({ id, name, img_url: 'https://storage.googleapis.com/brickognize-static/thumbnails/v5.0/fig/' + id + '/0.webp', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?M=' + id }], category: 'Star Wars', type: 'fig', score });
// opts.deny: the camera request is refused (NotAllowedError), as when the person says no
async function openCam(opts) {
  opts = opts || {};
  const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const o = await h.open({ browser, ctx: Object.assign({ permissions: ['camera'] }, opts.ctx || {}) });
  o.api = [];
  // the recognition service and its pictures: answered here, never sent out (registered after h.js's catch-all, so these win)
  await o.ctx.route('https://api.brickognize.com/**', async route => {
    o.api.push(route.request().url());
    const hd = { 'access-control-allow-origin': '*' };
    if (route.request().url().endsWith('/health/')) return route.fulfill({ status: 200, headers: hd, contentType: 'application/json', body: '{"success":true}' });
    await new Promise(r => setTimeout(r, 120));
    return route.fulfill({ status: 200, headers: hd, contentType: 'application/json', body: JSON.stringify({ listing_id: 'abc', bounding_box: { left: 100, upper: 80, right: 300, lower: 400, image_width: 480, image_height: 640, score: 0.9 }, items: [item('sw0585', 'Stormtrooper', 0.93), item('sw0002', 'Boba Fett', 0.61)] }) });
  });
  await o.ctx.route('https://storage.googleapis.com/**', route => route.fulfill({ status: 200, contentType: 'image/png', body: PNG }));
  // count the camera requests the page makes (and refuse them when asked to)
  await o.ctx.addInitScript(deny => {
    window.__gum = 0;
    const md = navigator.mediaDevices, real = md && md.getUserMedia ? md.getUserMedia.bind(md) : null;
    if (real) md.getUserMedia = c => { window.__gum++; return deny ? Promise.reject(new DOMException('no', 'NotAllowedError')) : real(c); };
  }, !!opts.deny);
  return o;
}
const camState = page => page.evaluate(() => ({ view: Array.from(document.querySelectorAll('main > section')).filter(s => !s.hidden).map(s => s.id).join(), hash: location.hash, stage: document.querySelector('#stage').dataset.state, gum: window.__gum, live: !!document.querySelector('#video').srcObject,
  msg: document.querySelector('#camMsg').hidden ? '' : document.querySelector('#camMsg').textContent, cur: (document.querySelector('.tabbar a[aria-current]') || { dataset: {} }).dataset.tab, title: document.querySelector('#viewTitle').textContent, res: !!document.querySelector('#resHead') }));
const pick = page => page.setInputFiles('#file', { name: 'p.png', mimeType: 'image/png', buffer: PNG });
module.exports = Object.assign({}, h, { openCam, camState, pick, PNG });
