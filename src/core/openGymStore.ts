/**
 * OpenGym Store — Histórico de Treinos, Protocolo Cardio, Peso Corporal, 1RM & Backup JSON/CSV
 */

export interface SerieExecutada {
  id: string;
  tipo: 'normal' | 'aquecimento' | 'drop';
  pesoKg: number;
  reps: number;
  concluida: boolean;
}

export interface ExercicioSessao {
  exerciseId: string;
  name: string;
  bodyPart: string;
  equipment: string;
  gifUrl?: string;
  backupUrl?: string;
  seriesAlvo: string;
  series: SerieExecutada[];
}

export interface SessaoTreinoConcluida {
  id: string;
  treinoId: string;
  titulo: string;
  dataInicio: string;
  dataFim: string;
  duracaoSegundos: number;
  volumeTotalKg: number;
  seriesConcluidas: number;
  exercicios: ExercicioSessao[];
  notas?: string;
}

export interface RegistroCardio {
  id: string;
  data: string;
  modalidade: string;
  duracaoMin: number;
  intensidade: 'Moderada (Zona 2)' | 'Leve (Recuperação)' | 'Contínua Controlada';
  confortoArticular: boolean;
  observacao?: string;
}

export interface RegistroPesoCorporal {
  id: string;
  data: string;
  pesoKg: number;
  gorduraPct?: number;
  cinturaCm?: number;
}

const KEY_HISTORY = 'opengym_workout_history_v1';
const KEY_CARDIO = 'opengym_cardio_logs_v1';
const KEY_BODY_WEIGHT = 'opengym_body_weight_v1';
const KEY_TARGET_WEIGHT = 'opengym_target_weight_v1';

const ouvintes = new Set<() => void>();

function notificar() {
  ouvintes.forEach((fn) => {
    try {
      fn();
    } catch (e) {
      console.error(e);
    }
  });
}

export function subscreverOpenGym(fn: () => void): () => void {
  ouvintes.add(fn);
  return () => {
    ouvintes.delete(fn);
  };
}

/**
 * Fórmula de Epley para estimativa de 1RM (Uma Repetição Máxima)
 */
export function calcular1RM(pesoKg: number, reps: number): number {
  if (!pesoKg || pesoKg <= 0 || !reps || reps <= 0) return 0;
  if (reps === 1) return Math.round(pesoKg * 10) / 10;
  return Math.round(pesoKg * (1 + reps / 30) * 10) / 10;
}

/**
 * Histórico de Treinos Concluídos
 */
export function obterHistoricoSessoes(): SessaoTreinoConcluida[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KEY_HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function salvarSessaoConcluida(sessao: Omit<SessaoTreinoConcluida, 'id'>): SessaoTreinoConcluida {
  const lista = obterHistoricoSessoes();
  const nova: SessaoTreinoConcluida = {
    ...sessao,
    id: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
  };
  const atualizada = [nova, ...lista];
  localStorage.setItem(KEY_HISTORY, JSON.stringify(atualizada));
  notificar();
  return nova;
}

export function excluirSessaoConcluida(id: string): void {
  const lista = obterHistoricoSessoes().filter((s) => s.id !== id);
  localStorage.setItem(KEY_HISTORY, JSON.stringify(lista));
  notificar();
}

/**
 * Retorna as séries da última execução de um exercício para mostrar na coluna "Anterior"
 */
export function obterUltimaExecucaoExercicio(exerciseId: string, exerciseName: string): { pesoKg: number; reps: number }[] {
  const sessoes = obterHistoricoSessoes();
  for (const s of sessoes) {
    const found = s.exercicios.find(
      (e) => e.exerciseId === exerciseId || e.name.toLowerCase() === exerciseName.toLowerCase()
    );
    if (found) {
      const feitas = found.series.filter((sr) => sr.concluida && sr.pesoKg > 0);
      if (feitas.length > 0) {
        return feitas.map((sr) => ({ pesoKg: sr.pesoKg, reps: sr.reps }));
      }
    }
  }
  return [];
}

/**
 * Extrai Recordes Pessoais (PRs) de todos os exercícios registrados
 */
export function obterRecordesPessoais(): Array<{
  exerciseId: string;
  name: string;
  melhorCargaKg: number;
  melhor1RM: number;
  repsNaCargaMax: number;
  data: string;
}> {
  const sessoes = obterHistoricoSessoes();
  const mapa = new Map<
    string,
    {
      exerciseId: string;
      name: string;
      melhorCargaKg: number;
      melhor1RM: number;
      repsNaCargaMax: number;
      data: string;
    }
  >();

  for (const s of sessoes) {
    for (const ex of s.exercicios) {
      for (const sr of ex.series) {
        if (!sr.concluida || sr.pesoKg <= 0 || sr.reps <= 0) continue;
        const rm = calcular1RM(sr.pesoKg, sr.reps);
        const key = ex.name.toLowerCase();
        const atual = mapa.get(key);
        if (!atual || rm > atual.melhor1RM || sr.pesoKg > atual.melhorCargaKg) {
          mapa.set(key, {
            exerciseId: ex.exerciseId,
            name: ex.name,
            melhorCargaKg: Math.max(atual?.melhorCargaKg || 0, sr.pesoKg),
            melhor1RM: Math.max(atual?.melhor1RM || 0, rm),
            repsNaCargaMax: sr.pesoKg >= (atual?.melhorCargaKg || 0) ? sr.reps : atual?.repsNaCargaMax || sr.reps,
            data: s.dataFim,
          });
        }
      }
    }
  }

  return Array.from(mapa.values()).sort((a, b) => b.melhor1RM - a.melhor1RM);
}

/**
 * Protocolo Cardio (20-30 min, 3-4x semana, moderado sem dor nos pés/joelhos)
 */
export function obterRegistrosCardio(): RegistroCardio[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KEY_CARDIO);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function adicionarRegistroCardio(reg: Omit<RegistroCardio, 'id' | 'data'>): RegistroCardio {
  const lista = obterRegistrosCardio();
  const novo: RegistroCardio = {
    ...reg,
    id: `cardio_${Date.now()}`,
    data: new Date().toISOString(),
  };
  localStorage.setItem(KEY_CARDIO, JSON.stringify([novo, ...lista]));
  notificar();
  return novo;
}

export function excluirRegistroCardio(id: string): void {
  const lista = obterRegistrosCardio().filter((c) => c.id !== id);
  localStorage.setItem(KEY_CARDIO, JSON.stringify(lista));
  notificar();
}

export function obterCardioNaSemanaAtual(): number {
  const lista = obterRegistrosCardio();
  const agora = new Date();
  const inicioSemana = new Date(agora);
  const dia = agora.getDay(); // 0 = Dom
  const diff = dia === 0 ? 6 : dia - 1;
  inicioSemana.setDate(agora.getDate() - diff);
  inicioSemana.setHours(0, 0, 0, 0);

  return lista.filter((item) => new Date(item.data) >= inicioSemana).length;
}

/**
 * Peso Corporal & Meta (Body Tracker do OpenGym)
 */
export function obterRegistrosPesoCorporal(): RegistroPesoCorporal[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KEY_BODY_WEIGHT);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function adicionarRegistroPesoCorporal(pesoKg: number, cinturaCm?: number): RegistroPesoCorporal {
  const lista = obterRegistrosPesoCorporal();
  const novo: RegistroPesoCorporal = {
    id: `bw_${Date.now()}`,
    data: new Date().toISOString(),
    pesoKg,
    cinturaCm,
  };
  localStorage.setItem(KEY_BODY_WEIGHT, JSON.stringify([novo, ...lista]));
  notificar();
  return novo;
}

export function excluirRegistroPesoCorporal(id: string): void {
  const lista = obterRegistrosPesoCorporal().filter((r) => r.id !== id);
  localStorage.setItem(KEY_BODY_WEIGHT, JSON.stringify(lista));
  notificar();
}

export function obterMetaPesoCorporal(): number | null {
  if (typeof window === 'undefined') return null;
  const val = localStorage.getItem(KEY_TARGET_WEIGHT);
  return val ? parseFloat(val) : null;
}

export function salvarMetaPesoCorporal(pesoKg: number): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEY_TARGET_WEIGHT, String(pesoKg));
  notificar();
}

