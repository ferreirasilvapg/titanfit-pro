import React, { useState, useEffect } from 'react';
import {
  assinarStatusInstalacao,
  dispararInstalacaoPWA,
  obterStatusInstalacao,
} from '../core/titanCore.js';
import { Download, Share2, PlusSquare, X, Dumbbell } from 'lucide-react';

export const PWAInstallBanner: React.FC = () => {
  const [status, setStatus] = useState(obterStatusInstalacao());
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [foiFechado, setFoiFechado] = useState(false);

  useEffect(() => {
    const cancelar = assinarStatusInstalacao(setStatus);
    return () => {
      cancelar();
    };
  }, []);

  if (status.estaInstalado || foiFechado) {
    return null;
  }

  const handleInstalar = async () => {
    if (status.podeInstalar) {
      await dispararInstalacaoPWA();
    } else {
      setShowIOSModal(true);
    }
  };

  return (
    <>
      <div className="bg-[#131823] border-b border-[#1E2638] px-3 sm:px-4 py-2.5 sticky top-0 z-40 w-full overflow-hidden">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center flex-shrink-0 text-white">
              <Dumbbell className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-bold text-sm text-white tracking-wide truncate">
                  Instalar Gym WP no Celular
                </span>
                <span className="text-xs font-semibold text-[#60A5FA] flex-shrink-0">
                  · 100% Liberado
                </span>
              </div>
              <p className="text-xs text-slate-400 truncate">
                Acesse seus treinos e GIFs offline direto da tela inicial
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={handleInstalar}
              className="flex items-center gap-1.5 bg-[#2563EB] hover:bg-[#3B82F6] text-white font-bold text-xs sm:text-sm px-3.5 py-2 rounded-xl transition cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Instalar App</span>
            </button>
            <button
              onClick={() => setFoiFechado(true)}
              className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-[#1E2638] transition flex-shrink-0 cursor-pointer"
              title="Dispensar aviso"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {showIOSModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="bg-[#131823] border border-[#1E2638] w-full max-w-sm rounded-2xl p-5 shadow-2xl relative text-left">
            <button
              onClick={() => setShowIOSModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-xl bg-[#2563EB] flex items-center justify-center flex-shrink-0 text-white">
                <Dumbbell className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Instalar Gym WP</h3>
                <p className="text-sm text-slate-400">Direto na sua tela inicial</p>
              </div>
            </div>

            <div className="space-y-3 my-4 text-sm text-slate-200">
              <div className="flex items-start gap-3 bg-[#0B0E14] p-3 rounded-xl border border-[#1E2638]">
                <div className="w-7 h-7 rounded-lg bg-[#2563EB]/20 text-[#3B82F6] flex items-center justify-center font-bold flex-shrink-0">
                  1
                </div>
                <div>
                  <p className="font-semibold text-white">Toque em Compartilhar / Menu</p>
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                    No navegador, abra o menu ou ícone <Share2 className="w-3.5 h-3.5 text-[#3B82F6] inline" />.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-[#0B0E14] p-3 rounded-xl border border-[#1E2638]">
                <div className="w-7 h-7 rounded-lg bg-[#2563EB]/20 text-[#3B82F6] flex items-center justify-center font-bold flex-shrink-0">
                  2
                </div>
                <div>
                  <p className="font-semibold text-white">Adicionar à Tela de Início</p>
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                    Selecione <PlusSquare className="w-3.5 h-3.5 text-[#3B82F6] inline" /> "Instalar app" ou "Adicionar à Tela de Início".
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowIOSModal(false)}
              className="w-full min-h-[44px] mt-2 bg-[#2563EB] hover:bg-[#3B82F6] text-white font-semibold py-2.5 rounded-xl transition text-sm cursor-pointer"
            >
              Entendi, Fechar
            </button>
          </div>
        </div>
      )}
    </>
  );
};
