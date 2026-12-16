import { toCanvas, toPng } from "html-to-image";
import { jsPDF } from "jspdf";

export async function preloadImageAsDataUrl(url: string): Promise<string> {
  try {
    const res = await fetch(url, { cache: "force-cache" });
    if (!res.ok) return url;
    const blob = await res.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === "string" ? reader.result : url);
      reader.onerror = () => resolve(url);
      reader.readAsDataURL(blob);
    });
  } catch {
    return url;
  }
}

function triggerBrowserDownload(href: string, filename: string) {
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Finds a clean white horizontal row near `targetY` so multi-page PDF cuts
 * happen cleanly between BOQ rows instead of slicing text mid-line.
 */
function findCleanBreakY(
  ctx: CanvasRenderingContext2D,
  width: number,
  targetY: number,
  minY: number
): number {
  const searchTop = Math.max(minY, targetY - 90);
  for (let y = targetY; y >= searchTop; y -= 2) {
    const rowData = ctx.getImageData(0, y, width, 1).data;
    let allWhite = true;
    // Sample every 4th pixel for speed across high-res 2x canvas
    for (let x = 0; x < rowData.length; x += 16) {
      if (rowData[x] < 248 || rowData[x + 1] < 248 || rowData[x + 2] < 248) {
        allWhite = false;
        break;
      }
    }
    if (allWhite) {
      return y;
    }
  }
  return targetY;
}

export async function exportQuotationAsPng(
  node: HTMLElement,
  filename = "quotation.png"
): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  const dataUrl = await toPng(node, {
    pixelRatio: 2,
    backgroundColor: "#FFFFFF",
    cacheBust: true,
  });
  triggerBrowserDownload(dataUrl, filename);
}

export async function exportQuotationAsPdf(
  node: HTMLElement,
  filename = "quotation.pdf"
): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const canvas = await toCanvas(node, {
    pixelRatio: 2,
    backgroundColor: "#FFFFFF",
    cacheBust: true,
  });

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  const pageWidthMm = 210;
  const pageHeightMm = 297;
  const marginMm = 8;
  const contentWidthMm = pageWidthMm - marginMm * 2;
  const contentHeightMm = pageHeightMm - marginMm * 2;

  const maxSliceHeightPx = Math.floor(
    (canvas.width * contentHeightMm) / contentWidthMm
  );
  const srcCtx = canvas.getContext("2d");

  let currentY = 0;
  let pageIndex = 0;

  while (currentY < canvas.height) {
    const remainingPx = canvas.height - currentY;
    let sliceHeightPx = Math.min(remainingPx, maxSliceHeightPx);

    if (remainingPx > maxSliceHeightPx && srcCtx) {
      const candidateY = currentY + maxSliceHeightPx;
      const cleanY = findCleanBreakY(
        srcCtx,
        canvas.width,
        candidateY,
        currentY + Math.floor(maxSliceHeightPx * 0.55)
      );
      sliceHeightPx = Math.max(100, cleanY - currentY);
    }

    const sliceCanvas = document.createElement("canvas");
    sliceCanvas.width = canvas.width;
    sliceCanvas.height = sliceHeightPx;
    const sliceCtx = sliceCanvas.getContext("2d");
    if (sliceCtx) {
      sliceCtx.fillStyle = "#FFFFFF";
      sliceCtx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      sliceCtx.drawImage(
        canvas,
        0,
        currentY,
        canvas.width,
        sliceHeightPx,
        0,
        0,
        canvas.width,
        sliceHeightPx
      );
    }

    const sliceImgData = sliceCanvas.toDataURL("image/png");
    const sliceHeightMm = (sliceHeightPx * contentWidthMm) / canvas.width;

    if (pageIndex > 0) {
      pdf.addPage();
    }
    pdf.addImage(
      sliceImgData,
      "PNG",
      marginMm,
      marginMm,
      contentWidthMm,
      sliceHeightMm,
      undefined,
      "FAST"
    );

    currentY += sliceHeightPx;
    pageIndex += 1;
  }

  pdf.save(filename);
}
