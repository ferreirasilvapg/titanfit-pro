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
      <div className="bg-[#111114] border border-zinc-800 rounded-2xl overflow-hidden flex flex-col justify-between group">
        <div>
          {/* Cabeçalho Limpo sem Pílulas */}
          <div className="p-4 sm:p-5 pb-3 space-y-2">
            <div className="flex items-center justify-between gap-2 text-sm text-zinc-400">
              <div className="flex items-center gap-1.5 truncate">
                <span className="capitalize text-emerald-400 font-medium">{exercicio.bodyPart}</span>
                <span aria-hidden="true">·</span>
                <span className="capitalize truncate">{exercicio.equipment}</span>
                {ehModeloObrigatorio && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-zinc-300">Referência</span>
                  </>
                )}
              </div>

              {cargaMaxima > 0 && (
                <div
                  className="flex items-center gap-1 text-sm font-mono tabular-nums font-bold text-emerald-400 flex-shrink-0"
                  title="Recorde Pessoal (PR)"
                >
                  <Trophy className="w-4 h-4" />
                  <span>PR {cargaMaxima} kg</span>
                </div>
              )}
            </div>

            <h3 className="text-lg font-bold text-white leading-snug">
              {exercicio.name}
            </h3>

            <div className="flex items-center gap-2 text-sm text-zinc-400 flex-wrap">
              <span className="font-mono tabular-nums font-semibold text-emerald-400">
                {exercicio.seriesReps || '3 séries × 10-12 reps'}
              </span>
              <span aria-hidden="true">·</span>
              <span>Alvo: {exercicio.target}</span>
            </div>
          </div>

          {/* Visualizador do GIF em Loop Contínuo (Zero Spinners) */}
          <div className="relative aspect-video bg-white border-y border-zinc-800 flex items-center justify-center overflow-hidden">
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
              <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-zinc-900 text-zinc-200">
                <p className="text-sm font-semibold text-zinc-300 mb-1">
                  Demonstração indisponível no momento
                </p>
                <p className="text-xs text-zinc-400 mb-3">
                  Alvo: {exercicio.target} ({exercicio.seriesReps || '3 séries × 10-12 reps'})
                </p>
                <button
                  onClick={() => {
                    setErroFatal(false);
                    setTentativaFallback(0);
                    const fontes = obterFontesDisponiveis();
                    setUrlAtiva(fontes[0] || '');
                  }}
                  className="flex items-center gap-1.5 bg-emerald-500 text-zinc-950 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer hover:bg-emerald-400"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Recarregar GIF</span>
                </button>
              </div>
            )}

            <button
              onClick={() => setModalZoomAberto(true)}
              className="absolute top-2.5 right-2.5 min-h-[40px] min-w-[40px] flex items-center justify-center bg-zinc-950/80 hover:bg-zinc-950 text-white rounded-xl transition border border-white/15 cursor-pointer"
              title="Expandir Demonstração"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          {exercicio.dicas && (
            <div className="px-4 sm:px-5 py-3 bg-zinc-950/50 border-b border-zinc-800/80 text-sm text-zinc-300 flex items-start gap-2 leading-relaxed">
              <Info className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>{exercicio.dicas}</span>
            </div>
          )}
        </div>

        {/* Registro Rápido de Carga */}
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-sm font-medium text-zinc-300 flex items-center gap-1.5 font-mono tabular-nums">
              <Dumbbell className="w-4 h-4 text-emerald-400" />
              {historico.length} {historico.length === 1 ? 'série salva' : 'séries salvas'}
            </span>

            <button
              onClick={() => setMostrarLog(!mostrarLog)}
              className="min-h-[40px] px-2 text-sm font-bold text-emerald-400 hover:text-emerald-300 transition cursor-pointer"
            >
              {mostrarLog ? 'Fechar' : '+ Registrar Carga'}
            </button>
          </div>

          {mostrarLog && (
            <form
              onSubmit={handleSalvarSerie}
              className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 mb-3 space-y-2.5"
            >
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[11px] font-medium text-zinc-400 block mb-1">
                    Carga (kg)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="500"
                    value={pesoKg}
                    onChange={(e) => setPesoKg(e.target.value)}
                    className="w-full min-h-[38px] bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 text-xs font-mono tabular-nums text-white focus:outline-none focus:border-emerald-500 font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium text-zinc-400 block mb-1">
                    Reps
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={reps}
                    onChange={(e) => setReps(e.target.value)}
                    className="w-full min-h-[38px] bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 text-xs font-mono tabular-nums text-white focus:outline-none focus:border-emerald-500 font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium text-zinc-400 block mb-1">
                    Esforço
                  </label>
                  <select
                    value={rpe}
                    onChange={(e) => setRpe(Number(e.target.value))}
                    className="w-full min-h-[38px] bg-zinc-900 border border-zinc-800 rounded-lg px-2 text-xs text-white focus:outline-none focus:border-emerald-500"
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
                className={`w-full min-h-[40px] rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  salvoSucesso
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950'
                }`}
              >
                {salvoSucesso ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Salvo!
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" /> Salvar Série
                  </>
                )}
              </button>
            </form>
          )}

          {historico.length > 0 ? (
            <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
              {historico.map((serie, index) => (
                <div
                  key={serie.id || index}
                  className="flex items-center justify-between text-xs bg-zinc-900/80 px-3 py-1.5 rounded-lg"
                >
                  <div className="flex items-center gap-2 font-mono tabular-nums">
                    <span className="text-zinc-500">#{index + 1}</span>
                    <span className="font-bold text-emerald-400">{serie.pesoKg} kg</span>
                    <span className="text-zinc-500">×</span>
                    <span className="font-semibold text-white">{serie.repeticoes}</span>
                    {serie.rpe && <span className="text-zinc-400">· RPE {serie.rpe}</span>}
                  </div>

                  <button
                    onClick={() => handleExcluirSerie(index)}
                    className="text-zinc-500 hover:text-rose-400 p-1 rounded transition cursor-pointer"
                    title="Excluir série"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-zinc-500">
              Nenhuma série registrada hoje.
            </p>
          )}
        </div>
      </div>

      {/* Modal Zoom Full-Screen */}
      {modalZoomAberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md">
          <div className="bg-[#111114] border border-zinc-800 w-full max-w-xl rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h4 className="text-base font-bold text-white">{exercicio.name}</h4>
                <p className="text-xs text-emerald-400 font-mono tabular-nums">
                  {exercicio.seriesReps || '3 séries × 10-12 reps'} · {exercicio.target}
                </p>
              </div>
              <button
                onClick={() => setModalZoomAberto(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-video bg-white rounded-xl flex items-center justify-center overflow-hidden border border-zinc-800">
              <img
                src={urlAtiva}
                alt={exercicio.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain p-2"
              />
            </div>

            {exercicio.dicas && (
              <p className="text-xs text-zinc-300 bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <strong className="text-emerald-400">Execução:</strong> {exercicio.dicas}
              </p>
            )}

            <button
              onClick={() => setModalZoomAberto(false)}
              className="w-full min-h-[44px] bg-zinc-800 hover:bg-zinc-700 text-white font-semibold rounded-xl transition text-xs cursor-pointer"
            >
              Fechar Visualização
            </button>
          </div>
        </div>
      )}
    </>
  );
};
