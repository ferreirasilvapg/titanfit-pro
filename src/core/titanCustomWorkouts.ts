/**
 * ============================================================================
 * TITANFIT CUSTOM WORKOUT ENGINE (MOTOR DE TREINOS PARTICULARES DO USUÁRIO)
 * ============================================================================
 * Permite que o usuário/aluno crie suas próprias rotinas de treino personalizadas
 * (ex: Treino A, Treino B, Treino C, Treino Funcional, etc.), escolha qualquer
 * exercício do acervo com animação biomecânica em GIF correspondente, configure
 * séries, repetições, cargas e registre o progresso em tempo real.
 * ============================================================================
 */

export interface ExercicioTreinoParticular {
  id: string; // ID único da instância no treino
  exerciseId: string; // ID do movimento base
  name: string;
  bodyPart: string;
  target: string;
  equipment: string;
  gifUrl: string;
  remoteUrl?: string;
  backupUrl?: string;
  series: number;
  reps: string;
  seriesReps: string;
  cargaInicialKg?: number;
  dicas: string;
  anotacoesPessoais?: string;
  nivel?: string;
  ordem: number;
}

export interface TreinoParticular {
  id: string;
  titulo: string;
  foco: string;
  descricao?: string;
  diasSemana?: string[]; // ['Seg', 'Qua', 'Sex']
  dataCriacao: string;
  dataModificacao: string;
  exercicios: ExercicioTreinoParticular[];
}

const STORAGE_KEY_TREINOS_PARTICULARES = 'titanfit_meus_treinos_particulares';

/**
 * ACERVO EXTENSIVO DE EXERCÍCIOS COM GIFS BIOMECÂNICOS VERIFICADOS
 * Cobre todos os grupamentos musculares com animações em loop.
 */
