import React, { useState } from 'react';
import { ArrowLeft, Info, Volume2, VolumeX } from 'lucide-react';
import { LEVEL_CONFIGS } from '../data/questions';
import { DifficultyLevel } from '../types/game';
import {
  CoralQuestionSvg,
  FishermanBoatSvg,
  OceanBackdropSvg,
  ShieldBadgeSvg,
} from './CartoonArt';

interface LevelDashboardProps {
  musicEnabled: boolean;
  onSelectLevel: (level: DifficultyLevel) => void;
  onBack: () => void;
  onOpenInstructions: () => void;
  onOpenSound: () => void;
}

export const LevelDashboard: React.FC<LevelDashboardProps> = ({
  musicEnabled,
  onSelectLevel,
  onBack,
  onOpenInstructions,
  onOpenSound,
}) => {
  const [selectedBurst, setSelectedBurst] = useState<DifficultyLevel | null>(null);

  const handleChoose = (level: DifficultyLevel) => {
    setSelectedBurst(level);
    window.setTimeout(() => {
      onSelectLevel(level);
    }, 260);
  };

  const cards: Array<{
    level: DifficultyLevel;
    variant: 'green' | 'gold' | 'red';
    stars: 1 | 3;
    btnClass: string;
    speedLabel: string;
    coralLabel: string;
    materialLabel: string;
  }> = [
    {
      level: 'mudah',
      variant: 'green',
      stars: 1,
      btnClass: 'btn-cartoon-green text-white',
      speedLabel: 'Bajak Laut Lambat',
      coralLabel: 'Karang Besar · Jalur Tenang',
      materialLabel: 'Pertanyaan Dasar & Identifikasi',
    },
    {
      level: 'sedang',
      variant: 'gold',
      stars: 3,
      btnClass: 'btn-cartoon-gold text-amber-950',
      speedLabel: 'Bajak Laut Sedang',
      coralLabel: 'Karang Sedang · Arus Muson',
      materialLabel: 'Pemahaman & Interpretasi Peta',
    },
    {
      level: 'sulit',
      variant: 'red',
      stars: 3,
      btnClass: 'btn-cartoon-red text-white',
      speedLabel: 'Bajak Laut Cepat',
      coralLabel: 'Karang Kecil · Gelombang Kuat',
      materialLabel: 'Analisis HOTS & Strategi STEM',
    },
  ];

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between">
      <OceanBackdropSvg />

      {/* Top Controls */}
      <header className="relative z-10 flex items-center justify-between px-4 sm:px-8 pt-4">
        <button
          type="button"
          onClick={onBack}
          className="btn-cartoon-blue flex items-center gap-2 rounded-2xl px-4 py-2.5 font-display text-sm sm:text-base font-bold text-white cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Kembali</span>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenInstructions}
            className="btn-cartoon-blue flex items-center gap-2 rounded-2xl px-4 py-2.5 font-display text-sm sm:text-base font-bold text-white cursor-pointer"
          >
            <Info className="h-5 w-5" />
            <span>Petunjuk</span>
          </button>
          <button
            type="button"
            onClick={onOpenSound}
            className="btn-cartoon-gold flex h-11 w-11 items-center justify-center rounded-full text-amber-950 cursor-pointer"
            aria-label="Pengaturan Suara"
          >
            {musicEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 py-4">
        <div className="wood-plank rounded-3xl px-8 py-3.5 mb-6 text-center">
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-amber-100 text-stroke-brown">
            PILIH LEVEL PETUALANGANMU!
          </h1>
        </div>

        {/* 3 Shield Cards */}
        <div className="grid w-full grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {cards.map((card) => {
            const cfg = LEVEL_CONFIGS[card.level];
            const isPicking = selectedBurst === card.level;

            return (
              <div
                key={card.level}
                className={`parchment-panel rounded-3xl p-5 flex flex-col items-center text-center transition-transform duration-200 hover:-translate-y-1.5 ${
                  isPicking ? 'scale-105 ring-4 ring-yellow-300' : ''
                }`}
              >
                <div className="relative -mt-10 mb-2">
                  <ShieldBadgeSvg variant={card.variant} stars={card.stars} className="w-24 h-28 sm:w-28 sm:h-32 drop-shadow-xl" />
                </div>

                <h2 className="font-display text-2xl font-bold text-amber-950">{cfg.label}</h2>
                <div className="font-mono-num text-sm font-bold text-sky-800 mt-0.5">
                  {cfg.questionCount} Pertanyaan · {Math.round(cfg.timeLimitSeconds / 60)} Menit
                </div>

                <ul className="mt-3 mb-5 space-y-1.5 text-xs sm:text-sm text-slate-800 flex-1">
                  <li className="font-semibold text-amber-900">{card.speedLabel}</li>
                  <li>{card.coralLabel}</li>
                  <li>{card.materialLabel}</li>
                </ul>

                <button
                  type="button"
                  onClick={() => handleChoose(card.level)}
                  className={`${card.btnClass} w-full rounded-2xl py-3 px-4 font-display text-lg font-bold cursor-pointer`}
                >
                  {cfg.title}
                </button>
              </div>
            );
          })}
        </div>

        {/* Bottom Narrative Parchment + Decorative Boat & Coral */}
        <div className="mt-6 flex w-full items-center justify-between gap-4">
          <div className="hidden md:block animate-float-boat -mb-6">
            <FishermanBoatSvg className="w-36 h-32" />
          </div>

          <div className="parchment-panel mx-auto rounded-2xl px-6 py-3 text-center max-w-xl">
            <p className="font-display text-sm sm:text-base font-bold text-amber-950">
              Ayo, pilih level dan tunjukkan kemampuanmu menghindari kejaran kapal bajak laut!
            </p>
          </div>

          <div className="hidden md:block animate-glow-gold -mb-4">
            <CoralQuestionSvg className="w-24 h-24" />
          </div>
        </div>
      </main>
    </div>
  );
};
