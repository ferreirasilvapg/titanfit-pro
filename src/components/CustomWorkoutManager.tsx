import React, { useState, useEffect } from 'react';
import {
  obterTreinosParticulares,
  salvarTreinoParticular,
  excluirTreinoParticular,
  duplicarTreinoParticular,
  adicionarExercicioAoTreinoParticular,
  removerExercicioDoTreinoParticular,
  moverExercicioNoTreinoParticular,
  subscreverTreinosParticulares,
  gerarTreinos4Dias,
  TreinoParticular,
  ExercicioTreinoParticular,
} from '../core/titanCustomWorkouts';
import {
  adicionarRegistroCardio,
  obterCardioNaSemanaAtual,
  subscreverOpenGym,
} from '../core/openGymStore';
import { BiomechanicalExerciseCard } from './BiomechanicalExerciseCard';
import { CreateEditWorkoutModal } from './CreateEditWorkoutModal';
import { AddExerciseToCustomWorkoutModal } from './AddExerciseToCustomWorkoutModal';
import {
  Dumbbell,
  Plus,
  Trash2,
  Copy,
  Edit3,
  ArrowUp,
  ArrowDown,
  Play,
  Sliders,
  Activity,
  Check,
  Calendar,
} from 'lucide-react';

interface Props {
  onIniciarSessao?: (treino: TreinoParticular) => void;
}

const AGENDA_SEMANAL = [
  { sigla: 'Seg', nome: 'Segunda', tipo: 'treino' as const, treinoId: 'opengym-4dias-segunda', foco: 'Peito · Ombros · Tríceps' },
  { sigla: 'Ter', nome: 'Terça', tipo: 'treino' as const, treinoId: 'opengym-4dias-terca', foco: 'Costas · Bíceps · Antebraço' },
  { sigla: 'Qua', nome: 'Quarta', tipo: 'cardio' as const, treinoId: '', foco: 'Cardio 20-30 min' },
  { sigla: 'Qui', nome: 'Quinta', tipo: 'treino' as const, treinoId: 'opengym-4dias-quinta', foco: 'Pernas · Abdômen' },
  { sigla: 'Sex', nome: 'Sexta', tipo: 'cardio' as const, treinoId: '', foco: 'Cardio 20-30 min' },
  { sigla: 'Sáb', nome: 'Sábado', tipo: 'treino' as const, treinoId: 'opengym-4dias-sabado', foco: 'Peito · Ombros · Braços' },
  { sigla: 'Dom', nome: 'Domingo', tipo: 'cardio' as const, treinoId: '', foco: 'Descanso / Cardio Leve' },
];

