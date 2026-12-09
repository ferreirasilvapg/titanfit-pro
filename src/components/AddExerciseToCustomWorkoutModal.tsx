import React, { useState } from 'react';
import {
  X,
  Search,
  Filter,
  Plus,
  Check,
  Dumbbell,
  Sparkles,
  Flame,
  Info,
  Maximize2,
  Repeat,
  PlusCircle,
} from 'lucide-react';
import {
  BANCO_EXERCICIOS_COMPLETO,
  ExercicioTreinoParticular,
} from '../core/titanCustomWorkouts';

interface Props {
  treinoTitulo: string;
  onAdicionar: (exercicio: Omit<ExercicioTreinoParticular, 'id' | 'ordem'>) => void;
  onFechar: () => void;
}

const GRUPOS_FILTRO = [
  { id: 'todos', label: 'Todos' },
  { id: 'peito', label: 'Peito' },
  { id: 'costas', label: 'Costas' },
  { id: 'quadríceps', label: 'Quadríceps' },
  { id: 'isquiotibiais', label: 'Posterior' },
  { id: 'glúteos', label: 'Glúteos' },
  { id: 'ombros', label: 'Ombros' },
  { id: 'braços', label: 'Braços' },
  { id: 'abdômen', label: 'Abdômen' },
  { id: 'panturrilhas', label: 'Panturrilhas' },
];