export const BANCO_EXERCICIOS_COMPLETO = [
  // --- PEITORAL ---
  {
    id: 'inc-db-press-002',
    name: 'Supino Inclinado com Halteres',
    bodyPart: 'peito',
    target: 'peitoral superior (clavicular)',
    equipment: 'halteres',
    gifUrl: '/exercises/incline-press.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/dumbbell-incline-bench-press.gif',
    backupUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/dumbbell-incline-bench-press.gif',
    series: 3,
    reps: '8-12',
    seriesReps: '3 séries × 8-12 reps',
    dicas: 'Banco a 30° ou 45°. Escápulas aduzidas e cotovelos alinhados em cerca de 75° do tronco.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'cable-fly-006',
    name: 'Supino Reto com Barra',
    bodyPart: 'peito',
    target: 'peitoral maior (esternal)',
    equipment: 'barra',
    gifUrl: '/exercises/bench-press.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/barbell-bench-press.gif',
    backupUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/barbell-bench-press.gif',
    series: 4,
    reps: '8-10',
    seriesReps: '4 séries × 8-10 reps',
    dicas: 'Pés cravados no chão, escápulas em retração contra o banco e trajetória em leve arco.',
    nivel: 'Intermediário'
  },
  {
    id: 'crucifixo-halteres-peito',
    name: 'Crucifixo Reto com Halteres',
    bodyPart: 'peito',
    target: 'peitoral maior (alongamento)',
    equipment: 'halteres',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/dumbbell-fly.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/dumbbell-fly.gif',
    backupUrl: '/exercises/incline-press.gif',
    series: 3,
    reps: '10-12',
    seriesReps: '3 séries × 10-12 reps',
    dicas: 'Cotovelos levemente flexionados durante todo o arco. Sinta o alongamento das fibras no peitoral.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'crossover-polia-peito',
    name: 'Crucifixo / Crossover na Polia Alta',
    bodyPart: 'peito',
    target: 'peitoral inferior e medial',
    equipment: 'polia',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/cable-standing-fly.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/cable-standing-fly.gif',
    backupUrl: '/exercises/bench-press.gif',
    series: 3,
    reps: '12-15',
    seriesReps: '3 séries × 12-15 reps',
    dicas: 'Cruze levemente as mãos na frente do corpo no pico da contração para recrutar a porção medial.',
    nivel: 'Intermediário'
  },

  // --- COSTAS & DORSAIS ---
  {
    id: 'lat-pulldown-003',
    name: 'Puxada Frontal na Polia (Pegada Aberta)',
    bodyPart: 'costas',
    target: 'dorsais (grande dorsal)',
    equipment: 'polia',
    gifUrl: '/exercises/lat-pulldown.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/lats/cable-pulldown.gif',
    backupUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/lats/cable-pulldown.gif',
    series: 3,
    reps: '8-12',
    seriesReps: '3 séries × 8-12 reps',
    dicas: 'Deprima as escápulas antes de puxar com os cotovelos. Traga a barra ao osso esterno.',
    nivel: 'Iniciante / Avançado'
  },
  {
    id: 'remada-curvada-007',
    name: 'Remada Curvada com Barra Pronada',
    bodyPart: 'costas',
    target: 'romboides e espessura de dorsal',
    equipment: 'barra',
    gifUrl: '/exercises/incline-row.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/upper-back/barbell-incline-row.gif',
    backupUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/upper-back/barbell-incline-row.gif',
    series: 4,
    reps: '8-10',
    seriesReps: '4 séries × 8-10 reps',
    dicas: 'Tronco inclinado a 45°, core ativado e puxe a barra rente às coxas em direção ao umbigo.',
    nivel: 'Avançado'
  },
  {
    id: 'remada-unilateral-serrote',
    name: 'Remada Unilateral com Haltere (Serrote)',
    bodyPart: 'costas',
    target: 'grande dorsal e romboides',
    equipment: 'halteres',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/upper-back/dumbbell-one-arm-row.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/upper-back/dumbbell-one-arm-row.gif',
    backupUrl: '/exercises/incline-row.gif',
    series: 3,
    reps: '10-12',
    seriesReps: '3 séries × 10-12 reps',
    dicas: 'Apoie o joelho e a mão oposta no banco. Puxe o haltere em direção ao quadril, não ao peito.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'puxada-triangulo-polia',
    name: 'Puxada Frontal com Triângulo (Pegada Fechada)',
    bodyPart: 'costas',
    target: 'grande dorsal e redondo maior',
    equipment: 'polia',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/lats/cable-close-grip-pulldown.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/lats/cable-close-grip-pulldown.gif',
    backupUrl: '/exercises/lat-pulldown.gif',
    series: 3,
    reps: '10-12',
    seriesReps: '3 séries × 10-12 reps',
    dicas: 'Pegada neutra protege os punhos e permite maior alongamento superior do grande dorsal.',
    nivel: 'Todos os níveis'
  },

  // --- MEMBROS INFERIORES / QUADRÍCEPS ---
  {
    id: 'smith-squat-001',
    name: 'Agachamento Completo na Máquina Smith',
    bodyPart: 'quadríceps',
    target: 'quadríceps e glúteos',
    equipment: 'máquina smith',
    gifUrl: '/exercises/smith-squat.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/glutes/smith-full-squat.gif',
    backupUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/glutes/smith-full-squat.gif',
    series: 3,
    reps: '8-12',
    seriesReps: '3 séries × 8-12 reps',
    dicas: 'Pés ligeiramente à frente da barra, coluna neutra e desça até 90 graus com controle.',
    nivel: 'Intermediário'
  },
  {
    id: 'leg-press-012',
    name: 'Leg Press 45 Graus',
    bodyPart: 'quadríceps',
    target: 'quadríceps e glúteos',
    equipment: 'máquina',
    gifUrl: '/exercises/leg-press.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/glutes/sled-45-leg-press.gif',
    backupUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/glutes/sled-45-leg-press.gif',
    series: 4,
    reps: '10-12',
    seriesReps: '4 séries × 10-12 reps',
    dicas: 'Pés na largura dos ombros na plataforma. Não bloqueie nem hiperestenda os joelhos no topo.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'cadeira-extensora-quadriceps',
    name: 'Cadeira Extensora',
    bodyPart: 'quadríceps',
    target: 'reto femoral e vasto medial/lateral',
    equipment: 'máquina',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/quads/lever-leg-extension.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/quads/lever-leg-extension.gif',
    backupUrl: '/exercises/smith-squat.gif',
    series: 3,
    reps: '12-15',
    seriesReps: '3 séries × 12-15 reps',
    dicas: 'Segure a contração por 1 segundo no topo e controle a fase excêntrica da descida.',
    nivel: 'Iniciante / Todos'
  },
  {
    id: 'agachamento-bulgaro-halteres',
    name: 'Agachamento Búlgaro com Halteres',
    bodyPart: 'quadríceps',
    target: 'quadríceps e glúteo',
    equipment: 'halteres',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/glutes/dumbbell-bulgarian-split-squat.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/glutes/dumbbell-bulgarian-split-squat.gif',
    backupUrl: '/exercises/smith-squat.gif',
    series: 3,
    reps: '8-10 cada perna',
    seriesReps: '3 séries × 8-10 reps',
    dicas: 'Pé de trás apoiado no banco, tronco levemente inclinado à frente para foco no glúteo.',
    nivel: 'Intermediário / Avançado'
  },

  // --- POSTERIOR DE COXA & GLÚTEOS ---
  {
    id: 'hip-thrust-004',
    name: 'Elevação Pélvica com Barra (Hip Thrust)',
    bodyPart: 'glúteos',
    target: 'glúteo máximo',
    equipment: 'barra',
    gifUrl: '/exercises/hip-thrust.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/glutes/barbell-glute-bridge.gif',
    backupUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/glutes/barbell-glute-bridge.gif',
    series: 4,
    reps: '8-12',
    seriesReps: '4 séries × 8-12 reps',
    dicas: 'Apoie as escápulas no banco, queixo no peito e faça extensão completa do quadril.',
    nivel: 'Intermediário'
  },
  {
    id: 'leg-curl-005',
    name: 'Cadeira Flexora Sentada',
    bodyPart: 'isquiotibiais',
    target: 'posterior de coxa',
    equipment: 'máquina',
    gifUrl: '/exercises/leg-curl.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/hamstrings/lever-seated-leg-curl.gif',
    backupUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/hamstrings/lever-seated-leg-curl.gif',
    series: 3,
    reps: '12-15',
    seriesReps: '3 séries × 12-15 reps',
    dicas: 'Ajuste o apoio logo acima do tendão de Aquiles. Flexione mantendo o quadril firme.',
    nivel: 'Iniciante / Todos'
  },
  {
    id: 'stiff-barra-posterior',
    name: 'Stiff com Barra / Halteres',
    bodyPart: 'isquiotibiais',
    target: 'isquiotibiais e glúteos',
    equipment: 'barra',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/hamstrings/barbell-straight-leg-deadlift.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/hamstrings/barbell-straight-leg-deadlift.gif',
    backupUrl: '/exercises/hip-thrust.gif',
    series: 3,
    reps: '10-12',
    seriesReps: '3 séries × 10-12 reps',
    dicas: 'Empurre o quadril para trás, coluna em extensão neutra e sinta o posterior alongar.',
    nivel: 'Intermediário'
  },
  {
    id: 'mesa-flexora-deitada',
    name: 'Mesa Flexora Deitada',
    bodyPart: 'isquiotibiais',
    target: 'posterior de coxa (bíceps femoral)',
    equipment: 'máquina',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/hamstrings/lever-lying-leg-curl.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/hamstrings/lever-lying-leg-curl.gif',
    backupUrl: '/exercises/leg-curl.gif',
    series: 3,
    reps: '10-12',
    seriesReps: '3 séries × 10-12 reps',
    dicas: 'Mantenha a pelve pressionada contra o estofado para isolar o posterior sem forçar a lombar.',
    nivel: 'Todos os níveis'
  },

  // --- OMBROS & DELTÓIDES ---
  {
    id: 'elevacao-lateral-009',
    name: 'Elevação Lateral com Halteres',
    bodyPart: 'ombros',
    target: 'deltoide lateral',
    equipment: 'halteres',
    gifUrl: '/exercises/lateral-raise.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/delts/dumbbell-lateral-raise.gif',
    backupUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/delts/dumbbell-lateral-raise.gif',
    series: 4,
    reps: '12-15',
    seriesReps: '4 séries × 12-15 reps',
    dicas: 'Pense em empurrar as paredes para os lados no plano escapular (30° à frente).',
    nivel: 'Todos'
  },
  {
    id: 'desenvolvimento-halteres-ombro',
    name: 'Desenvolvimento com Halteres Sentado',
    bodyPart: 'ombros',
    target: 'deltoide anterior e lateral',
    equipment: 'halteres',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/delts/dumbbell-shoulder-press.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/delts/dumbbell-shoulder-press.gif',
    backupUrl: '/exercises/lateral-raise.gif',
    series: 3,
    reps: '8-12',
    seriesReps: '3 séries × 8-12 reps',
    dicas: 'Banco a 75°-80°. Empurre os halteres para cima sem bater no topo.',
    nivel: 'Intermediário'
  },
  {
    id: 'crucifixo-inverso-halteres',
    name: 'Crucifixo Invertido com Halteres',
    bodyPart: 'ombros',
    target: 'deltoide posterior e romboides',
    equipment: 'halteres',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/delts/dumbbell-reverse-fly.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/delts/dumbbell-reverse-fly.gif',
    backupUrl: '/exercises/lateral-raise.gif',
    series: 3,
    reps: '12-15',
    seriesReps: '3 séries × 12-15 reps',
    dicas: 'Tronco inclinado, abra os braços mantendo os cotovelos altos para focar no posterior de ombro.',
    nivel: 'Todos os níveis'
  },

  // --- BRAÇOS (BÍCEPS & TRÍCEPS) ---
  {
    id: 'rosca-direta-010',
    name: 'Rosca Direta com Barra W ou Reta',
    bodyPart: 'braços',
    target: 'bíceps braquial',
    equipment: 'barra',
    gifUrl: '/exercises/biceps-curl.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/biceps/barbell-curl.gif',
    backupUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/biceps/barbell-curl.gif',
    series: 3,
    reps: '10-12',
    seriesReps: '3 séries × 10-12 reps',
    dicas: 'Cotovelos fixos ao lado do corpo, sem balanço do quadril no início da subida.',
    nivel: 'Iniciante / Todos'
  },
  {
    id: 'rosca-martelo-halteres',
    name: 'Rosca Martelo com Halteres (Pegada Neutra)',
    bodyPart: 'braços',
    target: 'braquial e braquiorradial',
    equipment: 'halteres',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/biceps/dumbbell-hammer-curl.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/biceps/dumbbell-hammer-curl.gif',
    backupUrl: '/exercises/biceps-curl.gif',
    series: 3,
    reps: '10-12',
    seriesReps: '3 séries × 10-12 reps',
    dicas: 'Palmas voltadas uma para a outra o tempo todo. Excelente para espessura de braço e antebraço.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'triceps-corda-polia',
    name: 'Tríceps na Polia com Corda',
    bodyPart: 'braços',
    target: 'tríceps (cabeça lateral e medial)',
    equipment: 'polia',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/triceps/cable-pushdown.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/triceps/cable-pushdown.gif',
    backupUrl: '/exercises/triceps-press.gif',
    series: 3,
    reps: '12-15',
    seriesReps: '3 séries × 12-15 reps',
    dicas: 'Afaste as pontas da corda na parte mais baixa para estender completamente o tríceps.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'triceps-corda-011',
    name: 'Tríceps Supinado com Barra (Pegada Fechada)',
    bodyPart: 'braços',
    target: 'tríceps (cabeça longa e medial)',
    equipment: 'barra',
    gifUrl: '/exercises/triceps-press.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/triceps/barbell-close-grip-bench-press.gif',
    backupUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/triceps/barbell-close-grip-bench-press.gif',
    series: 3,
    reps: '8-10',
    seriesReps: '3 séries × 8-10 reps',
    dicas: 'Pegada na largura dos ombros, cotovelos rentes às costelas.',
    nivel: 'Intermediário'
  },
  {
    id: 'triceps-frances-haltere',
    name: 'Tríceps Francês com Haltere (Sentado)',
    bodyPart: 'braços',
    target: 'tríceps (cabeça longa)',
    equipment: 'halteres',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/triceps/dumbbell-seated-triceps-extension.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/triceps/dumbbell-seated-triceps-extension.gif',
    backupUrl: '/exercises/triceps-press.gif',
    series: 3,
    reps: '10-12',
    seriesReps: '3 séries × 10-12 reps',
    dicas: 'Segure o haltere com as duas mãos atrás da cabeça. Mantenha os cotovelos apontados para o teto.',
    nivel: 'Todos os níveis'
  },

  // --- ABDÔMEN & PANTURRILHA ---
  {
    id: 'prancha-abdominal-014',
    name: 'Prancha Abdominal Isométrica',
    bodyPart: 'abdômen',
    target: 'core e transverso do abdômen',
    equipment: 'peso corporal',
    gifUrl: 'https://cdn.jsdelivr.net/gh/exercisedb/exercise-gifs@main/gifs/0478.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/exercisedb/exercise-gifs@main/gifs/0478.gif',
    backupUrl: '/exercises/hip-thrust.gif',
    series: 3,
    reps: '45-60 segundos',
    seriesReps: '3 séries × 45-60s',
    dicas: 'Abdômen contraído, glúteos travados e coluna reta sem deixar o quadril cair.',
    nivel: 'Iniciante / Todos'
  },
  {
    id: 'abdominal-infra-paralela',
    name: 'Elevação de Pernas na Paralela / Barra',
    bodyPart: 'abdômen',
    target: 'infra-abdominal e flexores de quadril',
    equipment: 'peso corporal',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/waist/hanging-leg-raise.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/waist/hanging-leg-raise.gif',
    backupUrl: '/exercises/smith-squat.gif',
    series: 3,
    reps: '12-15',
    seriesReps: '3 séries × 12-15 reps',
    dicas: 'Enrole o quadril para cima e não balance o corpo usando impulso.',
    nivel: 'Intermediário / Avançado'
  },
  {
    id: 'panturrilha-em-pe-013',
    name: 'Panturrilha em Pé na Máquina ou Degrau',
    bodyPart: 'panturrilhas',
    target: 'gastrocnêmio',
    equipment: 'máquina',
    gifUrl: 'https://cdn.jsdelivr.net/gh/exercisedb/exercise-gifs@main/gifs/0762.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/exercisedb/exercise-gifs@main/gifs/0762.gif',
    backupUrl: '/exercises/smith-squat.gif',
    series: 4,
    reps: '15-20',
    seriesReps: '4 séries × 15-20 reps',
    dicas: 'Alongamento máximo na descida e pausa de 1 segundo na contração máxima no topo.',
    nivel: 'Todos os níveis'
  },
  // --- EXERCÍCIOS ESPECÍFICOS DO PROTOCOLO TREINO 4 DIAS ---
  {
    id: 'supino-inclinado-maquina',
    name: 'Supino Inclinado na Máquina',
    bodyPart: 'peito',
    target: 'peitoral superior (clavicular)',
    equipment: 'máquina',
    gifUrl: '/exercises/incline-press.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/dumbbell-incline-bench-press.gif',
    backupUrl: '/exercises/incline-press.gif',
    series: 3,
    reps: '10-12',
    seriesReps: '3 séries × 10-12 reps',
    dicas: 'Ajuste o banco para que as alças fiquem na linha superior do peitoral. Escápulas firmes no encosto.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'supino-reto-maquina',
    name: 'Supino Reto na Máquina',
    bodyPart: 'peito',
    target: 'peitoral maior (esternal)',
    equipment: 'máquina',
    gifUrl: '/exercises/bench-press.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/barbell-bench-press.gif',
    backupUrl: '/exercises/bench-press.gif',
    series: 3,
    reps: '10-12',
    seriesReps: '3 séries × 10-12 reps',
    dicas: 'Mantenha os cotovelos a cerca de 75° do tronco e controle o retorno sem bater os pesos.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'peck-deck-voador',
    name: 'Peck Deck (Voador)',
    bodyPart: 'peito',
    target: 'peitoral medial e esternal',
    equipment: 'máquina',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/dumbbell-fly.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/dumbbell-fly.gif',
    backupUrl: '/exercises/bench-press.gif',
    series: 2,
    reps: '12-15',
    seriesReps: '2 séries × 12-15 reps',
    dicas: 'Cotovelos levemente flexionados na altura dos ombros; junte os braços à frente contraindo o peitoral por 1s.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'elevacao-lateral-maquina',
    name: 'Elevação Lateral na Máquina',
    bodyPart: 'ombros',
    target: 'deltoide lateral',
    equipment: 'máquina',
    gifUrl: '/exercises/lateral-raise.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/delts/dumbbell-lateral-raise.gif',
    backupUrl: '/exercises/lateral-raise.gif',
    series: 3,
    reps: '12-15',
    seriesReps: '3 séries × 12-15 reps',
    dicas: 'Apoie os antebraços nas almofadas e eleve até a linha dos ombros sem encolher o trapézio.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'triceps-frances-polia',
    name: 'Tríceps Francês na Polia',
    bodyPart: 'braços',
    target: 'tríceps (cabeça longa)',
    equipment: 'polia',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/triceps/dumbbell-seated-triceps-extension.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/triceps/dumbbell-seated-triceps-extension.gif',
    backupUrl: '/exercises/triceps-press.gif',
    series: 2,
    reps: '12-15',
    seriesReps: '2 séries × 12-15 reps',
    dicas: 'De costas para a polia baixa/média, cotovelos apontados para cima e extensão completa acima da cabeça.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'remada-baixa-polia',
    name: 'Remada Baixa na Polia',
    bodyPart: 'costas',
    target: 'grande dorsal e romboides',
    equipment: 'polia',
    gifUrl: '/exercises/incline-row.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/upper-back/barbell-incline-row.gif',
    backupUrl: '/exercises/incline-row.gif',
    series: 3,
    reps: '10-12',
    seriesReps: '3 séries × 10-12 reps',
    dicas: 'Coluna ereta, peito aberto e puxe o triângulo em direção ao umbigo esmagando as escápulas.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'crucifixo-inverso-maquina',
    name: 'Crucifixo Inverso na Máquina',
    bodyPart: 'ombros',
    target: 'deltoide posterior e parte média das costas',
    equipment: 'máquina',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/delts/dumbbell-reverse-fly.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/delts/dumbbell-reverse-fly.gif',
    backupUrl: '/exercises/lateral-raise.gif',
    series: 2,
    reps: '12-15',
    seriesReps: '2 séries × 12-15 reps',
    dicas: 'Peito apoiado no banco, braços estendidos à frente; abra para trás sem arquear a lombar.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'rosca-inversa-barra',
    name: 'Rosca Inversa (Pegada Pronada)',
    bodyPart: 'braços',
    target: 'antebraço (braquiorradial) e bíceps',
    equipment: 'barra',
    gifUrl: '/exercises/biceps-curl.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/biceps/barbell-curl.gif',
    backupUrl: '/exercises/biceps-curl.gif',
    series: 2,
    reps: '12-15',
    seriesReps: '2 séries × 12-15 reps',
    dicas: 'Segure a barra com as palmas voltadas para baixo. Punhos firmes e alinhados durante toda a subida.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'hack-squat-confortavel',
    name: 'Hack Squat com Amplitude Confortável',
    bodyPart: 'quadríceps',
    target: 'quadríceps e glúteos',
    equipment: 'máquina',
    gifUrl: '/exercises/smith-squat.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/glutes/smith-full-squat.gif',
    backupUrl: '/exercises/smith-squat.gif',
    series: 2,
    reps: '12',
    seriesReps: '2 séries × 12 reps',
    dicas: 'Costas totalmente apoiadas no encosto, desça até uma amplitude confortável sem dor nos joelhos.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'cadeira-abdutora',
    name: 'Cadeira Abdutora',
    bodyPart: 'glúteos',
    target: 'glúteo médio e máximo',
    equipment: 'máquina',
    gifUrl: '/exercises/hip-thrust.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/glutes/barbell-glute-bridge.gif',
    backupUrl: '/exercises/hip-thrust.gif',
    series: 2,
    reps: '15',
    seriesReps: '2 séries × 15 reps',
    dicas: 'Lombar apoiada no banco, empurre as almofadas lateralmente com controle e pause 1s aberta.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'abdominal-polia-alta',
    name: 'Abdominal na Polia Alta (Cable Crunch)',
    bodyPart: 'abdômen',
    target: 'reto abdominal',
    equipment: 'polia',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/waist/hanging-leg-raise.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/waist/hanging-leg-raise.gif',
    backupUrl: '/exercises/hip-thrust.gif',
    series: 3,
    reps: '12-15',
    seriesReps: '3 séries × 12-15 reps',
    dicas: 'Ajoelhe segurando a corda próxima às têmporas; flexione o tronco enrolando a coluna, mantendo o quadril fixo.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'abdominal-reverso-colchonete',
    name: 'Abdominal Reverso no Colchonete',
    bodyPart: 'abdômen',
    target: 'infra-abdominal e core',
    equipment: 'peso corporal',
    gifUrl: 'https://cdn.jsdelivr.net/gh/exercisedb/exercise-gifs@main/gifs/0478.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/exercisedb/exercise-gifs@main/gifs/0478.gif',
    backupUrl: '/exercises/hip-thrust.gif',
    series: 2,
    reps: '12-15',
    seriesReps: '2 séries × 12-15 reps',
    dicas: 'Deitado no colchonete, eleve os joelhos em direção ao peito tirando levemente o quadril do chão.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'rosca-scott-inclinada',
    name: 'Rosca Scott ou Rosca Inclinada',
    bodyPart: 'braços',
    target: 'bíceps (cabeça curta e longa)',
    equipment: 'barra',
    gifUrl: '/exercises/biceps-curl.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/biceps/barbell-curl.gif',
    backupUrl: '/exercises/biceps-curl.gif',
    series: 3,
    reps: '10-12',
    seriesReps: '3 séries × 10-12 reps',
    dicas: 'Apoie os braços no banco Scott ou incline o banco a 45°; controle a descida até estender quase totalmente.',
    nivel: 'Todos os níveis'
  },
  {
    id: 'rosca-concentrada',
    name: 'Rosca Concentrada',
    bodyPart: 'braços',
    target: 'pico de bíceps braquial',
    equipment: 'halteres',
    gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/biceps/dumbbell-hammer-curl.gif',
    remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/biceps/dumbbell-hammer-curl.gif',
    backupUrl: '/exercises/biceps-curl.gif',
    series: 2,
    reps: '12',
    seriesReps: '2 séries × 12 reps',
    dicas: 'Sentado, apoie o cotovelo na face interna da coxa e realize flexão isolada sem mover o ombro.',
    nivel: 'Todos os níveis'
  }
];

