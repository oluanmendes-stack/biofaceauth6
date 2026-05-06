import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY;

// Criar cliente Supabase com fallback
let supabase = null;

if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  try {
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } catch (error) {
    console.error('Erro ao criar cliente Supabase:', error);
  }
}

export { supabase };

/**
 * Criar novo usuário com autenticação
 */
export const signUp = async (email, password, userData) => {
  try {
    if (!supabase) {
      throw new Error('Supabase não está configurado');
    }

    // Registrar no Supabase Auth com metadados do usuário.
    // O trigger 'handle_new_user' no banco cria automaticamente
    // o registro na tabela 'usuarios' usando esses metadados.
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          nome_completo: userData.nome_completo || '',
          funcao: userData.funcao || 'atleta',
        },
      },
    });

    if (error) throw error;

    const userId = data.user.id;

    // Aguardar um momento para o trigger criar o registro do usuário
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Criar registro específico (atleta ou fotógrafo)
    if (userData.funcao === 'atleta') {
      const { error: athleteError } = await supabase
        .from('atletas')
        .insert([
          {
            id_usuario: userId,
            numero_inscricao: userData.numero_inscricao || null,
            data_nascimento: userData.data_nascimento || null,
            telefone: userData.telefone || null,
            endereco: userData.endereco || null,
            cidade: userData.cidade || null,
            estado: userData.estado || null,
            cep: userData.cep || null,
            nome_time: userData.nome_time || null,
          },
        ]);

      if (athleteError) throw athleteError;
    } else if (userData.funcao === 'fotografo') {
      const { error: photoError } = await supabase
        .from('fotografos')
        .insert([
          {
            id_usuario: userId,
            nome_profissional: userData.nome_profissional || null,
            telefone: userData.telefone || null,
            endereco: userData.endereco || null,
            especializacao: userData.especializacao || null,
            numero_licenca: userData.numero_licenca || null,
          },
        ]);

      if (photoError) throw photoError;
    }

    return {
      success: true,
      user: data.user,
      message: 'Usuário registrado com sucesso!',
    };
  } catch (error) {
    console.error('Erro ao registrar:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Login com email e senha
 */
export const signIn = async (email, password) => {
  try {
    if (!supabase) {
      throw new Error('Supabase não está configurado');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    // Buscar dados do usuário
    const { data: userData, error: userError } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (userError) throw userError;

    return {
      success: true,
      user: userData,
      session: data.session,
      message: 'Login realizado com sucesso!',
    };
  } catch (error) {
    console.error('Erro ao fazer login:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Fazer logout
 */
export const signOut = async () => {
  try {
    if (!supabase) {
      return { success: true };
    }

    const { error } = await supabase.auth.signOut();

    if (error) throw error;

    return {
      success: true,
      message: 'Logout realizado com sucesso!',
    };
  } catch (error) {
    console.error('Erro ao fazer logout:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Obter sessão atual
 */
export const getCurrentSession = async () => {
  try {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error) throw error;

    if (session) {
      // Buscar dados do usuário
      const { data: userData, error: userError } = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (userError) throw userError;

      return {
        authenticated: true,
        user: userData,
        session,
      };
    }

    return {
      authenticated: false,
      user: null,
      session: null,
    };
  } catch (error) {
    console.error('Erro ao obter sessão:', error);
    return {
      authenticated: false,
      user: null,
      session: null,
      error: error.message,
    };
  }
};

/**
 * Registrar autenticação facial
 */
export const logFacialAuthentication = async (
  userId,
  success,
  distanceScore,
  confidenceLevel,
  ipAddress = null
) => {
  try {
    const { error } = await supabase
      .from('registros_autenticacao')
      .insert([
        {
          id_usuario: userId,
          metodo_autenticacao: 'reconhecimento_facial',
          sucesso: success,
          pontuacao_distancia: distanceScore,
          nivel_confianca: confidenceLevel,
          endereco_ip: ipAddress,
          agente_usuario: navigator.userAgent,
        },
      ]);

    if (error) throw error;

    return { success: true };
  } catch (error) {
    console.error('Erro ao registrar autenticação:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Salvar descritor facial do usuário
 */
export const saveFaceDescriptor = async (userId, descriptor, confidenceScore) => {
  try {
    const { error } = await supabase
      .from('biometria_facial')
      .insert([
        {
          id_usuario: userId,
          descritor_facial: descriptor,
          pontuacao_confianca: confidenceScore,
        },
      ]);

    if (error) throw error;

    return { success: true };
  } catch (error) {
    console.error('Erro ao salvar descritor facial:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Obter descritores faciais do usuário
 */
export const getFaceDescriptors = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('biometria_facial')
      .select('*')
      .eq('id_usuario', userId)
      .order('criado_em', { ascending: false });

    if (error) throw error;

    return { success: true, descriptors: data };
  } catch (error) {
    console.error('Erro ao obter descritores faciais:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Obter dados do atleta
 */
export const getAthleteData = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('atletas')
      .select('*')
      .eq('id_usuario', userId)
      .single();

    if (error) throw error;

    return { success: true, athlete: data };
  } catch (error) {
    console.error('Erro ao obter dados do atleta:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Obter dados do fotógrafo
 */
export const getPhotographerData = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('fotografos')
      .select('*')
      .eq('id_usuario', userId)
      .single();

    if (error) throw error;

    return { success: true, photographer: data };
  } catch (error) {
    console.error('Erro ao obter dados do fotógrafo:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Salvar foto capturada
 */
export const saveFoto = async (fotoData) => {
  try {
    const { error } = await supabase
      .from('fotos')
      .insert([
        {
          id_atleta: fotoData.id_atleta,
          id_fotografo: fotoData.id_fotografo,
          id_corrida: fotoData.id_corrida || null,
          caminho_arquivo: fotoData.caminho_arquivo || null,
          caminho_url_publico: fotoData.caminho_url_publico || null,
          tipo_captura: fotoData.tipo_captura || 'perfil',
          qualidade_imagem: fotoData.qualidade_imagem || null,
          status_processamento: fotoData.status_processamento || 'nao_processada',
        },
      ]);

    if (error) throw error;

    return { success: true };
  } catch (error) {
    console.error('Erro ao salvar foto:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Obter todas as fotos de um atleta
 */
export const getAtletaFotos = async (idAtleta) => {
  try {
    const { data, error } = await supabase
      .from('fotos')
      .select('*')
      .eq('id_atleta', idAtleta)
      .order('criado_em', { ascending: false });

    if (error) throw error;

    return { success: true, fotos: data };
  } catch (error) {
    console.error('Erro ao obter fotos:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Obter corridas
 */
export const getCorridas = async () => {
  try {
    const { data, error } = await supabase
      .from('corridas')
      .select('*')
      .order('data_evento', { ascending: false });

    if (error) throw error;

    return { success: true, corridas: data };
  } catch (error) {
    console.error('Erro ao obter corridas:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Obter detalhes de uma corrida
 */
export const getCorridaDetalhes = async (idCorrida) => {
  try {
    const { data, error } = await supabase
      .from('corridas')
      .select('*')
      .eq('id', idCorrida)
      .single();

    if (error) throw error;

    return { success: true, corrida: data };
  } catch (error) {
    console.error('Erro ao obter detalhes da corrida:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Inscrever atleta em corrida
 */
export const inscreverAtletaCorrida = async (idCorrida, idAtleta, numeroPeito) => {
  try {
    const { error } = await supabase
      .from('inscricoes_corridas')
      .insert([
        {
          id_corrida: idCorrida,
          id_atleta: idAtleta,
          numero_peito: numeroPeito,
          status_inscricao: 'confirmada',
        },
      ]);

    if (error) throw error;

    return { success: true };
  } catch (error) {
    console.error('Erro ao inscrever atleta:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Obter inscrições de um atleta
 */
export const getInscricoesAtleta = async (idAtleta) => {
  try {
    const { data, error } = await supabase
      .from('inscricoes_corridas')
      .select('*, corridas(*)')
      .eq('id_atleta', idAtleta);

    if (error) throw error;

    return { success: true, inscricoes: data };
  } catch (error) {
    console.error('Erro ao obter inscrições:', error);
    return { success: false, error: error.message };
  }
};
