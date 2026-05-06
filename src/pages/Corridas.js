import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentSession, getCorridas, getInscricoesAtleta } from '../services/supabase';

function Corridas() {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState('corridas');
  const [expandedCategory, setExpandedCategory] = useState('proximas');
  const [corridas, setCorridas] = useState({ proximas: [], recentes: [], disponiveis: [] });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadCorridas = async () => {
      try {
        const session = await getCurrentSession();
        const user = session.authenticated ? session.user : null;

        const allCorridasResult = await getCorridas();
        let userInscricoes = [];

        if (user && user.funcao === 'atleta') {
          const { supabase } = require('../services/supabase');
          const { data: atletaData } = await supabase.from('atletas').select('id').eq('id_usuario', user.id).single();
          
          if (atletaData) {
            const inscricoesResult = await getInscricoesAtleta(atletaData.id);
            if (inscricoesResult.success) {
              userInscricoes = inscricoesResult.inscricoes.map(ins => ins.id_corrida);
            }
          }
        }

        if (allCorridasResult.success) {
          const now = new Date();
          const proximas = allCorridasResult.corridas.filter(c => new Date(c.data_evento) >= now && userInscricoes.includes(c.id));
          const recentes = allCorridasResult.corridas.filter(c => new Date(c.data_evento) < now && userInscricoes.includes(c.id));
          const disponiveis = allCorridasResult.corridas.filter(c => new Date(c.data_evento) >= now && !userInscricoes.includes(c.id));

          setCorridas({ proximas, recentes, disponiveis });
        }
      } catch (error) {
        console.error('Erro ao carregar corridas:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadCorridas();
  }, [navigate]);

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
      case 'perfil':
        navigate('/perfil');
        break;
      default:
        break;
    }
  };

  const handleRaceClick = (raceId) => {
    navigate(`/corrida-detalhes/${raceId}`);
  };

  const toggleCategory = (category) => {
    setExpandedCategory(expandedCategory === category ? null : category);
  };

  const RaceCard = ({ race }) => (
    <div className="race-card" onClick={() => handleRaceClick(race.id)}>
      <div className="race-card-header">
        <div className="race-category-badge">{race.modalidade || 'Corrida'}</div>
        <div className={`race-status-badge ${new Date(race.data_evento) < new Date() ? 'concluída' : 'aberta'}`}>
          {new Date(race.data_evento) < new Date() ? 'Concluída' : 'Aberta'}
        </div>
      </div>
      <h3 className="race-card-title">{race.nome}</h3>
      <div className="race-card-info">
        <div className="race-info-item">
          <span className="race-info-text">{new Date(race.data_evento).toLocaleDateString('pt-BR')}</span>
        </div>
        <div className="race-info-item">
          <span className="race-info-text">{race.local}</span>
        </div>
        {race.distancias && (
          <div className="race-info-item">
            <span className="race-info-text">{race.distancias}</span>
          </div>
        )}
      </div>
    </div>
  );

  const RaceCategory = ({ title, races, categoryKey }) => (
    <div className="race-category-section">
      <button 
        className="race-category-toggle"
        onClick={() => toggleCategory(categoryKey)}
      >
        <span className="race-category-title">{title}</span>
        <span className={`race-toggle-icon ${expandedCategory === categoryKey ? 'expanded' : ''}`}>▼</span>
      </button>
      {expandedCategory === categoryKey && (
        <div className="race-category-content">
          {races.length > 0 ? (
            <div className="races-grid">
              {races.map((race) => (
                <RaceCard key={race.id} race={race} />
              ))}
            </div>
          ) : (
            <div className="no-races-message">
              Nenhuma corrida encontrada nesta categoria
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (isLoading) {
    return <div className="loading-container">Carregando corridas...</div>;
  }

  return (
    <div className="upload-page">
      <div className="upload-header">
        <div className="upload-header-logo">
          <img src="/logo.webp" alt="BioFace" className="header-logo-small" />
        </div>
        <div className="upload-header-title">Minhas Corridas</div>
      </div>

      <div className="upload-content">
        <div className="races-header">
          <h2 className="races-main-title">Calendário de Provas</h2>
          <p className="races-subtitle">Explore novas corridas ou acompanhe suas inscrições</p>
        </div>

        <RaceCategory 
          title="Minhas Próximas Provas" 
          races={corridas.proximas}
          categoryKey="proximas"
        />

        <RaceCategory 
          title="Disponíveis para Inscrição" 
          races={corridas.disponiveis}
          categoryKey="disponiveis"
        />

        <RaceCategory 
          title="Histórico de Corridas" 
          races={corridas.recentes}
          categoryKey="recentes"
        />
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
          className={`nav-item ${activeNav === 'corridas' ? 'active' : ''}`}
          onClick={() => handleNavClick('corridas')}
        >
          <svg className="nav-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path>
            <polyline points="13 2 13 9 20 9"></polyline>
          </svg>
          <div>Corridas</div>
        </div>
      </div>
    </div>
  );
}

export default Corridas;
