import React from 'react';
import { Info, Play, User, Volume2, VolumeX } from 'lucide-react';
import {
  CoralQuestionSvg,
  FishermanBoatSvg,
  NusantaraMapScrollSvg,
  OceanBackdropSvg,
  PirateShipSvg,
} from './CartoonArt';

interface OpeningScreenProps {
  playerName: string;
  onChangePlayerName: (name: string) => void;
  musicEnabled: boolean;
  onStart: () => void;
  onOpenInstructions: () => void;
  onOpenProfile: () => void;
  onOpenSound: () => void;
}

export const OpeningScreen: React.FC<OpeningScreenProps> = ({
  playerName,
  onChangePlayerName,
  musicEnabled,
  onStart,
  onOpenInstructions,
  onOpenProfile,
  onOpenSound,
}) => {
  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between">
      <OceanBackdropSvg />

      {/* Top Bar: Map Scroll Decoration & Sound Settings */}
      <header className="relative z-10 flex items-start justify-between px-4 sm:px-8 pt-4 gap-4">
        <div className="hidden md:block animate-float-slow drop-shadow-xl">
          <NusantaraMapScrollSvg className="w-52 h-28" />
        </div>

        <div className="wood-plank rounded-2xl px-4 py-2 text-amber-100 text-xs sm:text-sm font-semibold hidden sm:flex items-center gap-2">
          <span>IPS SMP Kelas 9 · Media Pembelajaran Interaktif STEM</span>
        </div>

        <button
          type="button"
          onClick={onOpenSound}
          className="btn-cartoon-gold flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-bold text-amber-950 cursor-pointer shrink-0"
          aria-label="Pengaturan Suara"
        >
          {musicEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          <span className="hidden sm:inline whitespace-nowrap">PENGATURAN SUARA</span>
        </button>
      </header>

      {/* Main Hero Area (matching Storyboard Panel 1) */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-4">
        <div className="grid w-full grid-cols-1 lg:grid-cols-12 items-center gap-4 lg:gap-2">
          {/* Left: Fisherman Boy & Boat */}
          <div className="lg:col-span-3 flex flex-col items-center justify-end order-2 lg:order-1">
            <div className="animate-float-boat drop-shadow-2xl">
              <FishermanBoatSvg className="w-48 h-44 sm:w-56 sm:h-52 lg:w-64 lg:h-60" />
            </div>
          </div>

          {/* Center: Title Wooden Plank + Parchment Subtitle + Action Buttons */}
          <div className="lg:col-span-6 flex flex-col items-center text-center order-1 lg:order-2">
            <div className="wood-plank rounded-3xl px-6 py-5 sm:px-8 sm:py-6 w-full max-w-xl">
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold leading-tight text-amber-200 text-stroke-brown">
                KAPAL NELAYAN DIKEJAR KAPAL BAJAK LAUT
              </h1>
            </div>

            <div className="parchment-panel -mt-3 rounded-2xl px-5 py-3 sm:px-7 sm:py-3.5 max-w-lg">
              <p className="font-display text-sm sm:text-base font-bold text-amber-950 leading-snug">
                Petualangan Menelusuri Asal Usul Kedatangan Nenek Moyang Bangsa Indonesia
              </p>
            </div>

            {/* Player Name Input */}
            <div className="mt-4 w-full max-w-sm">
              <label className="block text-left text-xs font-bold text-white drop-shadow mb-1 pl-1">
                Nama Pelaut (Opsional):
              </label>
              <input
                type="text"
                maxLength={28}
                value={playerName}
                onChange={(e) => onChangePlayerName(e.target.value)}
                placeholder="Masukkan namamu (mis. Pelaut Nusantara)"
                className="w-full rounded-2xl border-3 border-amber-900 bg-amber-50/95 px-4 py-2.5 text-sm font-semibold text-amber-950 shadow-lg placeholder:text-amber-700/60 focus:border-sky-500 focus:outline-none"
              />
            </div>

            {/* Primary CTA & Secondary Buttons */}
            <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full max-w-lg">
              <button
                type="button"
                onClick={onStart}
                className="btn-cartoon-gold flex items-center justify-center gap-3 rounded-full px-10 py-4 font-display text-2xl font-bold text-amber-950 cursor-pointer w-full sm:w-auto min-w-[210px]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-amber-600 shadow-inner">
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                </span>
                <span>MULAI</span>
              </button>

              <div className="flex flex-row sm:flex-col gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onOpenInstructions}
                  className="btn-cartoon-blue flex flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-2.5 font-display text-base font-bold text-white cursor-pointer whitespace-nowrap"
                >
                  <Info className="h-5 w-5" />
                  <span>PETUNJUK</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="btn-cartoon-purple flex flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-2.5 font-display text-base font-bold text-white cursor-pointer whitespace-nowrap"
                >
                  <User className="h-5 w-5" />
                  <span>PROFIL</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right: Pirate Ship + Coral Rock */}
          <div className="lg:col-span-3 flex flex-col items-center justify-end order-3 relative">
            <div className="animate-float-slow drop-shadow-2xl">
              <PirateShipSvg className="w-48 h-44 sm:w-56 sm:h-52 lg:w-64 lg:h-60" />
            </div>
            <div className="hidden sm:block -mt-8 self-end mr-4 animate-glow-gold">
              <CoralQuestionSvg className="w-20 h-20" />
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Banner matching Storyboard */}
      <footer className="relative z-10 px-4 pb-4 flex justify-center">
        <div className="parchment-panel rounded-2xl px-6 py-2.5 text-center max-w-2xl">
          <p className="font-display text-sm sm:text-base font-bold text-amber-950">
            Dengan menjadi pelaut cerdas, kita mengenal jejak leluhur bangsa Indonesia!
          </p>
        </div>
      </footer>
    </div>
  );
};
