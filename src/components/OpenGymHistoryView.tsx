import React, { useState, useEffect, useRef } from 'react';
import {
  obterHistoricoSessoes,
  excluirSessaoConcluida,
  obterRecordesPessoais,
  obterRegistrosPesoCorporal,
  adicionarRegistroPesoCorporal,
  excluirRegistroPesoCorporal,
  obterMetaPesoCorporal,
  salvarMetaPesoCorporal,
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
} from 'lucide-react';

interface Props {
  modo?: 'historico' | 'corpo' | 'tudo';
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
  const [cardios, setCardios] = useState<RegistroCardio[]>(obterRegistrosCardio());
  const [cardioSemana, setCardioSemana] = useState<number>(obterCardioNaSemanaAtual());

  const [novoPeso, setNovoPeso] = useState('');
  const [novaCintura, setNovaCintura] = useState('');
  const [novaMeta, setNovaMeta] = useState(metaPeso ? String(metaPeso) : '');
  const [sessaoExpandida, setSessaoExpandida] = useState<string | null>(null);
  const [statusImportacao, setStatusImportacao] = useState<string | null>(null);
  const [linkCopiado, setLinkCopiado] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const recarregar = () => {
    setSessoes(obterHistoricoSessoes());
    setRecordes(obterRecordesPessoais());
    setPesos(obterRegistrosPesoCorporal());
    const meta = obterMetaPesoCorporal();
    setMetaPeso(meta);
    if (meta) setNovaMeta(String(meta));
    setCardios(obterRegistrosCardio());
    setCardioSemana(obterCardioNaSemanaAtual());
  };

  useEffect(() => {
    recarregar();
    return subscreverOpenGym(recarregar);
  }, []);

  const volumeGeral = sessoes.reduce((acc, s) => acc + (s.volumeTotalKg || 0), 0);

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