const STORAGE_KEY_4DIAS_SEEDED = 'opengym_treino_4dias_v1_seeded';

/**
 * Gera os treinos do protocolo TREINO 4 DIAS (Emagrecimento, Definição e Peitoral/Ombros/Braços)
 */
export function gerarTreinos4Dias(): TreinoParticular[] {
  const agora = new Date().toISOString();

  const segunda: TreinoParticular = {
    id: 'opengym-4dias-segunda',
    titulo: 'Segunda-Feira · Peitoral, Ombros e Tríceps',
    foco: 'Emagrecimento, Definição & Desenvolvimento Superior',
    descricao: 'Dia 1 do Protocolo 4 Dias: foco em peitoral na máquina, deltoide lateral e tríceps na polia.',
    diasSemana: ['Segunda'],
    dataCriacao: agora,
    dataModificacao: agora,
    exercicios: [
      {
        id: '4d-seg-1',
        exerciseId: 'supino-inclinado-maquina',
        name: 'Supino inclinado na máquina',
        bodyPart: 'peito',
        target: 'peitoral superior',
        equipment: 'máquina',
        gifUrl: '/exercises/incline-press.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/dumbbell-incline-bench-press.gif',
        backupUrl: '/exercises/incline-press.gif',
        series: 3,
        reps: '10-12',
        seriesReps: '3 séries × 10 a 12 reps',
        dicas: 'Banco ajustado com alças na altura do peito superior, escápulas encostadas e descida controlada.',
        ordem: 1
      },
      {
        id: '4d-seg-2',
        exerciseId: 'supino-reto-maquina',
        name: 'Supino reto na máquina',
        bodyPart: 'peito',
        target: 'peitoral maior',
        equipment: 'máquina',
        gifUrl: '/exercises/bench-press.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/barbell-bench-press.gif',
        backupUrl: '/exercises/bench-press.gif',
        series: 3,
        reps: '10-12',
        seriesReps: '3 séries × 10 a 12 reps',
        dicas: 'Cotovelos em ângulo confortável de 75°, empurre de forma explosiva e retorne em 2-3 segundos.',
        ordem: 2
      },
      {
        id: '4d-seg-3',
        exerciseId: 'peck-deck-voador',
        name: 'Peck deck (voador)',
        bodyPart: 'peito',
        target: 'peitoral medial',
        equipment: 'máquina',
        gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/dumbbell-fly.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/dumbbell-fly.gif',
        backupUrl: '/exercises/bench-press.gif',
        series: 2,
        reps: '12-15',
        seriesReps: '2 séries × 12 a 15 reps',
        dicas: 'Mantenha o peito aberto e aperte o centro por 1 segundo ao fechar os braços.',
        ordem: 3
      },
      {
        id: '4d-seg-4',
        exerciseId: 'elevacao-lateral-maquina',
        name: 'Elevação lateral na máquina',
        bodyPart: 'ombros',
        target: 'deltoide lateral',
        equipment: 'máquina',
        gifUrl: '/exercises/lateral-raise.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/delts/dumbbell-lateral-raise.gif',
        backupUrl: '/exercises/lateral-raise.gif',
        series: 3,
        reps: '12-15',
        seriesReps: '3 séries × 12 a 15 reps',
        dicas: 'Suba conduzindo pelos cotovelos até a altura dos ombros sem elevar os ombros em direção às orelhas.',
        ordem: 4
      },
      {
        id: '4d-seg-5',
        exerciseId: 'triceps-corda-polia',
        name: 'Tríceps na polia com corda',
        bodyPart: 'braços',
        target: 'tríceps lateral e medial',
        equipment: 'polia',
        gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/triceps/cable-pushdown.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/triceps/cable-pushdown.gif',
        backupUrl: '/exercises/triceps-press.gif',
        series: 3,
        reps: '10-12',
        seriesReps: '3 séries × 10 a 12 reps',
        dicas: 'Cotovelos fixos junto às costelas; abra a corda no final da extensão.',
        ordem: 5
      },
      {
        id: '4d-seg-6',
        exerciseId: 'triceps-frances-polia',
        name: 'Tríceps francês na polia',
        bodyPart: 'braços',
        target: 'tríceps cabeça longa',
        equipment: 'polia',
        gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/triceps/dumbbell-seated-triceps-extension.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/triceps/dumbbell-seated-triceps-extension.gif',
        backupUrl: '/exercises/triceps-press.gif',
        series: 2,
        reps: '12-15',
        seriesReps: '2 séries × 12 a 15 reps',
        dicas: 'De costas para a polia, estenda os braços acima da cabeça mantendo os cotovelos fechados.',
        ordem: 6
      }
    ]
  };

  const terca: TreinoParticular = {
    id: 'opengym-4dias-terca',
    titulo: 'Terça-Feira · Costas, Bíceps e Antebraço',
    foco: 'Largura Dorsal, Postura & Braços Definidos',
    descricao: 'Dia 2 do Protocolo 4 Dias: puxada neutra, remada baixa, posterior de ombro e trio completo de bíceps/antebraço.',
    diasSemana: ['Terça'],
    dataCriacao: agora,
    dataModificacao: agora,
    exercicios: [
      {
        id: '4d-ter-1',
        exerciseId: 'puxada-triangulo-polia',
        name: 'Puxada alta com pegada neutra',
        bodyPart: 'costas',
        target: 'grande dorsal',
        equipment: 'polia',
        gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/lats/cable-close-grip-pulldown.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/lats/cable-close-grip-pulldown.gif',
        backupUrl: '/exercises/lat-pulldown.gif',
        series: 3,
        reps: '10-12',
        seriesReps: '3 séries × 10 a 12 reps',
        dicas: 'Use o triângulo ou barra com pegada neutra. Puxe até a parte superior do peito.',
        ordem: 1
      },
      {
        id: '4d-ter-2',
        exerciseId: 'remada-baixa-polia',
        name: 'Remada baixa na polia',
        bodyPart: 'costas',
        target: 'dorsais e romboides',
        equipment: 'polia',
        gifUrl: '/exercises/incline-row.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/upper-back/barbell-incline-row.gif',
        backupUrl: '/exercises/incline-row.gif',
        series: 3,
        reps: '10-12',
        seriesReps: '3 séries × 10 a 12 reps',
        dicas: 'Coluna estável e ereta; traga o puxador até o abdômen aproximando as escápulas.',
        ordem: 2
      },
      {
        id: '4d-ter-3',
        exerciseId: 'crucifixo-inverso-maquina',
        name: 'Crucifixo inverso na máquina',
        bodyPart: 'ombros',
        target: 'deltoide posterior',
        equipment: 'máquina',
        gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/delts/dumbbell-reverse-fly.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/delts/dumbbell-reverse-fly.gif',
        backupUrl: '/exercises/lateral-raise.gif',
        series: 2,
        reps: '12-15',
        seriesReps: '2 séries × 12 a 15 reps',
        dicas: 'Foque em abrir os braços para trás usando a parte de trás dos ombros, sem tensionar o pescoço.',
        ordem: 3
      },
      {
        id: '4d-ter-4',
        exerciseId: 'rosca-direta-010',
        name: 'Rosca direta',
        bodyPart: 'braços',
        target: 'bíceps braquial',
        equipment: 'barra',
        gifUrl: '/exercises/biceps-curl.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/biceps/barbell-curl.gif',
        backupUrl: '/exercises/biceps-curl.gif',
        series: 3,
        reps: '10-12',
        seriesReps: '3 séries × 10 a 12 reps',
        dicas: 'Cotovelos fixos ao lado do corpo, sem balançar o tronco.',
        ordem: 4
      },
      {
        id: '4d-ter-5',
        exerciseId: 'rosca-martelo-halteres',
        name: 'Rosca martelo',
        bodyPart: 'braços',
        target: 'braquial e antebraço',
        equipment: 'halteres',
        gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/biceps/dumbbell-hammer-curl.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/biceps/dumbbell-hammer-curl.gif',
        backupUrl: '/exercises/biceps-curl.gif',
        series: 3,
        reps: '10-12',
        seriesReps: '3 séries × 10 a 12 reps',
        dicas: 'Pegada neutra (palmas voltadas para dentro) em todo o percurso.',
        ordem: 5
      },
      {
        id: '4d-ter-6',
        exerciseId: 'rosca-inversa-barra',
        name: 'Rosca inversa',
        bodyPart: 'braços',
        target: 'antebraço (braquiorradial)',
        equipment: 'barra',
        gifUrl: '/exercises/biceps-curl.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/biceps/barbell-curl.gif',
        backupUrl: '/exercises/biceps-curl.gif',
        series: 2,
        reps: '12-15',
        seriesReps: '2 séries × 12 a 15 reps',
        dicas: 'Pegada pronada (dorso da mão para cima) fortalecendo antebraço e braquiorradial.',
        ordem: 6
      }
    ]
  };

  const quinta: TreinoParticular = {
    id: 'opengym-4dias-quinta',
    titulo: 'Quinta-Feira · Pernas e Abdômen',
    foco: 'Membros Inferiores com Conforto Articular & Core',
    descricao: 'Dia 3 do Protocolo 4 Dias: hack squat confortável, extensora, flexora, abdutora e dois estímulos abdominais.',
    diasSemana: ['Quinta'],
    dataCriacao: agora,
    dataModificacao: agora,
    exercicios: [
      {
        id: '4d-qui-1',
        exerciseId: 'hack-squat-confortavel',
        name: 'Hack squat com amplitude confortável',
        bodyPart: 'quadríceps',
        target: 'quadríceps e glúteos',
        equipment: 'máquina',
        gifUrl: '/exercises/smith-squat.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/glutes/smith-full-squat.gif',
        backupUrl: '/exercises/smith-squat.gif',
        series: 2,
        reps: '12',
        seriesReps: '2 séries × 12 reps',
        dicas: 'Desça apenas até a amplitude confortável e segura para seus joelhos e pés.',
        ordem: 1
      },
      {
        id: '4d-qui-2',
        exerciseId: 'cadeira-extensora-quadriceps',
        name: 'Cadeira extensora',
        bodyPart: 'quadríceps',
        target: 'reto femoral e vastos',
        equipment: 'máquina',
        gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/quads/lever-leg-extension.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/quads/lever-leg-extension.gif',
        backupUrl: '/exercises/leg-press.gif',
        series: 2,
        reps: '12-15',
        seriesReps: '2 séries × 12 a 15 reps',
        dicas: 'Estenda os joelhos completamente e controle a descida em 2 segundos.',
        ordem: 2
      },
      {
        id: '4d-qui-3',
        exerciseId: 'mesa-flexora-deitada',
        name: 'Mesa flexora',
        bodyPart: 'isquiotibiais',
        target: 'posterior de coxa',
        equipment: 'máquina',
        gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/hamstrings/lever-lying-leg-curl.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/hamstrings/lever-lying-leg-curl.gif',
        backupUrl: '/exercises/leg-curl.gif',
        series: 3,
        reps: '12-15',
        seriesReps: '3 séries × 12 a 15 reps',
        dicas: 'Mantenha o quadril pressionado no banco durante toda a flexão dos joelhos.',
        ordem: 3
      },
      {
        id: '4d-qui-4',
        exerciseId: 'cadeira-abdutora',
        name: 'Cadeira abdutora',
        bodyPart: 'glúteos',
        target: 'glúteo médio e máximo',
        equipment: 'máquina',
        gifUrl: '/exercises/hip-thrust.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/glutes/barbell-glute-bridge.gif',
        backupUrl: '/exercises/hip-thrust.gif',
        series: 2,
        reps: '15',
        seriesReps: '2 séries × 15 reps',
        dicas: 'Empurre para fora com controle e evite voltar batendo o peso.',
        ordem: 4
      },
      {
        id: '4d-qui-5',
        exerciseId: 'abdominal-polia-alta',
        name: 'Abdominal na polia alta (cable crunch)',
        bodyPart: 'abdômen',
        target: 'reto abdominal',
        equipment: 'polia',
        gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/waist/hanging-leg-raise.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/waist/hanging-leg-raise.gif',
        backupUrl: '/exercises/hip-thrust.gif',
        series: 3,
        reps: '12-15',
        seriesReps: '3 séries × 12 a 15 reps',
        dicas: 'Flexione a coluna enrolando as costelas em direção à pelve, soltando o ar na contração.',
        ordem: 5
      },
      {
        id: '4d-qui-6',
        exerciseId: 'abdominal-reverso-colchonete',
        name: 'Abdominal reverso no colchonete',
        bodyPart: 'abdômen',
        target: 'infra-abdominal',
        equipment: 'peso corporal',
        gifUrl: 'https://cdn.jsdelivr.net/gh/exercisedb/exercise-gifs@main/gifs/0478.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/exercisedb/exercise-gifs@main/gifs/0478.gif',
        backupUrl: '/exercises/hip-thrust.gif',
        series: 2,
        reps: '12-15',
        seriesReps: '2 séries × 12 a 15 reps',
        dicas: 'Tire levemente o quadril do colchonete puxando os joelhos em direção ao peito com controle.',
        ordem: 6
      }
    ]
  };

  const sabado: TreinoParticular = {
    id: 'opengym-4dias-sabado',
    titulo: 'Sábado · Peitoral, Ombros e Braços',
    foco: 'Ênfase em Peitoral, Ombros, Bíceps, Tríceps & Abdômen',
    descricao: 'Dia 4 do Protocolo 4 Dias: volume focado em definição superior, braços completos e abdômen na polia.',
    diasSemana: ['Sábado'],
    dataCriacao: agora,
    dataModificacao: agora,
    exercicios: [
      {
        id: '4d-sab-1',
        exerciseId: 'supino-inclinado-maquina',
        name: 'Supino inclinado na máquina',
        bodyPart: 'peito',
        target: 'peitoral superior',
        equipment: 'máquina',
        gifUrl: '/exercises/incline-press.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/dumbbell-incline-bench-press.gif',
        backupUrl: '/exercises/incline-press.gif',
        series: 2,
        reps: '10-12',
        seriesReps: '2 séries × 10 a 12 reps',
        dicas: 'Execução limpa, mantendo os ombros encaixados atrás e abaixo.',
        ordem: 1
      },
      {
        id: '4d-sab-2',
        exerciseId: 'crossover-polia-peito',
        name: 'Crossover na polia',
        bodyPart: 'peito',
        target: 'peitoral inferior e medial',
        equipment: 'polia',
        gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/cable-standing-fly.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/pectorals/cable-standing-fly.gif',
        backupUrl: '/exercises/bench-press.gif',
        series: 2,
        reps: '12-15',
        seriesReps: '2 séries × 12 a 15 reps',
        dicas: 'Dê um passo à frente para estabilizar, cruze levemente as mãos na contração máxima.',
        ordem: 2
      },
      {
        id: '4d-sab-3',
        exerciseId: 'elevacao-lateral-maquina',
        name: 'Elevação lateral na máquina',
        bodyPart: 'ombros',
        target: 'deltoide lateral',
        equipment: 'máquina',
        gifUrl: '/exercises/lateral-raise.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/delts/dumbbell-lateral-raise.gif',
        backupUrl: '/exercises/lateral-raise.gif',
        series: 3,
        reps: '12-15',
        seriesReps: '3 séries × 12 a 15 reps',
        dicas: 'Movimento contínuo sem balançar o tronco.',
        ordem: 3
      },
      {
        id: '4d-sab-4',
        exerciseId: 'crucifixo-inverso-maquina',
        name: 'Crucifixo inverso na máquina',
        bodyPart: 'ombros',
        target: 'deltoide posterior',
        equipment: 'máquina',
        gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/delts/dumbbell-reverse-fly.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/delts/dumbbell-reverse-fly.gif',
        backupUrl: '/exercises/lateral-raise.gif',
        series: 2,
        reps: '12-15',
        seriesReps: '2 séries × 12 a 15 reps',
        dicas: 'Concentre a força na porção posterior dos ombros.',
        ordem: 4
      },
      {
        id: '4d-sab-5',
        exerciseId: 'rosca-scott-inclinada',
        name: 'Rosca Scott ou rosca inclinada',
        bodyPart: 'braços',
        target: 'bíceps braquial',
        equipment: 'barra',
        gifUrl: '/exercises/biceps-curl.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/biceps/barbell-curl.gif',
        backupUrl: '/exercises/biceps-curl.gif',
        series: 3,
        reps: '10-12',
        seriesReps: '3 séries × 10 a 12 reps',
        dicas: 'Amplitude completa com foco no controle excêntrico na descida.',
        ordem: 5
      },
      {
        id: '4d-sab-6',
        exerciseId: 'rosca-concentrada',
        name: 'Rosca concentrada',
        bodyPart: 'braços',
        target: 'pico de bíceps',
        equipment: 'halteres',
        gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/biceps/dumbbell-hammer-curl.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/biceps/dumbbell-hammer-curl.gif',
        backupUrl: '/exercises/biceps-curl.gif',
        series: 2,
        reps: '12',
        seriesReps: '2 séries × 12 reps',
        dicas: 'Cotovelo firme apoiado na parte interna da coxa.',
        ordem: 6
      },
      {
        id: '4d-sab-7',
        exerciseId: 'triceps-frances-haltere',
        name: 'Tríceps francês sentado',
        bodyPart: 'braços',
        target: 'tríceps cabeça longa',
        equipment: 'halteres',
        gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/triceps/dumbbell-seated-triceps-extension.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/triceps/dumbbell-seated-triceps-extension.gif',
        backupUrl: '/exercises/triceps-press.gif',
        series: 2,
        reps: '10-12',
        seriesReps: '2 séries × 10 a 12 reps',
        dicas: 'Cotovelos apontados para cima durante toda a extensão.',
        ordem: 7
      },
      {
        id: '4d-sab-8',
        exerciseId: 'triceps-corda-polia',
        name: 'Tríceps na polia com corda',
        bodyPart: 'braços',
        target: 'tríceps lateral e medial',
        equipment: 'polia',
        gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/triceps/cable-pushdown.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/triceps/cable-pushdown.gif',
        backupUrl: '/exercises/triceps-press.gif',
        series: 2,
        reps: '12-15',
        seriesReps: '2 séries × 12 a 15 reps',
        dicas: 'Abra a corda ao final de cada repetição para máxima contração.',
        ordem: 8
      },
      {
        id: '4d-sab-9',
        exerciseId: 'abdominal-polia-alta',
        name: 'Abdominal na polia alta',
        bodyPart: 'abdômen',
        target: 'reto abdominal',
        equipment: 'polia',
        gifUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/waist/hanging-leg-raise.gif',
        remoteUrl: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/waist/hanging-leg-raise.gif',
        backupUrl: '/exercises/hip-thrust.gif',
        series: 3,
        reps: '12-15',
        seriesReps: '3 séries × 12 a 15 reps',
        dicas: 'Enrole o tronco mantendo o quadril fixo e respiração sincronizada.',
        ordem: 9
      }
    ]
  };

  return [segunda, terca, quinta, sabado];
}

