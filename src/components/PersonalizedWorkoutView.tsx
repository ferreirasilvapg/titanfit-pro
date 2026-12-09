import React, { useState } from 'react';
import {
  PlanoTreinoPersonalizado,
  SessaoTreinoPersonalizado,
} from '../core/titanWorkoutAdapter';
import { BiomechanicalExerciseCard } from './BiomechanicalExerciseCard';
import {
  Activity,
  ShieldCheck,
  Sparkles,
  RotateCcw,
} from 'lucide-react';

interface Props {
  plano: PlanoTreinoPersonalizado | null;
  onAbrirQuestionario: () => void;
}

export const PersonalizedWorkoutView: React.FC<Props> = ({
  plano,
  onAbrirQuestionario,
}) => {
  const [sessaoIndex, setSessaoIndex] = useState(0);

  if (!plano || !plano.sessoes || plano.sessoes.length === 0) {
    return (
      <div className="bg-[#131823] border border-[#1E2638] rounded-2xl p-8 text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#2563EB]/20 border border-[#3B82F6]/30 flex items-center justify-center">
          <Activity className="w-8 h-8 text-[#3B82F6]" />
        </div>

        <div className="max-w-lg mx-auto space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[#3B82F6]">
            Adaptação Biomecânica Liberada
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            Avaliação Articular & Treino Personalizado
          </h3>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Responda nosso questionário biomecânico rápido. Se você sente desconforto nos pés, joelhos, lombar ou ombros, o sistema adapta os exercícios mantendo seu treino seguro.
          </p>
        </div>

        <button
          onClick={onAbrirQuestionario}
          className="min-h-[48px] bg-[#2563EB] hover:bg-[#3B82F6] text-white font-bold text-sm sm:text-base px-6 py-3 rounded-xl transition cursor-pointer inline-flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          <span>Fazer Avaliação Articular Agora</span>
        </button>
      </div>
    );
  }

  const sessaoAtual: SessaoTreinoPersonalizado = plano.sessoes[sessaoIndex] || plano.sessoes[0];

  return (
    <div className="space-y-5">
      <div className="bg-[#131823] border border-[#1E2638] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2563EB]/20 border border-[#3B82F6]/30 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#3B82F6]" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                Treino Personalizado Anti-Lesão Ativo · Adaptado
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">
                Prescrito em {plano.geradoEm} · {plano.sessoes.length} divisões de treino
              </p>
            </div>
          </div>

          <button
            onClick={onAbrirQuestionario}
            className="min-h-[42px] self-start sm:self-auto text-sm font-semibold text-[#60A5FA] hover:text-white bg-[#0B0E14] hover:bg-[#1E2638] border border-[#1E2638] px-3.5 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Refazer Avaliação</span>
          </button>
        </div>

        <div className="bg-[#0B0E14] border border-[#1E2638] rounded-xl p-3.5 text-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-[#3B82F6] mb-1 flex items-center gap-1.5">
            <Activity className="w-4 h-4" />
            <span>Diagnóstico e Salvaguardas em Vigor</span>
          </div>
          <p className="text-slate-300 leading-relaxed">{plano.resumoPrescricao}</p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {plano.sessoes.map((s, idx) => (
          <button
            key={s.id}
            onClick={() => setSessaoIndex(idx)}
            className={`flex-1 min-w-[160px] p-3.5 rounded-xl border text-left transition cursor-pointer ${
              sessaoIndex === idx
                ? 'bg-[#2563EB] text-white border-[#3B82F6] font-bold'
                : 'bg-[#131823] border-[#1E2638] text-slate-300 hover:border-slate-600'
            }`}
          >
            <div className="text-sm font-bold truncate">{s.titulo}</div>
            <div className={`text-xs truncate ${sessaoIndex === idx ? 'text-blue-100' : 'text-slate-400'}`}>
              {s.exercicios.length} exercícios adaptados
            </div>
          </button>
        ))}
      </div>

      <div className="bg-[#131823] border border-[#1E2638] rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3">
        <div>
          <h4 className="text-base sm:text-lg font-bold text-white">{sessaoAtual.titulo}</h4>
          <p className="text-sm text-slate-400">{sessaoAtual.subtitulo}</p>
        </div>
        <span className="text-sm font-mono tabular-nums font-bold text-[#3B82F6]">
          {sessaoAtual.exercicios.length} movimentos seguros
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {sessaoAtual.exercicios.map((ex) => (
          <div key={ex.id} className="space-y-2">
            <div className="bg-[#131823] border border-[#1E2638] rounded-xl px-3.5 py-2.5 text-sm flex items-center justify-between gap-2">
              <span className="font-semibold text-[#60A5FA] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#3B82F6]" />
                <span>{ex.protecaoTag}</span>
              </span>
              <span className="text-xs text-slate-400 hidden sm:inline">{ex.nivel}</span>
            </div>

            <BiomechanicalExerciseCard exercicio={ex} />

            <div className="bg-[#0B0E14] border border-[#1E2638] rounded-xl p-3 text-sm text-slate-300">
              <strong className="text-[#3B82F6] font-semibold">Por que foi escolhido: </strong>
              {ex.motivoAdaptacao}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
