// Logo da capa: reduz a imagem, tira o fundo (cor das bordas) e corta a sobra transparente.
// Resultado em data URL (WebP com transparência; PNG se o navegador não gerar WebP), pequeno para caber no Firestore.

export const LOGO_LADO_MAX = 480;

export function lerArquivo(arquivo) {
  return new Promise((ok, erro) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = () => erro(new Error('Não foi possível ler a imagem.'));
    r.readAsDataURL(arquivo);
  });
}

function carregar(src) {
  return new Promise((ok, erro) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => erro(new Error('Arquivo não é uma imagem válida.'));
    img.src = src;
  });
}

// Cor de fundo: a mais comum entre os pixels da borda (agrupada em faixas de 16)
function corDoFundo(d, w, h) {
  const contagem = new Map();
  const somar = (x, y) => {
    const i = (y * w + x) * 4;
    if (d[i + 3] < 20) return;
    const k = `${d[i] >> 4},${d[i + 1] >> 4},${d[i + 2] >> 4}`;
    const c = contagem.get(k) || { n: 0, r: 0, g: 0, b: 0 };
    c.n += 1; c.r += d[i]; c.g += d[i + 1]; c.b += d[i + 2];
    contagem.set(k, c);
  };
  for (let x = 0; x < w; x++) { somar(x, 0); somar(x, h - 1); }
  for (let y = 0; y < h; y++) { somar(0, y); somar(w - 1, y); }
  let melhor = null;
  contagem.forEach((c) => { if (!melhor || c.n > melhor.n) melhor = c; });
  return melhor ? [melhor.r / melhor.n, melhor.g / melhor.n, melhor.b / melhor.n] : null;
}

// Apaga, a partir das bordas, os pixels parecidos com o fundo; a beirada do desenho fica suave
function tirarFundo(d, w, h, tolerancia) {
  const fundo = corDoFundo(d, w, h);
  if (!fundo) return;
  const lim = (tolerancia / 100) * 441; // 441 = distância máxima RGB
  const suave = lim * 1.6;
  const dist = (p) => {
    const i = p * 4;
    return Math.hypot(d[i] - fundo[0], d[i + 1] - fundo[1], d[i + 2] - fundo[2]);
  };
  const visto = new Uint8Array(w * h);
  const pilha = [];
  const entrar = (p) => { if (!visto[p]) { visto[p] = 1; pilha.push(p); } };
  for (let x = 0; x < w; x++) { entrar(x); entrar((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { entrar(y * w); entrar(y * w + w - 1); }
  while (pilha.length) {
    const p = pilha.pop();
    const i = p * 4;
    const dd = d[i + 3] < 20 ? 0 : dist(p);
    if (dd > suave) continue; // é desenho: para aqui
    if (dd <= lim) d[i + 3] = 0;
    else { d[i + 3] = Math.min(d[i + 3], Math.round(255 * ((dd - lim) / (suave - lim)))); continue; }
    const x = p % w;
    if (x > 0) entrar(p - 1);
    if (x < w - 1) entrar(p + 1);
    if (p >= w) entrar(p - w);
    if (p < w * (h - 1)) entrar(p + w);
  }
}

function recorte(d, w, h) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 12) {
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

// Guarda a imagem enviada já reduzida: permite refazer fundo e contorno depois, mesmo após recarregar
export async function reduzirOriginal(src) {
  const img = await carregar(src);
  const escala = Math.min(1, LOGO_LADO_MAX / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.naturalWidth * escala));
  c.height = Math.max(1, Math.round(img.naturalHeight * escala));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const webp = c.toDataURL('image/webp', 0.92);
  return webp.startsWith('data:image/webp') ? webp : c.toDataURL('image/png');
}

// Foto de fundo: reduzida e comprimida para caber na configuração do evento
export async function reduzirFoto(src, lado = 1000, qualidade = 0.72) {
  const img = await carregar(src);
  const escala = Math.min(1, lado / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.naturalWidth * escala));
  c.height = Math.max(1, Math.round(img.naturalHeight * escala));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const webp = c.toDataURL('image/webp', qualidade);
  return webp.startsWith('data:image/webp') ? webp : c.toDataURL('image/jpeg', qualidade);
}

// Contorno: a silhueta do desenho pintada na cor, carimbada em volta; a imagem cresce para caber
function comContorno(fonte, k, cor) {
  const silhueta = document.createElement('canvas');
  silhueta.width = fonte.width; silhueta.height = fonte.height;
  const s = silhueta.getContext('2d');
  s.drawImage(fonte, 0, 0);
  s.globalCompositeOperation = 'source-in';
  s.fillStyle = cor;
  s.fillRect(0, 0, fonte.width, fonte.height);
  const saida = document.createElement('canvas');
  saida.width = fonte.width + k * 2; saida.height = fonte.height + k * 2;
  const o = saida.getContext('2d');
  const passos = Math.max(24, k * 6);
  for (let r = k; r > 0; r -= Math.max(1, Math.floor(k / 3))) {
    for (let a = 0; a < passos; a++) {
      const ang = (a / passos) * Math.PI * 2;
      o.drawImage(silhueta, k + Math.cos(ang) * r, k + Math.sin(ang) * r);
    }
  }
  o.drawImage(fonte, k, k);
  return saida;
}

export async function processarLogo(original, { removerFundo = true, tolerancia = 12, contorno = 0, contornoCor = '#ffffff' } = {}) {
  const img = await carregar(original);
  const escala = Math.min(1, LOGO_LADO_MAX / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * escala));
  const h = Math.max(1, Math.round(img.naturalHeight * escala));
  const tela = document.createElement('canvas');
  tela.width = w; tela.height = h;
  const ctx = tela.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const dados = ctx.getImageData(0, 0, w, h);
  if (removerFundo) tirarFundo(dados.data, w, h, tolerancia);
  const r = recorte(dados.data, w, h) || { x: 0, y: 0, w, h };
  let saida = document.createElement('canvas');
  saida.width = r.w; saida.height = r.h;
  ctx.putImageData(dados, 0, 0);
  saida.getContext('2d').drawImage(tela, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h);
  if (contorno > 0) saida = comContorno(saida, Math.round(contorno), contornoCor);
  const webp = saida.toDataURL('image/webp', 0.9);
  return webp.startsWith('data:image/webp') ? webp : saida.toDataURL('image/png');
}