/**
 * Portabilidade OpenGym: Exportar Backup JSON Completo e CSV de Treinos
 */
export function exportarBackupJSON(): string {
  const backup = {
    app: 'OpenGym',
    exportedAt: new Date().toISOString(),
    treinosParticulares: JSON.parse(localStorage.getItem('titanfit_meus_treinos_particulares') || '[]'),
    historicoSessoes: obterHistoricoSessoes(),
    cardioLogs: obterRegistrosCardio(),
    pesoCorporal: obterRegistrosPesoCorporal(),
    metaPesoKg: obterMetaPesoCorporal(),
    dadosDiarios: JSON.parse(localStorage.getItem('titanfit_dados_diarios') || '{}'),
  };
  return JSON.stringify(backup, null, 2);
}

export function exportarHistoricoCSV(): string {
  const sessoes = obterHistoricoSessoes();
  const linhas = ['Data,Treino,Exercicio,Serie,Tipo,Peso_kg,Reps,1RM_Estimado_kg,Volume_kg'];
  for (const s of sessoes) {
    const dataFmt = new Date(s.dataFim).toLocaleDateString('pt-BR');
    for (const ex of s.exercicios) {
      ex.series.forEach((sr, idx) => {
        if (!sr.concluida) return;
        const rm = calcular1RM(sr.pesoKg, sr.reps);
        const vol = Math.round(sr.pesoKg * sr.reps * 10) / 10;
        linhas.push(
          `"${dataFmt}","${s.titulo.replace(/"/g, '""')}","${ex.name.replace(/"/g, '""')}",${idx + 1},${sr.tipo},${sr.pesoKg},${sr.reps},${rm},${vol}`
        );
      });
    }
  }
  return linhas.join('\n');
}

export function importarBackupJSON(conteudo: string): { sucesso: boolean; mensagem: string } {
  try {
    const parsed = JSON.parse(conteudo);
    if (!parsed || typeof parsed !== 'object') {
      return { sucesso: false, mensagem: 'Arquivo JSON inválido.' };
    }
    if (Array.isArray(parsed.treinosParticulares)) {
      localStorage.setItem('titanfit_meus_treinos_particulares', JSON.stringify(parsed.treinosParticulares));
    }
    if (Array.isArray(parsed.historicoSessoes)) {
      localStorage.setItem(KEY_HISTORY, JSON.stringify(parsed.historicoSessoes));
    }
    if (Array.isArray(parsed.cardioLogs)) {
      localStorage.setItem(KEY_CARDIO, JSON.stringify(parsed.cardioLogs));
    }
    if (Array.isArray(parsed.pesoCorporal)) {
      localStorage.setItem(KEY_BODY_WEIGHT, JSON.stringify(parsed.pesoCorporal));
    }
    if (typeof parsed.metaPesoKg === 'number') {
      localStorage.setItem(KEY_TARGET_WEIGHT, String(parsed.metaPesoKg));
    }
    notificar();
    return { sucesso: true, mensagem: 'Backup OpenGym restaurado com sucesso!' };
  } catch {
    return { sucesso: false, mensagem: 'Não foi possível ler o arquivo de backup.' };
  }
}
