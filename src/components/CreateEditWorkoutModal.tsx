import React, { useState, useEffect } from 'react';
import {
  X,
  Dumbbell,
  Sparkles,
  Calendar,
  Check,
  Layers,
  Flame,
} from 'lucide-react';
import { TreinoParticular } from '../core/titanCustomWorkouts';

interface Props {
  treinoParaEditar?: TreinoParticular | null;
  onSalvar: (dados: {
    id?: string;
    titulo: string;
    foco: string;
    descricao?: string;
    diasSemana?: string[];
  }) => void;
  onFechar: () => void;
}

const PRESETS_RAPIDOS = [
  { titulo: 'Treino A • Peito, Ombros & Tríceps (Push)', foco: 'Hipertrofia Superior (Empurrar)' },
  { titulo: 'Treino B • Costas, Bíceps & Posterior (Pull)', foco: 'Dorsais & Força de Tração' },
  { titulo: 'Treino C • Pernas Completas & Glúteos (Legs)', foco: 'Membros Inferiores & Força' },
  { titulo: 'Treino D • Ombros & Braços Foco Isolado', foco: 'Deltoides, Bíceps e Tríceps' },
  { titulo: 'Treino E • Glúteos & Posterior Ênfase', foco: 'Cadeia Posterior e Estabilidade' },
  { titulo: 'Treino Full Body • Corpo Inteiro Metabólico', foco: 'Gasto Calórico e Condicionamento' },
];

const DIAS_DISPONIVEIS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

export const CreateEditWorkoutModal: React.FC<Props> = ({
  treinoParaEditar,
  onSalvar,
  onFechar,
}) => {
  const [titulo, setTitulo] = useState(treinoParaEditar?.titulo || '');
  const [foco, setFoco] = useState(treinoParaEditar?.foco || 'Hipertrofia e Cargas Progressivas');
  const [descricao, setDescricao] = useState(treinoParaEditar?.descricao || '');
  const [diasSelecionados, setDiasSelecionados] = useState<string[]>(
    treinoParaEditar?.diasSemana || ['Seg', 'Qua', 'Sex']
  );

  useEffect(() => {
    if (treinoParaEditar) {
      setTitulo(treinoParaEditar.titulo);
      setFoco(treinoParaEditar.foco);
      setDescricao(treinoParaEditar.descricao || '');
      setDiasSelecionados(treinoParaEditar.diasSemana || ['Seg', 'Qua', 'Sex']);
    }
  }, [treinoParaEditar]);

  const toggleDia = (dia: string) => {
    if (diasSelecionados.includes(dia)) {
      setDiasSelecionados(diasSelecionados.filter((d) => d !== dia));
    } else {
      setDiasSelecionados([...diasSelecionados, dia]);
    }
  };

  const aplicarPreset = (preset: { titulo: string; foco: string }) => {
    setTitulo(preset.titulo);
    setFoco(preset.foco);
  };

  const handleSalvar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim()) return;

    onSalvar({
      id: treinoParaEditar?.id,
      titulo: titulo.trim(),
      foco: foco.trim() || 'Hipertrofia Geral',
      descricao: descricao.trim(),
      diasSemana: diasSelecionados,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div className="bg-[#131823] border border-[#1E2638] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="p-4 sm:p-5 border-b border-[#1E2638] flex items-center justify-between bg-[#0B0E14]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#2563EB]/20 text-[#3B82F6] border border-[#3B82F6]/30 flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-[#3B82F6]" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                {treinoParaEditar ? 'Editar Rotina' : 'Criar Nova Rotina'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">
                Configure sua ficha personalizada com GIFs em loop
              </p>
            </div>
          </div>
          <button
            onClick={onFechar}
            className="w-9 h-9 rounded-xl bg-[#131823] hover:bg-[#1E2638] text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSalvar} className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1 text-sm">
          {!treinoParaEditar && (
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#3B82F6]" />
                <span>Sugestões Rápidas de Divisão:</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PRESETS_RAPIDOS.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => aplicarPreset(p)}
                    className="text-left p-2.5 rounded-xl bg-[#0B0E14] border border-[#1E2638] hover:border-[#3B82F6] transition cursor-pointer group"
                  >
                    <div className="font-semibold text-slate-200 group-hover:text-[#60A5FA] text-xs sm:text-sm truncate">
                      {p.titulo}
                    </div>
                    <div className="text-xs text-slate-400 truncate">{p.foco}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-300">
              Nome do Treino <span className="text-[#3B82F6]">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Treino A · Peito e Tríceps"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="w-full min-h-[44px] bg-[#0B0E14] border border-[#1E2638] rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-[#3B82F6] text-sm font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-300">
              Foco Muscular ou Objetivo
            </label>
            <input
              type="text"
              placeholder="Ex: Definição e Peitoral"
              value={foco}
              onChange={(e) => setFoco(e.target.value)}
              className="w-full min-h-[44px] bg-[#0B0E14] border border-[#1E2638] rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-[#3B82F6] text-sm font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-300 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#3B82F6]" />
              <span>Dias da Semana Sugeridos:</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {DIAS_DISPONIVEIS.map((dia) => {
                const selecionado = diasSelecionados.includes(dia);
                return (
                  <button
                    key={dia}
                    type="button"
                    onClick={() => toggleDia(dia)}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-sm font-bold transition cursor-pointer border ${
                      selecionado
                        ? 'bg-[#2563EB] text-white border-[#3B82F6]'
                        : 'bg-[#0B0E14] text-slate-400 border-[#1E2638] hover:text-white'
                    }`}
                  >
                    {dia}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-300">
              Observações ou Instruções (Opcional)
            </label>
            <textarea
              rows={2}
              placeholder="Ex: Descanso de 90 segundos entre séries."
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              className="w-full bg-[#0B0E14] border border-[#1E2638] rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-[#3B82F6] text-sm resize-none font-medium"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#1E2638]">
            <button
              type="button"
              onClick={onFechar}
              className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold text-slate-300 hover:text-white bg-[#0B0E14] border border-[#1E2638] transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!titulo.trim()}
              className="min-h-[44px] bg-[#2563EB] hover:bg-[#3B82F6] disabled:opacity-50 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{treinoParaEditar ? 'Salvar Alterações' : 'Salvar Rotina'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
