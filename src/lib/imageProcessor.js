/**
 * Core image processing using Canvas API — runs 100% client-side.
 */

export async function processImage(imageData, settings) {
  return new Promise((resolve, reject) => {
    try {
      const img = new window.Image();
      img.onload = async () => {
        try {
          const rotation = Number(settings.rotation) || 0;
          const quarterTurn = Math.abs(rotation % 180) === 90;
          let sourceX = 0;
          let sourceY = 0;
          let sourceWidth = img.naturalWidth;
          let sourceHeight = img.naturalHeight;
          let targetW = Math.max(1, Math.round(Number(settings.width) || img.naturalWidth));
          let targetH = Math.max(1, Math.round(Number(settings.height) || img.naturalHeight));

          if (settings.cropAspect && settings.cropAspect !== 'original') {
            const [ratioWidth, ratioHeight] = settings.cropAspect.split(':').map(Number);
            const visualRatio = ratioWidth / ratioHeight;
            const sourceRatio = quarterTurn ? 1 / visualRatio : visualRatio;
            const imageRatio = img.naturalWidth / img.naturalHeight;

            if (imageRatio > sourceRatio) {
              sourceWidth = img.naturalHeight * sourceRatio;
              sourceX = (img.naturalWidth - sourceWidth) / 2;
            } else {
              sourceHeight = img.naturalWidth / sourceRatio;
              sourceY = (img.naturalHeight - sourceHeight) / 2;
            }

            targetH = Math.max(1, Math.round(targetW / sourceRatio));
          }

          const canvas = document.createElement('canvas');
          canvas.width = quarterTurn ? targetH : targetW;
          canvas.height = quarterTurn ? targetW : targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas is not supported in this browser.');

          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.save();
          ctx.translate(canvas.width / 2, canvas.height / 2);
          if (rotation) ctx.rotate((rotation * Math.PI) / 180);
          if (settings.flipH) ctx.scale(-1, 1);
          if (settings.flipV) ctx.scale(1, -1);

          ctx.drawImage(
            img,
            sourceX, sourceY, sourceWidth, sourceHeight,
            -targetW / 2, -targetH / 2, targetW, targetH,
          );
          ctx.restore();

          applyImageAdjustments(ctx, canvas, settings);

          const fmt = (settings.outputFormat || 'JPEG').toUpperCase();
          if (fmt === 'PDF') {
            const pdfBlob = await canvasToPDF(canvas);
            resolve({
              url: URL.createObjectURL(pdfBlob),
              size: pdfBlob.size,
              width: canvas.width,
              height: canvas.height,
              format: 'PDF',
            });
            return;
          }

          const mimeType =
            fmt === 'PNG' ? 'image/png' :
            fmt === 'WEBP' ? 'image/webp' : 'image/jpeg';
          let blob;
          const targetSize = Number(settings.targetSizeKB);
          if (targetSize > 0) {
            const targetBytes = targetSize * (settings.targetSizeUnit === 'MB' ? 1024 * 1024 : 1024);
            let low = 0.01;
            let high = 1;
            blob = await canvasToBlob(canvas, mimeType, high);
            for (let iteration = 0; blob.size > targetBytes && iteration < 12; iteration++) {
              const quality = (low + high) / 2;
              const candidate = await canvasToBlob(canvas, mimeType, quality);
              if (candidate.size <= targetBytes) {
                low = quality;
                blob = candidate;
              } else {
                high = quality;
              }
              if (high - low < 0.005) break;
            }
          } else {
            blob = await canvasToBlob(canvas, mimeType, (settings.quality ?? 85) / 100);
          }

          resolve({
            url: URL.createObjectURL(blob),
            size: blob.size,
            width: canvas.width,
            height: canvas.height,
            format: fmt === 'JPG' ? 'JPG' : fmt,
          });
        } catch (error) {
          reject(error);
        }
      };
      img.onerror = () => reject(new Error('Could not decode the selected image.'));
      img.src = imageData.url;
    } catch (error) {
      reject(error);
    }
  });
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error(`Could not export image as ${mimeType}.`));
    }, mimeType, quality);
  });
}

