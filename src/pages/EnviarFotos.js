import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentSession, getCorridas } from '../services/supabase';

function EnviarFotos() {
  const navigate = useNavigate();
  const [selectedEvent, setSelectedEvent] = useState('');
  const [corridas, setCorridas] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [activeNav, setActiveNav] = useState('enviar');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const session = await getCurrentSession();
      if (!session.authenticated || session.user.funcao !== 'fotografo') {
        navigate('/home');
        return;
      }

      const result = await getCorridas();
      if (result.success && result.corridas.length > 0) {
        setCorridas(result.corridas);
        setSelectedEvent(result.corridas[0].id);
      }
    };
    loadData();
  }, [navigate]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFiles(files);
    }
  };

  const handleUploadClick = () => {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.multiple = true;
    fileInput.accept = 'image/*';
    fileInput.onchange = (e) => {
      const files = Array.from(e.target.files);
      if (files.length > 0) {
        handleFiles(files);
      }
    };
    fileInput.click();
  };

  const handleFiles = (files) => {
    setIsUploading(true);
    setUploadProgress(10);
    // Simulação de upload (a lógica real envolveria Supabase Storage)
    let progress = 10;
    const interval = setInterval(() => {
      progress += 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => {
          setIsUploading(false);
          alert('Fotos enviadas com sucesso!');
        }, 500);
      }
      setUploadProgress(progress);
    }, 500);
  };

  const handleNavClick = (navItem) => {
    setActiveNav(navItem);
    switch(navItem) {
      case 'home': navigate('/home'); break;
      case 'perfil': navigate('/perfil'); break;
      default: break;
    }
  };

  return (
    <div className="upload-page">
      <div className="upload-header">
        <div className="upload-header-title">Enviar Fotos</div>
      </div>

      <div className="upload-content">
        <div className="upload-section-title">Upload de Profissional</div>
        <div className="upload-section-subtitle">Vincule fotos aos eventos e atletas</div>

        <div className="form-group" style={{ marginBottom: '24px' }}>
          <label style={{ gap: '8px', marginBottom: '8px' }}>Evento Correspondente</label>
          <select
            value={selectedEvent}
            onChange={(e) => setSelectedEvent(e.target.value)}
            className="event-select"
          >
            {corridas.length > 0 ? (
              corridas.map(c => (
                <option key={c.id} value={c.id}>{c.nome}</option>
              ))
            ) : (
              <option value="">Nenhum evento disponível</option>
            )}
          </select>
        </div>

        <div
          className={`upload-area ${isDragging ? 'dragging' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleUploadClick}
        >
          <div className="upload-area-text">Clique ou arraste as fotos aqui</div>
          <div className="upload-area-hint">Suporta JPG, PNG e WebP</div>
        </div>

        {isUploading && (
          <div className="progress-section">
            <div className="progress-title">Progresso do envio</div>
            <div className="progress-info">
              <span>Processando imagens...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${uploadProgress}%` }}></div>
            </div>
          </div>
        )}

        <div className="warning-box">
          <div className="warning-text">
            <h4>Segurança e Qualidade</h4>
            <p>Os arquivos são processados para reconhecimento facial automático.</p>
          </div>
        </div>
      </div>

      <div className="bottom-nav">
        <div className="nav-item" onClick={() => handleNavClick('home')}>Início</div>
        <div className="nav-item active">Enviar</div>
        <div className="nav-item" onClick={() => handleNavClick('perfil')}>Perfil</div>
      </div>
    </div>
  );
}

export default EnviarFotos;
