import React, { useState, useMemo } from 'react';
import { BANCO_EXERCICIOS_COMPLETO } from '../core/titanCustomWorkouts';
import { BiomechanicalExerciseCard } from './BiomechanicalExerciseCard';
import {
  Filter,
  Search,
  Dumbbell,
  ChevronLeft,
  ChevronRight,
  Layers,
} from 'lucide-react';

export const ExerciseCatalog: React.FC = () => {
  const [pagina, setPagina] = useState(1);
  const limite = 6;
  const [grupoMuscular, setGrupoMuscular] = useState('todos');
  const [equipamento, setEquipamento] = useState('todos');
  const [termo, setTermo] = useState('');

  const grupos = [
    { id: 'todos', label: 'Todos os Grupos' },
    { id: 'peito', label: 'Peito' },
    { id: 'costas', label: 'Costas' },
    { id: 'quadríceps', label: 'Quadríceps' },
    { id: 'isquiotibiais', label: 'Posterior' },
    { id: 'glúteos', label: 'Glúteos' },
    { id: 'ombros', label: 'Ombros' },
    { id: 'braços', label: 'Braços' },
    { id: 'panturrilhas', label: 'Panturrilhas' },
    { id: 'abdômen', label: 'Abdômen' },
  ];

  const equipamentos = [
    { id: 'todos', label: 'Todos' },
    { id: 'máquina', label: 'Máquinas' },
    { id: 'polia', label: 'Polia' },
    { id: 'halteres', label: 'Halteres' },
    { id: 'barra', label: 'Barra' },
    { id: 'máquina smith', label: 'Smith' },
    { id: 'peso corporal', label: 'Peso Corporal' },
  ];

  const todosFiltrados = useMemo(() => {
    return BANCO_EXERCICIOS_COMPLETO.filter((ex) => {
      const matchGrupo =
        grupoMuscular === 'todos' ||
        ex.bodyPart.toLowerCase().includes(grupoMuscular.toLowerCase());
      const matchEquip =
        equipamento === 'todos' ||
        ex.equipment.toLowerCase().includes(equipamento.toLowerCase());
      const matchTermo =
        !termo.trim() ||
        ex.name.toLowerCase().includes(termo.toLowerCase()) ||
        ex.bodyPart.toLowerCase().includes(termo.toLowerCase()) ||
        ex.target.toLowerCase().includes(termo.toLowerCase());
      return matchGrupo && matchEquip && matchTermo;
    });
  }, [grupoMuscular, equipamento, termo]);

  const totalPaginas = Math.max(1, Math.ceil(todosFiltrados.length / limite));
  const paginaSegura = Math.min(pagina, totalPaginas);
  const itensPagina = todosFiltrados.slice(
    (paginaSegura - 1) * limite,
    paginaSegura * limite
  );

  return (
    <div className="space-y-6">
      {/* Cabeçalho e Filtros */}
      <div className="bg-[#131823] border border-[#1E2638] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-sm text-slate-400 font-mono tabular-nums">
              Biblioteca Gym WP · {todosFiltrados.length} exercícios liberados
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-0.5">
              Biblioteca de Exercícios & Biomecânica
            </h2>
            <p className="text-sm sm:text-base text-slate-400 mt-0.5">
              Consulte a execução em loop, registre cargas diretamente ou visualize recordes pessoais.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={termo}
              onChange={(e) => {
                setTermo(e.target.value);
                setPagina(1);
              }}
              placeholder="Buscar exercício ou músculo..."
              className="w-full min-h-[46px] bg-[#0B0E14] border border-[#1E2638] rounded-xl pl-10 pr-3.5 text-sm sm:text-base text-white placeholder-slate-500 focus:outline-none focus:border-[#3B82F6]"
            />
          </div>
        </div>

        {/* Filtros por Grupo Muscular */}
        <div className="space-y-2 pt-2 border-t border-[#1E2638]">
          <div className="flex items-center gap-1.5 text-sm font-medium text-slate-300">
            <Filter className="w-4 h-4 text-[#3B82F6]" />
            <span>Grupo Muscular</span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {grupos.map((g) => (
              <button
                key={g.id}
                onClick={() => {
                  setGrupoMuscular(g.id);
                  setPagina(1);
                }}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                  grupoMuscular === g.id
                    ? 'bg-[#2563EB] text-white font-bold'
                    : 'bg-[#0B0E14] text-slate-300 hover:bg-[#1E2638] hover:text-white border border-[#1E2638]'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filtros por Equipamento */}
        <div className="space-y-2 pt-2 border-t border-[#1E2638]">
          <div className="flex items-center gap-1.5 text-sm font-medium text-slate-300">
            <Layers className="w-4 h-4 text-[#3B82F6]" />
            <span>Equipamento</span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {equipamentos.map((eq) => (
              <button
                key={eq.id}
                onClick={() => {
                  setEquipamento(eq.id);
                  setPagina(1);
                }}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                  equipamento === eq.id
                    ? 'bg-slate-100 text-slate-950 font-bold'
                    : 'bg-[#0B0E14] text-slate-300 hover:bg-[#1E2638] hover:text-white border border-[#1E2638]'
                }`}
              >
                {eq.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grade de Exercícios */}
      {itensPagina.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {itensPagina.map((exercicio) => (
            <BiomechanicalExerciseCard key={exercicio.id} exercicio={exercicio} />
          ))}
        </div>
      ) : (
        <div className="bg-[#131823] border border-[#1E2638] rounded-2xl p-10 text-center space-y-2">
          <Dumbbell className="w-8 h-8 text-slate-500 mx-auto" />
          <h3 className="text-base font-bold text-white">Nenhum exercício encontrado</h3>
          <p className="text-sm text-slate-400">
            Tente limpar a busca ou escolher outro grupo muscular.
          </p>
        </div>
      )}

      {/* Paginação */}
      {totalPaginas > 1 && (
        <div className="flex items-center justify-between bg-[#131823] border border-[#1E2638] rounded-2xl px-4 py-3">
          <span className="text-sm text-slate-400 font-mono tabular-nums">
            Página {paginaSegura} de {totalPaginas}
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPagina((p) => Math.max(1, p - 1))}
              disabled={paginaSegura === 1}
              className="min-h-[42px] flex items-center gap-1 bg-[#0B0E14] hover:bg-[#1E2638] disabled:opacity-40 text-white px-3.5 py-1.5 rounded-xl text-sm font-semibold border border-[#1E2638] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Anterior</span>
            </button>

            <button
              onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
              disabled={paginaSegura >= totalPaginas}
              className="min-h-[42px] flex items-center gap-1 bg-[#2563EB] hover:bg-[#3B82F6] disabled:opacity-40 text-white font-bold px-3.5 py-1.5 rounded-xl text-sm cursor-pointer"
            >
              <span>Próxima</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