/**
 * Rotinas padrão pré-configuradas para o usuário ver de imediato
 */
function gerarTreinosIniciaisPadrao(): TreinoParticular[] {
  return gerarTreinos4Dias();
}

const ouvintesTreinosParticulares = new Set<(treinos: TreinoParticular[]) => void>();

function notificarMudancas(treinos: TreinoParticular[]) {
  ouvintesTreinosParticulares.forEach((fn) => {
    try {
      fn(treinos);
    } catch (e) {
      console.error(e);
    }
  });
}

/**
 * Recupera todos os treinos particulares salvos e garante que o Treino 4 Dias seja adicionado após a atualização
 */
export function obterTreinosParticulares(): TreinoParticular[] {
  if (typeof window === 'undefined') return [];
  const salvo = localStorage.getItem(STORAGE_KEY_TREINOS_PARTICULARES);
  const jaSemeado4Dias = localStorage.getItem(STORAGE_KEY_4DIAS_SEEDED);

  if (!salvo) {
    const padrao = gerarTreinosIniciaisPadrao();
    localStorage.setItem(STORAGE_KEY_TREINOS_PARTICULARES, JSON.stringify(padrao));
    localStorage.setItem(STORAGE_KEY_4DIAS_SEEDED, 'true');
    return padrao;
  }

  try {
    let lista: TreinoParticular[] = JSON.parse(salvo);
    if (!Array.isArray(lista) || lista.length === 0) {
      const padrao = gerarTreinosIniciaisPadrao();
      localStorage.setItem(STORAGE_KEY_TREINOS_PARTICULARES, JSON.stringify(padrao));
      localStorage.setItem(STORAGE_KEY_4DIAS_SEEDED, 'true');
      return padrao;
    }

    // Se o usuário atualizou da versão anterior e ainda não recebeu o Treino 4 Dias, injeta no topo mantendo os treinos antigos
    if (!jaSemeado4Dias) {
      const novos4Dias = gerarTreinos4Dias();
      const idsExistentes = new Set(lista.map((t) => t.id));
      const faltantes = novos4Dias.filter((t) => !idsExistentes.has(t.id));
      if (faltantes.length > 0) {
        lista = [...faltantes, ...lista];
        localStorage.setItem(STORAGE_KEY_TREINOS_PARTICULARES, JSON.stringify(lista));
      }
      localStorage.setItem(STORAGE_KEY_4DIAS_SEEDED, 'true');
    }

    return lista;
  } catch {
    const padrao = gerarTreinosIniciaisPadrao();
    localStorage.setItem(STORAGE_KEY_TREINOS_PARTICULARES, JSON.stringify(padrao));
    localStorage.setItem(STORAGE_KEY_4DIAS_SEEDED, 'true');
    return padrao;
  }
}

