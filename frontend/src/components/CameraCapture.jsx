import React, { useRef, useState, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Camera, RotateCcw, Check, ArrowRight, Image as ImageIcon } from 'lucide-react';

export default function CameraCapture({ onCaptureComplete }) {
  const webcamRef = useRef(null);
  const [frontImg, setFrontImg] = useState(null);
  const [backImg, setBackImg] = useState(null);
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState(null);

  // Determinar el paso actual
  const currentStep = !frontImg ? 'front' : (!backImg ? 'back' : 'complete');

  const handleDevices = useCallback(
    (mediaDevices) => {
      const videoDevices = mediaDevices.filter(({ kind }) => kind === "videoinput");
      setDevices(videoDevices);
      if (videoDevices.length > 0 && !selectedDeviceId) {
        setSelectedDeviceId(videoDevices[0].deviceId);
      }
    },
    [selectedDeviceId]
  );

  useEffect(() => {
    navigator.mediaDevices.enumerateDevices().then(handleDevices);
  }, [handleDevices]);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (!frontImg) {
      setFrontImg(imageSrc);
    } else if (!backImg) {
      setBackImg(imageSrc);
    }
  }, [frontImg, backImg]);

  const reset = () => {
    setFrontImg(null);
    setBackImg(null);
  };

  return (
    <div style={{ width: '100%', maxWidth: '900px', margin: '0 auto', padding: '20px' }}>
      
      {/* CABECERA DE PASOS */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem', gap: '2rem' }}>
        <div style={{ textAlign: 'center', opacity: currentStep === 'front' ? 1 : 0.5 }}>
          <div style={{ background: frontImg ? '#16a34a' : '#2563eb', color: 'white', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
            {frontImg ? <Check size={18} /> : 1}
          </div>
          <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>Frente del Producto</span>
        </div>
        <div style={{ textAlign: 'center', opacity: currentStep === 'back' ? 1 : 0.5 }}>
          <div style={{ background: backImg ? '#16a34a' : (frontImg ? '#2563eb' : '#94a3b8'), color: 'white', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
            {backImg ? <Check size={18} /> : 2}
          </div>
          <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>Información Nutricional</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 250px', gap: '2rem' }}>
        
        {/* ÁREA PRINCIPAL DE CÁMARA */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ position: 'relative', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', background: '#000' }}>
            {currentStep !== 'complete' ? (
              <>
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  videoConstraints={{ 
                    deviceId: selectedDeviceId ? { exact: selectedDeviceId } : undefined,
                    width: 1280, height: 720 
                  }}
                  style={{ width: '100%', display: 'block' }}
                />
                <div style={{ position: 'absolute', bottom: '20px', left: '0', right: '0', textAlign: 'center' }}>
                  <button 
                    onClick={capture}
                    style={{ background: 'white', border: 'none', borderRadius: '50%', width: '70px', height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.3)', margin: '0 auto' }}
                  >
                    <div style={{ width: '55px', height: '55px', border: '2px solid #2563eb', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Camera size={28} color="#2563eb" />
                    </div>
                  </button>
                </div>
              </>
            ) : (
              <div style={{ aspectRatio: '16/9', background: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
                <div style={{ background: '#dcfce7', padding: '20px', borderRadius: '50%' }}>
                  <Check size={48} color="#16a34a" />
                </div>
                <h3 style={{ margin: 0, color: '#1e293b' }}>Capturas completadas</h3>
                <button 
                  onClick={() => onCaptureComplete(frontImg, backImg)}
                  style={{ background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', padding: '12px 32px', fontSize: '1rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
                >
                  Procesar <ArrowRight size={20} />
                </button>
              </div>
            )}
          </div>

          {/* SELECTOR DE FUENTE */}
          {currentStep !== 'complete' && devices.length > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Cambiar cámara:</span>
              <select 
                value={selectedDeviceId} 
                onChange={(e) => setSelectedDeviceId(e.target.value)}
                style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '0.8rem' }}
              >
                {devices.map((device, key) => (
                  <option key={key} value={device.deviceId}>{device.label || `Cámara ${key + 1}`}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* PANEL DE PREVISUALIZACIÓN (LADO DERECHO) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.9rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Previsualización</h4>
          
          {/* Tarjeta Frontal */}
          <div style={{ position: 'relative', height: '160px', borderRadius: '12px', border: '2px dashed #e2e8f0', overflow: 'hidden', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {frontImg ? (
              <img src={frontImg} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Front" />
            ) : (
              <div style={{ textAlign: 'center', color: '#94a3b8' }}>
                <ImageIcon size={24} style={{ marginBottom: '4px' }} />
                <div style={{ fontSize: '0.7rem' }}>FRENTE</div>
              </div>
            )}
            {frontImg && <div style={{ position: 'absolute', top: '5px', right: '5px', background: '#16a34a', color: 'white', borderRadius: '50%', padding: '2px' }}><Check size={12} /></div>}
          </div>

          {/* Tarjeta Posterior */}
          <div style={{ position: 'relative', height: '160px', borderRadius: '12px', border: '2px dashed #e2e8f0', overflow: 'hidden', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {backImg ? (
              <img src={backImg} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Back" />
            ) : (
              <div style={{ textAlign: 'center', color: '#94a3b8' }}>
                <ImageIcon size={24} style={{ marginBottom: '4px' }} />
                <div style={{ fontSize: '0.7rem' }}>REVERSO</div>
              </div>
            )}
            {backImg && <div style={{ position: 'absolute', top: '5px', right: '5px', background: '#16a34a', color: 'white', borderRadius: '50%', padding: '2px' }}><Check size={12} /></div>}
          </div>

          {/* BOTÓN REINICIAR */}
          {(frontImg || backImg) && (
            <button 
              onClick={reset} 
              style={{ marginTop: 'auto', background: 'transparent', color: '#ef4444', border: '1px solid #fee2e2', borderRadius: '8px', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.85rem' }}
            >
              <RotateCcw size={16} /> Volver a empezar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
