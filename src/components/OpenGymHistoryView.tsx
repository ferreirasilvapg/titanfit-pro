import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  obterHistoricoSessoes,
  excluirSessaoConcluida,
  obterRecordesPessoais,
  obterRegistrosPesoCorporal,
  adicionarRegistroPesoCorporal,
  excluirRegistroPesoCorporal,
  obterMetaPesoCorporal,
  salvarMetaPesoCorporal,
  obterAlturaCm,
  salvarAlturaCm,
  calcularIMC,
  calcularFadigaMuscular,
  obterDistribuicaoMuscular,
  calcular1RM,
  obterRegistrosCardio,
  obterCardioNaSemanaAtual,
  excluirRegistroCardio,
  exportarBackupJSON,
  exportarHistoricoCSV,
  importarBackupJSON,
  subscreverOpenGym,
  SessaoTreinoConcluida,
  RegistroPesoCorporal,
  RegistroCardio,
} from '../core/openGymStore';
import { gerarLinkConviteFamilia } from '../core/titanCommercial.js';
import { MuscleFatigueMap } from './MuscleFatigueMap';
import {
  Trophy,
  Download,
  Upload,
  Trash2,
  Scale,
  Calendar,
  Activity,
  ChevronDown,
  ChevronUp,
  Share2,
  Check,
  FileSpreadsheet,
  RotateCw,
  BarChart3,
  TrendingUp,
  Ruler,
} from 'lucide-react';

interface Props {
  modo?: 'historico' | 'graficos' | 'corpo' | 'tudo';
}

function formatarDuracao(seg: number): string {
  const m = Math.floor(seg / 60);
  if (m < 1) return `${seg}s`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return h > 0 ? `${h}h ${rm}m` : `${m} min`;
}

