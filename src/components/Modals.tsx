import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Compass,
  Copy,
  HelpCircle,
  Save,
  Ship,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  LEARNING_OBJECTIVES,
  MIGRATION_ROUTES_INFO,
  REFLECTION_QUESTIONS,
  STEM_PILLARS,
  TECH_COMPARISON,
} from '../data/stemMaterials';
import {
  AnsweredRecord,
  DeveloperProfile,
  ReflectionAnswers,
  SoundSettings,
} from '../types/game';
import { NusantaraMapScrollSvg } from './CartoonArt';

interface ModalWrapperProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}

const ModalWrapper: React.FC<ModalWrapperProps> = ({
  title,
  onClose,
  children,
  maxWidth = 'max-w-3xl',
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 sm:p-6 backdrop-blur-xs"
    role="dialog"
    aria-modal="true"
    aria-label={title}
  >
    <div className={`parchment-panel relative flex max-h-[90vh] w-full ${maxWidth} flex-col rounded-3xl overflow-hidden`}>
      <div className="wood-plank flex items-center justify-between px-5 py-3.5 text-amber-50">
        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wide text-amber-100">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-950/60 text-amber-100 hover:bg-red-600 transition-colors cursor-pointer"
          aria-label="Tutup jendela"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="overflow-y-auto p-5 sm:p-6 text-amber-950">{children}</div>
    </div>
  </div>
);

export const InstructionsModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <ModalWrapper title="Petunjuk Permainan & Navigasi STEM" onClose={onClose}>
    <div className="space-y-5 text-sm sm:text-base leading-relaxed">
      <div className="rounded-2xl bg-amber-100/80 border-2 border-amber-700/30 p-4">
        <h3 className="font-display text-lg font-bold text-amber-900 mb-2 flex items-center gap-2">
          <Ship className="h-5 w-5 text-sky-700" />
          Misi Utama Pelayaran
        </h3>
        <p>
          Kendalikan <strong>Kapal Nelayan</strong> untuk menelusuri jalur kedatangan nenek moyang bangsa Indonesia hingga garis finish sebelum tertangkap oleh <strong>Kapal Bajak Laut</strong> atau kehabisan waktu!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white/80 border-2 border-sky-700/25 p-4">
          <h4 className="font-display font-bold text-sky-900 mb-2">Kontrol Kapal</h4>
          <ul className="space-y-1.5 text-sm">
            <li><strong>Panah Kiri / Kanan</strong> (atau tombol layar): Mengarahkan haluan kapal ke kiri dan kanan.</li>
            <li><strong>Panah Atas / Bawah</strong>: Menambah atau mengurangi kecepatan kapal.</li>
            <li><strong>Klik / Tap Karang (?)</strong>: Memandu kapal menuju bongkahan karang terdekat.</li>
          </ul>
        </div>

        <div className="rounded-2xl bg-white/80 border-2 border-amber-700/25 p-4">
          <h4 className="font-display font-bold text-amber-900 mb-2">Aturan Karang & Bajak Laut</h4>
          <ul className="space-y-1.5 text-sm">
            <li>Mendekati karang bertanda <strong>?</strong> akan memunculkan soal IPS & STEM.</li>
            <li><strong>Jawaban Benar</strong>: +100 poin dan <em>Speed Boost</em> menjauhi bajak laut!</li>
            <li><strong>Jawaban Salah</strong>: Kapal melambat dan bajak laut mendekat.</li>
            <li>Jika <strong>Bajak Laut</strong> menabrak karang, muncul tantangan baginya: jika benar, ia ikut melaju cepat!</li>
          </ul>
        </div>
      </div>

      <div>
        <h4 className="font-display font-bold text-amber-900 mb-2">Integrasi Pendekatan STEM</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {STEM_PILLARS.map((item) => (
            <div key={item.key} className="rounded-xl bg-white/75 border border-amber-800/20 p-3">
              <div className="font-bold text-sky-900">{item.title}</div>
              <p className="text-xs sm:text-sm text-slate-700 mt-1">{item.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </ModalWrapper>
);

export const ProfileModal: React.FC<{
  profile: DeveloperProfile;
  onSaveProfile: (next: DeveloperProfile) => void;
  onClose: () => void;
}> = ({ profile, onSaveProfile, onClose }) => {
  const [draft, setDraft] = useState<DeveloperProfile>(profile);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(draft);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <ModalWrapper title="Profil Media Pembelajaran & Pengembang" onClose={onClose}>
      <div className="space-y-6">
        <div className="rounded-2xl bg-white/80 border-2 border-amber-700/25 p-4">
          <h3 className="font-display text-lg font-bold text-amber-900 mb-2 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-sky-700" />
            Tentang Media Pembelajaran Interaktif (MPI)
          </h3>
          <p className="text-sm text-slate-800 leading-relaxed">
            <strong>“Kapal Nelayan Dikejar Kapal Bajak Laut”</strong> adalah media pembelajaran edukatif berbasis STEM untuk mata pelajaran <strong>IPS SMP Kelas 9</strong> materi <em>Asal Usul Kedatangan Nenek Moyang Bangsa Indonesia</em> (Teori Yunan, Nusantara, Out of Taiwan, Out of Africa, Proto Melayu, Deutro Melayu, Melanesoid, dan Persebaran Austronesia).
          </p>
        </div>

        <div>
          <h3 className="font-display text-lg font-bold text-amber-900 mb-2">Tujuan Pembelajaran</h3>
          <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-800">
            {LEARNING_OBJECTIVES.map((obj, idx) => (
              <li key={idx}>{obj}</li>
            ))}
          </ol>
        </div>

        <form onSubmit={handleSave} className="rounded-2xl bg-amber-100/80 border-2 border-amber-800/30 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-amber-950 flex items-center gap-2">
              <User className="h-5 w-5 text-amber-800" />
              Identitas Pengembang / Guru (Dapat Diisi)
            </h3>
            {saved && (
              <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                <Check className="h-4 w-4" /> Tersimpan
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-xs font-semibold text-amber-950">
              Nama Pengembang / Guru
              <input
                type="text"
                value={draft.developerName}
                onChange={(e) => setDraft({ ...draft, developerName: e.target.value })}
                placeholder="Contoh: Ibu / Bapak Guru IPS"
                className="mt-1 w-full rounded-xl border-2 border-amber-700/30 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </label>
            <label className="block text-xs font-semibold text-amber-950">
              Sekolah / Instansi
              <input
                type="text"
                value={draft.institution}
                onChange={(e) => setDraft({ ...draft, institution: e.target.value })}
                placeholder="Contoh: SMP Negeri Nusantara"
                className="mt-1 w-full rounded-xl border-2 border-amber-700/30 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </label>
            <label className="block text-xs font-semibold text-amber-950">
              Mata Pelajaran
              <input
                type="text"
                value={draft.subject}
                onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                className="mt-1 w-full rounded-xl border-2 border-amber-700/30 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </label>
            <label className="block text-xs font-semibold text-amber-950">
              Kelas / Fase
              <input
                type="text"
                value={draft.gradeLevel}
                onChange={(e) => setDraft({ ...draft, gradeLevel: e.target.value })}
                className="mt-1 w-full rounded-xl border-2 border-amber-700/30 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </label>
          </div>

          <label className="block text-xs font-semibold text-amber-950">
            Catatan Pembelajaran
            <textarea
              rows={2}
              value={draft.notes}
              onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              placeholder="Catatan tambahan untuk peserta didik..."
              className="mt-1 w-full rounded-xl border-2 border-amber-700/30 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </label>

          <div className="flex justify-end">
            <button
              type="submit"
              className="btn-cartoon-green flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white cursor-pointer"
            >
              <Save className="h-4 w-4" />
              Simpan Identitas
            </button>
          </div>
        </form>
      </div>
    </ModalWrapper>
  );
};

export const SoundModal: React.FC<{
  settings: SoundSettings;
  onChange: (next: SoundSettings) => void;
  onClose: () => void;
}> = ({ settings, onChange, onClose }) => (
  <ModalWrapper title="Pengaturan Suara" onClose={onClose} maxWidth="max-w-md">
    <div className="space-y-5">
      <div className="rounded-2xl bg-white/80 border-2 border-amber-700/20 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-amber-950">
            {settings.musicEnabled ? <Volume2 className="h-5 w-5 text-sky-600" /> : <VolumeX className="h-5 w-5 text-slate-500" />}
            Musik Latar Petualangan
          </div>
          <button
            type="button"
            onClick={() => onChange({ ...settings, musicEnabled: !settings.musicEnabled })}
            className={`rounded-xl px-4 py-1.5 text-xs font-bold text-white cursor-pointer ${
              settings.musicEnabled ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-500 hover:bg-slate-600'
            }`}
          >
            {settings.musicEnabled ? 'AKTIF' : 'MATI'}
          </button>
        </div>
        <label className="block text-xs font-semibold text-slate-700">
          Volume Musik: {Math.round(settings.musicVolume * 100)}%
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.musicVolume}
            disabled={!settings.musicEnabled}
            onChange={(e) => onChange({ ...settings, musicVolume: Number(e.target.value) })}
            className="mt-1.5 w-full accent-sky-600"
          />
        </label>
      </div>

      <div className="rounded-2xl bg-white/80 border-2 border-amber-700/20 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-amber-950">
            <HelpCircle className="h-5 w-5 text-amber-600" />
            Efek Suara Permainan
          </div>
          <button
            type="button"
            onClick={() => onChange({ ...settings, sfxEnabled: !settings.sfxEnabled })}
            className={`rounded-xl px-4 py-1.5 text-xs font-bold text-white cursor-pointer ${
              settings.sfxEnabled ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-500 hover:bg-slate-600'
            }`}
          >
            {settings.sfxEnabled ? 'AKTIF' : 'MATI'}
          </button>
        </div>
        <label className="block text-xs font-semibold text-slate-700">
          Volume Efek Suara: {Math.round(settings.sfxVolume * 100)}%
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.sfxVolume}
            disabled={!settings.sfxEnabled}
            onChange={(e) => onChange({ ...settings, sfxVolume: Number(e.target.value) })}
            className="mt-1.5 w-full accent-amber-600"
          />
        </label>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="btn-cartoon-gold w-full rounded-2xl py-2.5 font-display text-lg font-bold text-amber-950 cursor-pointer"
      >
        Selesai
      </button>
    </div>
  </ModalWrapper>
);

export const StemNavModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <ModalWrapper title="Panel Informasi Jalur Migrasi & Teknologi Pelayaran" onClose={onClose}>
    <div className="space-y-5 text-sm">
      <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl bg-white/80 border-2 border-amber-700/20 p-4">
        <NusantaraMapScrollSvg className="w-56 h-32 shrink-0" />
        <div className="space-y-1.5">
          <h3 className="font-display text-lg font-bold text-amber-950 flex items-center gap-2">
            <Compass className="h-5 w-5 text-sky-700" />
            Jejak Persebaran Nenek Moyang di Nusantara
          </h3>
          <p className="text-slate-700 leading-relaxed">
            Kepulauan Indonesia dilalui gelombang migrasi penting sejak masa prasejarah. Posisi Indonesia di antara dua samudra dan angin muson menjadikannya persimpangan maritim dunia.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {MIGRATION_ROUTES_INFO.map((item) => (
          <div key={item.name} className="rounded-xl bg-white/85 border border-amber-700/20 p-3.5">
            <div className="font-bold text-sky-900">{item.name}</div>
            <div className="text-xs font-semibold text-amber-800 mt-1">{item.route}</div>
            <div className="text-xs text-slate-600 mt-1">{item.artifact}</div>
          </div>
        ))}
      </div>

      <div>
        <h3 className="font-display text-lg font-bold text-amber-950 mb-2">
          Perbandingan Teknologi Navigasi: Masa Lampau vs Modern
        </h3>
        <div className="space-y-2.5">
          {TECH_COMPARISON.map((row) => (
            <div key={row.aspect} className="rounded-xl bg-white/85 border border-sky-800/20 p-3.5 grid grid-cols-1 md:grid-cols-3 gap-2">
              <div className="font-bold text-amber-950">{row.aspect}</div>
              <div className="text-xs text-slate-700">
                <span className="font-bold text-amber-800 block">Masa Lampau:</span>
                {row.ancient}
              </div>
              <div className="text-xs text-slate-700">
                <span className="font-bold text-sky-800 block">Modern (Game HUD):</span>
                {row.modern}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </ModalWrapper>
);

export const ReviewModal: React.FC<{
  records: AnsweredRecord[];
  onClose: () => void;
}> = ({ records, onClose }) => (
  <ModalWrapper title="Pembahasan Soal Petualangan" onClose={onClose}>
    {records.length === 0 ? (
      <div className="rounded-2xl bg-white/80 p-6 text-center text-slate-700">
        Belum ada soal yang dijawab pada sesi ini. Coba dekati bongkahan karang bertanda tanya (?) saat berlayar!
      </div>
    ) : (
      <div className="space-y-4">
        {records.map((rec, idx) => (
          <div
            key={`${rec.question.id}-${idx}`}
            className={`rounded-2xl border-2 p-4 ${
              rec.isCorrect
                ? 'bg-emerald-50/90 border-emerald-600/40'
                : 'bg-rose-50/90 border-rose-600/40'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold mb-2">
              <span className="text-slate-700">
                Soal #{idx + 1} · {rec.actor === 'player' ? 'Kapal Nelayan' : 'Tantangan Bajak Laut'} · {rec.question.topic}
              </span>
              <span className={rec.isCorrect ? 'text-emerald-700' : 'text-rose-700'}>
                {rec.isCorrect ? 'BENAR' : 'SALAH'}
              </span>
            </div>
            <p className="font-semibold text-slate-900 text-sm sm:text-base mb-2">{rec.question.prompt}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs mb-3">
              {(['A', 'B', 'C', 'D'] as const).map((opt) => {
                const isAnswer = rec.question.correctAnswer === opt;
                const isSelected = rec.selectedOption === opt;
                return (
                  <div
                    key={opt}
                    className={`rounded-lg px-2.5 py-1.5 border ${
                      isAnswer
                        ? 'bg-emerald-200/70 border-emerald-700 font-bold text-emerald-950'
                        : isSelected
                          ? 'bg-rose-200/70 border-rose-700 text-rose-950'
                          : 'bg-white/70 border-slate-300 text-slate-700'
                    }`}
                  >
                    {opt}. {rec.question.options[opt]}
                  </div>
                );
              })}
            </div>
            <div className="rounded-xl bg-white/85 px-3 py-2 text-xs sm:text-sm text-slate-800 border border-amber-700/20">
              <strong>Pembahasan:</strong> {rec.question.explanation}
            </div>
          </div>
        ))}
      </div>
    )}
  </ModalWrapper>
);

export const ReflectionModal: React.FC<{
  playerName: string;
  answers: ReflectionAnswers;
  onSaveAnswers: (next: ReflectionAnswers) => void;
  onClose: () => void;
}> = ({ playerName, answers, onSaveAnswers, onClose }) => {
  const [draft, setDraft] = useState<ReflectionAnswers>(answers);
  const [copied, setCopied] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveAnswers(draft);
    setSavedMsg(true);
    window.setTimeout(() => setSavedMsg(false), 2200);
  };

  const handleCopy = async () => {
    const lines = [
      `REFLEKSI PEMBELAJARAN IPS — ${playerName || 'Peserta Didik'}`,
      'Topik: Asal Usul Kedatangan Nenek Moyang Bangsa Indonesia (MPI STEM)',
      '',
      ...REFLECTION_QUESTIONS.map(
        (q, i) => `${i + 1}. ${q.question}\nJawaban: ${draft[q.id]?.trim() || '-'}\n`
      ),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored gracefully
    }
  };

  return (
    <ModalWrapper title="Refleksi Pembelajaran Peserta Didik" onClose={onClose}>
      <form onSubmit={handleSave} className="space-y-4">
        <p className="text-sm text-slate-700">
          Tuliskan pemahamanmu setelah menyelesaikan petualangan laut. Jawabanmu dapat disimpan dan disalin untuk diserahkan kepada guru.
        </p>

        <div className="space-y-3.5">
          {REFLECTION_QUESTIONS.map((item, idx) => (
            <label key={item.id} className="block rounded-2xl bg-white/85 border border-amber-800/20 p-3.5">
              <span className="block text-sm font-bold text-amber-950 mb-1.5">
                {idx + 1}. {item.question}
              </span>
              <textarea
                rows={2}
                value={draft[item.id] || ''}
                onChange={(e) => setDraft({ ...draft, [item.id]: e.target.value })}
                placeholder={item.placeholder}
                className="w-full rounded-xl border-2 border-amber-700/25 bg-amber-50/40 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
              />
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="text-xs font-bold text-emerald-700">
            {savedMsg && 'Refleksi berhasil disimpan!'}
            {copied && 'Ringkasan refleksi disalin ke clipboard!'}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="btn-cartoon-blue flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white cursor-pointer"
            >
              <Copy className="h-4 w-4" />
              Salin Refleksi
            </button>
            <button
              type="submit"
              className="btn-cartoon-green flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white cursor-pointer"
            >
              <Save className="h-4 w-4" />
              Simpan Refleksi
            </button>
          </div>
        </div>
      </form>
    </ModalWrapper>
  );
};
