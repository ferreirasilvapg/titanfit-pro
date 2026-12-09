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

const KEY_HEIGHT_CM = 'gymwp_height_cm_v1';

export function obterAlturaCm(): number {
  if (typeof window === 'undefined') return 175;
  const val = localStorage.getItem(KEY_HEIGHT_CM);
  const parsed = val ? parseFloat(val) : 175;
  return parsed > 100 && parsed < 240 ? parsed : 175;
}

export function salvarAlturaCm(alturaCm: number): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEY_HEIGHT_CM, String(alturaCm));
  notificar();
}

export function calcularIMC(pesoKg: number, alturaCm: number): {
  imc: number;
  classificacao: string;
  cor: string;
} {
  if (!pesoKg || !alturaCm) return { imc: 0, classificacao: 'Sem dados', cor: 'text-zinc-400' };
  const hMetros = alturaCm / 100;
  const imc = Math.round((pesoKg / (hMetros * hMetros)) * 10) / 10;
  if (imc < 18.5) return { imc, classificacao: 'Abaixo do peso', cor: 'text-blue-400' };
  if (imc < 25) return { imc, classificacao: 'Peso ideal', cor: 'text-emerald-400' };
  if (imc < 30) return { imc, classificacao: 'Sobrepeso', cor: 'text-amber-400' };
  return { imc, classificacao: 'Obesidade', cor: 'text-rose-400' };
}

export type GrupoAnatomico =
  | 'peito'
  | 'ombros'
  | 'biceps'
  | 'triceps'
  | 'antebraco'
  | 'costas'
  | 'abdomen'
  | 'quadriceps'
  | 'posterior'
  | 'gluteos';

export interface StatusFadigaMuscular {
  grupo: GrupoAnatomico;
  label: string;
  recuperacaoPct: number; // 0 = exausto, 100 = 100% recuperado
  status: 'recuperado' | 'recuperando' | 'fadigado';
  seriesRecentes: number;
  ultimoTreinoHorasAtras: number | null;
}

function mapearExercicioParaGrupos(name: string, bodyPart: string): GrupoAnatomico[] {
  const n = name.toLowerCase();
  const b = bodyPart.toLowerCase();
  const grupos = new Set<GrupoAnatomico>();

  if (b.includes('peito') || n.includes('supino') || n.includes('peck') || n.includes('crossover')) {
    grupos.add('peito');
    grupos.add('triceps');
    grupos.add('ombros');
  }
  if (b.includes('ombro') || n.includes('elevação lateral') || n.includes('crucifixo inverso')) {
    grupos.add('ombros');
  }
  if (n.includes('tríceps') || n.includes('triceps')) {
    grupos.add('triceps');
  }
  if (n.includes('rosca inversa')) {
    grupos.add('antebraco');
    grupos.add('biceps');
  } else if (n.includes('rosca') || n.includes('bíceps') || n.includes('biceps')) {
    grupos.add('biceps');
    grupos.add('antebraco');
  }
  if (b.includes('costa') || n.includes('puxada') || n.includes('remada')) {
    grupos.add('costas');
    grupos.add('biceps');
  }
  if (b.includes('abd') || n.includes('abdominal')) {
    grupos.add('abdomen');
  }
  if (b.includes('quadr') || n.includes('hack') || n.includes('extensora') || n.includes('leg') || n.includes('agachamento')) {
    grupos.add('quadriceps');
    grupos.add('gluteos');
  }
  if (b.includes('isquio') || n.includes('flexora') || n.includes('stiff')) {
    grupos.add('posterior');
  }
  if (b.includes('glút') || b.includes('glut') || n.includes('abdutora') || n.includes('pélvica')) {
    grupos.add('gluteos');
  }

  return Array.from(grupos);
}

/**
 * Calcula a recuperação muscular (0-100%) estilo Gym WP com base nas últimas 72h de treinos
 */
export function calcularFadigaMuscular(): Record<GrupoAnatomico, StatusFadigaMuscular> {
  const labels: Record<GrupoAnatomico, string> = {
    peito: 'Peitoral',
    ombros: 'Ombros (Deltóides)',
    biceps: 'Bíceps',
    triceps: 'Tríceps',
    antebraco: 'Antebraço',
    costas: 'Costas & Dorsais',
    abdomen: 'Abdômen & Core',
    quadriceps: 'Quadríceps',
    posterior: 'Posterior de Coxa',
    gluteos: 'Glúteos',
  };

  const resultado = {} as Record<GrupoAnatomico, StatusFadigaMuscular>;
  (Object.keys(labels) as GrupoAnatomico[]).forEach((g) => {
    resultado[g] = {
      grupo: g,
      label: labels[g],
      recuperacaoPct: 100,
      status: 'recuperado',
      seriesRecentes: 0,
      ultimoTreinoHorasAtras: null,
    };
  });

  const sessoes = obterHistoricoSessoes();
  const agoraMs = Date.now();

  for (const s of sessoes) {
    const fimMs = new Date(s.dataFim).getTime();
    const horasAtras = Math.max(0, (agoraMs - fimMs) / (1000 * 60 * 60));
    if (horasAtras > 72) continue;

    for (const ex of s.exercicios) {
      const seriesFeitas = ex.series.filter((sr) => sr.concluida).length;
      if (seriesFeitas === 0) continue;

      const grupos = mapearExercicioParaGrupos(ex.name, ex.bodyPart);
      grupos.forEach((g, idx) => {
        // Músculo primário sofre mais fadiga que sinérgico
        const pesoFadiga = idx === 0 ? 1 : 0.45;
        const impacto = Math.min(85, seriesFeitas * 16 * pesoFadiga);
        const fatorTempo = Math.max(0, 1 - horasAtras / 72);
        const fadigaAtual = impacto * fatorTempo;

        const atual = resultado[g];
        const novaRec = Math.max(10, Math.round(atual.recuperacaoPct - fadigaAtual));
        atual.recuperacaoPct = novaRec;
        atual.seriesRecentes += seriesFeitas;
        if (atual.ultimoTreinoHorasAtras === null || horasAtras < atual.ultimoTreinoHorasAtras) {
          atual.ultimoTreinoHorasAtras = Math.round(horasAtras);
        }
        atual.status =
          novaRec >= 80 ? 'recuperado' : novaRec >= 45 ? 'recuperando' : 'fadigado';
      });
    }
  }

  return resultado;
}

/**
 * Dados para o gráfico de distribuição muscular (séries acumuladas)
 */
export function obterDistribuicaoMuscular(): Array<{ grupo: string; series: number; volumeKg: number }> {
  const sessoes = obterHistoricoSessoes();
  const mapa = new Map<string, { series: number; volumeKg: number }>();

  for (const s of sessoes) {
    for (const ex of s.exercicios) {
      const feitas = ex.series.filter((sr) => sr.concluida);
      if (feitas.length === 0) continue;
      const bp = ex.bodyPart.charAt(0).toUpperCase() + ex.bodyPart.slice(1);
      const vol = feitas.reduce((acc, sr) => acc + (sr.pesoKg || 0) * (sr.reps || 0), 0);
      const prev = mapa.get(bp) || { series: 0, volumeKg: 0 };
      mapa.set(bp, {
        series: prev.series + feitas.length,
        volumeKg: prev.volumeKg + vol,
      });
    }
  }

  return Array.from(mapa.entries())
    .map(([grupo, d]) => ({ grupo, series: d.series, volumeKg: Math.round(d.volumeKg) }))
    .sort((a, b) => b.series - a.series);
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