export const CustomWorkoutManager: React.FC<Props> = ({ onIniciarSessao }) => {
  const [treinos, setTreinos] = useState<TreinoParticular[]>(obterTreinosParticulares());
  const [treinoAtivoId, setTreinoAtivoId] = useState<string>(
    treinos.length > 0 ? treinos[0].id : ''
  );

  // Modo de visualização: 'treinar' (cartões com GIFs e cargas) ou 'organizar' (reordenar e excluir)
  const [modoVisualizacao, setModoVisualizacao] = useState<'treinar' | 'organizar'>('treinar');

  // Modais
  const [modalCriarEditarAberto, setModalCriarEditarAberto] = useState(false);
  const [treinoParaEditar, setTreinoParaEditar] = useState<TreinoParticular | null>(null);
  const [modalAdicionarExercicioAberto, setModalAdicionarExercicioAberto] = useState(false);

  // Estado do Cardio semanal
  const [cardioSemana, setCardioSemana] = useState<number>(obterCardioNaSemanaAtual());
  const [modalidadeCardio, setModalidadeCardio] = useState('Bicicleta Ergométrica');
  const [duracaoCardio, setDuracaoCardio] = useState(25);
  const [cardioSalvoAviso, setCardioSalvoAviso] = useState(false);

  useEffect(() => {
    const cancelar = subscreverTreinosParticulares((novosTreinos) => {
      setTreinos(novosTreinos);
      if (novosTreinos.length > 0) {
        if (!novosTreinos.some((t) => t.id === treinoAtivoId)) {
          setTreinoAtivoId(novosTreinos[0].id);
        }
      } else {
        setTreinoAtivoId('');
      }
    });

    const cancelarOG = subscreverOpenGym(() => {
      setCardioSemana(obterCardioNaSemanaAtual());
    });

    return () => {
      cancelar();
      cancelarOG();
    };
  }, [treinoAtivoId]);

  const treinoAtual = treinos.find((t) => t.id === treinoAtivoId) || treinos[0];
  const diaHojeIdx = new Date().getDay(); // 0=Dom, 1=Seg...
  const mapaSiglaHoje = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][diaHojeIdx];

  const faltamTreinos4Dias = ['opengym-4dias-segunda', 'opengym-4dias-terca', 'opengym-4dias-quinta', 'opengym-4dias-sabado'].some(
    (id) => !treinos.some((t) => t.id === id)
  );

  const handleGarantirTreino4Dias = () => {
    const padroes = gerarTreinos4Dias();
    padroes.forEach((p) => {
      if (!treinos.some((t) => t.id === p.id)) {
        salvarTreinoParticular(p);
      }
    });
  };

  const handleAbrirCriar = () => {
    setTreinoParaEditar(null);
    setModalCriarEditarAberto(true);
  };

  const handleAbrirEditar = (treino: TreinoParticular) => {
    setTreinoParaEditar(treino);
    setModalCriarEditarAberto(true);
  };

  const handleSalvarTreino = (dados: {
    id?: string;
    titulo: string;
    foco: string;
    descricao?: string;
    diasSemana?: string[];
  }) => {
    const salvo = salvarTreinoParticular(dados);
    setTreinoAtivoId(salvo.id);
    setModalCriarEditarAberto(false);
  };

  const handleExcluirTreino = (id: string, titulo: string) => {
    if (window.confirm(`Deseja excluir a rotina "${titulo}"?`)) {
      excluirTreinoParticular(id);
    }
  };

  const handleDuplicarTreino = (id: string) => {
    const novo = duplicarTreinoParticular(id);
    if (novo) {
      setTreinoAtivoId(novo.id);
    }
  };

  const handleAdicionarExercicio = (exercicio: Omit<ExercicioTreinoParticular, 'id' | 'ordem'>) => {
    if (!treinoAtual) return;
    adicionarExercicioAoTreinoParticular(treinoAtual.id, exercicio);
  };

  const handleRemoverExercicio = (exercicioId: string) => {
    if (!treinoAtual) return;
    removerExercicioDoTreinoParticular(treinoAtual.id, exercicioId);
  };

  const handleMoverExercicio = (exercicioId: string, direcao: 'cima' | 'baixo') => {
    if (!treinoAtual) return;
    moverExercicioNoTreinoParticular(treinoAtual.id, exercicioId, direcao);
  };

  const handleRegistrarCardio = () => {
    adicionarRegistroCardio({
      modalidade: modalidadeCardio,
      duracaoMin: duracaoCardio,
      intensidade: 'Moderada (Zona 2)',
      confortoArticular: true,
    });
    setCardioSalvoAviso(true);
    setTimeout(() => setCardioSalvoAviso(false), 2000);
  };

  const scrollParaCardio = () => {
    document.getElementById('secao-cardio-gymwp')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho da Divisão de Treino */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-sm sm:text-base text-slate-400">
            Plano Gym WP · {treinos.length} fichas ativas · Tudo liberado
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1">
            Treino 4 Dias & Rotinas Personalizadas
          </h2>
          <p className="text-sm sm:text-base text-slate-400 mt-1 max-w-2xl">
            Objetivo: emagrecimento, definição muscular e desenvolvimento de peitoral, ombros e braços.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
          {faltamTreinos4Dias && (
            <button
              onClick={handleGarantirTreino4Dias}
              className="min-h-[44px] bg-[#2563EB]/20 hover:bg-[#2563EB]/30 text-blue-300 border border-[#3B82F6]/40 font-semibold text-sm px-4 py-2.5 rounded-xl transition cursor-pointer whitespace-nowrap"
            >
              Restaurar Treino 4 Dias
            </button>
          )}
          <button
            onClick={handleAbrirCriar}
            className="min-h-[44px] bg-[#131823] hover:bg-[#1E2638] text-white border border-[#1E2638] font-semibold text-sm sm:text-base px-4 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-[#3B82F6]" />
            <span>Nova Rotina</span>
          </button>
        </div>
      </div>

      {/* Agenda Semanal Gym WP (Seg -> Dom) */}
      <section className="bg-[#131823] border border-[#1E2638] rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between text-xs sm:text-sm text-slate-400">
          <span className="font-semibold text-slate-200 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#3B82F6]" />
            <span>Agenda Semanal · Treino 4 Dias + Cardio</span>
          </span>
          <span className="font-mono tabular-nums text-[#3B82F6] font-semibold">
            Hoje: {mapaSiglaHoje}
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {AGENDA_SEMANAL.map((dia) => {
            const ehHoje = dia.sigla === mapaSiglaHoje;
            const selecionadoNaFicha =
              dia.treinoId &&
              (treinoAtual?.id === dia.treinoId ||
                treinoAtual?.diasSemana?.some((d) =>
                  d.toLowerCase().startsWith(dia.sigla.toLowerCase())
                ));

            return (
              <button
                key={dia.sigla}
                onClick={() => {
                  if (dia.tipo === 'treino') {
                    const found =
                      treinos.find((t) => t.id === dia.treinoId) ||
                      treinos.find((t) =>
                        t.diasSemana?.some((d) =>
                          d.toLowerCase().startsWith(dia.sigla.toLowerCase())
                        )
                      );
                    if (found) setTreinoAtivoId(found.id);
                  } else {
                    scrollParaCardio();
                  }
                }}
                title={`${dia.nome}: ${dia.foco}`}
                className={`min-h-[64px] rounded-xl border p-2 flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                  selecionadoNaFicha
                    ? 'bg-[#2563EB] border-[#3B82F6] text-white'
                    : ehHoje
                    ? 'bg-[#0B0E14] border-[#3B82F6] text-white'
                    : 'bg-[#0B0E14] border-[#1E2638] text-slate-400 hover:border-slate-600 hover:text-white'
                }`}
              >
                <span className="text-xs sm:text-sm font-bold">{dia.sigla}</span>
                <span
                  className={`w-2 h-2 rounded-full ${
                    dia.tipo === 'treino'
                      ? selecionadoNaFicha
                        ? 'bg-white'
                        : 'bg-[#3B82F6]'
                      : 'bg-[#10B981]'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Seletor de Dias / Fichas */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {treinos.map((treino) => {
          const ativo = treino.id === treinoAtual?.id;
          return (
            <button
              key={treino.id}
              onClick={() => setTreinoAtivoId(treino.id)}
              className={`min-h-[48px] flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm sm:text-base font-semibold transition cursor-pointer border whitespace-nowrap flex-shrink-0 ${
                ativo
                  ? 'bg-[#2563EB] text-white border-[#3B82F6] font-bold'
                  : 'bg-[#131823] text-slate-300 border-[#1E2638] hover:border-slate-600 hover:text-white'
              }`}
            >
              <Dumbbell className={`w-4 h-4 ${ativo ? 'text-white' : 'text-[#3B82F6]'}`} />
              <span>{treino.titulo}</span>
              <span
                className={`font-mono tabular-nums text-xs sm:text-sm ${
                  ativo ? 'text-blue-100' : 'text-slate-500'
                }`}
              >
                · {treino.exercicios.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bloco do Treino Selecionado */}
      {treinoAtual ? (
        <div className="space-y-5">
          <div className="bg-[#131823] border border-[#1E2638] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-sm sm:text-base text-slate-400 flex-wrap">
                  <span className="text-[#3B82F6] font-semibold">{treinoAtual.foco}</span>
                  {treinoAtual.diasSemana && treinoAtual.diasSemana.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{treinoAtual.diasSemana.join(' / ')}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {treinoAtual.exercicios.length} exercícios
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {treinoAtual.titulo}
                </h3>
                {treinoAtual.descricao && (
                  <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
                    {treinoAtual.descricao}
                  </p>
                )}
              </div>

              {/* Ações Principais do Treino */}
              <div className="flex items-center gap-2 flex-wrap">
                {onIniciarSessao && treinoAtual.exercicios.length > 0 && (
                  <button
                    onClick={() => onIniciarSessao(treinoAtual)}
                    className="min-h-[48px] bg-[#2563EB] hover:bg-[#3B82F6] text-white font-bold text-sm sm:text-base px-5 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-2 whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Iniciar Treino</span>
                  </button>
                )}

                <button
                  onClick={() => setModalAdicionarExercicioAberto(true)}
                  className="min-h-[48px] bg-[#0B0E14] hover:bg-[#1E2638] text-white border border-[#1E2638] font-semibold text-sm sm:text-base px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 text-[#3B82F6]" />
                  <span>Adicionar Exercício</span>
                </button>

                <button
                  onClick={() => handleAbrirEditar(treinoAtual)}
                  title="Editar rotina"
                  className="min-h-[46px] min-w-[46px] flex items-center justify-center rounded-xl bg-[#0B0E14] hover:bg-[#1E2638] text-slate-300 border border-[#1E2638] transition cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleDuplicarTreino(treinoAtual.id)}
                  title="Duplicar rotina"
                  className="min-h-[46px] min-w-[46px] flex items-center justify-center rounded-xl bg-[#0B0E14] hover:bg-[#1E2638] text-slate-300 border border-[#1E2638] transition cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                </button>

                {treinos.length > 1 && (
                  <button
                    onClick={() => handleExcluirTreino(treinoAtual.id, treinoAtual.titulo)}
                    title="Excluir rotina"
                    className="min-h-[46px] min-w-[46px] flex items-center justify-center rounded-xl bg-[#0B0E14] hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-[#1E2638] transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Alternador de Visualização */}
            {treinoAtual.exercicios.length > 0 && (
              <div className="pt-3 border-t border-[#1E2638] flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-1 p-1 bg-[#0B0E14] rounded-xl border border-[#1E2638]">
                  <button
                    onClick={() => setModoVisualizacao('treinar')}
                    className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                      modoVisualizacao === 'treinar'
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Dumbbell className="w-4 h-4" />
                    <span>Visualizar com GIFs</span>
                  </button>
                  <button
                    onClick={() => setModoVisualizacao('organizar')}
                    className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                      modoVisualizacao === 'organizar'
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Sliders className="w-4 h-4" />
                    <span>Reordenar Lista</span>
                  </button>
                </div>

                <span className="text-sm text-slate-300 font-mono tabular-nums">
                  {treinoAtual.exercicios.reduce((acc, e) => acc + (e.series || 0), 0)} séries totais na ficha
                </span>
              </div>
            )}
          </div>

          {/* Lista de Exercícios */}
          {treinoAtual.exercicios.length === 0 ? (
            <div className="bg-[#131823] border border-dashed border-[#1E2638] rounded-2xl p-10 text-center space-y-4">
              <p className="text-base text-slate-400">Esta rotina ainda não tem exercícios.</p>
              <button
                onClick={() => setModalAdicionarExercicioAberto(true)}
                className="min-h-[46px] bg-[#2563EB] hover:bg-[#3B82F6] text-white font-bold text-sm px-5 py-2.5 rounded-xl cursor-pointer inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar Primeiro Exercício</span>
              </button>
            </div>
          ) : modoVisualizacao === 'treinar' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {treinoAtual.exercicios.map((ex, idx) => (
                <div key={ex.id} className="space-y-1.5">
                  <div className="flex items-center justify-between px-1 text-sm text-slate-400">
                    <span className="font-mono tabular-nums font-medium">
                      Exercício {String(idx + 1).padStart(2, '0')} de{' '}
                      {String(treinoAtual.exercicios.length).padStart(2, '0')}
                    </span>
                    <button
                      onClick={() => handleRemoverExercicio(ex.id)}
                      className="text-slate-500 hover:text-rose-400 p-1.5 transition cursor-pointer"
                      title="Remover exercício da rotina"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <BiomechanicalExerciseCard
                    exercicio={{
                      id: ex.exerciseId || ex.id,
                      name: ex.name,
                      bodyPart: ex.bodyPart,
                      target: ex.target,
                      equipment: ex.equipment,
                      gifUrl: ex.gifUrl,
                      remoteUrl: ex.remoteUrl || ex.gifUrl,
                      backupUrl: ex.backupUrl || ex.gifUrl,
                      series: ex.series,
                      reps: ex.reps,
                      seriesReps: ex.seriesReps,
                      dicas: ex.dicas,
                      nivel: ex.nivel || 'Gym WP',
                    }}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2.5">
              {treinoAtual.exercicios.map((ex, idx) => (
                <div
                  key={ex.id}
                  className="bg-[#131823] border border-[#1E2638] rounded-2xl p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex flex-col gap-1">
                      <button
                        disabled={idx === 0}
                        onClick={() => handleMoverExercicio(ex.id, 'cima')}
                        className="w-9 h-9 rounded-lg bg-[#0B0E14] hover:bg-[#1E2638] disabled:opacity-30 text-slate-300 flex items-center justify-center cursor-pointer"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        disabled={idx === treinoAtual.exercicios.length - 1}
                        onClick={() => handleMoverExercicio(ex.id, 'baixo')}
                        className="w-9 h-9 rounded-lg bg-[#0B0E14] hover:bg-[#1E2638] disabled:opacity-30 text-slate-300 flex items-center justify-center cursor-pointer"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-white border border-[#1E2638] flex-shrink-0">
                      <img
                        src={ex.backupUrl || ex.gifUrl || ex.remoteUrl}
                        alt={ex.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="text-sm text-slate-400">
                        <span className="capitalize">{ex.bodyPart}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="capitalize">{ex.equipment}</span>
                      </div>
                      <h4 className="text-base font-bold text-white truncate">
                        {idx + 1}. {ex.name}
                      </h4>
                      <p className="text-sm font-mono tabular-nums text-[#3B82F6] font-semibold">
                        {ex.seriesReps}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemoverExercicio(ex.id)}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#0B0E14] hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-[#1E2638] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-[#131823] border border-[#1E2638] rounded-2xl p-10 text-center space-y-4">
          <p className="text-base text-slate-400">Nenhuma rotina encontrada.</p>
          <button
            onClick={handleAbrirCriar}
            className="bg-[#2563EB] text-white font-bold text-sm px-5 py-2.5 rounded-xl cursor-pointer"
          >
            Criar Rotina
          </button>
        </div>
      )}

      {/* Protocolo CARDIO do Treino 4 Dias */}
      <section
        id="secao-cardio-gymwp"
        className="bg-[#131823] border border-[#1E2638] rounded-2xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-400 flex-wrap">
              <Activity className="w-4 h-4 text-[#3B82F6]" />
              <span>Protocolo Cardio Semanal</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[#3B82F6] font-bold">
                {cardioSemana} / 4 sessões nesta semana
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white mt-1">
              Cardio Moderado Sem Dor nos Pés ou Joelhos
            </h3>
            <p className="text-sm sm:text-base text-slate-400 mt-0.5">
              20 a 30 minutos, de 3 a 4 vezes por semana, em intensidade moderada e sem provocar dor nos pés ou joelhos.
            </p>
          </div>
        </div>

        {/* Barra de progresso semanal */}
        <div className="w-full h-3 bg-[#0B0E14] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#2563EB] transition-all duration-300"
            style={{ width: `${Math.min(100, (cardioSemana / 4) * 100)}%` }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={modalidadeCardio}
            onChange={(e) => setModalidadeCardio(e.target.value)}
            className="min-h-[48px] bg-[#0B0E14] border border-[#1E2638] rounded-xl px-3.5 text-sm text-white focus:outline-none focus:border-[#3B82F6]"
          >
            <option value="Bicicleta Ergométrica">Bicicleta Ergométrica (Zero Impacto)</option>
            <option value="Elíptico / Transport">Elíptico / Transport (Baixo Impacto)</option>
            <option value="Caminhada Leve na Esteira">Caminhada Leve sem Dor</option>
            <option value="Remo Indoor">Remo Indoor (Ergômetro)</option>
          </select>

          <select
            value={duracaoCardio}
            onChange={(e) => setDuracaoCardio(Number(e.target.value))}
            className="min-h-[48px] bg-[#0B0E14] border border-[#1E2638] rounded-xl px-3.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-[#3B82F6]"
          >
            <option value={20}>20 minutos · Moderado</option>
            <option value={25}>25 minutos · Moderado</option>
            <option value={30}>30 minutos · Moderado</option>
          </select>

          <button
            onClick={handleRegistrarCardio}
            className="min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer transition"
          >
            {cardioSalvoAviso ? (
              <>
                <Check className="w-4 h-4" />
                <span>Cardio Registrado!</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Registrar Cardio ({duracaoCardio} min)</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Modais */}
      {modalCriarEditarAberto && (
        <CreateEditWorkoutModal
          treinoParaEditar={treinoParaEditar}
          onSalvar={handleSalvarTreino}
          onFechar={() => setModalCriarEditarAberto(false)}
        />
      )}

      {modalAdicionarExercicioAberto && treinoAtual && (
        <AddExerciseToCustomWorkoutModal
          treinoTitulo={treinoAtual.titulo}
          onAdicionar={handleAdicionarExercicio}
          onFechar={() => setModalAdicionarExercicioAberto(false)}
        />
      )}
    </div>
  );
};
