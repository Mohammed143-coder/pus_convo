import { createWorker } from 'tesseract.js';

export async function processFileForOcr(
  file: File, 
  onProgress: (progress: number) => void
): Promise<string> {
  const isPdf = file.type === 'application/pdf';
  let imageCanvasList: HTMLCanvasElement[] = [];

  if (isPdf) {
    imageCanvasList = await convertPdfToCanvases(file, onProgress);
  } else {
    const canvas = await convertImageToCanvas(file);
    imageCanvasList.push(canvas);
  }

  return performOcr(imageCanvasList, onProgress);
}

async function convertPdfToCanvases(file: File, onProgress: (p: number) => void): Promise<HTMLCanvasElement[]> {
  // Dynamically import pdfjs to prevent SSR DOM errors
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const numPages = pdf.numPages;
  const canvases: HTMLCanvasElement[] = [];

  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 2.0 }); // High-res scale
    
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) continue;

    canvas.height = viewport.height;
    canvas.width = viewport.width;

    const renderContext = {
      canvasContext: context,
      viewport: viewport
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await page.render(renderContext as any).promise;
    canvases.push(canvas);
    
    // Preliminary progress mapping for PDF conversion (0-20%)
    onProgress((i / numPages) * 0.2);
  }

  return canvases;
}

async function convertImageToCanvas(file: File): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0);
      resolve(canvas);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

async function performOcr(canvases: HTMLCanvasElement[], onProgress: (p: number) => void): Promise<string> {
  const worker = await createWorker('eng+tam', 1, {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    logger: (m: any) => {
      if (m.status === 'recognizing text') {
        // Tesseract progress maps from 20% to 100%
        const ocrProg = m.progress;
        onProgress(0.2 + (ocrProg * 0.8));
      }
    }
  });

  let fullText = '';
  for (const canvas of canvases) {
    const { data: { text } } = await worker.recognize(canvas);
    fullText += text + '\n';
  }

  await worker.terminate();
  onProgress(1.0);
  
  return fullText;
}
