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
} from 'lucide-react';

interface Props {
  onIniciarSessao?: (treino: TreinoParticular) => void;
}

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

  return (
    <div className="space-y-6">
      {/* Cabeçalho da Divisão de Treino */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-sm text-zinc-400">
            OpenGym Rotinas · {treinos.length} fichas ativas · Tudo liberado
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1">
            Treino 4 Dias & Rotinas Personalizadas
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 mt-1 max-w-2xl">
            Objetivo: emagrecimento, definição muscular e desenvolvimento de peitoral, ombros e braços.
          </p>
        </div>

        <button
          onClick={handleAbrirCriar}
          className="min-h-[44px] self-start sm:self-auto bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-700 font-semibold text-sm px-4 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-2 whitespace-nowrap"
        >
          <Plus className="w-4 h-4 text-emerald-400" />
          <span>Nova Rotina</span>
        </button>
      </div>

      {/* Seletor de Dias / Fichas */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {treinos.map((treino) => {
          const ativo = treino.id === treinoAtual?.id;
          return (
            <button
              key={treino.id}
              onClick={() => setTreinoAtivoId(treino.id)}
              className={`min-h-[46px] flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer border whitespace-nowrap flex-shrink-0 ${
                ativo
                  ? 'bg-emerald-500 text-zinc-950 border-emerald-400 font-bold'
                  : 'bg-[#111114] text-zinc-300 border-zinc-800 hover:border-zinc-700 hover:text-white'
              }`}
            >
              <Dumbbell className={`w-4 h-4 ${ativo ? 'text-zinc-950' : 'text-emerald-400'}`} />
              <span>{treino.titulo}</span>
              <span
                className={`font-mono tabular-nums text-xs ${
                  ativo ? 'text-zinc-900' : 'text-zinc-500'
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
          <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-sm text-zinc-400 flex-wrap">
                  <span className="text-emerald-400 font-medium">{treinoAtual.foco}</span>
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
                  <p className="text-sm text-zinc-400 max-w-2xl">{treinoAtual.descricao}</p>
                )}
              </div>

              {/* Ações Principais do Treino */}
              <div className="flex items-center gap-2 flex-wrap">
                {onIniciarSessao && treinoAtual.exercicios.length > 0 && (
                  <button
                    onClick={() => onIniciarSessao(treinoAtual)}
                    className="min-h-[46px] bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-2 whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Iniciar Treino</span>
                  </button>
                )}

                <button
                  onClick={() => setModalAdicionarExercicioAberto(true)}
                  className="min-h-[46px] bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-700 font-semibold text-sm px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 text-emerald-400" />
                  <span>Adicionar Exercício</span>
                </button>

                <button
                  onClick={() => handleAbrirEditar(treinoAtual)}
                  title="Editar rotina"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleDuplicarTreino(treinoAtual.id)}
                  title="Duplicar rotina"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                </button>

                {treinos.length > 1 && (
                  <button
                    onClick={() => handleExcluirTreino(treinoAtual.id, treinoAtual.titulo)}
                    title="Excluir rotina"
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-zinc-900 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 border border-zinc-800 transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Alternador de Visualização */}
            {treinoAtual.exercicios.length > 0 && (
              <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-1 p-1 bg-zinc-950 rounded-xl border border-zinc-800">
                  <button
                    onClick={() => setModoVisualizacao('treinar')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                      modoVisualizacao === 'treinar'
                        ? 'bg-zinc-800 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Dumbbell className="w-3.5 h-3.5" />
                    <span>Visualizar com GIFs</span>
                  </button>
                  <button
                    onClick={() => setModoVisualizacao('organizar')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                      modoVisualizacao === 'organizar'
                        ? 'bg-zinc-800 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Reordenar Lista</span>
                  </button>
                </div>

                <span className="text-xs text-zinc-400 font-mono tabular-nums">
                  {treinoAtual.exercicios.reduce((acc, e) => acc + (e.series || 0), 0)} séries totais na ficha
                </span>
              </div>
            )}
          </div>

          {/* Lista de Exercícios */}
          {treinoAtual.exercicios.length === 0 ? (
            <div className="bg-[#111114] border border-dashed border-zinc-800 rounded-2xl p-10 text-center space-y-4">
              <p className="text-sm text-zinc-400">Esta rotina ainda não tem exercícios.</p>
              <button
                onClick={() => setModalAdicionarExercicioAberto(true)}
                className="min-h-[44px] bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar Primeiro Exercício</span>
              </button>
            </div>
          ) : modoVisualizacao === 'treinar' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {treinoAtual.exercicios.map((ex, idx) => (
                <div key={ex.id} className="space-y-1.5">
                  <div className="flex items-center justify-between px-1 text-xs text-zinc-400">
                    <span className="font-mono tabular-nums">
                      Exercício {String(idx + 1).padStart(2, '0')} de{' '}
                      {String(treinoAtual.exercicios.length).padStart(2, '0')}
                    </span>
                    <button
                      onClick={() => handleRemoverExercicio(ex.id)}
                      className="text-zinc-500 hover:text-rose-400 p-1 transition cursor-pointer"
                      title="Remover exercício da rotina"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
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
                      nivel: ex.nivel || 'OpenGym',
                    }}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {treinoAtual.exercicios.map((ex, idx) => (
                <div
                  key={ex.id}
                  className="bg-[#111114] border border-zinc-800 rounded-2xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex flex-col gap-1">
                      <button
                        disabled={idx === 0}
                        onClick={() => handleMoverExercicio(ex.id, 'cima')}
                        className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 disabled:opacity-30 text-zinc-300 flex items-center justify-center cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        disabled={idx === treinoAtual.exercicios.length - 1}
                        onClick={() => handleMoverExercicio(ex.id, 'baixo')}
                        className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 disabled:opacity-30 text-zinc-300 flex items-center justify-center cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-white border border-zinc-800 flex-shrink-0">
                      <img
                        src={ex.backupUrl || ex.gifUrl || ex.remoteUrl}
                        alt={ex.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="text-xs text-zinc-400">
                        <span className="capitalize">{ex.bodyPart}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="capitalize">{ex.equipment}</span>
                      </div>
                      <h4 className="text-sm font-bold text-white truncate">
                        {idx + 1}. {ex.name}
                      </h4>
                      <p className="text-xs font-mono tabular-nums text-emerald-400">
                        {ex.seriesReps}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemoverExercicio(ex.id)}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-zinc-900 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 border border-zinc-800 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-10 text-center space-y-4">
          <p className="text-sm text-zinc-400">Nenhuma rotina encontrada.</p>
          <button
            onClick={handleAbrirCriar}
            className="bg-emerald-500 text-zinc-950 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer"
          >
            Criar Rotina
          </button>
        </div>
      )}

      {/* Protocolo CARDIO do Treino 4 Dias */}
      <section className="bg-[#111114] border border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>Protocolo Cardio Semanal</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-emerald-400 font-semibold">
                {cardioSemana} / 4 sessões nesta semana
              </span>
            </div>
            <h3 className="text-base font-bold text-white mt-1">
              Cardio Moderado Sem Dor nos Pés ou Joelhos
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              20 a 30 minutos, de 3 a 4 vezes por semana, em intensidade moderada e baixo impacto articular.
            </p>
          </div>
        </div>

        {/* Barra de progresso semanal */}
        <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${Math.min(100, (cardioSemana / 4) * 100)}%` }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={modalidadeCardio}
            onChange={(e) => setModalidadeCardio(e.target.value)}
            className="min-h-[44px] bg-zinc-950 border border-zinc-800 rounded-xl px-3 text-xs text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="Bicicleta Ergométrica">Bicicleta Ergométrica (Zero Impacto)</option>
            <option value="Elíptico / Transport">Elíptico / Transport (Baixo Impacto)</option>
            <option value="Caminhada Leve na Esteira">Caminhada Leve sem Dor</option>
            <option value="Remo Indoor">Remo Indoor (Ergômetro)</option>
          </select>

          <select
            value={duracaoCardio}
            onChange={(e) => setDuracaoCardio(Number(e.target.value))}
            className="min-h-[44px] bg-zinc-950 border border-zinc-800 rounded-xl px-3 text-xs font-mono tabular-nums text-white focus:outline-none focus:border-emerald-500"
          >
            <option value={20}>20 minutos · Moderado</option>
            <option value={25}>25 minutos · Moderado</option>
            <option value={30}>30 minutos · Moderado</option>
          </select>

          <button
            onClick={handleRegistrarCardio}
            className="min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition"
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
