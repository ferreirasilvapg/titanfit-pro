import React, { useState, useEffect, useRef } from 'react';
import { TreinoParticular } from '../core/titanCustomWorkouts';
import {
  ExercicioSessao,
  SerieExecutada,
  calcular1RM,
  obterUltimaExecucaoExercicio,
  salvarSessaoConcluida,
} from '../core/openGymStore';
import { salvarHistoricoCarga } from '../core/titanCore.js';
import {
  Play,
  Pause,
  Check,
  Plus,
  Minus,
  Trash2,
  Timer,
  Eye,
  EyeOff,
  X,
  Trophy,
  RotateCcw,
} from 'lucide-react';

interface Props {
  treino: TreinoParticular;
  onFechar: () => void;
  onFinalizado: () => void;
}

function formatarCronometro(segundos: number): string {
  const h = Math.floor(segundos / 3600);
  const m = Math.floor((segundos % 3600) / 60);
  const s = segundos % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function tocarBipDescanso() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // Ignore audio restriction errors on silent mobile browsers
  }
}

export const ActiveWorkoutSession: React.FC<Props> = ({ treino, onFechar, onFinalizado }) => {
  const [dataInicio] = useState<string>(() => new Date().toISOString());
  const [segundosDecorridos, setSegundosDecorridos] = useState(0);
  const [pausado, setPausado] = useState(false);

  // Rest Timer (Cronômetro de descanso automático)
  const [descansoPadraoSeg, setDescansoPadraoSeg] = useState(90);
  const [descansoRestante, setDescansoRestante] = useState<number>(0);
  const [descansoAtivo, setDescansoAtivo] = useState(false);

  // GIF aberto por exercício + controle de fallback instantâneo
  const [gifsAbertos, setGifsAbertos] = useState<Record<string, boolean>>({});
  const [gifUrlsAtivas, setGifUrlsAtivas] = useState<Record<string, string>>({});
  const gifLoadedRef = useRef<Record<string, boolean>>({});

  // Inicializa os exercícios da sessão com séries pré-preenchidas da rotina + histórico anterior
  const [exercicios, setExercicios] = useState<ExercicioSessao[]>(() =>
    treino.exercicios.map((ex) => {
      const anteriores = obterUltimaExecucaoExercicio(ex.exerciseId, ex.name);
      const qtdSeries = Math.max(1, ex.series || 3);
      const repsDefault = parseInt(String(ex.reps || '12').split('-')[0], 10) || 12;

      const series: SerieExecutada[] = Array.from({ length: qtdSeries }).map((_, idx) => {
        const ant = anteriores[idx];
        return {
          id: `${ex.id}_s_${idx}_${Date.now()}`,
          tipo: 'normal',
          pesoKg: ant ? ant.pesoKg : ex.cargaInicialKg || 20,
          reps: ant ? ant.reps : repsDefault,
          concluida: false,
        };
      });

      return {
        exerciseId: ex.exerciseId,
        name: ex.name,
        bodyPart: ex.bodyPart,
        equipment: ex.equipment,
        gifUrl: ex.gifUrl,
        backupUrl: ex.backupUrl || ex.gifUrl,
        seriesAlvo: ex.seriesReps || `${qtdSeries} séries × ${ex.reps || '10-12'} reps`,
        series,
      };
    })
  );

  const [notasSessao, setNotasSessao] = useState('');
  const [confirmarDescartar, setConfirmarDescartar] = useState(false);

  // Cronômetro principal da sessão
  useEffect(() => {
    if (pausado) return;
    const id = setInterval(() => {
      setSegundosDecorridos((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [pausado]);

  // Cronômetro de descanso entre séries
  useEffect(() => {
    if (!descansoAtivo) return;
    if (descansoRestante <= 0) {
      setDescansoAtivo(false);
      tocarBipDescanso();
      return;
    }
    const id = setInterval(() => {
      setDescansoRestante((prev) => {
        if (prev <= 1) {
          setDescansoAtivo(false);
          tocarBipDescanso();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [descansoAtivo, descansoRestante]);

  const iniciarDescanso = (segundos: number = descansoPadraoSeg) => {
    setDescansoRestante(segundos);
    setDescansoAtivo(true);
  };

  const toggleGifExercicio = (ex: ExercicioSessao) => {
    const aberto = !gifsAbertos[ex.exerciseId];
    setGifsAbertos((prev) => ({ ...prev, [ex.exerciseId]: aberto }));

    if (aberto) {
      const inicial = ex.gifUrl || ex.backupUrl || '';
      setGifUrlsAtivas((prev) => ({ ...prev, [ex.exerciseId]: inicial }));
      gifLoadedRef.current[ex.exerciseId] = false;

      if (inicial.startsWith('http') && ex.backupUrl && ex.backupUrl !== inicial) {
        setTimeout(() => {
          if (!gifLoadedRef.current[ex.exerciseId]) {
            setGifUrlsAtivas((prev) => ({
              ...prev,
              [ex.exerciseId]: ex.backupUrl || inicial,
            }));
          }
        }, 2500);
      }
    }
  };

  const atualizarSerie = (
    exIdx: number,
    serieIdx: number,
    campo: keyof SerieExecutada,
    valor: string | number | boolean
  ) => {
    setExercicios((prev) => {
      const copia = [...prev];
      const ex = { ...copia[exIdx] };
      const series = [...ex.series];
      const serieAtual = { ...series[serieIdx], [campo]: valor };
      series[serieIdx] = serieAtual;
      ex.series = series;
      copia[exIdx] = ex;

      if (campo === 'concluida' && valor === true) {
        iniciarDescanso(descansoPadraoSeg);
      }

      return copia;
    });
  };

  const ajustarValorSerie = (
    exIdx: number,
    serieIdx: number,
    campo: 'pesoKg' | 'reps',
    delta: number
  ) => {
    const atual = Number(exercicios[exIdx].series[serieIdx][campo]) || 0;
    const novo = Math.max(0, Math.round((atual + delta) * 10) / 10);
    atualizarSerie(exIdx, serieIdx, campo, novo);
  };

  const alternarTipoSerie = (exIdx: number, serieIdx: number) => {
    const ordem: SerieExecutada['tipo'][] = ['normal', 'aquecimento', 'drop'];
    setExercicios((prev) => {
      const copia = [...prev];
      const ex = { ...copia[exIdx] };
      const series = [...ex.series];
      const atual = series[serieIdx].tipo;
      const prox = ordem[(ordem.indexOf(atual) + 1) % ordem.length];
      series[serieIdx] = { ...series[serieIdx], tipo: prox };
      ex.series = series;
      copia[exIdx] = ex;
      return copia;
    });
  };

  const adicionarSerie = (exIdx: number) => {
    setExercicios((prev) => {
      const copia = [...prev];
      const ex = { ...copia[exIdx] };
      const ultima = ex.series[ex.series.length - 1];
      const nova: SerieExecutada = {
        id: `${ex.exerciseId}_s_${Date.now()}`,
        tipo: 'normal',
        pesoKg: ultima ? ultima.pesoKg : 20,
        reps: ultima ? ultima.reps : 10,
        concluida: false,
      };
      ex.series = [...ex.series, nova];
      copia[exIdx] = ex;
      return copia;
    });
  };

  const removerSerie = (exIdx: number, serieIdx: number) => {
    setExercicios((prev) => {
      const copia = [...prev];
      const ex = { ...copia[exIdx] };
      if (ex.series.length <= 1) return prev;
      ex.series = ex.series.filter((_, i) => i !== serieIdx);
      copia[exIdx] = ex;
      return copia;
    });
  };

  let volumeTotalKg = 0;
  let seriesConcluidas = 0;
  let totalSeries = 0;

  exercicios.forEach((ex) => {
    ex.series.forEach((sr) => {
      totalSeries += 1;
      if (sr.concluida) {
        seriesConcluidas += 1;
        volumeTotalKg += (Number(sr.pesoKg) || 0) * (Number(sr.reps) || 0);
      }
    });
  });

  const handleFinalizarTreino = () => {
    const dataFim = new Date().toISOString();

    salvarSessaoConcluida({
      treinoId: treino.id,
      titulo: treino.titulo,
      dataInicio,
      dataFim,
      duracaoSegundos: segundosDecorridos,
      volumeTotalKg: Math.round(volumeTotalKg * 10) / 10,
      seriesConcluidas,
      exercicios,
      notas: notasSessao.trim() || undefined,
    });

    exercicios.forEach((ex) => {
      ex.series.forEach((sr) => {
        if (sr.concluida && sr.pesoKg > 0 && sr.reps > 0) {
          salvarHistoricoCarga(ex.exerciseId, {
            pesoKg: sr.pesoKg,
            repeticoes: sr.reps,
            rpe: 8,
          });
        }
      });
    });

    onFinalizado();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0E14] text-slate-100 flex flex-col overflow-hidden">
      {/* Cabeçalho Fixo da Sessão Ativa */}
      <header className="border-b border-[#1E2638] bg-[#131823] px-4 py-3 flex items-center justify-between gap-3 flex-shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-400">
            <span className="font-mono tabular-nums text-[#3B82F6] font-bold">
              {formatarCronometro(segundosDecorridos)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {seriesConcluidas}/{totalSeries} séries
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{Math.round(volumeTotalKg)} kg</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white truncate">{treino.titulo}</h2>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => setPausado((p) => !p)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#0B0E14] border border-[#1E2638] hover:border-[#3B82F6] text-slate-300 cursor-pointer transition"
            title={pausado ? 'Retomar cronômetro' : 'Pausar cronômetro'}
          >
            {pausado ? <Play className="w-4 h-4 text-[#3B82F6]" /> : <Pause className="w-4 h-4" />}
          </button>

          <button
            onClick={handleFinalizarTreino}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] text-white font-bold text-sm transition cursor-pointer whitespace-nowrap"
          >
            Finalizar Treino
          </button>

          <button
            onClick={() => setConfirmarDescartar(true)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#0B0E14] border border-[#1E2638] hover:border-rose-500/50 text-slate-400 hover:text-rose-400 cursor-pointer transition"
            title="Sair sem salvar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Barra de Cronômetro de Descanso */}
      <div className="border-b border-[#1E2638] bg-[#131823]/80 px-4 py-2.5 flex items-center justify-between gap-3 flex-wrap flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <Timer className={`w-4 h-4 ${descansoAtivo ? 'text-[#3B82F6]' : 'text-slate-400'}`} />
          <span className="text-sm font-medium text-slate-300">Descanso:</span>
          <span
            className={`font-mono tabular-nums text-base font-bold ${
              descansoAtivo ? 'text-[#3B82F6]' : 'text-slate-400'
            }`}
          >
            {descansoAtivo ? formatarCronometro(descansoRestante) : `${descansoPadraoSeg}s padrão`}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {[60, 90, 120].map((tempo) => (
            <button
              key={tempo}
              onClick={() => {
                setDescansoPadraoSeg(tempo);
                iniciarDescanso(tempo);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-mono tabular-nums font-semibold transition cursor-pointer ${
                descansoPadraoSeg === tempo
                  ? 'bg-[#2563EB] text-white border border-[#3B82F6]'
                  : 'bg-[#0B0E14] text-slate-400 border border-[#1E2638] hover:text-white'
              }`}
            >
              {tempo}s
            </button>
          ))}

          {descansoAtivo && (
            <>
              <button
                onClick={() => setDescansoRestante((r) => r + 15)}
                className="px-3 py-1.5 rounded-lg text-xs sm:text-sm font-mono bg-[#0B0E14] border border-[#1E2638] text-slate-200 hover:text-white cursor-pointer"
              >
                +15s
              </button>
              <button
                onClick={() => {
                  setDescansoAtivo(false);
                  setDescansoRestante(0);
                }}
                className="px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-[#1E2638] text-slate-200 hover:text-white cursor-pointer"
              >
                Pular
              </button>
            </>
          )}
        </div>
      </div>

      {/* Lista Rolável de Exercícios da Sessão */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6 max-w-4xl w-full mx-auto pb-28">
        {exercicios.map((ex, exIdx) => {
          const anteriores = obterUltimaExecucaoExercicio(ex.exerciseId, ex.name);
          const melhor1RM = Math.max(
            0,
            ...ex.series.filter((s) => s.concluida).map((s) => calcular1RM(s.pesoKg, s.reps))
          );
          const gifAberto = !!gifsAbertos[ex.exerciseId];
          const urlGif = gifUrlsAtivas[ex.exerciseId] || ex.gifUrl || ex.backupUrl || '';

          return (
            <section
              key={ex.exerciseId + '_' + exIdx}
              className="bg-[#131823] border border-[#1E2638] rounded-2xl p-4 sm:p-5 space-y-4"
            >
              {/* Título do Exercício + Toggle GIF */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm text-slate-400 mb-1 flex-wrap">
                    <span className="font-mono tabular-nums text-[#3B82F6] font-bold">
                      {String(exIdx + 1).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{ex.bodyPart}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{ex.equipment}</span>
                    <span aria-hidden="true">·</span>
                    <span>Alvo: {ex.seriesAlvo}</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                    {ex.name}
                  </h3>
                  {melhor1RM > 0 && (
                    <div className="flex items-center gap-1.5 text-sm text-[#3B82F6] mt-1 font-mono tabular-nums font-semibold">
                      <Trophy className="w-4 h-4" />
                      <span>1RM estimado hoje: {melhor1RM} kg</span>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => toggleGifExercicio(ex)}
                  className="min-h-[42px] px-3.5 py-1.5 rounded-xl bg-[#0B0E14] border border-[#1E2638] hover:border-[#3B82F6] text-sm font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer flex-shrink-0 whitespace-nowrap"
                >
                  {gifAberto ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  <span>{gifAberto ? 'Ocultar GIF' : 'Ver GIF'}</span>
                </button>
              </div>

              {/* Visualizador GIF sob demanda com fallback local garantido */}
              {gifAberto && urlGif && (
                <div className="aspect-video max-h-60 w-full bg-white rounded-xl overflow-hidden flex items-center justify-center border border-[#1E2638] relative">
                  <img
                    src={urlGif}
                    alt={ex.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain p-2"
                    onLoad={() => {
                      gifLoadedRef.current[ex.exerciseId] = true;
                    }}
                    onError={() => {
                      if (ex.backupUrl && urlGif !== ex.backupUrl) {
                        setGifUrlsAtivas((prev) => ({
                          ...prev,
                          [ex.exerciseId]: ex.backupUrl || '',
                        }));
                      }
                    }}
                  />
                  {ex.backupUrl && urlGif !== ex.backupUrl && (
                    <button
                      onClick={() =>
                        setGifUrlsAtivas((prev) => ({
                          ...prev,
                          [ex.exerciseId]: ex.backupUrl || '',
                        }))
                      }
                      className="absolute bottom-2 right-2 bg-[#0B0E14]/90 text-slate-200 px-2.5 py-1 rounded-lg text-xs flex items-center gap-1 border border-[#1E2638] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>GIF Local</span>
                    </button>
                  )}
                </div>
              )}

              {/* Tabela de Séries com botões rápidos -/+ estilo Gym WP */}
              <div className="space-y-2.5">
                {ex.series.map((sr, sIdx) => {
                  const ant = anteriores[sIdx];
                  const labelTipo =
                    sr.tipo === 'aquecimento' ? 'A' : sr.tipo === 'drop' ? 'D' : String(sIdx + 1);

                  return (
                    <div
                      key={sr.id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl border transition ${
                        sr.concluida
                          ? 'bg-[#10B981]/12 border-[#10B981]/40'
                          : 'bg-[#0B0E14] border-[#1E2638]'
                      }`}
                    >
                      {/* Linha Superior / Esquerda: Série + Anterior */}
                      <div className="flex items-center justify-between sm:justify-start gap-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => alternarTipoSerie(exIdx, sIdx)}
                            title="Toque para alternar: Normal / Aquecimento (A) / Drop-set (D)"
                            className={`min-h-[40px] min-w-[40px] rounded-lg text-sm font-mono font-bold cursor-pointer transition ${
                              sr.tipo === 'aquecimento'
                                ? 'bg-amber-500/20 text-amber-300'
                                : sr.tipo === 'drop'
                                ? 'bg-blue-500/20 text-blue-300'
                                : 'bg-[#131823] text-slate-200 border border-[#1E2638]'
                            }`}
                          >
                            {labelTipo}
                          </button>
                          <div className="text-xs sm:text-sm font-mono tabular-nums text-slate-400">
                            {ant ? `Anterior: ${ant.pesoKg}kg × ${ant.reps}` : 'Sem registro anterior'}
                          </div>
                        </div>

                        {ex.series.length > 1 && (
                          <button
                            onClick={() => removerSerie(exIdx, sIdx)}
                            className="sm:hidden p-2 text-slate-500 hover:text-rose-400 cursor-pointer"
                            title="Remover série"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {/* Controles rápidos de Carga, Reps e Check */}
                      <div className="flex items-center justify-between sm:justify-end gap-2 flex-wrap">
                        {/* Carga kg (- 2.5 / input / + 2.5) */}
                        <div className="flex items-center bg-[#131823] border border-[#1E2638] rounded-xl overflow-hidden">
                          <button
                            type="button"
                            onClick={() => ajustarValorSerie(exIdx, sIdx, 'pesoKg', -2.5)}
                            className="min-h-[42px] px-2.5 text-slate-400 hover:text-white hover:bg-[#1E2638] cursor-pointer"
                            title="-2.5 kg"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <div className="flex items-center px-1">
                            <input
                              type="number"
                              step="0.5"
                              min="0"
                              value={sr.pesoKg}
                              onChange={(e) =>
                                atualizarSerie(exIdx, sIdx, 'pesoKg', parseFloat(e.target.value) || 0)
                              }
                              className="w-14 min-h-[42px] bg-transparent text-center text-sm sm:text-base font-mono tabular-nums font-bold text-white focus:outline-none"
                            />
                            <span className="text-xs text-slate-400 pr-1.5">kg</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => ajustarValorSerie(exIdx, sIdx, 'pesoKg', 2.5)}
                            className="min-h-[42px] px-2.5 text-slate-400 hover:text-white hover:bg-[#1E2638] cursor-pointer"
                            title="+2.5 kg"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Reps (- 1 / input / + 1) */}
                        <div className="flex items-center bg-[#131823] border border-[#1E2638] rounded-xl overflow-hidden">
                          <button
                            type="button"
                            onClick={() => ajustarValorSerie(exIdx, sIdx, 'reps', -1)}
                            className="min-h-[42px] px-2.5 text-slate-400 hover:text-white hover:bg-[#1E2638] cursor-pointer"
                            title="-1 rep"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <div className="flex items-center px-1">
                            <input
                              type="number"
                              min="0"
                              value={sr.reps}
                              onChange={(e) =>
                                atualizarSerie(exIdx, sIdx, 'reps', parseInt(e.target.value, 10) || 0)
                              }
                              className="w-11 min-h-[42px] bg-transparent text-center text-sm sm:text-base font-mono tabular-nums font-bold text-white focus:outline-none"
                            />
                            <span className="text-xs text-slate-400 pr-1.5">rp</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => ajustarValorSerie(exIdx, sIdx, 'reps', 1)}
                            className="min-h-[42px] px-2.5 text-slate-400 hover:text-white hover:bg-[#1E2638] cursor-pointer"
                            title="+1 rep"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          onClick={() => atualizarSerie(exIdx, sIdx, 'concluida', !sr.concluida)}
                          className={`min-h-[42px] min-w-[46px] px-3 rounded-xl flex items-center justify-center transition cursor-pointer ${
                            sr.concluida
                              ? 'bg-[#10B981] text-slate-950 font-bold'
                              : 'bg-[#2563EB]/20 hover:bg-[#2563EB] text-blue-300 hover:text-white border border-[#3B82F6]/40'
                          }`}
                          title="Marcar série concluída"
                        >
                          <Check className="w-5 h-5 stroke-[2.5]" />
                        </button>

                        {ex.series.length > 1 && (
                          <button
                            onClick={() => removerSerie(exIdx, sIdx)}
                            className="hidden sm:flex p-2 text-slate-500 hover:text-rose-400 cursor-pointer"
                            title="Remover série"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                <button
                  onClick={() => adicionarSerie(exIdx)}
                  className="w-full min-h-[44px] py-2 rounded-xl border border-dashed border-[#1E2638] hover:border-[#3B82F6] text-sm font-medium text-slate-400 hover:text-white flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar Série</span>
                </button>
              </div>
            </section>
          );
        })}

        {/* Notas da Sessão */}
        <div className="bg-[#131823] border border-[#1E2638] rounded-2xl p-4 sm:p-5">
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Anotações do Treino (opcional)
          </label>
          <textarea
            rows={2}
            value={notasSessao}
            onChange={(e) => setNotasSessao(e.target.value)}
            placeholder="Como sentiu as cargas, articulações ou energia hoje..."
            className="w-full bg-[#0B0E14] border border-[#1E2638] rounded-xl p-3 text-sm sm:text-base text-white placeholder-slate-500 focus:outline-none focus:border-[#3B82F6]"
          />
        </div>
      </div>

      {/* Modal de confirmação para sair sem salvar */}
      {confirmarDescartar && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#131823] border border-[#1E2638] rounded-2xl p-5 max-w-sm w-full space-y-4">
            <h3 className="text-lg font-bold text-white">Descartar sessão atual?</h3>
            <p className="text-sm text-slate-400">
              Você pode finalizar para salvar as séries registradas nos seus gráficos ou descartar esta sessão.
            </p>
            <div className="flex items-center gap-2 justify-end">
              <button
                onClick={() => setConfirmarDescartar(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1E2638] text-slate-200 text-sm font-semibold cursor-pointer"
              >
                Continuar Treinando
              </button>
              <button
                onClick={onFechar}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/30 text-sm font-semibold cursor-pointer"
              >
                Descartar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