export const OpenGymHistoryView: React.FC<Props> = ({ modo = 'tudo' }) => {
  const [sessoes, setSessoes] = useState<SessaoTreinoConcluida[]>(obterHistoricoSessoes());
  const [recordes, setRecordes] = useState(obterRecordesPessoais());
  const [pesos, setPesos] = useState<RegistroPesoCorporal[]>(obterRegistrosPesoCorporal());
  const [metaPeso, setMetaPeso] = useState<number | null>(obterMetaPesoCorporal());
  const [alturaCm, setAlturaCm] = useState<number>(obterAlturaCm());
  const [cardios, setCardios] = useState<RegistroCardio[]>(obterRegistrosCardio());
  const [cardioSemana, setCardioSemana] = useState<number>(obterCardioNaSemanaAtual());
  const [fadiga, setFadiga] = useState(() => calcularFadigaMuscular());
  const [distribuicao, setDistribuicao] = useState(() => obterDistribuicaoMuscular());

  const [novoPeso, setNovoPeso] = useState('');
  const [novaCintura, setNovaCintura] = useState('');
  const [novaMeta, setNovaMeta] = useState(metaPeso ? String(metaPeso) : '');
  const [novaAltura, setNovaAltura] = useState(String(alturaCm));
  const [sessaoExpandida, setSessaoExpandida] = useState<string | null>(null);
  const [statusImportacao, setStatusImportacao] = useState<string | null>(null);
  const [linkCopiado, setLinkCopiado] = useState(false);
  const [exercicioSelecionado1RM, setExercicioSelecionado1RM] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const recarregar = () => {
    const s = obterHistoricoSessoes();
    const rec = obterRecordesPessoais();
    setSessoes(s);
    setRecordes(rec);
    setPesos(obterRegistrosPesoCorporal());
    const meta = obterMetaPesoCorporal();
    setMetaPeso(meta);
    if (meta) setNovaMeta(String(meta));
    const alt = obterAlturaCm();
    setAlturaCm(alt);
    setNovaAltura(String(alt));
    setCardios(obterRegistrosCardio());
    setCardioSemana(obterCardioNaSemanaAtual());
    setFadiga(calcularFadigaMuscular());
    setDistribuicao(obterDistribuicaoMuscular());
  };

  useEffect(() => {
    recarregar();
    return subscreverOpenGym(recarregar);
  }, []);

  // Lista única de exercícios registrados para o seletor do gráfico 1RM
  const exerciciosComHistorico = useMemo(() => {
    const nomes = new Set<string>();
    sessoes.forEach((s) => {
      s.exercicios.forEach((ex) => {
        if (ex.series.some((sr) => sr.concluida && sr.pesoKg > 0)) {
          nomes.add(ex.name);
        }
      });
    });
    return Array.from(nomes);
  }, [sessoes]);

  useEffect(() => {
    if (exerciciosComHistorico.length > 0 && !exerciciosComHistorico.includes(exercicioSelecionado1RM)) {
      setExercicioSelecionado1RM(exerciciosComHistorico[0]);
    }
  }, [exerciciosComHistorico, exercicioSelecionado1RM]);

  const serie1RMExercicio = useMemo(() => {
    if (!exercicioSelecionado1RM) return [];
    const pontos: Array<{ data: string; rm: number; carga: number; reps: number }> = [];
    const ordenadas = [...sessoes].reverse();
    for (const s of ordenadas) {
      const ex = s.exercicios.find((e) => e.name === exercicioSelecionado1RM);
      if (!ex) continue;
      let melhorRm = 0;
      let melhorCarga = 0;
      let melhorReps = 0;
      for (const sr of ex.series) {
        if (!sr.concluida || sr.pesoKg <= 0) continue;
        const rm = calcular1RM(sr.pesoKg, sr.reps);
        if (rm > melhorRm) {
          melhorRm = rm;
          melhorCarga = sr.pesoKg;
          melhorReps = sr.reps;
        }
      }
      if (melhorRm > 0) {
        pontos.push({
          data: new Date(s.dataFim).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
          rm: melhorRm,
          carga: melhorCarga,
          reps: melhorReps,
        });
      }
    }
    return pontos.slice(-10);
  }, [sessoes, exercicioSelecionado1RM]);

  const volumeGeral = sessoes.reduce((acc, s) => acc + (s.volumeTotalKg || 0), 0);
  const pesoAtual = pesos[0]?.pesoKg || 0;
  const dadosIMC = calcularIMC(pesoAtual, alturaCm);

  const handleRegistrarPeso = (e: React.FormEvent) => {
    e.preventDefault();
    const p = parseFloat(novoPeso.replace(',', '.'));
    if (!p || p < 20 || p > 350) return;
    const c = novaCintura ? parseFloat(novaCintura.replace(',', '.')) : undefined;
    adicionarRegistroPesoCorporal(p, c);
    setNovoPeso('');
    setNovaCintura('');
  };

  const handleSalvarMeta = (e: React.FormEvent) => {
    e.preventDefault();
    const m = parseFloat(novaMeta.replace(',', '.'));
    if (!m || m < 20 || m > 350) return;
    salvarMetaPesoCorporal(m);
  };

  const handleSalvarAltura = (e: React.FormEvent) => {
    e.preventDefault();
    const a = parseFloat(novaAltura.replace(',', '.'));
    if (!a || a < 100 || a > 240) return;
    salvarAlturaCm(a);
  };

  const handleBaixarJSON = () => {
    const json = exportarBackupJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gymwp-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBaixarCSV = () => {
    const csv = exportarHistoricoCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gymwp-treinos-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportarArquivo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importarBackupJSON(String(reader.result || ''));
      setStatusImportacao(res.mensagem);
      setTimeout(() => setStatusImportacao(null), 4000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCopiarLinkLivre = () => {
    const url = gerarLinkConviteFamilia();
    navigator.clipboard?.writeText(url);
    setLinkCopiado(true);
    setTimeout(() => setLinkCopiado(false), 2500);
  };

  const handleForcarAtualizacao = async () => {
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        for (const r of regs) await r.unregister();
      }
    } catch {
      // ignore
    }
    window.location.href = window.location.pathname + '?v=' + Date.now();
  };

  // Gráfico de Barras de Volume por Sessão (últimas 8 sessões)
  const sessoesGrafico = useMemo(() => [...sessoes].slice(0, 8).reverse(), [sessoes]);
  const maxVolumeGrafico = useMemo(
    () => Math.max(100, ...sessoesGrafico.map((s) => s.volumeTotalKg || 0)),
    [sessoesGrafico]
  );

  // Gráfico de Peso
  const pesosOrdenados = [...pesos].slice(0, 12).reverse();
  const minPeso = pesosOrdenados.length
    ? Math.min(...pesosOrdenados.map((p) => p.pesoKg), metaPeso || 999) - 2
    : 60;
  const maxPeso = pesosOrdenados.length
    ? Math.max(...pesosOrdenados.map((p) => p.pesoKg), metaPeso || 0) + 2
    : 100;
  const rangePeso = Math.max(1, maxPeso - minPeso);

  // Escala do gráfico 1RM
  const min1RM = serie1RMExercicio.length
    ? Math.max(0, Math.min(...serie1RMExercicio.map((p) => p.rm)) - 5)
    : 0;
  const max1RM = serie1RMExercicio.length
    ? Math.max(...serie1RMExercicio.map((p) => p.rm)) + 5
    : 100;
  const range1RM = Math.max(1, max1RM - min1RM);

  // Posição percentual do marcador de IMC na barra (15 a 35)
  const imcMarkerPct = dadosIMC.imc
    ? Math.min(97, Math.max(3, ((dadosIMC.imc - 15) / 20) * 100))
    : 0;

  const mostrarGraficos = modo === 'historico' || modo === 'graficos' || modo === 'tudo';
  const mostrarCorpo = modo === 'corpo' || modo === 'tudo';

  const maxSeriesDist = Math.max(1, ...distribuicao.map((d) => d.series));

  return (
    <div className="space-y-8">
      {/* Cabeçalho e KPIs estilo Gym WP */}
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {modo === 'corpo'
              ? 'Corpo, IMC, Meta & Backup'
              : 'Fadiga Muscular, Gráficos & Histórico'}
          </h2>
          <p className="text-sm sm:text-base text-slate-400 mt-1">
            {modo === 'corpo'
              ? 'Acompanhe seu peso, índice de massa corporal (IMC) e salve seus backups com 1 toque.'
              : 'Mapa de recuperação muscular, volume de carga, evolução de força (1RM) e sessões registradas.'}
          </p>
        </div>

        {mostrarGraficos && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-[#131823] border border-[#1E2638] rounded-2xl p-4 sm:p-5">
              <div className="text-sm text-slate-400">Treinos Concluídos</div>
              <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-white mt-1">
                {sessoes.length}
              </div>
            </div>

            <div className="bg-[#131823] border border-[#1E2638] rounded-2xl p-4 sm:p-5">
              <div className="text-sm text-slate-400">Volume Acumulado</div>
              <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#3B82F6] mt-1">
                {Math.round(volumeGeral).toLocaleString('pt-BR')} kg
              </div>
            </div>

            <div className="bg-[#131823] border border-[#1E2638] rounded-2xl p-4 sm:p-5">
              <div className="text-sm text-slate-400">IMC Atual</div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums ${dadosIMC.imc ? dadosIMC.cor : 'text-white'}`}>
                  {dadosIMC.imc ? dadosIMC.imc : '—'}
                </span>
                {dadosIMC.imc > 0 && (
                  <span className="text-xs font-semibold text-slate-400 truncate">
                    {dadosIMC.classificacao}
                  </span>
                )}
              </div>
            </div>

            <div className="bg-[#131823] border border-[#1E2638] rounded-2xl p-4 sm:p-5">
              <div className="text-sm text-slate-400">Cardio na Semana</div>
              <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-white mt-1">
                {cardioSemana}/4
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mapa Anatômico de Fadiga Muscular (Marca registrada do Gym WP) */}
      {mostrarGraficos && <MuscleFatigueMap fadiga={fadiga} />}

      {/* Gráficos de Volume por Sessão & Distribuição Muscular */}
      {mostrarGraficos && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Volume por Sessão (Barras SVG) */}
          <section className="bg-[#131823] border border-[#1E2638] rounded-2xl p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#3B82F6]" />
                <span>Volume de Carga por Treino (kg)</span>
              </h3>
              <p className="text-sm text-slate-400 mt-0.5">
                Últimas {sessoesGrafico.length} sessões concluídas
              </p>
            </div>

            {sessoesGrafico.length === 0 ? (
              <div className="h-44 flex items-center justify-center bg-[#0B0E14] border border-[#1E2638] rounded-xl p-4 text-center text-sm text-slate-400">
                Conclua sua primeira sessão em "Iniciar Treino" para gerar o gráfico de volume.
              </div>
            ) : (
              <div className="bg-[#0B0E14] border border-[#1E2638] rounded-xl p-4">
                <svg viewBox="0 0 460 190" className="w-full h-48 overflow-visible">
                  {/* Linhas de grade */}
                  {[0.25, 0.5, 0.75, 1].map((f) => {
                    const y = 155 - f * 125;
                    return (
                      <line
                        key={f}
                        x1="10"
                        x2="450"
                        y1={y}
                        y2={y}
                        stroke="#1E2638"
                        strokeDasharray="3 3"
                      />
                    );
                  })}

                  {sessoesGrafico.map((s, idx) => {
                    const n = sessoesGrafico.length;
                    const slotW = 430 / Math.max(1, n);
                    const barW = Math.min(38, slotW * 0.56);
                    const x = 15 + idx * slotW + (slotW - barW) / 2;
                    const h = Math.max(6, (s.volumeTotalKg / maxVolumeGrafico) * 125);
                    const y = 155 - h;
                    const dataStr = new Date(s.dataFim).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                    });

                    return (
                      <g key={s.id}>
                        <rect
                          x={x}
                          y={y}
                          width={barW}
                          height={h}
                          rx="6"
                          fill="#2563EB"
                        />
                        <text
                          x={x + barW / 2}
                          y={y - 6}
                          textAnchor="middle"
                          fill="#93C5FD"
                          fontSize="11"
                          fontWeight="700"
                        >
                          {Math.round(s.volumeTotalKg)}
                        </text>
                        <text
                          x={x + barW / 2}
                          y={176}
                          textAnchor="middle"
                          fill="#94A3B8"
                          fontSize="11"
                        >
                          {dataStr}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}
          </section>

          {/* Distribuição por Grupo Muscular */}
          <section className="bg-[#131823] border border-[#1E2638] rounded-2xl p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#3B82F6]" />
                <span>Distribuição por Grupo Muscular</span>
              </h3>
              <p className="text-sm text-slate-400 mt-0.5">
                Total de séries válidas e volume acumulado por região
              </p>
            </div>

            {distribuicao.length === 0 ? (
              <div className="h-44 flex items-center justify-center bg-[#0B0E14] border border-[#1E2638] rounded-xl p-4 text-center text-sm text-slate-400">
                Suas séries por grupo muscular aparecerão aqui automaticamente conforme treinar.
              </div>
            ) : (
              <div className="space-y-3 bg-[#0B0E14] border border-[#1E2638] rounded-xl p-4 max-h-56 overflow-y-auto">
                {distribuicao.map((d) => (
                  <div key={d.grupo} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-white">{d.grupo}</span>
                      <span className="font-mono tabular-nums text-slate-300">
                        {d.series} séries ·{' '}
                        <span className="text-[#3B82F6] font-bold">
                          {d.volumeKg.toLocaleString('pt-BR')} kg
                        </span>
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-[#131823] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#3B82F6] rounded-full"
                        style={{ width: `${Math.max(8, (d.series / maxSeriesDist) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Curva de Evolução 1RM por Exercício + Tabela de Recordes */}
      {mostrarGraficos && (
        <section className="bg-[#131823] border border-[#1E2638] rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#3B82F6]" />
                <span>Progressão de Força (1RM) & Recordes</span>
              </h3>
              <p className="text-sm text-slate-400 mt-0.5">
                Escolha um exercício para ver a curva de força máxima estimada ao longo das sessões.
              </p>
            </div>

            {exerciciosComHistorico.length > 0 && (
              <select
                value={exercicioSelecionado1RM}
                onChange={(e) => setExercicioSelecionado1RM(e.target.value)}
                className="min-h-[44px] bg-[#0B0E14] border border-[#1E2638] rounded-xl px-3.5 text-sm font-semibold text-white focus:outline-none focus:border-[#3B82F6]"
              >
                {exerciciosComHistorico.map((nome) => (
                  <option key={nome} value={nome}>
                    {nome}
                  </option>
                ))}
              </select>
            )}
          </div>

          {serie1RMExercicio.length > 0 && (
            <div className="bg-[#0B0E14] border border-[#1E2638] rounded-xl p-4">
              <svg viewBox="0 0 600 160" className="w-full h-40 overflow-visible">
                {[0.25, 0.5, 0.75].map((f) => (
                  <line
                    key={f}
                    x1="15"
                    x2="585"
                    y1={130 - f * 100}
                    y2={130 - f * 100}
                    stroke="#1E2638"
                    strokeDasharray="3 3"
                  />
                ))}
                {serie1RMExercicio.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="3"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    points={serie1RMExercicio
                      .map((p, i) => {
                        const x = 25 + (i / Math.max(1, serie1RMExercicio.length - 1)) * 550;
                        const y = 130 - ((p.rm - min1RM) / range1RM) * 100;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />
                )}
                {serie1RMExercicio.map((p, i) => {
                  const x =
                    serie1RMExercicio.length === 1
                      ? 300
                      : 25 + (i / (serie1RMExercicio.length - 1)) * 550;
                  const y = 130 - ((p.rm - min1RM) / range1RM) * 100;
                  return (
                    <g key={i}>
                      <circle cx={x} cy={y} r="5.5" fill="#3B82F6" stroke="#0B0E14" strokeWidth="2" />
                      <text x={x} y={y - 11} textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">
                        {p.rm} kg
                      </text>
                      <text x={x} y={150} textAnchor="middle" fill="#94A3B8" fontSize="11">
                        {p.data}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}

          {recordes.length === 0 ? (
            <p className="text-sm sm:text-base text-slate-400">
              Inicie uma sessão de treino e marque suas séries como concluídas para calcular automaticamente seu 1RM máximo.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm sm:text-base">
                <thead>
                  <tr className="border-b border-[#1E2638] text-slate-400">
                    <th className="pb-2.5 font-medium">Exercício</th>
                    <th className="pb-2.5 font-medium text-right">Maior Carga</th>
                    <th className="pb-2.5 font-medium text-right">1RM Estimado</th>
                    <th className="pb-2.5 font-medium text-right">Data</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E2638]">
                  {recordes.slice(0, 12).map((pr) => (
                    <tr key={pr.name}>
                      <td className="py-3 pr-3 font-medium text-slate-100">{pr.name}</td>
                      <td className="py-3 text-right font-mono tabular-nums text-slate-300">
                        {pr.melhorCargaKg} kg × {pr.repsNaCargaMax}
                      </td>
                      <td className="py-3 text-right font-mono tabular-nums font-bold text-[#3B82F6]">
                        {pr.melhor1RM} kg
                      </td>
                      <td className="py-3 text-right text-slate-400 font-mono tabular-nums">
                        {new Date(pr.data).toLocaleDateString('pt-BR')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Peso Corporal, Altura, Calculadora de IMC & Linha de Meta */}
      {mostrarCorpo && (
        <section className="bg-[#131823] border border-[#1E2638] rounded-2xl p-5 sm:p-6 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-[#3B82F6]" />
                <span>Peso Corporal, IMC & Linha de Meta</span>
              </h3>
              <p className="text-sm sm:text-base text-slate-400 mt-0.5">
                {pesos[0]
                  ? `Última pesagem: ${pesos[0].pesoKg} kg em ${new Date(pesos[0].data).toLocaleDateString('pt-BR')}`
                  : 'Registre seu peso atual e sua altura para acompanhar IMC e evolução de definição.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <form onSubmit={handleSalvarAltura} className="flex items-center gap-2">
                <label className="text-sm text-slate-400 flex items-center gap-1 whitespace-nowrap">
                  <Ruler className="w-4 h-4 text-[#3B82F6]" />
                  <span>Altura (cm):</span>
                </label>
                <input
                  type="number"
                  value={novaAltura}
                  onChange={(e) => setNovaAltura(e.target.value)}
                  className="w-20 min-h-[44px] bg-[#0B0E14] border border-[#1E2638] rounded-xl px-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-[#3B82F6]"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-3.5 rounded-xl bg-[#1E2638] hover:bg-slate-700 text-sm font-semibold text-white cursor-pointer transition"
                >
                  Salvar
                </button>
              </form>

              <form onSubmit={handleSalvarMeta} className="flex items-center gap-2">
                <label className="text-sm text-slate-400 whitespace-nowrap">Meta (kg):</label>
                <input
                  type="number"
                  step="0.1"
                  value={novaMeta}
                  onChange={(e) => setNovaMeta(e.target.value)}
                  placeholder="Ex: 78.0"
                  className="w-24 min-h-[44px] bg-[#0B0E14] border border-[#1E2638] rounded-xl px-3 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-[#3B82F6]"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-3.5 rounded-xl bg-[#1E2638] hover:bg-slate-700 text-sm font-semibold text-white cursor-pointer transition"
                >
                  Definir
                </button>
              </form>
            </div>
          </div>

          {/* Barra visual do IMC estilo Gym WP */}
          <div className="bg-[#0B0E14] border border-[#1E2638] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <span className="text-sm text-slate-400">Índice de Massa Corporal (IMC)</span>
                <div className="flex items-baseline gap-2.5 mt-0.5">
                  <span className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums ${dadosIMC.imc ? dadosIMC.cor : 'text-white'}`}>
                    {dadosIMC.imc ? dadosIMC.imc : '—'}
                  </span>
                  <span className="text-sm font-semibold text-slate-300">
                    {dadosIMC.imc
                      ? `${dadosIMC.classificacao} · Altura ${alturaCm} cm`
                      : 'Adicione uma pesagem abaixo para calcular'}
                  </span>
                </div>
              </div>
            </div>

            <div className="relative pt-2">
              <div className="grid grid-cols-4 h-3 rounded-full overflow-hidden gap-0.5">
                <div className="bg-[#3B82F6]" title="Abaixo (<18.5)" />
                <div className="bg-[#10B981]" title="Ideal (18.5–24.9)" />
                <div className="bg-[#F59E0B]" title="Sobrepeso (25–29.9)" />
                <div className="bg-[#EF4444]" title="Obesidade (30+)" />
              </div>
              {dadosIMC.imc > 0 && (
                <div
                  className="absolute top-0.5 w-3.5 h-5 bg-white rounded-full border-2 border-[#0B0E14] shadow transition-all duration-300"
                  style={{ left: `calc(${imcMarkerPct}% - 7px)` }}
                />
              )}
              <div className="flex justify-between text-xs text-slate-400 font-mono mt-2">
                <span>&lt;18.5 Abaixo</span>
                <span>18.5–24.9 Ideal</span>
                <span>25–29.9 Sobrepeso</span>
                <span>30+ Obesidade</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleRegistrarPeso} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="number"
              step="0.1"
              required
              value={novoPeso}
              onChange={(e) => setNovoPeso(e.target.value)}
              placeholder="Peso hoje (kg) · ex: 84.5"
              className="min-h-[48px] bg-[#0B0E14] border border-[#1E2638] rounded-xl px-4 text-sm sm:text-base font-mono tabular-nums text-white placeholder-slate-500 focus:outline-none focus:border-[#3B82F6]"
            />
            <input
              type="number"
              step="0.5"
              value={novaCintura}
              onChange={(e) => setNovaCintura(e.target.value)}
              placeholder="Cintura cm (opcional)"
              className="min-h-[48px] bg-[#0B0E14] border border-[#1E2638] rounded-xl px-4 text-sm sm:text-base font-mono tabular-nums text-white placeholder-slate-500 focus:outline-none focus:border-[#3B82F6]"
            />
            <button
              type="submit"
              className="min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] text-white font-bold text-sm sm:text-base cursor-pointer transition"
            >
              Registrar Pesagem
            </button>
          </form>

          {pesosOrdenados.length > 1 && (
            <div className="bg-[#0B0E14] border border-[#1E2638] rounded-xl p-4 pt-5">
              <svg viewBox="0 0 600 135" className="w-full h-36 overflow-visible">
                {metaPeso && metaPeso >= minPeso && metaPeso <= maxPeso && (
                  <>
                    <line
                      x1="10"
                      x2="590"
                      y1={115 - ((metaPeso - minPeso) / rangePeso) * 95}
                      y2={115 - ((metaPeso - minPeso) / rangePeso) * 95}
                      stroke="#10B981"
                      strokeDasharray="4 4"
                      strokeOpacity="0.65"
                      strokeWidth="1.5"
                    />
                    <text
                      x="590"
                      y={110 - ((metaPeso - minPeso) / rangePeso) * 95}
                      textAnchor="end"
                      fill="#34D399"
                      fontSize="12"
                      fontWeight="600"
                    >
                      Meta {metaPeso} kg
                    </text>
                  </>
                )}
                <polyline
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="3"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={pesosOrdenados
                    .map((p, i) => {
                      const x = 15 + (i / Math.max(1, pesosOrdenados.length - 1)) * 570;
                      const y = 115 - ((p.pesoKg - minPeso) / rangePeso) * 95;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
                {pesosOrdenados.map((p, i) => {
                  const x = 15 + (i / Math.max(1, pesosOrdenados.length - 1)) * 570;
                  const y = 115 - ((p.pesoKg - minPeso) / rangePeso) * 95;
                  return (
                    <g key={p.id}>
                      <circle cx={x} cy={y} r="5" fill="#3B82F6" stroke="#0B0E14" strokeWidth="2" />
                      <text x={x} y={y - 10} textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">
                        {p.pesoKg}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}

          {pesos.length > 0 && (
            <div className="divide-y divide-[#1E2638] border-t border-[#1E2638] pt-2">
              {pesos.slice(0, 8).map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between text-sm sm:text-base">
                  <div className="flex items-center gap-2 text-slate-300">
                    <span className="font-mono tabular-nums font-bold text-white">{p.pesoKg} kg</span>
                    {p.cinturaCm && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-slate-400">
                          Cintura {p.cinturaCm} cm
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-400">
                      {new Date(p.data).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                  <button
                    onClick={() => excluirRegistroPesoCorporal(p.id)}
                    className="p-2 text-slate-400 hover:text-rose-400 cursor-pointer"
                    title="Remover pesagem"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Histórico de Sessões Concluídas e Cardio */}
      {mostrarGraficos && (
        <section className="bg-[#131823] border border-[#1E2638] rounded-2xl p-5 sm:p-6 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#3B82F6]" />
            <span>Sessões de Treino & Cardio Registradas</span>
          </h3>

          {sessoes.length === 0 && cardios.length === 0 ? (
            <p className="text-sm sm:text-base text-slate-400">
              Nenhum treino finalizado ainda. Toque em "Iniciar Treino" para registrar sua primeira sessão.
            </p>
          ) : (
            <div className="space-y-3">
              {sessoes.map((s) => {
                const aberto = sessaoExpandida === s.id;
                return (
                  <div
                    key={s.id}
                    className="bg-[#0B0E14] border border-[#1E2638] rounded-xl p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        onClick={() => setSessaoExpandida(aberto ? null : s.id)}
                        className="cursor-pointer min-w-0 flex-1"
                      >
                        <div className="flex items-center gap-2 text-sm text-slate-400 font-mono tabular-nums flex-wrap">
                          <span>{new Date(s.dataFim).toLocaleDateString('pt-BR')}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatarDuracao(s.duracaoSegundos)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#3B82F6] font-semibold">{s.volumeTotalKg} kg vol</span>
                          <span aria-hidden="true">·</span>
                          <span>{s.seriesConcluidas} séries</span>
                        </div>
                        <h4 className="text-base sm:text-lg font-bold text-white mt-1">{s.titulo}</h4>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setSessaoExpandida(aberto ? null : s.id)}
                          className="p-2 text-slate-400 hover:text-white cursor-pointer"
                          title="Expandir detalhes"
                        >
                          {aberto ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => excluirSessaoConcluida(s.id)}
                          className="p-2 text-slate-500 hover:text-rose-400 cursor-pointer"
                          title="Excluir sessão"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {aberto && (
                      <div className="pt-3 border-t border-[#1E2638] space-y-2 text-sm sm:text-base">
                        {s.exercicios.map((ex, i) => {
                          const feitas = ex.series.filter((sr) => sr.concluida);
                          if (feitas.length === 0) return null;
                          return (
                            <div
                              key={i}
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                            >
                              <span className="font-medium text-slate-200">{ex.name}</span>
                              <span className="font-mono tabular-nums text-slate-400">
                                {feitas.map((f) => `${f.pesoKg}kg×${f.reps}`).join(' · ')}
                              </span>
                            </div>
                          );
                        })}
                        {s.notas && (
                          <p className="text-slate-400 italic pt-1">Nota: {s.notas}</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {cardios.slice(0, 8).map((c) => (
                <div
                  key={c.id}
                  className="bg-[#0B0E14] border border-[#1E2638] rounded-xl px-4 py-3.5 flex items-center justify-between gap-3 text-sm sm:text-base"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Activity className="w-4 h-4 text-[#3B82F6] flex-shrink-0" />
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate">
                        Cardio · {c.modalidade}
                      </div>
                      <div className="text-slate-400 font-mono tabular-nums text-sm">
                        {new Date(c.data).toLocaleDateString('pt-BR')} · {c.duracaoMin} min · {c.intensidade}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => excluirRegistroCardio(c.id)}
                    className="p-2 text-slate-500 hover:text-rose-400 cursor-pointer"
                    title="Remover registro de cardio"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Backup, Exportação CSV/JSON & Compartilhamento Sem Bloqueios */}
      {mostrarCorpo && (
        <section className="bg-[#131823] border border-[#1E2638] rounded-2xl p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-white">
              Backup Gym WP, Atualização & Compartilhamento
            </h3>
            <p className="text-sm sm:text-base text-slate-400 mt-1">
              Todos os recursos e gráficos são 100% liberados. Exporte seu histórico ou compartilhe com a família.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleBaixarJSON}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0B0E14] border border-[#1E2638] hover:border-[#3B82F6] text-sm font-semibold text-white flex items-center gap-2 cursor-pointer transition"
            >
              <Download className="w-4 h-4 text-[#3B82F6]" />
              <span>Exportar Backup (JSON)</span>
            </button>

            <button
              onClick={handleBaixarCSV}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0B0E14] border border-[#1E2638] hover:border-[#3B82F6] text-sm font-semibold text-white flex items-center gap-2 cursor-pointer transition"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#3B82F6]" />
              <span>Exportar Planilha (CSV)</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0B0E14] border border-[#1E2638] hover:border-[#3B82F6] text-sm font-semibold text-white flex items-center gap-2 cursor-pointer transition"
            >
              <Upload className="w-4 h-4 text-slate-300" />
              <span>Importar Backup JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportarArquivo}
              className="hidden"
            />

            <button
              onClick={handleCopiarLinkLivre}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#2563EB]/20 border border-[#3B82F6]/40 hover:bg-[#2563EB]/30 text-sm font-semibold text-blue-300 flex items-center gap-2 cursor-pointer transition"
            >
              {linkCopiado ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              <span>{linkCopiado ? 'Link Copiado!' : 'Compartilhar App Liberado'}</span>
            </button>

            <button
              onClick={handleForcarAtualizacao}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0B0E14] border border-[#1E2638] hover:border-slate-500 text-sm font-semibold text-slate-300 flex items-center gap-2 cursor-pointer transition"
            >
              <RotateCw className="w-4 h-4 text-[#3B82F6]" />
              <span>Atualizar Cache PWA</span>
            </button>
          </div>

          {statusImportacao && (
            <p className="text-sm font-medium text-emerald-400">{statusImportacao}</p>
          )}
        </section>
      )}
    </div>
  );
};
