import React, { useEffect, useRef, useState } from 'react';
import {
  initializeFaceAPI,
  detectFace,
} from '../services/faceRecognition';
import '../styles/FaceCapture.css';

function FaceCapture({
  onCapture,
  onFaceDetected,
  maxCaptures = 3,
  onCaptureComplete,
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [captureCount, setCaptureCount] = useState(0);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [faceQuality, setFaceQuality] = useState(0); // 0-100
  const [isCapturing, setIsCapturing] = useState(false);

  // Inicializar câmera e modelos de IA
  useEffect(() => {
    const initializeCamera = async () => {
      try {
        setIsLoading(true);

        // Inicializar modelos Face-API
        await initializeFaceAPI();

        // Obter acesso à câmera
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user',
          },
          audio: false,
        });

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current.play();
            setIsCameraReady(true);
            setIsLoading(false);
          };
        }
      } catch (err) {
        console.error('Erro ao acessar câmera:', err);
        setError(
          'Não foi possível acessar a câmera. Verifique as permissões do navegador.'
        );
        setIsLoading(false);
      }
    };

    initializeCamera();

    return () => {
      // Limpar stream da câmera
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Detecção contínua de rosto e desenho de landmarks
  useEffect(() => {
    if (!isCameraReady || !videoRef.current) return;

    let animationFrameId;

    const detectAndDrawFace = async () => {
      try {
        if (videoRef.current && videoRef.current.readyState === 4) {
          // Detectar rosto
          const detections = await detectFace(videoRef.current);

          if (detections.length > 0) {
            setFaceDetected(true);

            const detection = detections[0];
            const expressions = detection.expressions;

            // Calcular score de qualidade baseado nas expressões
            const confidenceScore = detection.detection.score * 100;
            setFaceQuality(Math.min(Math.round(confidenceScore), 100));

            // Notificar componente pai
            if (onFaceDetected) {
              onFaceDetected({
                detected: true,
                quality: confidenceScore,
                expressions,
              });
            }

            // Desenhar landmarks no canvas
            drawFaceLandmarks(detection);
          } else {
            setFaceDetected(false);
            setFaceQuality(0);

            if (onFaceDetected) {
              onFaceDetected({ detected: false, quality: 0 });
            }

            // Limpar canvas
            const ctx = canvasRef.current?.getContext('2d');
            if (ctx && canvasRef.current) {
              ctx.clearRect(
                0,
                0,
                canvasRef.current.width,
                canvasRef.current.height
              );
            }
          }
        }
      } catch (err) {
        console.error('Erro na detecção:', err);
      }

      animationFrameId = requestAnimationFrame(detectAndDrawFace);
    };

    detectAndDrawFace();

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [isCameraReady, onFaceDetected]);

  // Desenhar pontos faciais no canvas
  const drawFaceLandmarks = (detection) => {
    const canvas = canvasRef.current;
    if (!canvas || !videoRef.current) return;

    // Sincronizar tamanho do canvas com vídeo
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Desenhar landmarks
    if (detection.landmarks) {
      const landmarks = detection.landmarks;

      ctx.fillStyle = '#00FF00';
      ctx.strokeStyle = '#00FF00';
      ctx.lineWidth = 2;

      // Desenhar pontos
      landmarks._positions.forEach((point) => {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Desenhar caixa delimitadora
      const box = detection.detection.box;
      ctx.strokeStyle = '#00FF00';
      ctx.lineWidth = 3;
      ctx.strokeRect(box.x, box.y, box.width, box.height);
    }

    // Desenhar score de confiança
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Arial';
    ctx.fillText(
      `Confiança: ${Math.round(detection.detection.score * 100)}%`,
      10,
      30
    );
  };

  // Capturar frame atual
  const handleCapture = async () => {
    if (!videoRef.current || !faceDetected || isCapturing) return;

    setIsCapturing(true);

    try {
      // Criar canvas temporário para captura
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = videoRef.current.videoWidth;
      tempCanvas.height = videoRef.current.videoHeight;
      const ctx = tempCanvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0);

      // Detectar novamente para validar
      const detections = await detectFace(tempCanvas);

      if (detections.length === 1) {
        const newCount = captureCount + 1;
        setCaptureCount(newCount);

        // Notificar componente pai
        if (onCapture) {
          onCapture({
            canvas: tempCanvas,
            detections: detections[0],
            captureNumber: newCount,
            totalCaptures: maxCaptures,
          });
        }

        // Verificar se completou
        if (newCount >= maxCaptures && onCaptureComplete) {
          onCaptureComplete();
        }
      } else {
        setError(
          'Falha ao capturar. Certifique-se de que apenas um rosto está visível.'
        );
      }
    } catch (err) {
      console.error('Erro na captura:', err);
      setError('Erro ao capturar imagem. Tente novamente.');
    } finally {
      setIsCapturing(false);
    }
  };

  // Reiniciar captura
  const handleReset = () => {
    setCaptureCount(0);
    setError(null);
  };

  if (isLoading) {
    return (
      <div className="face-capture-loading">
        <div className="spinner"></div>
        <p>Carregando modelos de IA...</p>
      </div>
    );
  }

  return (
    <div className="face-capture-container">
      <div className="camera-wrapper">
        <video ref={videoRef} className="camera-video"></video>
        <canvas ref={canvasRef} className="face-canvas"></canvas>

        <div className="face-indicator">
          {faceDetected && (
            <div className="face-detected-badge">✓ Rosto detectado</div>
          )}
          {!faceDetected && (
            <div className="face-not-detected-badge">
              Posicione seu rosto na câmera
            </div>
          )}
        </div>

        {faceQuality > 0 && (
          <div className="quality-indicator">
            <div className="quality-bar">
              <div
                className="quality-fill"
                style={{
                  width: `${faceQuality}%`,
                  backgroundColor:
                    faceQuality > 70
                      ? '#00FF00'
                      : faceQuality > 40
                        ? '#FFAA00'
                        : '#FF0000',
                }}
              ></div>
            </div>
            <p className="quality-text">Qualidade: {Math.round(faceQuality)}%</p>
          </div>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="capture-stats">
        <div className="counter-display">
          Captura {captureCount} de {maxCaptures}
        </div>
        <div className="progress-bar-full">
          <div
            className="progress-fill-full"
            style={{ width: `${(captureCount / maxCaptures) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="capture-controls">
        <button
          className="btn-capture"
          onClick={handleCapture}
          disabled={!faceDetected || isCapturing || captureCount >= maxCaptures}
        >
          {isCapturing ? 'Capturando...' : 'Capturar Imagem'}
        </button>

        {captureCount > 0 && (
          <button className="btn-reset" onClick={handleReset}>
            Recomeçar
          </button>
        )}
      </div>

      <div className="capture-instructions">
        <h3>Instruções:</h3>
        <ul>
          <li>Mantenha o rosto dentro da caixa delimitadora</li>
          <li>Posicione em diferentes ângulos ({maxCaptures} capturas)</li>
          <li>Boa iluminação é importante</li>
          <li>Sem óculos ou obstáculos no rosto</li>
        </ul>
      </div>
    </div>
  );
}

export default FaceCapture;