function applyImageAdjustments(ctx, canvas, settings) {
  const { width, height } = canvas;
  const brightness = Number(settings.brightness ?? 100);
  const contrast = Number(settings.contrast ?? 100);
  const saturation = Number(settings.saturation ?? 100);
  const blur = Math.max(0, Number(settings.blur) || 0);
  const sharpness = Math.min(100, Math.max(0, Number(settings.sharpness) || 0));
  const filter = settings.filter || 'none';
  if (
    brightness === 100 &&
    contrast === 100 &&
    saturation === 100 &&
    blur === 0 &&
    sharpness === 0 &&
    filter === 'none'
  ) return;

  const image = ctx.getImageData(0, 0, width, height);
  const pixels = image.data;
  if (blur > 0) blurPixels(pixels, width, height, Math.round(blur));

  const brightnessFactor = brightness / 100;
  const contrastFactor = contrast / 100;
  const saturationFactor = saturation / 100;
  const vintage = filter === 'vintage';

  for (let index = 0; index < pixels.length; index += 4) {
    let red = pixels[index] * brightnessFactor;
    let green = pixels[index + 1] * brightnessFactor;
    let blue = pixels[index + 2] * brightnessFactor;

    red = (red - 127.5) * contrastFactor + 127.5;
    green = (green - 127.5) * contrastFactor + 127.5;
    blue = (blue - 127.5) * contrastFactor + 127.5;

    if (filter === 'grayscale') {
      const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722;
      red = luminance;
      green = luminance;
      blue = luminance;
    } else {
      const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722;
      red = luminance + (red - luminance) * saturationFactor;
      green = luminance + (green - luminance) * saturationFactor;
      blue = luminance + (blue - luminance) * saturationFactor;

      if (filter === 'sepia' || vintage) {
        const sepiaRed = red * 0.393 + green * 0.769 + blue * 0.189;
        const sepiaGreen = red * 0.349 + green * 0.686 + blue * 0.168;
        const sepiaBlue = red * 0.272 + green * 0.534 + blue * 0.131;
        const amount = vintage ? 0.35 : 1;
        red += (sepiaRed - red) * amount;
        green += (sepiaGreen - green) * amount;
        blue += (sepiaBlue - blue) * amount;
        if (vintage) {
          const vintageLuminance = red * 0.2126 + green * 0.7152 + blue * 0.0722;
          red = vintageLuminance + (red - vintageLuminance) * 1.3;
          green = vintageLuminance + (green - vintageLuminance) * 1.3;
          blue = vintageLuminance + (blue - vintageLuminance) * 1.3;
          red = (red - 127.5) * 1.1 + 127.5;
          green = (green - 127.5) * 1.1 + 127.5;
          blue = (blue - 127.5) * 1.1 + 127.5;
          red *= 1.05;
          green *= 1.05;
          blue *= 1.05;
        }
      } else if (filter === 'invert') {
        red = 255 - red;
        green = 255 - green;
        blue = 255 - blue;
      }
    }

    pixels[index] = red;
    pixels[index + 1] = green;
    pixels[index + 2] = blue;
  }

  if (sharpness > 0 && width > 2 && height > 2) {
    sharpenPixels(pixels, width, height, sharpness);
  }

  ctx.putImageData(image, 0, 0);
}

