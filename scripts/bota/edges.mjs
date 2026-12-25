// Films store colors for four pixels at once. Without this, the black of the empty
// pixels would run into the edges, so the colors go on a little outside of the picture.

/** Gives empty pixels the color of what is near them. Works on straight RGBA, in place */
export function fillAround(pixels, width, height) {
  // Smaller and smaller copies, in which the empty places are filled from their neighbors
  const levels = [];
  let [w, h] = [width, height];
  let now = new Float32Array(w * h * 4);
  for (let i = 0; i < now.length; i += 4) {
    const a = pixels[i + 3] / 255;
    now[i] = pixels[i] * a;
    now[i + 1] = pixels[i + 1] * a;
    now[i + 2] = pixels[i + 2] * a;
    now[i + 3] = a;
  }
  levels.push({ w, h, data: now });
  while (w > 1 || h > 1) {
    const [nw, nh] = [Math.ceil(w / 2), Math.ceil(h / 2)];
    const next = new Float32Array(nw * nh * 4);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const from = (y * w + x) * 4;
        const to = ((y >> 1) * nw + (x >> 1)) * 4;
        for (let c = 0; c < 4; c++) next[to + c] += now[from + c];
      }
    [w, h, now] = [nw, nh, next];
    levels.push({ w, h, data: now });
  }
  for (let l = levels.length - 2; l >= 0; l--) {
    const { w: lw, h: lh, data } = levels[l];
    const above = levels[l + 1];
    for (let y = 0; y < lh; y++)
      for (let x = 0; x < lw; x++) {
        const i = (y * lw + x) * 4;
        if (data[i + 3] > 0.02) continue;
        const from = ((y >> 1) * above.w + (x >> 1)) * 4;
        for (let c = 0; c < 4; c++) data[i + c] = above.data[from + c];
      }
  }
  const { data } = levels[0];
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] > 5) continue;
    const a = data[i + 3] || 1;
    for (let c = 0; c < 3; c++) pixels[i + c] = Math.min(255, data[i + c] / a);
    pixels[i + 3] = 0;
  }
  return pixels;
}
