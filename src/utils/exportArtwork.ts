// ============================================================================
// Export SVG Artwork as High-Res PNG, JPG, or Valid Single-Page PDF
// ============================================================================

function svgToCanvas(
  svgElement: SVGSVGElement,
  targetWidth: number,
  targetHeight: number,
  backgroundColor?: string
): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    try {
      const clone = svgElement.cloneNode(true) as SVGSVGElement;
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clone.setAttribute('width', String(targetWidth));
      clone.setAttribute('height', String(targetHeight));

      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(clone);
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Canvas context unavailable'));
          return;
        }
        if (backgroundColor) {
          ctx.fillStyle = backgroundColor;
          ctx.fillRect(0, 0, targetWidth, targetHeight);
        }
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        URL.revokeObjectURL(url);
        resolve(canvas);
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    } catch (err) {
      reject(err);
    }
  });
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportSvgAsPng(
  svgElement: SVGSVGElement,
  filenameBase: string,
  width: number,
  height: number
): Promise<void> {
  const scale = 2;
  const canvas = await svgToCanvas(svgElement, width * scale, height * scale);
  await new Promise<void>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Failed to render PNG'));
        return;
      }
      triggerDownload(blob, `${filenameBase}.png`);
      resolve();
    }, 'image/png');
  });
}

export async function exportSvgAsJpg(
  svgElement: SVGSVGElement,
  filenameBase: string,
  width: number,
  height: number
): Promise<void> {
  const scale = 2;
  const canvas = await svgToCanvas(svgElement, width * scale, height * scale, '#0F172A');
  await new Promise<void>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to render JPG'));
          return;
        }
        triggerDownload(blob, `${filenameBase}.jpg`);
        resolve();
      },
      'image/jpeg',
      0.95
    );
  });
}

/**
 * Generates a real single-page PDF 1.4 binary wrapping a crisp 2x JPEG render
 * of the SVG artwork so downloads work reliably without popup windows.
 */
export async function exportSvgAsPdf(
  svgElement: SVGSVGElement,
  filenameBase: string,
  width: number,
  height: number
): Promise<void> {
  const scale = 2;
  const imgW = Math.round(width * scale);
  const imgH = Math.round(height * scale);
  const canvas = await svgToCanvas(svgElement, imgW, imgH, '#FFFFFF');

  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.94);
  const base64 = jpegDataUrl.split(',')[1] || '';
  const binaryString = atob(base64);
  const jpegBytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    jpegBytes[i] = binaryString.charCodeAt(i);
  }

  // Fit into clean PDF points (72 DPI) preserving exact artwork aspect ratio
  const pageW = Math.round(width * 0.75);
  const pageH = Math.round(height * 0.75);

  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let byteLength = 0;

  const pushStr = (s: string) => {
    const b = enc.encode(s);
    chunks.push(b);
    byteLength += b.length;
  };

  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    byteLength += b.length;
  };

  pushStr('%PDF-1.4\n');

  // 1: Catalog
  offsets.push(byteLength);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  offsets.push(byteLength);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // 3: Page
  offsets.push(byteLength);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // 4: Image XObject (DCTDecode JPEG)
  offsets.push(byteLength);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  // 5: Page Content stream
  const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
  offsets.push(byteLength);
  pushStr(`5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);

  // Cross-reference table
  const xrefPos = byteLength;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`
  );

  const total = new Uint8Array(byteLength);
  let pos = 0;
  for (const c of chunks) {
    total.set(c, pos);
    pos += c.length;
  }

  const pdfBlob = new Blob([total], { type: 'application/pdf' });
  triggerDownload(pdfBlob, `${filenameBase}.pdf`);
}
