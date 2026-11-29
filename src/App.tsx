import { useEffect, useState } from 'react';
import { GameplayScreen } from './components/GameplayScreen';
import { LevelDashboard } from './components/LevelDashboard';
import {
  InstructionsModal,
  ProfileModal,
  ReflectionModal,
  ReviewModal,
  SoundModal,
  StemNavModal,
} from './components/Modals';
import { OpeningScreen } from './components/OpeningScreen';
import { ResultScreen } from './components/ResultScreen';
import {
  DeveloperProfile,
  DifficultyLevel,
  GameResult,
  ReflectionAnswers,
  ScreenState,
  SoundSettings,
} from './types/game';
import { soundEngine } from './utils/sound';

const DEFAULT_PROFILE: DeveloperProfile = {
  developerName: '',
  institution: '',
  subject: 'Ilmu Pengetahuan Sosial (IPS)',
  gradeLevel: 'SMP Kelas 9',
  notes: 'Media Pembelajaran Interaktif Berbasis STEM — Materi Asal Usul Kedatangan Nenek Moyang Bangsa Indonesia.',
};

const DEFAULT_SOUND: SoundSettings = {
  musicEnabled: true,
  sfxEnabled: true,
  musicVolume: 0.35,
  sfxVolume: 0.65,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('title');
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel>('mudah');
  const [gameSessionKey, setGameSessionKey] = useState(0);
  const [playerName, setPlayerName] = useState<string>(() => {
    try {
      return localStorage.getItem('mpi_player_name') || '';
    } catch {
      return '';
    }
  });
  const [lastResult, setLastResult] = useState<GameResult | null>(null);

  const [soundSettings, setSoundSettings] = useState<SoundSettings>(() =>
    readStorage('mpi_sound_settings', DEFAULT_SOUND)
  );
  const [developerProfile, setDeveloperProfile] = useState<DeveloperProfile>(() =>
    readStorage('mpi_dev_profile', DEFAULT_PROFILE)
  );
  const [reflectionAnswers, setReflectionAnswers] = useState<ReflectionAnswers>(() => {
    try {
      const raw = localStorage.getItem('mpi_reflections');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  // Modal states
  const [showInstructions, setShowInstructions] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showSound, setShowSound] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [showReflection, setShowReflection] = useState(false);
  const [showStemNav, setShowStemNav] = useState(false);

  useEffect(() => {
    soundEngine.updateSettings(soundSettings);
    try {
      localStorage.setItem('mpi_sound_settings', JSON.stringify(soundSettings));
    } catch {
      // ignore storage errors
    }
  }, [soundSettings]);

  const handlePlayerNameChange = (name: string) => {
    setPlayerName(name);
    try {
      localStorage.setItem('mpi_player_name', name);
    } catch {
      // ignore
    }
  };

  const handleSaveProfile = (next: DeveloperProfile) => {
    setDeveloperProfile(next);
    try {
      localStorage.setItem('mpi_dev_profile', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleSaveReflection = (next: ReflectionAnswers) => {
    setReflectionAnswers(next);
    try {
      localStorage.setItem('mpi_reflections', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleStartFromTitle = () => {
    soundEngine.unlockAndStartMusic();
    soundEngine.playClick();
    setScreen('dashboard');
  };

  const handleSelectLevel = (level: DifficultyLevel) => {
    soundEngine.unlockAndStartMusic();
    soundEngine.playClick();
    setSelectedLevel(level);
    setGameSessionKey((k) => k + 1);
    setScreen('gameplay');
  };

  const handleFinishGame = (result: GameResult) => {
    setLastResult(result);
    setScreen('result');
  };

  const handlePlayAgain = () => {
    soundEngine.playClick();
    setGameSessionKey((k) => k + 1);
    setScreen('gameplay');
  };

  const handleMainMenu = () => {
    soundEngine.playClick();
    setScreen('title');
  };

  return (
    <>
      {screen === 'title' && (
        <OpeningScreen
          playerName={playerName}
          onChangePlayerName={handlePlayerNameChange}
          musicEnabled={soundSettings.musicEnabled}
          onStart={handleStartFromTitle}
          onOpenInstructions={() => {
            soundEngine.unlockAndStartMusic();
            soundEngine.playClick();
            setShowInstructions(true);
          }}
          onOpenProfile={() => {
            soundEngine.unlockAndStartMusic();
            soundEngine.playClick();
            setShowProfile(true);
          }}
          onOpenSound={() => {
            soundEngine.unlockAndStartMusic();
            soundEngine.playClick();
            setShowSound(true);
          }}
        />
      )}

      {screen === 'dashboard' && (
        <LevelDashboard
          musicEnabled={soundSettings.musicEnabled}
          onSelectLevel={handleSelectLevel}
          onBack={() => {
            soundEngine.playClick();
            setScreen('title');
          }}
          onOpenInstructions={() => {
            soundEngine.playClick();
            setShowInstructions(true);
          }}
          onOpenSound={() => {
            soundEngine.playClick();
            setShowSound(true);
          }}
        />
      )}

      {screen === 'gameplay' && (
        <GameplayScreen
          key={`${selectedLevel}-${gameSessionKey}`}
          level={selectedLevel}
          playerName={playerName}
          musicEnabled={soundSettings.musicEnabled}
          onToggleSoundModal={() => {
            soundEngine.playClick();
            setShowSound(true);
          }}
          onOpenStemModal={() => {
            soundEngine.playClick();
            setShowStemNav(true);
          }}
          onFinishGame={handleFinishGame}
          onExitToDashboard={() => {
            soundEngine.playClick();
            setScreen('dashboard');
          }}
        />
      )}

      {screen === 'result' && lastResult && (
        <ResultScreen
          result={lastResult}
          onPlayAgain={handlePlayAgain}
          onMainMenu={handleMainMenu}
          onOpenReview={() => {
            soundEngine.playClick();
            setShowReview(true);
          }}
          onOpenReflection={() => {
            soundEngine.playClick();
            setShowReflection(true);
          }}
        />
      )}

      {/* Modals */}
      {showInstructions && <InstructionsModal onClose={() => setShowInstructions(false)} />}
      {showProfile && (
        <ProfileModal
          profile={developerProfile}
          onSaveProfile={handleSaveProfile}
          onClose={() => setShowProfile(false)}
        />
      )}
      {showSound && (
        <SoundModal
          settings={soundSettings}
          onChange={setSoundSettings}
          onClose={() => setShowSound(false)}
        />
      )}
      {showStemNav && <StemNavModal onClose={() => setShowStemNav(false)} />}
      {showReview && lastResult && (
        <ReviewModal records={lastResult.records} onClose={() => setShowReview(false)} />
      )}
      {showReflection && (
        <ReflectionModal
          playerName={playerName || 'Peserta Didik'}
          answers={reflectionAnswers}
          onSaveAnswers={handleSaveReflection}
          onClose={() => setShowReflection(false)}
        />
      )}
    </>
  );
}