/**
 * Salva ou atualiza um treino particular
 */
export function salvarTreinoParticular(treino: Partial<TreinoParticular> & { titulo: string }): TreinoParticular {
  const treinos = obterTreinosParticulares();
  const agora = new Date().toISOString();

  let treinoAtualizado: TreinoParticular;

  if (treino.id) {
    const idx = treinos.findIndex((t) => t.id === treino.id);
    if (idx >= 0) {
      treinoAtualizado = {
        ...treinos[idx],
        ...treino,
        dataModificacao: agora
      };
      treinos[idx] = treinoAtualizado;
    } else {
      treinoAtualizado = {
        id: treino.id,
        titulo: treino.titulo,
        foco: treino.foco || 'Hipertrofia e Força',
        descricao: treino.descricao || '',
        diasSemana: treino.diasSemana || ['Seg', 'Qua', 'Sex'],
        dataCriacao: agora,
        dataModificacao: agora,
        exercicios: treino.exercicios || []
      };
      treinos.push(treinoAtualizado);
    }
  } else {
    treinoAtualizado = {
      id: `treino-part-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      titulo: treino.titulo,
      foco: treino.foco || 'Hipertrofia e Força',
      descricao: treino.descricao || '',
      diasSemana: treino.diasSemana || ['Segunda', 'Quarta', 'Sexta'],
      dataCriacao: agora,
      dataModificacao: agora,
      exercicios: treino.exercicios || []
    };
    treinos.push(treinoAtualizado);
  }

  localStorage.setItem(STORAGE_KEY_TREINOS_PARTICULARES, JSON.stringify(treinos));
  notificarMudancas(treinos);
  return treinoAtualizado;
}

/**
 * Exclui um treino particular pelo ID
 */
export function excluirTreinoParticular(id: string): TreinoParticular[] {
  let treinos = obterTreinosParticulares();
  treinos = treinos.filter((t) => t.id !== id);
  localStorage.setItem(STORAGE_KEY_TREINOS_PARTICULARES, JSON.stringify(treinos));
  notificarMudancas(treinos);
  return treinos;
}

/**
 * Duplica um treino particular existente
 */
export function duplicarTreinoParticular(id: string): TreinoParticular | null {
  const treinos = obterTreinosParticulares();
  const alvo = treinos.find((t) => t.id === id);
  if (!alvo) return null;

  const novoTreino: TreinoParticular = {
    ...alvo,
    id: `treino-part-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    titulo: `${alvo.titulo} (Cópia)`,
    dataCriacao: new Date().toISOString(),
    dataModificacao: new Date().toISOString(),
    exercicios: alvo.exercicios.map((ex, idx) => ({
      ...ex,
      id: `inst-${Date.now()}-${idx}`
    }))
  };

  treinos.push(novoTreino);
  localStorage.setItem(STORAGE_KEY_TREINOS_PARTICULARES, JSON.stringify(treinos));
  notificarMudancas(treinos);
  return novoTreino;
}

/**
 * Adiciona um exercício com GIF a um treino particular
 */
export function adicionarExercicioAoTreinoParticular(
  treinoId: string,
  exercicio: Omit<ExercicioTreinoParticular, 'id' | 'ordem'>
): TreinoParticular | null {
  const treinos = obterTreinosParticulares();
  const idx = treinos.findIndex((t) => t.id === treinoId);
  if (idx < 0) return null;

  const novoExercicio: ExercicioTreinoParticular = {
    ...exercicio,
    id: `inst-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    ordem: treinos[idx].exercicios.length + 1
  };

  treinos[idx].exercicios.push(novoExercicio);
  treinos[idx].dataModificacao = new Date().toISOString();

  localStorage.setItem(STORAGE_KEY_TREINOS_PARTICULARES, JSON.stringify(treinos));
  notificarMudancas(treinos);
  return treinos[idx];
}

/**
 * Remove um exercício de um treino particular
 */
export function removerExercicioDoTreinoParticular(
  treinoId: string,
  exercicioInstanciaId: string
): TreinoParticular | null {
  const treinos = obterTreinosParticulares();
  const idx = treinos.findIndex((t) => t.id === treinoId);
  if (idx < 0) return null;

  treinos[idx].exercicios = treinos[idx].exercicios
    .filter((e) => e.id !== exercicioInstanciaId)
    .map((e, index) => ({ ...e, ordem: index + 1 }));

  treinos[idx].dataModificacao = new Date().toISOString();

  localStorage.setItem(STORAGE_KEY_TREINOS_PARTICULARES, JSON.stringify(treinos));
  notificarMudancas(treinos);
  return treinos[idx];
}

/**
 * Reordena um exercício dentro do treino (mover para cima ou para baixo)
 */
export function moverExercicioNoTreinoParticular(
  treinoId: string,
  exercicioInstanciaId: string,
  direcao: 'cima' | 'baixo'
): TreinoParticular | null {
  const treinos = obterTreinosParticulares();
  const idx = treinos.findIndex((t) => t.id === treinoId);
  if (idx < 0) return null;

  const exercicios = [...treinos[idx].exercicios];
  const eIdx = exercicios.findIndex((e) => e.id === exercicioInstanciaId);
  if (eIdx < 0) return null;

  if (direcao === 'cima' && eIdx > 0) {
    const temp = exercicios[eIdx];
    exercicios[eIdx] = exercicios[eIdx - 1];
    exercicios[eIdx - 1] = temp;
  } else if (direcao === 'baixo' && eIdx < exercicios.length - 1) {
    const temp = exercicios[eIdx];
    exercicios[eIdx] = exercicios[eIdx + 1];
    exercicios[eIdx + 1] = temp;
  } else {
    return treinos[idx];
  }

  // Atualiza as ordens
  treinos[idx].exercicios = exercicios.map((e, index) => ({
    ...e,
    ordem: index + 1
  }));
  treinos[idx].dataModificacao = new Date().toISOString();

  localStorage.setItem(STORAGE_KEY_TREINOS_PARTICULARES, JSON.stringify(treinos));
  notificarMudancas(treinos);
  return treinos[idx];
}

/**
 * Atualiza propriedades de um exercício no treino (séries, reps, carga, anotação)
 */
export function atualizarExercicioNoTreinoParticular(
  treinoId: string,
  exercicioInstanciaId: string,
  alteracoes: Partial<ExercicioTreinoParticular>
): TreinoParticular | null {
  const treinos = obterTreinosParticulares();
  const idx = treinos.findIndex((t) => t.id === treinoId);
  if (idx < 0) return null;

  const eIdx = treinos[idx].exercicios.findIndex((e) => e.id === exercicioInstanciaId);
  if (eIdx < 0) return null;

  treinos[idx].exercicios[eIdx] = {
    ...treinos[idx].exercicios[eIdx],
    ...alteracoes
  };

  if (alteracoes.series || alteracoes.reps) {
    const s = alteracoes.series || treinos[idx].exercicios[eIdx].series;
    const r = alteracoes.reps || treinos[idx].exercicios[eIdx].reps;
    treinos[idx].exercicios[eIdx].seriesReps = `${s} séries × ${r} reps`;
  }

  treinos[idx].dataModificacao = new Date().toISOString();

  localStorage.setItem(STORAGE_KEY_TREINOS_PARTICULARES, JSON.stringify(treinos));
  notificarMudancas(treinos);
  return treinos[idx];
}

/**
 * Inscreve um componente para receber atualizações reativas dos treinos particulares
 */
export function subscreverTreinosParticulares(callback: (treinos: TreinoParticular[]) => void): () => void {
  ouvintesTreinosParticulares.add(callback);
  callback(obterTreinosParticulares());
  return () => {
    ouvintesTreinosParticulares.delete(callback);
  };
}
