import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Home,
  MessageSquareHeart,
  RotateCcw,
  Share2,
  Trophy,
} from 'lucide-react';
import { LEVEL_CONFIGS } from '../data/questions';
import { GameResult } from '../types/game';
import { FishermanBoatSvg, OceanBackdropSvg, PirateShipSvg } from './CartoonArt';

interface ResultScreenProps {
  result: GameResult;
  onPlayAgain: () => void;
  onMainMenu: () => void;
  onOpenReview: () => void;
  onOpenReflection: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getMotivationFeedback(accuracyPercent: number): string {
  if (accuracyPercent >= 90) {
    return 'Luar biasa! Kamu navigator hebat dan memahami materi dengan sangat baik!';
  }
  if (accuracyPercent >= 80) {
    return 'Hebat! Kamu berhasil menjelajahi laut dan memahami materi!';
  }
  if (accuracyPercent >= 70) {
    return 'Bagus! Terus berlatih agar semakin memahami materi!';
  }
  return 'Terus berusaha! Pelajari kembali materi dan coba petualangan berikutnya!';
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  result,
  onPlayAgain,
  onMainMenu,
  onOpenReview,
  onOpenReflection,
}) => {
  const [shareToast, setShareToast] = useState(false);

  const handleShareScore = async () => {
    const levelName = LEVEL_CONFIGS[result.level].label;
    const text = [
      `KAPAL NELAYAN DIKEJAR KAPAL BAJAK LAUT (MPI STEM IPS)`,
      `Pelaut: ${result.playerName || 'Pelaut Nusantara'}`,
      `Status: ${result.won ? 'MENANG' : 'TERTANGKAP'}`,
      `Level: ${levelName}`,
      `Skor Akhir: ${result.finalScore}`,
      `Benar: ${result.correctCount} | Salah: ${result.wrongCount} (${result.accuracyPercent}%)`,
      `Waktu: ${formatDuration(result.elapsedSeconds)}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setShareToast(true);
      window.setTimeout(() => setShareToast(false), 2600);
    } catch {
      setShareToast(true);
      window.setTimeout(() => setShareToast(false), 2600);
    }
  };

  const levelLabel = LEVEL_CONFIGS[result.level].label;
  const feedbackMessage = getMotivationFeedback(result.accuracyPercent);

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between">
      <OceanBackdropSvg />

      {/* Top Checkered Flag Banner */}
      <header className="relative z-10 pt-5 px-4 flex justify-center">
        <div className="wood-plank rounded-3xl px-8 py-3 flex items-center gap-4">
          <span className="text-2xl" aria-hidden="true">🏁</span>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-amber-100 text-stroke-brown">
            Permainan Selesai!
          </h1>
          <span className="text-2xl" aria-hidden="true">🏁</span>
        </div>
      </header>

      {/* Main Result Area */}
      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-5 flex flex-col justify-center">
        {/* Outcome Headline */}
        <div className="text-center mb-5">
          <div
            className={`inline-block rounded-2xl px-6 py-2.5 border-3 shadow-lg ${
              result.won
                ? 'bg-emerald-500 border-emerald-900 text-white'
                : 'bg-rose-600 border-rose-950 text-white'
            }`}
          >
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wide">
              {result.won ? 'SELAMAT! KAMU BERHASIL!' : 'OH NO! KAPAL NELAYAN TERTANGKAP!'}
            </h2>
          </div>
          <p className="mt-2 font-display text-base sm:text-lg font-bold text-white drop-shadow">
            {result.won
              ? 'Kapal nelayan berhasil menyelesaikan petualangan!'
              : result.loseReason === 'timeout'
                ? 'Waktu pelayaran habis! Jangan menyerah, pelajari materi dan coba kembali!'
                : 'Jangan menyerah! Pelajari materi dan coba kembali!'}
          </p>
        </div>

        {/* Two Parchment Cards matching Storyboard Panel 4 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Statistics Card */}
          <div className="lg:col-span-7 parchment-panel rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 pb-3 border-b-2 border-amber-800/20">
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 ${result.won ? 'bg-amber-300 border-amber-700 text-amber-900' : 'bg-rose-200 border-rose-700 text-rose-800'}`}>
                  <Trophy className="h-7 w-7" />
                </div>
                <div>
                  <div className="text-xs font-bold text-amber-800 uppercase">Statistik Pelayaran</div>
                  <div className="font-display text-xl font-bold text-amber-950">
                    {result.playerName || 'Pelaut Nusantara'}
                  </div>
                </div>
                <div className="ml-auto text-right">
                  <div className="text-xs font-bold text-amber-800">STATUS</div>
                  <div className={`font-display text-lg font-bold ${result.won ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {result.won ? 'MENANG' : 'KALAH'}
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl bg-white/80 border border-amber-700/20 p-3">
                  <div className="text-xs font-semibold text-amber-800">SKOR AKHIR</div>
                  <div className="font-mono-num text-2xl sm:text-3xl font-bold text-rose-600">
                    {result.finalScore}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/80 border border-amber-700/20 p-3">
                  <div className="text-xs font-semibold text-amber-800">JAWABAN BENAR</div>
                  <div className="font-mono-num text-2xl font-bold text-emerald-700">
                    {result.correctCount}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/80 border border-amber-700/20 p-3">
                  <div className="text-xs font-semibold text-amber-800">JAWABAN SALAH</div>
                  <div className="font-mono-num text-2xl font-bold text-rose-700">
                    {result.wrongCount}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/80 border border-amber-700/20 p-3">
                  <div className="text-xs font-semibold text-amber-800">KETEPATAN</div>
                  <div className="font-mono-num text-xl font-bold text-sky-800">
                    {result.accuracyPercent}%
                  </div>
                </div>
                <div className="rounded-2xl bg-white/80 border border-amber-700/20 p-3">
                  <div className="text-xs font-semibold text-amber-800">LEVEL</div>
                  <div className="font-display text-xl font-bold text-amber-950">{levelLabel}</div>
                </div>
                <div className="rounded-2xl bg-white/80 border border-amber-700/20 p-3">
                  <div className="text-xs font-semibold text-amber-800">WAKTU</div>
                  <div className="font-mono-num text-xl font-bold text-amber-950">
                    {formatDuration(result.elapsedSeconds)}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t-2 border-amber-800/20 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-amber-900">
              <span>Karang Dipilih: <strong className="font-mono-num">{result.coralsCleared}</strong></span>
              <span>·</span>
              <span>Tantangan Selesai: <strong className="font-mono-num">{result.totalAnswered}</strong></span>
              <span>·</span>
              <span>Bonus Finis + Kecepatan: <strong className="font-mono-num">+{result.finishBonus + result.escapeBonus + result.speedBonus}</strong></span>
            </div>
          </div>

          {/* Right: Feedback & Character Mascot */}
          <div className="lg:col-span-5 parchment-panel rounded-3xl p-5 sm:p-6 flex flex-col items-center justify-between text-center">
            <div className="space-y-2">
              <div className="font-display text-xl font-bold text-amber-950">Evaluasi Navigator STEM</div>
              <p className="text-sm sm:text-base font-semibold text-slate-800 leading-relaxed">
                “{feedbackMessage}”
              </p>
            </div>

            <div className="my-2 animate-float-boat">
              {result.won ? (
                <FishermanBoatSvg className="w-44 h-40" />
              ) : (
                <PirateShipSvg className="w-44 h-40" />
              )}
            </div>

            <button
              type="button"
              onClick={onOpenReflection}
              className="btn-cartoon-gold w-full flex items-center justify-center gap-2 rounded-2xl px-4 py-3 font-display text-base font-bold text-amber-950 cursor-pointer"
            >
              <MessageSquareHeart className="h-5 w-5" />
              <span>REFLEKSI PEMBELAJARAN</span>
            </button>
          </div>
        </div>

        {/* Share toast */}
        {shareToast && (
          <div className="mt-3 mx-auto flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white shadow-lg">
            <CheckCircle2 className="h-4 w-4" />
            Skor dan statistik berhasil disalin ke clipboard!
          </div>
        )}

        {/* Bottom 4 Action Buttons matching Storyboard */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="btn-cartoon-green flex items-center gap-2 rounded-2xl px-6 py-3 font-display text-lg font-bold text-white cursor-pointer"
          >
            <RotateCcw className="h-5 w-5" />
            <span>MAIN LAGI</span>
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="btn-cartoon-blue flex items-center gap-2 rounded-2xl px-6 py-3 font-display text-lg font-bold text-white cursor-pointer"
          >
            <Home className="h-5 w-5" />
            <span>MENU UTAMA</span>
          </button>

          <button
            type="button"
            onClick={onOpenReview}
            className="btn-cartoon-gold flex items-center gap-2 rounded-2xl px-6 py-3 font-display text-lg font-bold text-amber-950 cursor-pointer"
          >
            <BookOpen className="h-5 w-5" />
            <span>LIHAT PEMBAHASAN</span>
          </button>

          <button
            type="button"
            onClick={handleShareScore}
            className="btn-cartoon-purple flex items-center gap-2 rounded-2xl px-6 py-3 font-display text-lg font-bold text-white cursor-pointer"
          >
            <Share2 className="h-5 w-5" />
            <span>BAGIKAN SKOR</span>
          </button>
        </div>
      </main>
    </div>
  );
};
