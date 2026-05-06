import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signIn } from '../services/supabase';

function Login() {
  const navigate = useNavigate();
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLoginData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await signIn(loginData.email, loginData.password);

      if (result.success) {
        // Armazenar sessão no localStorage
        localStorage.setItem('user', JSON.stringify(result.user));
        localStorage.setItem('session', JSON.stringify(result.session));

        // Redirecionar baseado no role do usuário
        if (result.user.role === 'photographer') {
          navigate('/upload');
        } else {
          navigate('/home');
        }
      } else {
        setError(result.error || 'Erro ao fazer login. Tente novamente.');
      }
    } catch (err) {
      setError('Erro ao conectar com o servidor. Tente novamente.');
      console.error('Erro:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSignupAthleteClick = (e) => {
    e.preventDefault();
    navigate('/cadastro-atleta');
  };

  const handleSignupPhotographerClick = (e) => {
    e.preventDefault();
    navigate('/cadastro-fotografo');
  };

  return (
    <div className="cadastro-page">
      <div className="bioface-header login-page-header">
        <div className="bioface-header-content">
          <img src="/logo.webp" alt="BioFace Auth" className="header-logo-full" />
        </div>
      </div>

      <div className="form-container">
        <div className="form-header">
          <div className="form-header-text">
            <h2>Fazer Login</h2>
            <p>Digite suas credenciais para entrar.</p>
          </div>
        </div>

        {error && (
          <div className="error-message" style={{ marginBottom: '16px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>
              E-mail
            </label>
            <input
              type="email"
              name="email"
              placeholder="seu.email@exemplo.com"
              value={loginData.email}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group password-toggle">
            <label>
              Senha
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Digite sua senha"
              value={loginData.password}
              onChange={handleChange}
              required
              disabled={loading}
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword(!showPassword)}
              disabled={loading}
            >
              {showPassword ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
          >
            {loading ? 'Conectando...' : 'Entrar'}
          </button>
        </form>

        <div className="login-link-section">
          <p>Não tem uma conta?</p>
          <div style={{ display: 'flex', gap: '12px', marginTop: '12px', justifyContent: 'center' }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={handleSignupAthleteClick}
              style={{ flex: 1 }}
            >
              Cadastro Atleta
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={handleSignupPhotographerClick}
              style={{ flex: 1 }}
            >
              Cadastro Fotógrafo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
