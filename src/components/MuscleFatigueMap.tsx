import React, { useState } from 'react';
import { GrupoAnatomico, StatusFadigaMuscular } from '../core/openGymStore';
import { Activity, Clock, Dumbbell } from 'lucide-react';

interface Props {
  fadiga: Record<GrupoAnatomico, StatusFadigaMuscular>;
}

function corPorRecuperacao(status: StatusFadigaMuscular['status']): string {
  if (status === 'fadigado') return '#EF4444';
  if (status === 'recuperando') return '#F59E0B';
  return '#10B981';
}

function labelStatus(status: StatusFadigaMuscular['status']): string {
  if (status === 'fadigado') return 'Fadigado · Descansar';
  if (status === 'recuperando') return 'Em recuperação';
  return 'Recuperado · Pronto';
}

export const MuscleFatigueMap: React.FC<Props> = ({ fadiga }) => {
  const [selecionado, setSelecionado] = useState<GrupoAnatomico>('peito');

  const ativo = fadiga[selecionado];

  const fillStyle = (grupo: GrupoAnatomico) => {
    const item = fadiga[grupo];
    const isSel = selecionado === grupo;
    return {
      fill: corPorRecuperacao(item.status),
      fillOpacity: isSel ? 0.92 : item.status === 'recuperado' ? 0.55 : 0.78,
      stroke: isSel ? '#60A5FA' : '#0B0E14',
      strokeWidth: isSel ? 2.4 : 1.2,
      cursor: 'pointer' as const,
      transition: 'all 180ms ease',
    };
  };

  const todosGrupos = Object.values(fadiga);

  return (
    <section className="bg-[#131823] border border-[#1E2638] rounded-2xl p-5 sm:p-6 space-y-5">
      {/* Cabeçalho e Legenda */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#3B82F6]" />
            <span>Mapa Muscular & Recuperação (72h)</span>
          </h3>
          <p className="text-sm sm:text-base text-slate-400 mt-0.5">
            Toque em qualquer músculo no corpo para ver fadiga, séries recentes e tempo de descanso.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs sm:text-sm font-medium text-slate-300 flex-wrap">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#10B981]" />
            Recuperado
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#F59E0B]" />
            Recuperando
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#EF4444]" />
            Fadigado
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Silhuetas Anatômicas Frente e Costas */}
        <div className="lg:col-span-7 bg-[#0B0E14] border border-[#1E2638] rounded-2xl p-4 sm:p-5">
          <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto">
            {/* VISTA FRONTAL */}
            <div className="flex flex-col items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Frente
              </span>
              <svg viewBox="0 0 180 340" className="w-full max-w-[175px] h-auto select-none">
                {/* Cabeça e Pescoço (silhueta neutra) */}
                <circle cx="90" cy="28" r="16" fill="#1E2638" />
                <rect x="81" y="42" width="18" height="12" rx="4" fill="#1E2638" />

                {/* Tronco base */}
                <path
                  d="M52,58 L128,58 L120,165 L60,165 Z"
                  fill="#171E2E"
                  stroke="#263147"
                  strokeWidth="1"
                />
                {/* Quadril base */}
                <path d="M58,165 L122,165 L126,195 L54,195 Z" fill="#171E2E" />
                {/* Pernas base */}
                <path d="M56,195 L87,195 L82,315 L63,315 Z" fill="#171E2E" />
                <path d="M93,195 L124,195 L117,315 L98,315 Z" fill="#171E2E" />

                {/* OMBROS (Deltóides) */}
                <path
                  d="M36,64 Q45,54 58,60 L56,84 Q42,84 35,74 Z"
                  style={fillStyle('ombros')}
                  onClick={() => setSelecionado('ombros')}
                />
                <path
                  d="M144,64 Q135,54 122,60 L124,84 Q138,84 145,74 Z"
                  style={fillStyle('ombros')}
                  onClick={() => setSelecionado('ombros')}
                />

                {/* PEITORAL */}
                <path
                  d="M59,62 L88,65 L88,96 Q70,98 57,88 Z"
                  style={fillStyle('peito')}
                  onClick={() => setSelecionado('peito')}
                />
                <path
                  d="M121,62 L92,65 L92,96 Q110,98 123,88 Z"
                  style={fillStyle('peito')}
                  onClick={() => setSelecionado('peito')}
                />

                {/* BÍCEPS */}
                <path
                  d="M34,86 L51,86 L49,122 L31,120 Z"
                  style={fillStyle('biceps')}
                  onClick={() => setSelecionado('biceps')}
                />
                <path
                  d="M129,86 L146,86 L149,120 L131,122 Z"
                  style={fillStyle('biceps')}
                  onClick={() => setSelecionado('biceps')}
                />

                {/* ANTEBRAÇO */}
                <path
                  d="M30,124 L48,125 L43,164 L25,161 Z"
                  style={fillStyle('antebraco')}
                  onClick={() => setSelecionado('antebraco')}
                />
                <path
                  d="M132,125 L150,124 L155,161 L137,164 Z"
                  style={fillStyle('antebraco')}
                  onClick={() => setSelecionado('antebraco')}
                />

                {/* ABDÔMEN */}
                <rect
                  x="70"
                  y="102"
                  width="18"
                  height="16"
                  rx="4"
                  style={fillStyle('abdomen')}
                  onClick={() => setSelecionado('abdomen')}
                />
                <rect
                  x="92"
                  y="102"
                  width="18"
                  height="16"
                  rx="4"
                  style={fillStyle('abdomen')}
                  onClick={() => setSelecionado('abdomen')}
                />
                <rect
                  x="71"
                  y="121"
                  width="17"
                  height="16"
                  rx="4"
                  style={fillStyle('abdomen')}
                  onClick={() => setSelecionado('abdomen')}
                />
                <rect
                  x="92"
                  y="121"
                  width="17"
                  height="16"
                  rx="4"
                  style={fillStyle('abdomen')}
                  onClick={() => setSelecionado('abdomen')}
                />
                <rect
                  x="73"
                  y="140"
                  width="15"
                  height="18"
                  rx="4"
                  style={fillStyle('abdomen')}
                  onClick={() => setSelecionado('abdomen')}
                />
                <rect
                  x="92"
                  y="140"
                  width="15"
                  height="18"
                  rx="4"
                  style={fillStyle('abdomen')}
                  onClick={() => setSelecionado('abdomen')}
                />

                {/* QUADRÍCEPS */}
                <path
                  d="M57,188 L86,192 L83,262 L62,262 Z"
                  style={fillStyle('quadriceps')}
                  onClick={() => setSelecionado('quadriceps')}
                />
                <path
                  d="M94,192 L123,188 L118,262 L97,262 Z"
                  style={fillStyle('quadriceps')}
                  onClick={() => setSelecionado('quadriceps')}
                />

                {/* Panturrilhas neutras (frente) */}
                <path d="M64,268 L81,268 L78,312 L66,312 Z" fill="#232D42" />
                <path d="M99,268 L116,268 L114,312 L102,312 Z" fill="#232D42" />
              </svg>
            </div>

            {/* VISTA POSTERIOR */}
            <div className="flex flex-col items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Costas
              </span>
              <svg viewBox="0 0 180 340" className="w-full max-w-[175px] h-auto select-none">
                {/* Cabeça e Pescoço */}
                <circle cx="90" cy="28" r="16" fill="#1E2638" />
                <rect x="80" y="42" width="20" height="14" rx="4" fill="#1E2638" />

                {/* Tronco base */}
                <path
                  d="M50,58 L130,58 L120,165 L60,165 Z"
                  fill="#171E2E"
                  stroke="#263147"
                  strokeWidth="1"
                />
                <path d="M56,195 L87,195 L82,315 L63,315 Z" fill="#171E2E" />
                <path d="M93,195 L124,195 L117,315 L98,315 Z" fill="#171E2E" />

                {/* OMBROS POSTERIORES */}
                <path
                  d="M36,64 Q45,54 58,60 L56,84 Q42,84 35,74 Z"
                  style={fillStyle('ombros')}
                  onClick={() => setSelecionado('ombros')}
                />
                <path
                  d="M144,64 Q135,54 122,60 L124,84 Q138,84 145,74 Z"
                  style={fillStyle('ombros')}
                  onClick={() => setSelecionado('ombros')}
                />

                {/* COSTAS & DORSAIS */}
                <path
                  d="M59,60 L88,60 L88,136 L65,146 L55,95 Z"
                  style={fillStyle('costas')}
                  onClick={() => setSelecionado('costas')}
                />
                <path
                  d="M92,60 L121,60 L125,95 L115,146 L92,136 Z"
                  style={fillStyle('costas')}
                  onClick={() => setSelecionado('costas')}
                />

                {/* TRÍCEPS */}
                <path
                  d="M34,86 L51,86 L49,122 L31,120 Z"
                  style={fillStyle('triceps')}
                  onClick={() => setSelecionado('triceps')}
                />
                <path
                  d="M129,86 L146,86 L149,120 L131,122 Z"
                  style={fillStyle('triceps')}
                  onClick={() => setSelecionado('triceps')}
                />

                {/* ANTEBRAÇO */}
                <path
                  d="M30,124 L48,125 L43,164 L25,161 Z"
                  style={fillStyle('antebraco')}
                  onClick={() => setSelecionado('antebraco')}
                />
                <path
                  d="M132,125 L150,124 L155,161 L137,164 Z"
                  style={fillStyle('antebraco')}
                  onClick={() => setSelecionado('antebraco')}
                />

                {/* GLÚTEOS */}
                <path
                  d="M58,158 L88,158 L88,198 Q68,200 55,186 Z"
                  style={fillStyle('gluteos')}
                  onClick={() => setSelecionado('gluteos')}
                />
                <path
                  d="M92,158 L122,158 L125,186 Q112,200 92,198 Z"
                  style={fillStyle('gluteos')}
                  onClick={() => setSelecionado('gluteos')}
                />

                {/* POSTERIOR DE COXA (Isquiotibiais) */}
                <path
                  d="M57,202 L87,202 L83,262 L62,262 Z"
                  style={fillStyle('posterior')}
                  onClick={() => setSelecionado('posterior')}
                />
                <path
                  d="M93,202 L123,202 L118,262 L97,262 Z"
                  style={fillStyle('posterior')}
                  onClick={() => setSelecionado('posterior')}
                />

                {/* Panturrilhas neutras (costas) */}
                <path d="M63,268 L82,268 L79,312 L66,312 Z" fill="#232D42" />
                <path d="M98,268 L117,268 L114,312 L101,312 Z" fill="#232D42" />
              </svg>
            </div>
          </div>
        </div>

        {/* Painel de Detalhes do Músculo Selecionado + Lista de Prontidão */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#0B0E14] border border-[#1E2638] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#3B82F6]">
                Músculo Selecionado
              </span>
              <span
                className="text-xs font-semibold px-2.5 py-1 rounded-lg"
                style={{
                  backgroundColor: `${corPorRecuperacao(ativo.status)}20`,
                  color: corPorRecuperacao(ativo.status),
                }}
              >
                {labelStatus(ativo.status)}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <h4 className="text-xl font-bold text-white">{ativo.label}</h4>
              <span
                className="text-2xl font-mono tabular-nums font-extrabold"
                style={{ color: corPorRecuperacao(ativo.status) }}
              >
                {ativo.recuperacaoPct}%
              </span>
            </div>

            <div className="w-full h-2.5 bg-[#131823] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${ativo.recuperacaoPct}%`,
                  backgroundColor: corPorRecuperacao(ativo.status),
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1 text-sm">
              <div className="bg-[#131823] border border-[#1E2638] rounded-xl p-3">
                <div className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Dumbbell className="w-3.5 h-3.5 text-[#3B82F6]" />
                  <span>Séries (72h)</span>
                </div>
                <div className="text-lg font-mono tabular-nums font-bold text-white mt-0.5">
                  {ativo.seriesRecentes}
                </div>
              </div>
              <div className="bg-[#131823] border border-[#1E2638] rounded-xl p-3">
                <div className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#3B82F6]" />
                  <span>Último Estímulo</span>
                </div>
                <div className="text-lg font-mono tabular-nums font-bold text-white mt-0.5">
                  {ativo.ultimoTreinoHorasAtras !== null
                    ? `${ativo.ultimoTreinoHorasAtras}h atrás`
                    : 'Descansado'}
                </div>
              </div>
            </div>
          </div>

          {/* Lista compacta clicável de todos os grupos */}
          <div className="bg-[#0B0E14] border border-[#1E2638] rounded-2xl p-4 space-y-2.5 max-h-[265px] overflow-y-auto">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Prontidão por Grupamento
            </div>
            {todosGrupos.map((g) => {
              const cor = corPorRecuperacao(g.status);
              const isSel = selecionado === g.grupo;
              return (
                <button
                  key={g.grupo}
                  onClick={() => setSelecionado(g.grupo)}
                  className={`w-full text-left px-3 py-2 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                    isSel
                      ? 'bg-[#131823] border-[#3B82F6]'
                      : 'bg-transparent border-[#1E2638] hover:border-slate-700'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-white truncate">{g.label}</span>
                      <span className="font-mono tabular-nums font-bold ml-2" style={{ color: cor }}>
                        {g.recuperacaoPct}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[#131823] rounded-full overflow-hidden mt-1.5">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${g.recuperacaoPct}%`, backgroundColor: cor }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