  const handleBaixarJSON = () => {
    const json = exportarBackupJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `opengym-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBaixarCSV = () => {
    const csv = exportarHistoricoCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `opengym-treinos-${new Date().toISOString().slice(0, 10)}.csv`;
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

  const pesosOrdenados = [...pesos].slice(0, 12).reverse();
  const minPeso = pesosOrdenados.length
    ? Math.min(...pesosOrdenados.map((p) => p.pesoKg), metaPeso || 999) - 2
    : 60;
  const maxPeso = pesosOrdenados.length
    ? Math.max(...pesosOrdenados.map((p) => p.pesoKg), metaPeso || 0) + 2
    : 100;
  const rangePeso = Math.max(1, maxPeso - minPeso);

  const mostrarHistorico = modo === 'historico' || modo === 'tudo';
  const mostrarCorpo = modo === 'corpo' || modo === 'tudo';

  return (
    <div className="space-y-8">
      {/* Cabeçalho e KPIs */}
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {modo === 'corpo'
              ? 'Corpo, Peso & Backup OpenGym'
              : 'Histórico de Treinos & Recordes'}
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 mt-1">
            {modo === 'corpo'
              ? 'Acompanhe seu peso corporal, defina sua meta e exporte seus dados sem bloqueios.'
              : 'Evolução de volume, estimativa de 1RM e sessões registradas no seu OpenGym.'}
          </p>
        </div>

        {mostrarHistorico && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-4 sm:p-5">
              <div className="text-sm text-zinc-400">Treinos Concluídos</div>
              <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-white mt-1">
                {sessoes.length}
              </div>
            </div>

            <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-4 sm:p-5">
              <div className="text-sm text-zinc-400">Volume Acumulado</div>
              <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-emerald-400 mt-1">
                {Math.round(volumeGeral).toLocaleString('pt-BR')} kg
              </div>
            </div>

            <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-4 sm:p-5">
              <div className="text-sm text-zinc-400">Recordes (1RM)</div>
              <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-white mt-1">
                {recordes.length}
              </div>
            </div>

            <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-4 sm:p-5">
              <div className="text-sm text-zinc-400">Cardio na Semana</div>
              <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-white mt-1">
                {cardioSemana}/4
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Peso Corporal e Linha de Meta */}
      {mostrarCorpo && (
        <section className="bg-[#111114] border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-emerald-400" />
                <span>Peso Corporal & Linha de Meta</span>
              </h3>
              <p className="text-sm text-zinc-400 mt-0.5">
                {pesos[0]
                  ? `Última pesagem: ${pesos[0].pesoKg} kg em ${new Date(pesos[0].data).toLocaleDateString('pt-BR')}`
                  : 'Registre seu peso atual para acompanhar a evolução rumo ao emagrecimento e definição.'}
              </p>
            </div>

            <form onSubmit={handleSalvarMeta} className="flex items-center gap-2">
              <label className="text-sm text-zinc-400 whitespace-nowrap">Meta (kg):</label>
              <input
                type="number"
                step="0.1"
                value={novaMeta}
                onChange={(e) => setNovaMeta(e.target.value)}
                placeholder="Ex: 78.0"
                className="w-24 min-h-[44px] bg-zinc-950 border border-zinc-800 rounded-xl px-3 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-sm font-semibold text-white cursor-pointer transition"
              >
                Definir
              </button>
            </form>
          </div>

          <form onSubmit={handleRegistrarPeso} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="number"
              step="0.1"
              required
              value={novoPeso}
              onChange={(e) => setNovoPeso(e.target.value)}
              placeholder="Peso hoje (kg) · ex: 84.5"
              className="min-h-[46px] bg-zinc-950 border border-zinc-800 rounded-xl px-4 text-sm font-mono tabular-nums text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
            />
            <input
              type="number"
              step="0.5"
              value={novaCintura}
              onChange={(e) => setNovaCintura(e.target.value)}
              placeholder="Cintura cm (opcional)"
              className="min-h-[46px] bg-zinc-950 border border-zinc-800 rounded-xl px-4 text-sm font-mono tabular-nums text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              className="min-h-[46px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm cursor-pointer transition"
            >
              Registrar Pesagem
            </button>
          </form>

          {pesosOrdenados.length > 1 && (
            <div className="pt-2">
              <svg viewBox="0 0 600 130" className="w-full h-36 overflow-visible">
                {metaPeso && metaPeso >= minPeso && metaPeso <= maxPeso && (
                  <>
                    <line
                      x1="10"
                      x2="590"
                      y1={115 - ((metaPeso - minPeso) / rangePeso) * 95}
                      y2={115 - ((metaPeso - minPeso) / rangePeso) * 95}
                      stroke="#10b981"
                      strokeDasharray="4 4"
                      strokeOpacity="0.55"
                      strokeWidth="1.5"
                    />
                    <text
                      x="590"
                      y={110 - ((metaPeso - minPeso) / rangePeso) * 95}
                      textAnchor="end"
                      fill="#34d399"
                      fontSize="11"
                    >
                      Meta {metaPeso} kg
                    </text>
                  </>
                )}
                <polyline
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="2.5"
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
                      <circle cx={x} cy={y} r="4.5" fill="#10b981" />
                      <text x={x} y={y - 9} textAnchor="middle" fill="#e4e4e7" fontSize="11">
                        {p.pesoKg}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}

          {pesos.length > 0 && (
            <div className="divide-y divide-zinc-800/80 border-t border-zinc-800/80 pt-2">
              {pesos.slice(0, 8).map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-zinc-300">
                    <span className="font-mono tabular-nums font-bold text-white">{p.pesoKg} kg</span>
                    {p.cinturaCm && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-zinc-400">
                          Cintura {p.cinturaCm} cm
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="text-zinc-500">
                      {new Date(p.data).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                  <button
                    onClick={() => excluirRegistroPesoCorporal(p.id)}
                    className="p-2 text-zinc-500 hover:text-rose-400 cursor-pointer"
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

      {/* Recordes Pessoais (1RM Estimado) */}
      {mostrarHistorico && (
        <section className="bg-[#111114] border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-emerald-400" />
            <span>Recordes Pessoais & 1RM Estimado</span>
          </h3>

          {recordes.length === 0 ? (
            <p className="text-sm text-zinc-400">
              Inicie uma sessão de treino e marque suas séries como concluídas para calcular automaticamente seu 1RM máximo.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-400">
                    <th className="pb-2.5 font-medium">Exercício</th>
                    <th className="pb-2.5 font-medium text-right">Maior Carga</th>
                    <th className="pb-2.5 font-medium text-right">1RM Estimado</th>
                    <th className="pb-2.5 font-medium text-right">Data</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {recordes.slice(0, 12).map((pr) => (
                    <tr key={pr.name}>
                      <td className="py-3 pr-3 font-medium text-zinc-100">{pr.name}</td>
                      <td className="py-3 text-right font-mono tabular-nums text-zinc-300">
                        {pr.melhorCargaKg} kg × {pr.repsNaCargaMax}
                      </td>
                      <td className="py-3 text-right font-mono tabular-nums font-bold text-emerald-400">
                        {pr.melhor1RM} kg
                      </td>
                      <td className="py-3 text-right text-zinc-500 font-mono tabular-nums">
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

      {/* Histórico de Sessões Concluídas e Cardio */}
      {mostrarHistorico && (
        <section className="bg-[#111114] border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-400" />
            <span>Sessões de Treino & Cardio Registradas</span>
          </h3>

          {sessoes.length === 0 && cardios.length === 0 ? (
            <p className="text-sm text-zinc-400">
              Nenhum treino finalizado ainda. Toque em "Iniciar Treino" para registrar sua primeira sessão.
            </p>
          ) : (
            <div className="space-y-3">
              {sessoes.map((s) => {
                const aberto = sessaoExpandida === s.id;
                return (
                  <div
                    key={s.id}
                    className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        onClick={() => setSessaoExpandida(aberto ? null : s.id)}
                        className="cursor-pointer min-w-0 flex-1"
                      >
                        <div className="flex items-center gap-2 text-sm text-zinc-400 font-mono tabular-nums flex-wrap">
                          <span>{new Date(s.dataFim).toLocaleDateString('pt-BR')}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatarDuracao(s.duracaoSegundos)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-400">{s.volumeTotalKg} kg vol</span>
                          <span aria-hidden="true">·</span>
                          <span>{s.seriesConcluidas} séries</span>
                        </div>
                        <h4 className="text-base font-bold text-white mt-1">{s.titulo}</h4>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setSessaoExpandida(aberto ? null : s.id)}
                          className="p-2 text-zinc-400 hover:text-white cursor-pointer"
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
                          className="p-2 text-zinc-500 hover:text-rose-400 cursor-pointer"
                          title="Excluir sessão"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {aberto && (
                      <div className="pt-3 border-t border-zinc-800 space-y-2 text-sm">
                        {s.exercicios.map((ex, i) => {
                          const feitas = ex.series.filter((sr) => sr.concluida);
                          if (feitas.length === 0) return null;
                          return (
                            <div
                              key={i}
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                            >
                              <span className="font-medium text-zinc-200">{ex.name}</span>
                              <span className="font-mono tabular-nums text-zinc-400">
                                {feitas.map((f) => `${f.pesoKg}kg×${f.reps}`).join(' · ')}
                              </span>
                            </div>
                          );
                        })}
                        {s.notas && (
                          <p className="text-zinc-400 italic pt-1">Nota: {s.notas}</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {cardios.slice(0, 8).map((c) => (
                <div
                  key={c.id}
                  className="bg-zinc-900/40 border border-zinc-800/80 rounded-xl px-4 py-3.5 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Activity className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate">
                        Cardio · {c.modalidade}
                      </div>
                      <div className="text-zinc-400 font-mono tabular-nums">
                        {new Date(c.data).toLocaleDateString('pt-BR')} · {c.duracaoMin} min · {c.intensidade}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => excluirRegistroCardio(c.id)}
                    className="p-2 text-zinc-500 hover:text-rose-400 cursor-pointer"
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

      {/* Portabilidade OpenGym & Compartilhamento Sem Limites */}
      {mostrarCorpo && (
        <section className="bg-[#111114] border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-white">
              Backup OpenGym, Atualização & Compartilhamento
            </h3>
            <p className="text-sm text-zinc-400 mt-1">
              Todos os recursos são 100% abertos e gratuitos. Exporte seu histórico em JSON/CSV ou compartilhe com a família.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleBaixarJSON}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-sm font-semibold text-white flex items-center gap-2 cursor-pointer transition"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Exportar Backup (JSON)</span>
            </button>

            <button
              onClick={handleBaixarCSV}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-sm font-semibold text-white flex items-center gap-2 cursor-pointer transition"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Exportar Planilha (CSV)</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-sm font-semibold text-white flex items-center gap-2 cursor-pointer transition"
            >
              <Upload className="w-4 h-4 text-zinc-300" />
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
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 hover:bg-emerald-500/25 text-sm font-semibold text-emerald-300 flex items-center gap-2 cursor-pointer transition"
            >
              {linkCopiado ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              <span>{linkCopiado ? 'Link Copiado!' : 'Compartilhar App Liberado'}</span>
            </button>

            <button
              onClick={handleForcarAtualizacao}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-sm font-semibold text-zinc-300 flex items-center gap-2 cursor-pointer transition"
            >
              <RotateCw className="w-4 h-4 text-emerald-400" />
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
