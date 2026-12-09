import React, { useState, useEffect, useRef } from 'react';
import {
  salvarHistoricoCarga,
  obterHistoricoCargas,
  removerHistoricoCarga,
  subscreverEstado,
} from '../core/titanCore.js';
import {
  Dumbbell,
  Plus,
  Trash2,
  Trophy,
  Info,
  Check,
  Maximize2,
  X,
  RotateCcw,
} from 'lucide-react';

interface Exercise {
  id: string;
  name: string;
  bodyPart: string;
  target: string;
  equipment: string;
  gifUrl: string;
  backupUrl?: string;
  remoteUrl?: string;
  seriesReps?: string;
  series?: number;
  reps?: string;
  dicas?: string;
  nivel?: string;
}

interface Props {
  exercicio: Exercise;
  ehModeloObrigatorio?: boolean;
}

export const BiomechanicalExerciseCard: React.FC<Props> = ({
  exercicio,
  ehModeloObrigatorio = false,
}) => {
  const [historico, setHistorico] = useState<Array<{ id?: string; pesoKg: number; repeticoes: number; rpe?: number; dataHora: string }>>([]);
  const [mostrarLog, setMostrarLog] = useState(false);
  const [modalZoomAberto, setModalZoomAberto] = useState(false);

  const obterFontesDisponiveis = () => {
    // Prioriza arquivos locais /exercises/*.gif antes de CDNs externas quando disponíveis para carregamento instantâneo
    const lista = [
      exercicio.gifUrl,
      exercicio.backupUrl,
      exercicio.remoteUrl,
    ].filter(Boolean) as string[];
    return Array.from(new Set(lista));
  };

  const [urlAtiva, setUrlAtiva] = useState<string>(() => obterFontesDisponiveis()[0] || '');
  const [tentativaFallback, setTentativaFallback] = useState<number>(0);
  const [erroFatal, setErroFatal] = useState<boolean>(false);
  const carregouRef = useRef<boolean>(false);

  const [pesoKg, setPesoKg] = useState<string>('30');
  const [reps, setReps] = useState<string>(
    exercicio.reps ? String(exercicio.reps).split('-')[0].trim() : '10'
  );
  const [rpe, setRpe] = useState<number>(8);
  const [salvoSucesso, setSalvoSucesso] = useState(false);

  useEffect(() => {
    const fontes = obterFontesDisponiveis();
    const inicial = fontes[0] || '';
    setUrlAtiva(inicial);
    setTentativaFallback(0);
    setErroFatal(false);
    carregouRef.current = false;

    // Se a fonte inicial for CDN externa, aguarda no máximo 2.5s; se não carregar, cai para o GIF local instantâneo
    if (inicial.startsWith('http') && fontes.length > 1) {
      const fallbackTimer = setTimeout(() => {
        if (!carregouRef.current) {
          const localAlternativo = fontes.find((u) => u.startsWith('/')) || fontes[1];
          if (localAlternativo) {
            setUrlAtiva(localAlternativo);
            setTentativaFallback(fontes.indexOf(localAlternativo));
          }
        }
      }, 2500);
      return () => clearTimeout(fallbackTimer);
    }
  }, [exercicio.gifUrl, exercicio.id]);

  const carregarHistorico = () => {
    const dados = obterHistoricoCargas(exercicio.id);
    setHistorico(dados);
  };

  useEffect(() => {
    carregarHistorico();
    const cancelar = subscreverEstado(() => {
      carregarHistorico();
    });
    return () => {
      cancelar();
    };
  }, [exercicio.id]);

  const handleSalvarSerie = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pesoKg || !reps) return;

    salvarHistoricoCarga(exercicio.id, {
      pesoKg: parseFloat(pesoKg),
      repeticoes: parseInt(reps, 10),
      rpe,
    });

    setSalvoSucesso(true);
    setTimeout(() => setSalvoSucesso(false), 1500);
  };

  const handleExcluirSerie = (index: number) => {
    removerHistoricoCarga(exercicio.id, index);
  };

  const handleTratarErroImagem = () => {
    const fontes = obterFontesDisponiveis();
    const proxima = tentativaFallback + 1;

    if (proxima < fontes.length) {
      setTentativaFallback(proxima);
      setUrlAtiva(fontes[proxima]);
    } else {
      setErroFatal(true);
    }
  };

  const cargaMaxima =
    historico.length > 0
      ? Math.max(...historico.map((h) => Number(h.pesoKg) || 0))
      : 0;

  return (
    <>
      <div className="bg-[#131823] border border-[#1E2638] rounded-2xl overflow-hidden flex flex-col justify-between group">
        <div>
          {/* Cabeçalho Limpo sem Pílulas */}
          <div className="p-4 sm:p-5 pb-3 space-y-2">
            <div className="flex items-center justify-between gap-2 text-sm text-slate-400">
              <div className="flex items-center gap-1.5 truncate">
                <span className="capitalize text-[#3B82F6] font-semibold">{exercicio.bodyPart}</span>
                <span aria-hidden="true">·</span>
                <span className="capitalize truncate">{exercicio.equipment}</span>
                {ehModeloObrigatorio && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-300">Referência</span>
                  </>
                )}
              </div>

              {cargaMaxima > 0 && (
                <div
                  className="flex items-center gap-1 text-sm font-mono tabular-nums font-bold text-[#3B82F6] flex-shrink-0"
                  title="Recorde Pessoal (PR)"
                >
                  <Trophy className="w-4 h-4" />
                  <span>PR {cargaMaxima} kg</span>
                </div>
              )}
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
              {exercicio.name}
            </h3>

            <div className="flex items-center gap-2 text-sm sm:text-base text-slate-400 flex-wrap">
              <span className="font-mono tabular-nums font-semibold text-[#60A5FA]">
                {exercicio.seriesReps || '3 séries × 10-12 reps'}
              </span>
              <span aria-hidden="true">·</span>
              <span>Alvo: {exercicio.target}</span>
            </div>
          </div>

          {/* Visualizador do GIF em Loop Contínuo (Zero Spinners) */}
          <div className="relative aspect-video bg-white border-y border-[#1E2638] flex items-center justify-center overflow-hidden">
            {!erroFatal && urlAtiva ? (
              <img
                key={urlAtiva}
                src={urlAtiva}
                alt={`Execução: ${exercicio.name}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain p-2"
                loading="eager"
                decoding="async"
                onLoad={() => {
                  carregouRef.current = true;
                }}
                onError={handleTratarErroImagem}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#0B0E14] text-slate-200">
                <p className="text-sm font-semibold text-slate-300 mb-1">
                  Demonstração indisponível no momento
                </p>
                <p className="text-sm text-slate-400 mb-3">
                  Alvo: {exercicio.target} ({exercicio.seriesReps || '3 séries × 10-12 reps'})
                </p>
                <button
                  onClick={() => {
                    setErroFatal(false);
                    setTentativaFallback(0);
                    const fontes = obterFontesDisponiveis();
                    setUrlAtiva(fontes[0] || '');
                  }}
                  className="flex items-center gap-1.5 bg-[#2563EB] text-white px-4 py-2 rounded-xl text-sm font-bold cursor-pointer hover:bg-[#3B82F6]"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Recarregar GIF</span>
                </button>
              </div>
            )}

            <button
              onClick={() => setModalZoomAberto(true)}
              className="absolute top-2.5 right-2.5 min-h-[42px] min-w-[42px] flex items-center justify-center bg-[#0B0E14]/85 hover:bg-[#0B0E14] text-white rounded-xl transition border border-white/15 cursor-pointer"
              title="Expandir Demonstração"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          {exercicio.dicas && (
            <div className="px-4 sm:px-5 py-3 bg-[#0B0E14]/60 border-b border-[#1E2638] text-sm sm:text-base text-slate-300 flex items-start gap-2 leading-relaxed">
              <Info className="w-4 h-4 text-[#3B82F6] flex-shrink-0 mt-1" />
              <span>{exercicio.dicas}</span>
            </div>
          )}
        </div>

        {/* Registro Rápido de Carga */}
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-sm font-medium text-slate-300 flex items-center gap-1.5 font-mono tabular-nums">
              <Dumbbell className="w-4 h-4 text-[#3B82F6]" />
              {historico.length} {historico.length === 1 ? 'série salva' : 'séries salvas'}
            </span>

            <button
              onClick={() => setMostrarLog(!mostrarLog)}
              className="min-h-[42px] px-2 text-sm font-bold text-[#3B82F6] hover:text-[#60A5FA] transition cursor-pointer"
            >
              {mostrarLog ? 'Fechar' : '+ Registrar Carga'}
            </button>
          </div>

          {mostrarLog && (
            <form
              onSubmit={handleSalvarSerie}
              className="bg-[#0B0E14] p-3.5 rounded-xl border border-[#1E2638] mb-3 space-y-2.5"
            >
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs font-medium text-slate-400 block mb-1">
                    Carga (kg)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="500"
                    value={pesoKg}
                    onChange={(e) => setPesoKg(e.target.value)}
                    className="w-full min-h-[42px] bg-[#131823] border border-[#1E2638] rounded-lg px-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-[#3B82F6] font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-400 block mb-1">
                    Reps
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={reps}
                    onChange={(e) => setReps(e.target.value)}
                    className="w-full min-h-[42px] bg-[#131823] border border-[#1E2638] rounded-lg px-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-[#3B82F6] font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-400 block mb-1">
                    Esforço
                  </label>
                  <select
                    value={rpe}
                    onChange={(e) => setRpe(Number(e.target.value))}
                    className="w-full min-h-[42px] bg-[#131823] border border-[#1E2638] rounded-lg px-2 text-sm text-white focus:outline-none focus:border-[#3B82F6]"
                  >
                    <option value={7}>RPE 7</option>
                    <option value={8}>RPE 8</option>
                    <option value={9}>RPE 9</option>
                    <option value={10}>RPE 10</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className={`w-full min-h-[44px] rounded-xl text-sm font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  salvoSucesso
                    ? 'bg-[#10B981] text-slate-950'
                    : 'bg-[#2563EB] hover:bg-[#3B82F6] text-white'
                }`}
              >
                {salvoSucesso ? (
                  <>
                    <Check className="w-4 h-4" /> Salvo!
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" /> Salvar Série
                  </>
                )}
              </button>
            </form>
          )}

          {historico.length > 0 ? (
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {historico.map((serie, index) => (
                <div
                  key={serie.id || index}
                  className="flex items-center justify-between text-sm bg-[#0B0E14] border border-[#1E2638] px-3 py-2 rounded-lg"
                >
                  <div className="flex items-center gap-2 font-mono tabular-nums">
                    <span className="text-slate-500">#{index + 1}</span>
                    <span className="font-bold text-[#3B82F6]">{serie.pesoKg} kg</span>
                    <span className="text-slate-500">×</span>
                    <span className="font-semibold text-white">{serie.repeticoes}</span>
                    {serie.rpe && <span className="text-slate-400">· RPE {serie.rpe}</span>}
                  </div>

                  <button
                    onClick={() => handleExcluirSerie(index)}
                    className="text-slate-500 hover:text-rose-400 p-1 rounded transition cursor-pointer"
                    title="Excluir série"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">
              Nenhuma série registrada hoje.
            </p>
          )}
        </div>
      </div>

      {/* Modal Zoom Full-Screen */}
      {modalZoomAberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md">
          <div className="bg-[#131823] border border-[#1E2638] w-full max-w-xl rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#1E2638] pb-3">
              <div>
                <h4 className="text-lg font-bold text-white">{exercicio.name}</h4>
                <p className="text-sm text-[#3B82F6] font-mono tabular-nums">
                  {exercicio.seriesReps || '3 séries × 10-12 reps'} · {exercicio.target}
                </p>
              </div>
              <button
                onClick={() => setModalZoomAberto(false)}
                className="min-h-[42px] min-w-[42px] flex items-center justify-center text-slate-400 hover:text-white rounded-xl hover:bg-[#1E2638] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-video bg-white rounded-xl flex items-center justify-center overflow-hidden border border-[#1E2638]">
              <img
                src={urlAtiva}
                alt={exercicio.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain p-2"
              />
            </div>

            {exercicio.dicas && (
              <p className="text-sm text-slate-300 bg-[#0B0E14] p-3.5 rounded-xl border border-[#1E2638]">
                <strong className="text-[#3B82F6]">Execução:</strong> {exercicio.dicas}
              </p>
            )}

            <button
              onClick={() => setModalZoomAberto(false)}
              className="w-full min-h-[46px] bg-[#2563EB] hover:bg-[#3B82F6] text-white font-bold rounded-xl transition text-sm cursor-pointer"
            >
              Fechar Visualização
            </button>
          </div>
        </div>
      )}
    </>
  );
};