export const AddExerciseToCustomWorkoutModal: React.FC<Props> = ({
  treinoTitulo,
  onAdicionar,
  onFechar,
}) => {
  const [busca, setBusca] = useState('');
  const [grupoAtivo, setGrupoAtivo] = useState('todos');
  const [abaManual, setAbaManual] = useState<'acervo' | 'personalizado'>('acervo');

  // Estado para exercício selecionado para inserção rápida
  const [exercicioAjustando, setExercicioAjustando] = useState<any | null>(null);
  const [seriesConfig, setSeriesConfig] = useState<number>(3);
  const [repsConfig, setRepsConfig] = useState<string>('8-12');
  const [cargaConfig, setCargaConfig] = useState<string>('20');
  const [anotacaoConfig, setAnotacaoConfig] = useState<string>('');
  const [adicionadoId, setAdicionadoId] = useState<string | null>(null);

  // Estados para cadastro manual de novo movimento
  const [manualNome, setManualNome] = useState('');
  const [manualGrupo, setManualGrupo] = useState('peito');
  const [manualEquipamento, setManualEquipamento] = useState('halteres');
  const [manualGifUrl, setManualGifUrl] = useState('/exercises/incline-press.gif');

  // Filtragem dos exercícios
  const exerciciosFiltrados = BANCO_EXERCICIOS_COMPLETO.filter((ex) => {
    const matchGrupo =
      grupoAtivo === 'todos' ||
      ex.bodyPart.toLowerCase().includes(grupoAtivo.toLowerCase()) ||
      ex.target.toLowerCase().includes(grupoAtivo.toLowerCase());

    const matchBusca =
      !busca ||
      ex.name.toLowerCase().includes(busca.toLowerCase()) ||
      ex.bodyPart.toLowerCase().includes(busca.toLowerCase()) ||
      ex.target.toLowerCase().includes(busca.toLowerCase()) ||
      ex.equipment.toLowerCase().includes(busca.toLowerCase());

    return matchGrupo && matchBusca;
  });

  const abrirAjusteExercicio = (ex: any) => {
    setExercicioAjustando(ex);
    setSeriesConfig(ex.series || 3);
    setRepsConfig(ex.reps || '8-12');
    setCargaConfig('20');
    setAnotacaoConfig('');
  };

  const confirmarAdicao = (ex: any) => {
    onAdicionar({
      exerciseId: ex.id,
      name: ex.name,
      bodyPart: ex.bodyPart,
      target: ex.target,
      equipment: ex.equipment,
      gifUrl: ex.gifUrl,
      remoteUrl: ex.remoteUrl || ex.gifUrl,
      backupUrl: ex.backupUrl || ex.gifUrl,
      series: seriesConfig,
      reps: repsConfig,
      seriesReps: `${seriesConfig} séries × ${repsConfig} reps`,
      cargaInicialKg: parseFloat(cargaConfig) || 0,
      dicas: ex.dicas || 'Mantenha boa postura e controle excêntrico.',
      anotacoesPessoais: anotacaoConfig.trim(),
      nivel: ex.nivel || 'Todos',
    });

    setAdicionadoId(ex.id);
    setTimeout(() => {
      setAdicionadoId(null);
      setExercicioAjustando(null);
    }, 900);
  };

  const handleCadastrarManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualNome.trim()) return;

    onAdicionar({
      exerciseId: `custom-mov-${Date.now()}`,
      name: manualNome.trim(),
      bodyPart: manualGrupo,
      target: `${manualGrupo} hipertrofia`,
      equipment: manualEquipamento,
      gifUrl: manualGifUrl,
      remoteUrl: manualGifUrl,
      backupUrl: manualGifUrl,
      series: seriesConfig,
      reps: repsConfig,
      seriesReps: `${seriesConfig} séries × ${repsConfig} reps`,
      cargaInicialKg: parseFloat(cargaConfig) || 0,
      dicas: 'Movimento personalizado adicionado pelo atleta.',
      anotacoesPessoais: anotacaoConfig.trim(),
      nivel: 'Personalizado',
    });

    onFechar();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4">
      <div className="bg-[#131823] border border-[#1E2638] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* Cabeçalho */}
        <div className="p-4 border-b border-[#1E2638] flex items-center justify-between bg-[#0B0E14]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#2563EB]/20 text-[#3B82F6] border border-[#3B82F6]/30 flex items-center justify-center flex-shrink-0">
              <Plus className="w-4 h-4 text-[#3B82F6] stroke-[3]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white truncate max-w-[260px] sm:max-w-md">
                Adicionar a: <span className="text-[#3B82F6]">{treinoTitulo}</span>
              </h3>
              <p className="text-xs text-slate-400">Acervo com GIFs em loop ou movimento próprio</p>
            </div>
          </div>
          <button
            onClick={onFechar}
            className="w-9 h-9 rounded-xl bg-[#131823] hover:bg-[#1E2638] text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Abas Superiores: Do Acervo vs Manual */}
        <div className="flex border-b border-[#1E2638] bg-[#0B0E14] p-1.5 gap-1.5">
          <button
            onClick={() => setAbaManual('acervo')}
            className={`flex-1 py-2 px-3 rounded-xl text-sm font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
              abaManual === 'acervo'
                ? 'bg-[#2563EB] text-white'
                : 'text-slate-400 hover:text-white hover:bg-[#131823]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Acervo com GIFs ({BANCO_EXERCICIOS_COMPLETO.length})</span>
          </button>
          <button
            onClick={() => setAbaManual('personalizado')}
            className={`py-2 px-3 rounded-xl text-sm font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
              abaManual === 'personalizado'
                ? 'bg-[#2563EB] text-white'
                : 'text-slate-400 hover:text-white hover:bg-[#131823]'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Criar Nome Próprio</span>
          </button>
        </div>

        <div className="flex flex-col flex-1 overflow-hidden">
          {abaManual === 'acervo' ? (
            <>
              <div className="p-3.5 border-b border-[#1E2638] space-y-2.5 bg-[#131823]">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Buscar por nome, músculo ou aparelho (ex: Supino, Puxada...)"
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    className="w-full min-h-[42px] bg-[#0B0E14] border border-[#1E2638] rounded-xl pl-9 pr-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#3B82F6] font-medium"
                  />
                  {busca && (
                    <button
                      onClick={() => setBusca('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
                  {GRUPOS_FILTRO.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => setGrupoAtivo(g.id)}
                      className={`px-3 py-1.5 rounded-lg font-bold whitespace-nowrap transition cursor-pointer text-xs border ${
                        grupoAtivo === g.id
                          ? 'bg-[#2563EB] text-white border-[#3B82F6]'
                          : 'bg-[#0B0E14] text-slate-400 border-[#1E2638] hover:text-white'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-[#131823]">
                {exerciciosFiltrados.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 text-sm">
                    Nenhum exercício encontrado com "{busca}". Tente outro termo.
                  </div>
                ) : (
                  exerciciosFiltrados.map((ex) => {
                    const estaAjustando = exercicioAjustando?.id === ex.id;
                    const acabouDeAdicionar = adicionadoId === ex.id;

                    return (
                      <div
                        key={ex.id}
                        className={`border rounded-2xl p-3 transition ${
                          estaAjustando
                            ? 'bg-[#0B0E14] border-[#3B82F6]'
                            : 'bg-[#0B0E14] border-[#1E2638] hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-white border border-[#1E2638] flex-shrink-0">
                            <img
                              src={ex.backupUrl || ex.gifUrl || ex.remoteUrl}
                              alt={ex.name}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                const img = e.currentTarget;
                                if (ex.remoteUrl && img.src !== ex.remoteUrl) {
                                  img.src = ex.remoteUrl;
                                } else if (ex.backupUrl && img.src !== ex.backupUrl) {
                                  img.src = ex.backupUrl;
                                }
                              }}
                              className="w-full h-full object-contain"
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 text-xs text-slate-400">
                              <span className="capitalize font-semibold text-[#3B82F6]">{ex.bodyPart}</span>
                              <span aria-hidden="true">·</span>
                              <span className="capitalize truncate">{ex.equipment}</span>
                            </div>
                            <h4 className="text-sm sm:text-base font-bold text-white truncate mt-0.5">
                              {ex.name}
                            </h4>
                            <p className="text-xs text-slate-400 truncate mt-0.5">
                              Alvo: <span className="text-slate-300">{ex.target}</span>
                            </p>
                          </div>

                          <div className="flex-shrink-0">
                            {acabouDeAdicionar ? (
                              <span className="bg-[#10B981] text-slate-950 font-bold text-xs px-3 py-2 rounded-xl flex items-center gap-1">
                                <Check className="w-4 h-4 stroke-[2.5]" /> Adicionado!
                              </span>
                            ) : (
                              <button
                                onClick={() => abrirAjusteExercicio(ex)}
                                className={`min-h-[40px] text-xs sm:text-sm font-bold px-3 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                                  estaAjustando
                                    ? 'bg-[#1E2638] text-white border border-slate-600'
                                    : 'bg-[#2563EB]/20 hover:bg-[#2563EB] text-blue-300 hover:text-white border border-[#3B82F6]/40'
                                }`}
                              >
                                <Plus className="w-4 h-4" />
                                <span className="hidden sm:inline">Configurar & Add</span>
                                <span className="sm:hidden">Add</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {estaAjustando && (
                          <div className="mt-3 pt-3 border-t border-[#1E2638] space-y-3 bg-[#131823] p-3 rounded-xl">
                            <div className="grid grid-cols-3 gap-2">
                              <div>
                                <label className="text-xs font-bold text-slate-400 block mb-1">
                                  Séries:
                                </label>
                                <div className="flex items-center gap-1">
                                  {[2, 3, 4, 5].map((s) => (
                                    <button
                                      key={s}
                                      type="button"
                                      onClick={() => setSeriesConfig(s)}
                                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition cursor-pointer ${
                                        seriesConfig === s
                                          ? 'bg-[#2563EB] text-white border-[#3B82F6]'
                                          : 'bg-[#0B0E14] text-slate-300 border-[#1E2638]'
                                      }`}
                                    >
                                      {s}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <label className="text-xs font-bold text-slate-400 block mb-1">
                                  Repetições:
                                </label>
                                <select
                                  value={repsConfig}
                                  onChange={(e) => setRepsConfig(e.target.value)}
                                  className="w-full bg-[#0B0E14] border border-[#1E2638] rounded-lg p-1.5 text-xs text-white focus:outline-none focus:border-[#3B82F6] font-bold"
                                >
                                  <option value="6-8">6 - 8 (Força)</option>
                                  <option value="8-10">8 - 10 (Hipertrofia)</option>
                                  <option value="8-12">8 - 12 (Padrão)</option>
                                  <option value="10-12">10 - 12</option>
                                  <option value="12-15">12 - 15 (Definição)</option>
                                  <option value="15-20">15 - 20 (Resistência)</option>
                                  <option value="Até a Falha">Até a Falha</option>
                                </select>
                              </div>

                              <div>
                                <label className="text-xs font-bold text-slate-400 block mb-1">
                                  Carga (kg):
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  max="500"
                                  value={cargaConfig}
                                  onChange={(e) => setCargaConfig(e.target.value)}
                                  className="w-full bg-[#0B0E14] border border-[#1E2638] rounded-lg p-1.5 text-xs text-white focus:outline-none focus:border-[#3B82F6] font-bold"
                                />
                              </div>
                            </div>

                            <div>
                              <input
                                type="text"
                                placeholder="Anotação pessoal (ex: banco no 3º furo, descanso 60s...)"
                                value={anotacaoConfig}
                                onChange={(e) => setAnotacaoConfig(e.target.value)}
                                className="w-full bg-[#0B0E14] border border-[#1E2638] rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#3B82F6]"
                              />
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => setExercicioAjustando(null)}
                                className="text-xs text-slate-400 hover:text-white px-2.5 py-1.5 cursor-pointer"
                              >
                                Cancelar
                              </button>
                              <button
                                type="button"
                                onClick={() => confirmarAdicao(ex)}
                                className="bg-[#2563EB] hover:bg-[#3B82F6] text-white font-bold text-xs px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Confirmar e Adicionar</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </>
          ) : (
            <form onSubmit={handleCadastrarManual} className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1 text-sm bg-[#131823]">
              <div className="bg-[#0B0E14] border border-[#1E2638] rounded-2xl p-3.5 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-[#3B82F6] flex-shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-slate-300">
                  Cadastre um exercício com seu próprio nome e associe a animação em GIF para exibir em loop no seu treino.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-300">
                  Nome do Exercício <span className="text-[#3B82F6]">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Supino Declinado com Halteres, Crossover Invertido..."
                  value={manualNome}
                  onChange={(e) => setManualNome(e.target.value)}
                  className="w-full min-h-[44px] bg-[#0B0E14] border border-[#1E2638] rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-[#3B82F6] text-sm font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-300">Grupo Muscular</label>
                  <select
                    value={manualGrupo}
                    onChange={(e) => setManualGrupo(e.target.value)}
                    className="w-full min-h-[44px] bg-[#0B0E14] border border-[#1E2638] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#3B82F6] text-sm font-medium"
                  >
                    <option value="peito">Peitoral</option>
                    <option value="costas">Costas / Dorsais</option>
                    <option value="quadríceps">Quadríceps</option>
                    <option value="isquiotibiais">Posterior de Coxa</option>
                    <option value="glúteos">Glúteos</option>
                    <option value="ombros">Ombros / Deltoides</option>
                    <option value="braços">Braços (Bíceps/Tríceps)</option>
                    <option value="abdômen">Abdômen / Core</option>
                    <option value="panturrilhas">Panturrilhas</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-300">Equipamento</label>
                  <select
                    value={manualEquipamento}
                    onChange={(e) => setManualEquipamento(e.target.value)}
                    className="w-full min-h-[44px] bg-[#0B0E14] border border-[#1E2638] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#3B82F6] text-sm font-medium"
                  >
                    <option value="halteres">Halteres</option>
                    <option value="barra">Barra</option>
                    <option value="polia">Polia / Cabo</option>
                    <option value="máquina">Máquina</option>
                    <option value="máquina smith">Máquina Smith</option>
                    <option value="peso corporal">Peso Corporal</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-300">
                  Selecione a Animação em GIF Biomecânico:
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {[
                    { label: 'Supino Inc', url: '/exercises/incline-press.gif' },
                    { label: 'Supino Reto', url: '/exercises/bench-press.gif' },
                    { label: 'Puxada', url: '/exercises/lat-pulldown.gif' },
                    { label: 'Remada', url: '/exercises/incline-row.gif' },
                    { label: 'Agachamento', url: '/exercises/smith-squat.gif' },
                    { label: 'Leg Press', url: '/exercises/leg-press.gif' },
                    { label: 'Hip Thrust', url: '/exercises/hip-thrust.gif' },
                    { label: 'Flexora', url: '/exercises/leg-curl.gif' },
                    { label: 'Elev Lateral', url: '/exercises/lateral-raise.gif' },
                    { label: 'Bíceps', url: '/exercises/biceps-curl.gif' },
                    { label: 'Tríceps', url: '/exercises/triceps-press.gif' },
                  ].map((item) => (
                    <button
                      key={item.url}
                      type="button"
                      onClick={() => setManualGifUrl(item.url)}
                      className={`relative rounded-xl overflow-hidden border p-1 flex flex-col items-center cursor-pointer transition ${
                        manualGifUrl === item.url
                          ? 'border-[#3B82F6] bg-[#2563EB]/20 ring-2 ring-[#3B82F6]'
                          : 'border-[#1E2638] bg-[#0B0E14] hover:border-slate-500'
                      }`}
                    >
                      <img src={item.url} alt={item.label} className="w-12 h-12 object-cover rounded-lg bg-white" />
                      <span className="text-[10px] font-bold text-slate-300 truncate w-full text-center mt-1">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Séries</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={seriesConfig}
                    onChange={(e) => setSeriesConfig(parseInt(e.target.value, 10) || 3)}
                    className="w-full bg-[#0B0E14] border border-[#1E2638] rounded-lg p-2 text-sm text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Reps</label>
                  <input
                    type="text"
                    value={repsConfig}
                    onChange={(e) => setRepsConfig(e.target.value)}
                    className="w-full bg-[#0B0E14] border border-[#1E2638] rounded-lg p-2 text-sm text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Carga (kg)</label>
                  <input
                    type="number"
                    min="0"
                    value={cargaConfig}
                    onChange={(e) => setCargaConfig(e.target.value)}
                    className="w-full bg-[#0B0E14] border border-[#1E2638] rounded-lg p-2 text-sm text-white font-bold"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#1E2638]">
                <button
                  type="button"
                  onClick={onFechar}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold text-slate-300 hover:text-white bg-[#0B0E14] border border-[#1E2638] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] bg-[#2563EB] hover:bg-[#3B82F6] text-white font-bold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Salvar Exercício</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