function blurPixels(pixels, width, height, radius) {
  const horizontal = new Uint8ClampedArray(pixels.length);

  for (let y = 0; y < height; y++) {
    const rowStart = y * width * 4;
    const sums = [0, 0, 0, 0];
    let count = 0;
    for (let x = 0; x < width; x++) {
      if (x === 0) {
        for (let sampleX = 0; sampleX <= Math.min(radius, width - 1); sampleX++) {
          const sample = rowStart + sampleX * 4;
          for (let channel = 0; channel < 4; channel++) sums[channel] += pixels[sample + channel];
          count++;
        }
      } else {
        const removeX = x - radius - 1;
        if (removeX >= 0) {
          const sample = rowStart + removeX * 4;
          for (let channel = 0; channel < 4; channel++) sums[channel] -= pixels[sample + channel];
          count--;
        }
        const addX = x + radius;
        if (addX < width) {
          const sample = rowStart + addX * 4;
          for (let channel = 0; channel < 4; channel++) sums[channel] += pixels[sample + channel];
          count++;
        }
      }

      const index = rowStart + x * 4;
      for (let channel = 0; channel < 4; channel++) horizontal[index + channel] = sums[channel] / count;
    }
  }

  for (let x = 0; x < width; x++) {
    const sums = [0, 0, 0, 0];
    let count = 0;
    for (let y = 0; y < height; y++) {
      if (y === 0) {
        for (let sampleY = 0; sampleY <= Math.min(radius, height - 1); sampleY++) {
          const sample = (sampleY * width + x) * 4;
          for (let channel = 0; channel < 4; channel++) sums[channel] += horizontal[sample + channel];
          count++;
        }
      } else {
        const removeY = y - radius - 1;
        if (removeY >= 0) {
          const sample = (removeY * width + x) * 4;
          for (let channel = 0; channel < 4; channel++) sums[channel] -= horizontal[sample + channel];
          count--;
        }
        const addY = y + radius;
        if (addY < height) {
          const sample = (addY * width + x) * 4;
          for (let channel = 0; channel < 4; channel++) sums[channel] += horizontal[sample + channel];
          count++;
        }
      }

      const index = (y * width + x) * 4;
      for (let channel = 0; channel < 4; channel++) pixels[index + channel] = sums[channel] / count;
    }
  }
}

function sharpenPixels(pixels, width, height, strength) {
  const source = new Uint8ClampedArray(pixels);
  const amount = strength / 100 * 0.65;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const index = (y * width + x) * 4;
      for (let channel = 0; channel < 3; channel++) {
        const neighbors =
          source[index - 4 + channel] +
          source[index + 4 + channel] +
          source[index - width * 4 + channel] +
          source[index + width * 4 + channel];
        pixels[index + channel] = source[index + channel] * (1 + 4 * amount) - neighbors * amount;
      }
    }
  }
}

/**
 * Convert canvas to a valid PDF using jsPDF-compatible binary structure.
 * Creates a single-page PDF with the canvas image at full page size.
 */
async function canvasToPDF(canvas) {
  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.95);
  const base64 = jpegDataUrl.split(',')[1];
  const binaryStr = atob(base64);
  const imgBytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    imgBytes[i] = binaryStr.charCodeAt(i);
  }

  const W = canvas.width;
  const H = canvas.height;
  const enc = new TextEncoder();

  const obj1 = enc.encode('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  const obj2 = enc.encode('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  const obj3 = enc.encode(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}]\n   /Contents 4 0 R /Resources << /XObject << /Im1 5 0 R >> >> >>\nendobj\n`
  );

  const contentStr = `q\n${W} 0 0 ${H} 0 0 cm\n/Im1 Do\nQ\n`;
  const contentBytes = enc.encode(contentStr);
  const obj4 = enc.encode(`4 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`);
  const obj4end = enc.encode('\nendstream\nendobj\n');

  const obj5header = enc.encode(
    `5 0 obj\n<< /Type /XObject /Subtype /Image\n   /Width ${W} /Height ${H}\n   /ColorSpace /DeviceRGB /BitsPerComponent 8\n   /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`
  );
  const obj5end = enc.encode('\nendstream\nendobj\n');

  const header = enc.encode('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  let offset = header.length;
  const offsets = [];
  const objects = [obj1, obj2, obj3];
  for (const object of objects) {
    offsets.push(offset);
    offset += object.length;
  }

  offsets.push(offset);
  offset += obj4.length + contentBytes.length + obj4end.length;
  offsets.push(offset);
  offset += obj5header.length + imgBytes.length + obj5end.length;

  const xrefOffset = offset;
  const xref = enc.encode(
    `xref\n0 6\n0000000000 65535 f \n` +
    offsets.map(value => `${String(value).padStart(10, '0')} 00000 n \n`).join('') +
    `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  const parts = [
    header,
    obj1, obj2, obj3,
    obj4, contentBytes, obj4end,
    obj5header, imgBytes, obj5end,
    xref,
  ];
  const totalLength = parts.reduce((sum, part) => sum + part.length, 0);
  const result = new Uint8Array(totalLength);
  let position = 0;
  for (const part of parts) {
    result.set(part, position);
    position += part.length;
  }

  return new Blob([result], { type: 'application/pdf' });
}
