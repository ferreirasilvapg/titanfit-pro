/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { inicializarPWA } from './core/titanCore.js';
import {
  obterTreinosParticulares,
  TreinoParticular,
} from './core/titanCustomWorkouts';
import {
  obterAnamneseArticular,
  obterPlanoTreinoPersonalizado,
  PlanoTreinoPersonalizado,
  RespostasQuestionarioArticular,
} from './core/titanWorkoutAdapter';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ExerciseCatalog } from './components/ExerciseCatalog';
import { JointAssessmentModal } from './components/JointAssessmentModal';
import { PersonalizedWorkoutView } from './components/PersonalizedWorkoutView';
import { CustomWorkoutManager } from './components/CustomWorkoutManager';
import { ActiveWorkoutSession } from './components/ActiveWorkoutSession';
import { OpenGymHistoryView } from './components/OpenGymHistoryView';
import {
  Dumbbell,
  BarChart3,
  BookOpen,
  Play,
  ShieldCheck,
  Scale,
} from 'lucide-react';

type AbaPrincipal = 'treinos' | 'graficos' | 'exercicios' | 'corpo';

export default function App() {
  const [abaAtiva, setAbaAtiva] = useState<AbaPrincipal>('treinos');
  const [subAbaTreinos, setSubAbaTreinos] = useState<'rotinas' | 'anti_lesao'>('rotinas');

  // Sessão de treino ao vivo (Estilo Gym WP)
  const [sessaoAtiva, setSessaoAtiva] = useState<TreinoParticular | null>(null);
  const [modalQuestionarioAberto, setModalQuestionarioAberto] = useState(false);

  // Treino Anti-Lesão
  const [planoPersonalizado, setPlanoPersonalizado] = useState<PlanoTreinoPersonalizado | null>(
    obterPlanoTreinoPersonalizado()
  );
  const [anamneseArticular, setAnamneseArticular] = useState<RespostasQuestionarioArticular | null>(
    obterAnamneseArticular()
  );

  useEffect(() => {
    inicializarPWA();
  }, []);

  const handleIniciarTreinoRapido = () => {
    const rotinas = obterTreinosParticulares();
    if (rotinas.length > 0) {
      const diaSemana = new Date().getDay(); // 1=Seg, 2=Ter, 4=Qui, 6=Sab
      const mapaDia: Record<number, string> = {
        1: 'Segunda',
        2: 'Terça',
        4: 'Quinta',
        6: 'Sábado',
      };
      const hojeNome = mapaDia[diaSemana];
      const treinoDeHoje =
        (hojeNome && rotinas.find((r) => r.diasSemana?.includes(hojeNome))) || rotinas[0];
      setSessaoAtiva(treinoDeHoje);
    } else {
      setAbaAtiva('treinos');
    }
  };

  // Se houver uma sessão ao vivo rodando, renderiza o ActiveWorkoutSession em tela cheia
  if (sessaoAtiva) {
    return (
      <ActiveWorkoutSession
        treino={sessaoAtiva}
        onFechar={() => setSessaoAtiva(null)}
        onFinalizado={() => {
          setSessaoAtiva(null);
          setAbaAtiva('graficos');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100 flex flex-col pb-20 lg:pb-10 w-full max-w-full overflow-x-hidden">
      <PWAInstallBanner />
      <OfflineIndicator />

      {/* Top Bar Contract (3 zonas separadas por gap-8) */}
      <header className="sticky top-0 z-30 border-b border-[#1E2638] bg-[#0B0E14]/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zona 1: Wordmark Gym WP em 1 linha */}
          <button
            onClick={() => setAbaAtiva('treinos')}
            className="text-xl sm:text-2xl font-display font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2"
          >
            <span className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center text-white">
              <Dumbbell className="w-4 h-4" />
            </span>
            <span>
              Gym <span className="text-[#3B82F6]">WP</span>
            </span>
          </button>

          {/* Zona 2: 4 Links de navegação em texto limpo */}
          <nav className="hidden lg:flex items-center gap-8 text-base font-semibold">
            <button
              onClick={() => setAbaAtiva('treinos')}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                abaAtiva === 'treinos'
                  ? 'border-[#3B82F6] text-white'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              Treinos
            </button>
            <button
              onClick={() => setAbaAtiva('graficos')}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                abaAtiva === 'graficos'
                  ? 'border-[#3B82F6] text-white'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              Fadiga & Gráficos
            </button>
            <button
              onClick={() => setAbaAtiva('exercicios')}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                abaAtiva === 'exercicios'
                  ? 'border-[#3B82F6] text-white'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              Exercícios
            </button>
            <button
              onClick={() => setAbaAtiva('corpo')}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                abaAtiva === 'corpo'
                  ? 'border-[#3B82F6] text-white'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              Corpo & IMC
            </button>
          </nav>

          {/* Zona 3: 1 Ação Primária */}
          <div className="flex items-center shrink-0">
            <button
              onClick={handleIniciarTreinoRapido}
              className="min-h-[44px] px-4 sm:px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#3B82F6] text-white font-bold text-sm sm:text-base transition cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Iniciar Treino</span>
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 flex-1 space-y-6">
        {abaAtiva === 'treinos' && (
          <div className="space-y-6">
            {/* Barra de controle de sub-aba */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-1 p-1 bg-[#131823] border border-[#1E2638] rounded-xl">
                <button
                  onClick={() => setSubAbaTreinos('rotinas')}
                  className={`min-h-[44px] px-4 py-2 rounded-lg text-sm sm:text-base font-semibold transition cursor-pointer whitespace-nowrap ${
                    subAbaTreinos === 'rotinas'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Treino 4 Dias & Rotinas
                </button>
                <button
                  onClick={() => setSubAbaTreinos('anti_lesao')}
                  className={`min-h-[44px] px-4 py-2 rounded-lg text-sm sm:text-base font-semibold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                    subAbaTreinos === 'anti_lesao'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-[#60A5FA]" />
                  <span>Adaptação Anti-Lesão</span>
                </button>
              </div>

              <button
                onClick={() => setModalQuestionarioAberto(true)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#131823] border border-[#1E2638] hover:border-[#3B82F6] text-sm sm:text-base font-medium text-slate-200 hover:text-white transition cursor-pointer whitespace-nowrap"
              >
                Avaliação Articular
              </button>
            </div>

            {subAbaTreinos === 'rotinas' ? (
              <CustomWorkoutManager onIniciarSessao={(treino) => setSessaoAtiva(treino)} />
            ) : (
              <PersonalizedWorkoutView
                plano={planoPersonalizado}
                onAbrirQuestionario={() => setModalQuestionarioAberto(true)}
              />
            )}
          </div>
        )}

        {abaAtiva === 'graficos' && <OpenGymHistoryView modo="graficos" />}

        {abaAtiva === 'exercicios' && <ExerciseCatalog />}

        {abaAtiva === 'corpo' && <OpenGymHistoryView modo="corpo" />}
      </main>

      {/* Barra Inferior Mobile Compacta (4 abas estilo Gym WP) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0B0E14]/95 backdrop-blur-md border-t border-[#1E2638] grid grid-cols-4 items-center h-16">
        <button
          onClick={() => setAbaAtiva('treinos')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-1 cursor-pointer transition ${
            abaAtiva === 'treinos' ? 'text-[#3B82F6]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Dumbbell className="w-5 h-5" />
          <span className="text-xs font-semibold tracking-tight">Treinos</span>
        </button>

        <button
          onClick={() => setAbaAtiva('graficos')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-1 cursor-pointer transition ${
            abaAtiva === 'graficos' ? 'text-[#3B82F6]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-xs font-semibold tracking-tight">Gráficos</span>
        </button>

        <button
          onClick={() => setAbaAtiva('exercicios')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-1 cursor-pointer transition ${
            abaAtiva === 'exercicios' ? 'text-[#3B82F6]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span className="text-xs font-semibold tracking-tight">Exercícios</span>
        </button>

        <button
          onClick={() => setAbaAtiva('corpo')}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-1 cursor-pointer transition ${
            abaAtiva === 'corpo' ? 'text-[#3B82F6]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Scale className="w-5 h-5" />
          <span className="text-xs font-semibold tracking-tight">Corpo</span>
        </button>
      </nav>

      {/* Modal de Avaliação Articular (100% Liberado) */}
      <JointAssessmentModal
        aberto={modalQuestionarioAberto}
        onFechar={() => setModalQuestionarioAberto(false)}
        anamneseAtual={anamneseArticular}
        onTreinoGerado={(novoPlano) => {
          setPlanoPersonalizado(novoPlano);
          setAnamneseArticular(obterAnamneseArticular());
          setAbaAtiva('treinos');
          setSubAbaTreinos('anti_lesao');
        }}
      />
    </div>
  );
}
