import { useEffect, useRef, useState } from 'react';
import { Camera, ImageUp, Loader2, X } from 'lucide-react';
import { recognizeLabelFromCanvas } from '../utils/ocr';

interface CameraScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDetected: (result: { priceCents: number | null; detectedName: string }) => void;
}

export function CameraScannerModal({
  isOpen,
  onClose,
  onDetected,
}: CameraScannerModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [hasCameraAccess, setHasCameraAccess] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    'Posicione o preço da etiqueta dentro da moldura.'
  );

  useEffect(() => {
    if (!isOpen) return;

    let activeStream: MediaStream | null = null;
    let isCancelled = false;

    setHasCameraAccess(true);
    setIsProcessing(false);
    setStatusMessage('Posicione o preço da etiqueta dentro da moldura.');

    async function startCamera() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCameraAccess(false);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });

        if (isCancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        activeStream = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        if (!isCancelled) {
          setHasCameraAccess(false);
        }
      }
    }

    startCamera();

    return () => {
      isCancelled = true;
      if (activeStream) {
        activeStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const processCanvasAndFinish = async (canvas: HTMLCanvasElement) => {
    setIsProcessing(true);
    setStatusMessage('Lendo números da etiqueta...');

    try {
      const result = await recognizeLabelFromCanvas(canvas);
      onDetected({
        priceCents: result.priceCents,
        detectedName: result.detectedName,
      });
      onClose();
    } catch {
      setStatusMessage('Não foi possível ler a imagem. Tente novamente ou digite o valor.');
      setIsProcessing(false);
    }
  };

  const handleCaptureFrame = async () => {
    const video = videoRef.current;
    if (!video || isProcessing || video.videoWidth === 0) return;

    // Recorta apenas a faixa central correspondente à mira da etiqueta
    const cropWidth = Math.round(video.videoWidth * 0.76);
    const cropHeight = Math.round(video.videoHeight * 0.38);
    const startX = Math.round((video.videoWidth - cropWidth) / 2);
    const startY = Math.round((video.videoHeight - cropHeight) / 2);

    const canvas = document.createElement('canvas');
    canvas.width = cropWidth;
    canvas.height = cropHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, startX, startY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);
    await processCanvasAndFinish(canvas);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || isProcessing) return;

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = async () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(objectUrl);
        await processCanvasAndFinish(canvas);
      }
    };

    img.src = objectUrl;
  };

  return (
    <div className="scanner-backdrop" onClick={onClose}>
      <div
        className="scanner-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="scanner-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <h2 id="scanner-title" className="drawer-title">
            Ler Etiqueta de Preço
          </h2>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={onClose}
            aria-label="Fechar leitor"
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>

        <div className="scanner-viewport">
          {hasCameraAccess ? (
            <>
              <video ref={videoRef} className="scanner-video" playsInline muted autoPlay />
              <div className="scanner-reticle">
                <span>ALINHE O PREÇO AQUI</span>
              </div>
            </>
          ) : (
            <div className="scanner-fallback-box">
              Câmera indisponível neste dispositivo ou permissão negada. Use o botão abaixo para
              carregar uma foto de etiqueta.
            </div>
          )}
        </div>

        <div className="scanner-status" role="status">
          {isProcessing && <Loader2 size={16} className="spin-icon" />}
          <span>{statusMessage}</span>
        </div>

        <div className="scanner-actions">
          {hasCameraAccess && (
            <button
              type="button"
              className="btn-confirm-item"
              onClick={handleCaptureFrame}
              disabled={isProcessing}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <Camera size={18} strokeWidth={2} />
              <span>{isProcessing ? 'Processando...' : 'Capturar Preço'}</span>
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            className="btn-upload-label"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
          >
            <ImageUp size={17} strokeWidth={1.75} />
            <span>Carregar Foto da Etiqueta</span>
          </button>
        </div>
      </div>
    </div>
  );
}