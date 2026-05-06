import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentSession } from '../services/supabase';

function Admin() {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState('admin');
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [usuarios, setUsuarios] = useState([]);
  const [corridas, setCorridas] = useState([]);
  const [activeTab, setActiveTab] = useState('usuarios');
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const checkAdminAndLoad = async () => {
      try {
        const session = await getCurrentSession();
        if (!session.authenticated || session.user.funcao !== 'admin') {
          navigate('/home');
          return;
        }

        setIsAdmin(true);
        setCurrentUser(session.user);

        // Buscar usuários reais
        const { supabase } = require('../services/supabase');
        const { data: usuariosData, error: usuariosError } = await supabase
          .from('usuarios')
          .select('*')
          .order('criado_em', { ascending: false });

        if (usuariosData) {
          setUsuarios(usuariosData.map(u => ({
            id: u.id,
            nome: u.nome_completo,
            email: u.email,
            funcao: u.funcao,
            status: 'Ativo',
            criado: new Date(u.criado_em).toLocaleDateString('pt-BR')
          })));
        }

        // Buscar corridas
        const { data: corridasData, error: corridasError } = await supabase
          .from('corridas')
          .select('*')
          .order('data_evento', { ascending: false });

        if (corridasData) {
          setCorridas(corridasData.map(c => ({
            id: c.id,
            nome: c.nome,
            data: new Date(c.data_evento).toLocaleDateString('pt-BR'),
            local: c.local || 'Não especificado',
            status: 'Agendada',
            criado: new Date(c.criado_em).toLocaleDateString('pt-BR')
          })));
        }
      } catch (error) {
        console.error('Erro no Admin:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkAdminAndLoad();
  }, [navigate]);

  if (isLoading) {
    return <div className="loading-container">Carregando painel admin...</div>;
  }

  if (!isAdmin) {
    return null;
  }

  const handleNavClick = (navItem) => {
    setActiveNav(navItem);
    switch(navItem) {
      case 'home':
        navigate('/home');
        break;
      case 'autenticacao':
        navigate('/autenticacao');
        break;
      case 'resultado':
        navigate('/resultado');
        break;
      default:
        break;
    }
  };

  const handleDeleteUsuario = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este usuário?')) {
      const { supabase } = require('../services/supabase');
      const { error } = await supabase.from('usuarios').delete().eq('id', id);
      if (!error) {
        setUsuarios(usuarios.filter(u => u.id !== id));
      } else {
        alert('Erro ao excluir usuário: ' + error.message);
      }
    }
  };

  const handleProfilePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePhoto(file);
    }
  };

  const handleUploadProfilePhoto = async () => {
    if (!profilePhoto || !currentUser) {
      alert('Selecione uma foto antes de fazer upload');
      return;
    }

    setUploading(true);
    try {
      const { supabase } = require('../services/supabase');
      const fileExt = profilePhoto.name.split('.').pop();
      const fileName = `${currentUser.id}-${Date.now()}.${fileExt}`;
      const filePath = `profile-photos/${fileName}`;

      // Upload para storage
      const { error: uploadError } = await supabase.storage
        .from('profile-photos')
        .upload(filePath, profilePhoto);

      if (uploadError) throw uploadError;

      // Obter URL pública
      const { data } = supabase.storage
        .from('profile-photos')
        .getPublicUrl(filePath);

      // Atualizar usuário com URL da foto
      const { error: updateError } = await supabase
        .from('usuarios')
        .update({ url_foto_perfil: data.publicUrl })
        .eq('id', currentUser.id);

      if (updateError) throw updateError;

      alert('Foto de perfil enviada com sucesso!');
      setProfilePhoto(null);
      setCurrentUser({ ...currentUser, url_foto_perfil: data.publicUrl });
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      alert('Erro ao fazer upload: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-page">
      <div className="upload-header">
        <div className="upload-header-logo">
          <img src="/logo.webp" alt="BioFace" className="header-logo-small" />
        </div>
        <div className="upload-header-title">Administração</div>
        <button className="header-icon-btn" onClick={() => navigate('/')} title="Sair">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 8 20 12 16 16"></polyline>
            <line x1="12" y1="12" x2="20" y2="12"></line>
          </svg>
        </button>
      </div>

      <div className="upload-content">
        <div className="admin-tabs">
          <button
            className={`admin-tab ${activeTab === 'usuarios' ? 'active' : ''}`}
            onClick={() => setActiveTab('usuarios')}
          >
            Usuários
          </button>
          <button
            className={`admin-tab ${activeTab === 'corridas' ? 'active' : ''}`}
            onClick={() => setActiveTab('corridas')}
          >
            Corridas
          </button>
          <button
            className={`admin-tab ${activeTab === 'perfil' ? 'active' : ''}`}
            onClick={() => setActiveTab('perfil')}
          >
            Meu Perfil
          </button>
        </div>

        {activeTab === 'usuarios' && (
          <>
            <div className="upload-section-title">Gerenciamento de Usuários</div>
            <div className="upload-section-subtitle">Total de {usuarios.length} usuários cadastrados</div>

            <div className="admin-table">
              <table>
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>E-mail</th>
                    <th>Função</th>
                    <th>Status</th>
                    <th>Criado em</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((usuario) => (
                    <tr key={usuario.id}>
                      <td>{usuario.nome}</td>
                      <td>{usuario.email}</td>
                      <td>{usuario.funcao.toUpperCase()}</td>
                      <td>
                        <span className={`status-badge ${usuario.status.toLowerCase()}`}>
                          {usuario.status}
                        </span>
                      </td>
                      <td>{usuario.criado}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn-action delete"
                            onClick={() => handleDeleteUsuario(usuario.id)}
                          >
                            Excluir
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="admin-stats">
              <div className="stat-card">
                <div className="stat-label">Total de Usuários</div>
                <div className="stat-value">{usuarios.length}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Atletas</div>
                <div className="stat-value">{usuarios.filter(u => u.funcao === 'atleta').length}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Fotógrafos</div>
                <div className="stat-value">{usuarios.filter(u => u.funcao === 'fotografo').length}</div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'corridas' && (
          <>
            <div className="upload-section-title">Gerenciamento de Corridas</div>
            <div className="upload-section-subtitle">Total de {corridas.length} corridas cadastradas</div>

            <div className="admin-table">
              <table>
                <thead>
                  <tr>
                    <th>Nome do Evento</th>
                    <th>Data</th>
                    <th>Local</th>
                    <th>Status</th>
                    <th>Criado em</th>
                  </tr>
                </thead>
                <tbody>
                  {corridas.length > 0 ? (
                    corridas.map((corrida) => (
                      <tr key={corrida.id}>
                        <td>{corrida.nome}</td>
                        <td>{corrida.data}</td>
                        <td>{corrida.local}</td>
                        <td>
                          <span className={`status-badge ${corrida.status.toLowerCase().replace(' ', '')}`}>
                            {corrida.status}
                          </span>
                        </td>
                        <td>{corrida.criado}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="empty-table-cell">
                        Nenhuma corrida cadastrada
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="admin-stats">
              <div className="stat-card">
                <div className="stat-label">Total de Corridas</div>
                <div className="stat-value">{corridas.length}</div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'perfil' && (
          <>
            <div className="upload-section-title">Foto de Perfil</div>
            <div className="upload-section-subtitle">Atualize sua foto de perfil</div>

            <div className="profile-upload-container">
              <div className="profile-upload-card">
                {currentUser?.url_foto_perfil && (
                  <div className="current-profile-photo">
                    <img src={currentUser.url_foto_perfil} alt="Perfil atual" className="profile-photo-img" />
                    <p>Foto de perfil atual</p>
                  </div>
                )}

                <div className="file-input-wrapper">
                  <input
                    type="file"
                    id="profile-photo-input"
                    onChange={handleProfilePhotoChange}
                    accept="image/*"
                    className="file-input"
                  />
                  <label htmlFor="profile-photo-input" className="file-input-label">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="40" height="40">
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                      <circle cx="12" cy="13" r="4"></circle>
                    </svg>
                    <div>Selecionar Foto</div>
                  </label>
                </div>

                {profilePhoto && (
                  <div className="selected-photo-info">
                    <p>Arquivo selecionado: {profilePhoto.name}</p>
                    <button
                      className="btn-primary"
                      onClick={handleUploadProfilePhoto}
                      disabled={uploading}
                    >
                      {uploading ? 'Enviando...' : 'Enviar Foto'}
                    </button>
                    <button
                      className="btn-secondary"
                      onClick={() => setProfilePhoto(null)}
                      disabled={uploading}
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="bottom-nav">
        <div
          className={`nav-item ${activeNav === 'home' ? 'active' : ''}`}
          onClick={() => handleNavClick('home')}
        >
          <svg className="nav-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
          <div>Início</div>
        </div>
        <div
          className={`nav-item ${activeNav === 'autenticacao' ? 'active' : ''}`}
          onClick={() => handleNavClick('autenticacao')}
        >
          <svg className="nav-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          <div>Facial</div>
        </div>
        <div
          className={`nav-item ${activeNav === 'resultado' ? 'active' : ''}`}
          onClick={() => handleNavClick('resultado')}
        >
          <svg className="nav-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
            <circle cx="12" cy="13" r="4"></circle>
          </svg>
          <div>Fotos</div>
        </div>
        <div
          className={`nav-item ${activeNav === 'admin' ? 'active' : ''}`}
          onClick={() => handleNavClick('admin')}
        >
          <svg className="nav-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="1"></circle>
            <path d="M12 1v6m0 6v6M4.22 4.22l4.24 4.24m2.12 8.12l4.24 4.24M1 12h6m6 0h6M4.22 19.78l4.24-4.24m2.12-8.12l4.24-4.24"></path>
          </svg>
          <div>Admin</div>
        </div>
      </div>
    </div>
  );
}

export default Admin;
