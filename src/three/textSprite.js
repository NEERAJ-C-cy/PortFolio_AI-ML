import { CanvasTexture, LinearFilter, SRGBColorSpace, Sprite, SpriteMaterial } from 'three';

/**
 * Crisp, dependency-free 3D text labels rendered as sprites (canvas → texture).
 * Used for the OpenCV-style detection tags and the skill orbit labels so the
 * scene never has to fetch a font or a DOM overlay.
 */
export function makeTextSprite(text, options = {}) {
  const {
    color = '#00F0FF',
    bg = 'rgba(6, 8, 15, 0.78)',
    font = '600 30px "JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace',
    height = 0.3,
    border = true,
    paddingX = 14,
  } = options;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx.font = font;
  const tw = Math.ceil(ctx.measureText(text).width);
  const h = 48;
  canvas.width = tw + paddingX * 2;
  canvas.height = h;

  ctx.font = font;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, h);
  if (border) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, canvas.width - 3, h - 3);
  }
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, paddingX, h / 2 + 1);

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.minFilter = LinearFilter;
  tex.magFilter = LinearFilter;
  tex.generateMipmaps = false;

  const mat = new SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
  const sprite = new Sprite(mat);
  sprite.scale.set((canvas.width / h) * height, height, 1);
  sprite.renderOrder = 20;
  return sprite;
}

/** Soft radial glow texture shared by node halos. */
export function makeGlowTexture(size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.6)');
  g.addColorStop(0.6, 'rgba(255,255,255,0.12)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

/** Vertical gradient texture for hologram light cones. */
export function makeConeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.25)');
  g.addColorStop(1, 'rgba(255,255,255,0.9)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 128);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

export function disposeSprite(sprite) {
  sprite?.material?.map?.dispose();
  sprite?.material?.dispose();
}
