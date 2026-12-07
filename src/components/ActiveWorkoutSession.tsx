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

      // Se a URL for CDN externa e não carregar em 2.5s, alterna automaticamente para o GIF local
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

      // Quando marcar série como concluída, dispara o cronômetro de descanso automaticamente
      if (campo === 'concluida' && valor === true) {
        iniciarDescanso(descansoPadraoSeg);
      }

      return copia;
    });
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

  // Totais ao vivo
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

    // Se o usuário não marcou nenhuma série manualmente, salva mesmo assim se confirmar, ou marca as preenchidas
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

    // Sincroniza cada série concluída no histórico de cargas por exercício (para o PR dos cards)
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
    <div className="fixed inset-0 z-50 bg-[#09090b] text-zinc-100 flex flex-col overflow-hidden">
      {/* Cabeçalho Fixo da Sessão Ativa */}
      <header className="border-b border-zinc-800 bg-[#111114] px-4 py-3 flex items-center justify-between gap-3 flex-shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <span className="font-mono tabular-nums text-emerald-400 font-semibold">
              {formatarCronometro(segundosDecorridos)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {seriesConcluidas}/{totalSeries} séries
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{Math.round(volumeTotalKg)} kg vol</span>
          </div>
          <h2 className="text-sm sm:text-base font-bold text-white truncate">{treino.titulo}</h2>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => setPausado((p) => !p)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 cursor-pointer transition"
            title={pausado ? 'Retomar cronômetro' : 'Pausar cronômetro'}
          >
            {pausado ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4" />}
          </button>

          <button
            onClick={handleFinalizarTreino}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs sm:text-sm transition cursor-pointer whitespace-nowrap"
          >
            Finalizar Treino
          </button>

          <button
            onClick={() => setConfirmarDescartar(true)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-zinc-900 border border-zinc-800 hover:border-rose-500/50 text-zinc-400 hover:text-rose-400 cursor-pointer transition"
            title="Sair sem salvar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Barra de Cronômetro de Descanso (Estilo OpenGym / Strong) */}
      <div className="border-b border-zinc-800 bg-[#111114]/70 px-4 py-2.5 flex items-center justify-between gap-3 flex-wrap flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <Timer className={`w-4 h-4 ${descansoAtivo ? 'text-emerald-400' : 'text-zinc-400'}`} />
          <span className="text-xs font-medium text-zinc-300">Descanso:</span>
          <span
            className={`font-mono tabular-nums text-sm font-bold ${
              descansoAtivo ? 'text-emerald-400' : 'text-zinc-400'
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
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono tabular-nums font-semibold transition cursor-pointer ${
                descansoPadraoSeg === tempo
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white'
              }`}
            >
              {tempo}s
            </button>
          ))}

          {descansoAtivo && (
            <>
              <button
                onClick={() => setDescansoRestante((r) => r + 15)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white cursor-pointer"
              >
                +15s
              </button>
              <button
                onClick={() => {
                  setDescansoAtivo(false);
                  setDescansoRestante(0);
                }}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-800 text-zinc-300 hover:text-white cursor-pointer"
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
              className="bg-[#111114] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4"
            >
              {/* Título do Exercício + Toggle GIF */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-zinc-400 mb-1">
                    <span className="font-mono tabular-nums text-emerald-400 font-semibold">
                      {String(exIdx + 1).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{ex.bodyPart}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{ex.equipment}</span>
                    <span aria-hidden="true">·</span>
                    <span>Alvo: {ex.seriesAlvo}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                    {ex.name}
                  </h3>
                  {melhor1RM > 0 && (
                    <div className="flex items-center gap-1.5 text-xs text-emerald-400 mt-1 font-mono tabular-nums">
                      <Trophy className="w-3.5 h-3.5" />
                      <span>1RM estimado hoje: {melhor1RM} kg</span>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => toggleGifExercicio(ex)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-xs font-medium text-zinc-200 flex items-center gap-1.5 cursor-pointer flex-shrink-0 whitespace-nowrap"
                >
                  {gifAberto ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{gifAberto ? 'Ocultar GIF' : 'Ver GIF'}</span>
                </button>
              </div>

              {/* Visualizador GIF sob demanda com fallback local garantido */}
              {gifAberto && urlGif && (
                <div className="aspect-video max-h-60 w-full bg-white rounded-xl overflow-hidden flex items-center justify-center border border-zinc-800 relative">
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
                      className="absolute bottom-2 right-2 bg-zinc-900/90 text-zinc-200 px-2.5 py-1 rounded-lg text-[11px] flex items-center gap-1 border border-zinc-700 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>GIF Local</span>
                    </button>
                  )}
                </div>
              )}

              {/* Tabela de Séries (Estilo OpenGym) */}
              <div className="space-y-2">
                <div className="grid grid-cols-12 gap-2 px-2 text-[11px] font-medium text-zinc-400">
                  <div className="col-span-2">Série</div>
                  <div className="col-span-3">Anterior</div>
                  <div className="col-span-3 text-center">kg</div>
                  <div className="col-span-2 text-center">Reps</div>
                  <div className="col-span-2 text-right">Feito</div>
                </div>

                {ex.series.map((sr, sIdx) => {
                  const ant = anteriores[sIdx];
                  const labelTipo =
                    sr.tipo === 'aquecimento' ? 'A' : sr.tipo === 'drop' ? 'D' : String(sIdx + 1);

                  return (
                    <div
                      key={sr.id}
                      className={`grid grid-cols-12 gap-2 items-center px-2 py-2 rounded-xl transition ${
                        sr.concluida ? 'bg-emerald-500/10' : 'bg-zinc-900/60'
                      }`}
                    >
                      <div className="col-span-2 flex items-center gap-1">
                        <button
                          onClick={() => alternarTipoSerie(exIdx, sIdx)}
                          title="Toque para alternar: Normal / Aquecimento (A) / Drop-set (D)"
                          className={`min-h-[38px] min-w-[36px] rounded-lg text-xs font-mono font-bold cursor-pointer transition ${
                            sr.tipo === 'aquecimento'
                              ? 'bg-amber-500/20 text-amber-300'
                              : sr.tipo === 'drop'
                              ? 'bg-cyan-500/20 text-cyan-300'
                              : 'bg-zinc-800 text-zinc-300'
                          }`}
                        >
                          {labelTipo}
                        </button>
                      </div>

                      <div className="col-span-3 text-xs font-mono tabular-nums text-zinc-400 truncate">
                        {ant ? `${ant.pesoKg}kg × ${ant.reps}` : '—'}
                      </div>

                      <div className="col-span-3">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          value={sr.pesoKg}
                          onChange={(e) =>
                            atualizarSerie(exIdx, sIdx, 'pesoKg', parseFloat(e.target.value) || 0)
                          }
                          className="w-full min-h-[40px] bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-lg px-2 text-center text-sm font-mono tabular-nums font-semibold text-white focus:outline-none"
                        />
                      </div>

                      <div className="col-span-2">
                        <input
                          type="number"
                          min="0"
                          value={sr.reps}
                          onChange={(e) =>
                            atualizarSerie(exIdx, sIdx, 'reps', parseInt(e.target.value, 10) || 0)
                          }
                          className="w-full min-h-[40px] bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-lg px-1 text-center text-sm font-mono tabular-nums font-semibold text-white focus:outline-none"
                        />
                      </div>

                      <div className="col-span-2 flex items-center justify-end gap-1">
                        <button
                          onClick={() => atualizarSerie(exIdx, sIdx, 'concluida', !sr.concluida)}
                          className={`min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center transition cursor-pointer ${
                            sr.concluida
                              ? 'bg-emerald-500 text-zinc-950'
                              : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400'
                          }`}
                          title="Marcar série concluída"
                        >
                          <Check className="w-4 h-4 stroke-[2.5]" />
                        </button>
                        {ex.series.length > 1 && (
                          <button
                            onClick={() => removerSerie(exIdx, sIdx)}
                            className="p-1.5 text-zinc-500 hover:text-rose-400 cursor-pointer"
                            title="Remover série"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                <button
                  onClick={() => adicionarSerie(exIdx)}
                  className="w-full min-h-[40px] py-2 rounded-xl border border-dashed border-zinc-800 hover:border-zinc-700 text-xs font-medium text-zinc-400 hover:text-white flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar Série</span>
                </button>
              </div>
            </section>
          );
        })}

        {/* Notas da Sessão */}
        <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-4">
          <label className="block text-xs font-medium text-zinc-400 mb-2">
            Anotações do Treino (opcional)
          </label>
          <textarea
            rows={2}
            value={notasSessao}
            onChange={(e) => setNotasSessao(e.target.value)}
            placeholder="Como sentiu as cargas, articulações ou energia hoje..."
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Modal de confirmação para sair sem salvar */}
      {confirmarDescartar && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-5 max-w-sm w-full space-y-4">
            <h3 className="text-base font-bold text-white">Descartar sessão atual?</h3>
            <p className="text-xs text-zinc-400">
              Você pode finalizar para salvar as séries registradas no seu histórico ou descartar esta sessão.
            </p>
            <div className="flex items-center gap-2 justify-end">
              <button
                onClick={() => setConfirmarDescartar(false)}
                className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-200 text-xs font-semibold cursor-pointer"
              >
                Continuar Treinando
              </button>
              <button
                onClick={onFechar}
                className="px-4 py-2 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold cursor-pointer"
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
