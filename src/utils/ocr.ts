import { createWorker } from 'tesseract.js';

export interface OcrScanResult {
  priceCents: number | null;
  detectedName: string;
  rawText: string;
}

/**
 * Converte o recorte da etiqueta para escala de cinza com alto contraste
 * para facilitar a leitura dos números sob luz forte de supermercado.
 */
function preprocessLabelCanvas(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const contrastFactor = 1.5;

  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    const adjusted = Math.min(255, Math.max(0, (gray - 128) * contrastFactor + 128));

    data[i] = adjusted;
    data[i + 1] = adjusted;
    data[i + 2] = adjusted;
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * Isola o padrão de moeda brasileira (ex: "R$ 14,90" ou "14,90")
 * ignorando códigos de barras e gramaturas sem casas decimais.
 */
function extractPriceCents(rawText: string): number | null {
  const pricePattern = /(?:R\$\s*)?(\d{1,4})[,.](\d{2})(?!\d)/g;
  const matches = Array.from(rawText.matchAll(pricePattern));

  for (const match of matches) {
    const wholePart = parseInt(match[1], 10);
    const centsPart = parseInt(match[2], 10);
    const totalCents = wholePart * 100 + centsPart;

    if (totalCents > 0) {
      return totalCents;
    }
  }

  return null;
}

/**
 * Tenta extrair uma linha limpa com o nome do produto caso esteja visível na etiqueta.
 */
function extractProductName(rawText: string): string {
  const lines = rawText
    .split('\n')
    .map((line) => line.replace(/[^A-Za-zÀ-ÿ0-9\s./-]/g, '').trim())
    .filter((line) => line.length >= 4 && /[A-Za-zÀ-ÿ]{3,}/.test(line));

  const candidate = lines.find(
    (line) => !/^(?:R\$|KG|UN|PRECO|PREÇO|OFERTA|ATACADO)$/i.test(line)
  );

  return candidate ? candidate.slice(0, 42) : '';
}

/**
 * Executa o fluxo completo: trata o canvas e extrai preço e nome via Tesseract.js.
 */
export async function recognizeLabelFromCanvas(
  canvas: HTMLCanvasElement
): Promise<OcrScanResult> {
  preprocessLabelCanvas(canvas);

  const worker = await createWorker('por');
  try {
    const { data } = await worker.recognize(canvas);
    const rawText = data.text || '';

    return {
      priceCents: extractPriceCents(rawText),
      detectedName: extractProductName(rawText),
      rawText,
    };
  } finally {
    await worker.terminate();
  }
}