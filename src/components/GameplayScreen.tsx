import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Compass,
  Gauge,
  HelpCircle,
  Pause,
  Play,
  Radar,
  ShieldAlert,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import {
  buildQuestionDeck,
  LEVEL_CONFIGS,
  PIRATE_POOL_QUESTIONS,
  shuffleArray,
} from '../data/questions';
import {
  AnsweredRecord,
  DifficultyLevel,
  GameResult,
  Question,
} from '../types/game';
import { soundEngine } from '../utils/sound';

interface GameplayScreenProps {
  level: DifficultyLevel;
  playerName: string;
  musicEnabled: boolean;
  onToggleSoundModal: () => void;
  onOpenStemModal: () => void;
  onFinishGame: (result: GameResult) => void;
  onExitToDashboard: () => void;
}

interface CoralEntity {
  id: string;
  z: number;
  x: number; // -0.78 to +0.78
  question: Question;
  usedByPlayer: boolean;
  usedByPirate: boolean;
  radius: number;
}

interface ObstacleEntity {
  id: string;
  z: number;
  x: number;
  kind: 'reef' | 'whirlpool';
  radius: number;
  hitCooldown: number;
}

interface CurrentZone {
  id: string;
  zStart: number;
  zEnd: number;
  xCenter: number;
  halfWidth: number;
  speedDelta: number; // +3.5 favorable current, -3.2 counter current
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

type EncounterState =
  | null
  | {
      actor: 'player';
      coralId: string;
      question: Question;
      selectedOption: 'A' | 'B' | 'C' | 'D' | null;
      isCorrect: boolean | null;
    }
  | {
      actor: 'pirate';
      coralId: string;
      question: Question;
      phase: 'thinking' | 'resolved';
      pirateChoice: 'A' | 'B' | 'C' | 'D';
      pirateCorrect: boolean;
    };

function formatTime(sec: number): string {
  const safe = Math.max(0, Math.ceil(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const GameplayScreen: React.FC<GameplayScreenProps> = ({
  level,
  playerName,
  musicEnabled,
  onToggleSoundModal,
  onOpenStemModal,
  onFinishGame,
  onExitToDashboard,
}) => {
  const config = LEVEL_CONFIGS[level];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Build non-repeating decks per session
  const playerDeck = useMemo(() => buildQuestionDeck(level), [level]);
  const pirateDeck = useMemo(() => shuffleArray(PIRATE_POOL_QUESTIONS), []);

  // Mutable simulation state inside ref for smooth 60fps loop
  const simRef = useRef({
    playerX: 0, // -0.82 to +0.82
    playerZ: 0,
    playerSpeed: config.playerBaseSpeed,
    playerTargetThrottle: 0, // -1 (slow), 0 (cruise), +1 (fast)
    playerBoostTimer: 0,
    playerSlowTimer: 0,
    playerSteerTilt: 0,

    pirateX: 0.15,
    pirateZ: -(level === 'mudah' ? 105 : level === 'sedang' ? 95 : 85),
    pirateSpeed: config.pirateBaseSpeed,
    pirateBoostTimer: 0,
    pirateSlowTimer: 0,
    piratePauseTimer: 0,

    score: 0,
    timeLeft: config.timeLimitSeconds,
    elapsed: 0,
    coralsCleared: 0,
    pirateEncounters: 0,
    correctCount: 0,
    wrongCount: 0,
    records: [] as AnsweredRecord[],

    windAngleDeg: 35,
    windSpeedKnots: 12,
    wavePhase: 0,
    autoSteerTargetX: null as number | null,
    pirateQuestionCursor: 0,
    ended: false,

    corals: [] as CoralEntity[],
    obstacles: [] as ObstacleEntity[],
    currents: [] as CurrentZone[],
    particles: [] as Particle[],
  });

  // React UI HUD state synced periodically
  const [hud, setHud] = useState({
    score: 0,
    timeLeft: config.timeLimitSeconds,
    playerSpeed: config.playerBaseSpeed,
    pirateSpeed: config.pirateBaseSpeed,
    gapMeters: level === 'mudah' ? 105 : level === 'sedang' ? 95 : 85,
    progressPct: 0,
    coralsCleared: 0,
    windAngleDeg: 35,
    windKnots: 12,
    nearestCoralHint: 'Mencari karang...',
    currentStatus: 'Perairan Normal',
  });

  const [paused, setPaused] = useState(false);
  const [encounter, setEncounter] = useState<EncounterState>(null);
  const [floatingBanner, setFloatingBanner] = useState<string | null>(
    `Level ${config.label}: Pilih karang (?) untuk Speed Boost menuju Garis Finish!`
  );

  // Input ref for continuous keyboard / touch hold
  const keysRef = useRef({
    left: false,
    right: false,
    up: false,
    down: false,
  });

  // Initialize entities once per session
  useEffect(() => {
    const s = simRef.current;
    const trackLen = config.trackDistanceMeters;
    const lanes = [-0.62, -0.22, 0.22, 0.62];

    const corals: CoralEntity[] = playerDeck.map((q, idx) => {
      const fraction = (idx + 0.85) / (playerDeck.length + 0.65);
      const laneIdx = (idx * 3 + (idx % 2)) % lanes.length;
      return {
        id: `coral-${idx}-${q.id}`,
        z: Math.round(trackLen * Math.min(0.93, Math.max(0.08, fraction))),
        x: lanes[laneIdx] + (Math.random() * 0.12 - 0.06),
        question: q,
        usedByPlayer: false,
        usedByPirate: false,
        radius: config.coralRadius,
      };
    });

    const obstacles: ObstacleEntity[] = Array.from({ length: config.obstacleCount }).map((_, idx) => {
      const fraction = (idx + 1.1) / (config.obstacleCount + 1.3);
      return {
        id: `obs-${idx}`,
        z: Math.round(trackLen * fraction),
        x: ((idx % 2 === 0 ? -1 : 1) * (0.25 + ((idx * 17) % 5) * 0.11)),
        kind: idx % 2 === 0 ? 'reef' : 'whirlpool',
        radius: level === 'sulit' ? 28 : 24,
        hitCooldown: 0,
      };
    });

    const currents: CurrentZone[] = [
      {
        id: 'cur-1',
        zStart: trackLen * 0.16,
        zEnd: trackLen * 0.34,
        xCenter: -0.45,
        halfWidth: 0.25,
        speedDelta: 4.0,
      },
      {
        id: 'cur-2',
        zStart: trackLen * 0.42,
        zEnd: trackLen * 0.6,
        xCenter: 0.46,
        halfWidth: 0.24,
        speedDelta: -3.5,
      },
      {
        id: 'cur-3',
        zStart: trackLen * 0.66,
        zEnd: trackLen * 0.86,
        xCenter: 0.1,
        halfWidth: 0.26,
        speedDelta: 4.5,
      },
    ];

    s.corals = corals;
    s.obstacles = obstacles;
    s.currents = currents;

    const timer = window.setTimeout(() => setFloatingBanner(null), 4200);
    return () => window.clearTimeout(timer);
  }, [config, level, playerDeck]);

  // Keyboard Listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = true;
        simRef.current.autoSteerTargetX = null;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = true;
        simRef.current.autoSteerTargetX = null;
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        keysRef.current.up = true;
      }
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        keysRef.current.down = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keysRef.current.up = false;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keysRef.current.down = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const finalizeGame = useCallback(
    (won: boolean, loseReason?: 'caught' | 'timeout') => {
      const s = simRef.current;
      if (s.ended) return;
      s.ended = true;

      if (won) {
        soundEngine.playVictory();
      } else {
        soundEngine.playDefeat();
      }

      const finishBonus = won ? 200 : 0;
      const escapeBonus = won ? 100 : 0;
      const speedBonus = won ? Math.max(0, Math.round(s.timeLeft * 1.5)) : 0;
      const finalScore = s.score + finishBonus + escapeBonus + speedBonus;
      const totalAnswered = s.correctCount + s.wrongCount;
      const accuracyPercent =
        totalAnswered > 0 ? Math.round((s.correctCount / totalAnswered) * 100) : 0;

      onFinishGame({
        won,
        loseReason,
        playerName: playerName.trim() || 'Pelaut Nusantara',
        level,
        finalScore,
        baseQuestionScore: s.score,
        finishBonus,
        escapeBonus,
        speedBonus,
        correctCount: s.correctCount,
        wrongCount: s.wrongCount,
        totalAnswered,
        accuracyPercent,
        elapsedSeconds: Math.round(s.elapsed),
        coralsCleared: s.coralsCleared,
        pirateEncounters: s.pirateEncounters,
        records: s.records,
      });
    },
    [level, onFinishGame, playerName]
  );

  // Handle Player Answering a Coral Question
  const handleSelectPlayerOption = (opt: 'A' | 'B' | 'C' | 'D') => {
    if (!encounter || encounter.actor !== 'player' || encounter.selectedOption !== null) return;
    const s = simRef.current;
    const isCorrect = opt === encounter.question.correctAnswer;

    if (isCorrect) {
      soundEngine.playCorrect();
      soundEngine.playBoost();
      s.score += encounter.question.points;
      s.correctCount += 1;
      s.playerBoostTimer = 3.2;
      s.playerSlowTimer = 0;
      // Spawn celebratory water splash particles
      for (let i = 0; i < 24; i++) {
        s.particles.push({
          x: 0.5 + s.playerX * 0.34,
          y: 0.65,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.8) * 0.4,
          life: 0.9,
          maxLife: 0.9,
          color: i % 2 === 0 ? '#FDE047' : '#38BDF8',
          size: 5 + Math.random() * 5,
        });
      }
      setFloatingBanner('HEBAT! JAWABAN BENAR! +100 Poin & Speed Boost!');
    } else {
      soundEngine.playWrong();
      s.wrongCount += 1;
      s.playerSlowTimer = 2.8;
      s.playerBoostTimer = 0;
      setFloatingBanner('BELUM TEPAT! Kapal melambat, bajak laut mendekat!');
    }

    s.coralsCleared += 1;
    s.records.push({
      question: encounter.question,
      actor: 'player',
      selectedOption: opt,
      isCorrect,
      timestampSec: Math.round(s.elapsed),
    });

    const targetCoral = s.corals.find((c) => c.id === encounter.coralId);
    if (targetCoral) {
      targetCoral.usedByPlayer = true;
    }

    setEncounter({
      ...encounter,
      selectedOption: opt,
      isCorrect,
    });
  };

  const handleResumeAfterPlayerQuestion = () => {
    soundEngine.playClick();
    setEncounter(null);
    window.setTimeout(() => setFloatingBanner(null), 2200);
  };

  // Auto-resolve Pirate Encounter after thinking delay
  useEffect(() => {
    if (!encounter || encounter.actor !== 'pirate') return;
    if (encounter.phase === 'thinking') {
      const t = window.setTimeout(() => {
        const s = simRef.current;
        if (encounter.pirateCorrect) {
          soundEngine.playPirateAlert();
          s.pirateBoostTimer = 2.6;
          s.pirateSlowTimer = 0;
          setFloatingBanner('Waspada! Bajak laut menjawab benar & mendapat Speed Boost!');
        } else {
          soundEngine.playCorrect();
          s.pirateSlowTimer = 2.8;
          s.pirateBoostTimer = 0;
          setFloatingBanner('Bajak laut salah menjawab! Kapal bajak laut melambat!');
        }

        s.pirateEncounters += 1;
        s.records.push({
          question: encounter.question,
          actor: 'pirate',
          selectedOption: encounter.pirateChoice,
          isCorrect: encounter.pirateCorrect,
          timestampSec: Math.round(s.elapsed),
        });

        setEncounter({ ...encounter, phase: 'resolved' });
      }, 1500);
      return () => window.clearTimeout(t);
    }

    if (encounter.phase === 'resolved') {
      const t = window.setTimeout(() => {
        setEncounter(null);
        window.setTimeout(() => setFloatingBanner(null), 2200);
      }, 2100);
      return () => window.clearTimeout(t);
    }
  }, [encounter]);

  // Main 60fps Canvas Render & Physics Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncAccum = 0;

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = simRef.current;
      const isFrozen = paused || encounter !== null || s.ended;

      if (!isFrozen) {
        s.elapsed += dt;
        s.timeLeft = Math.max(0, s.timeLeft - dt);
        s.wavePhase += dt * 3.0;

        // Wind oscillates gently as Science cue
        s.windAngleDeg = Math.round(35 + Math.sin(s.elapsed * 0.3) * 22);
        s.windSpeedKnots = Math.round(11 + Math.cos(s.elapsed * 0.45) * 3);

        // Steering input
        const steerSpeed = 1.15;
        let steerDelta = 0;
        if (keysRef.current.left) steerDelta -= steerSpeed * dt;
        if (keysRef.current.right) steerDelta += steerSpeed * dt;

        if (steerDelta === 0 && s.autoSteerTargetX !== null) {
          const diff = s.autoSteerTargetX - s.playerX;
          if (Math.abs(diff) < 0.02) {
            s.autoSteerTargetX = null;
          } else {
            steerDelta = Math.sign(diff) * Math.min(Math.abs(diff), steerSpeed * dt);
          }
        }

        s.playerX = Math.max(-0.82, Math.min(0.82, s.playerX + steerDelta));
        s.playerSteerTilt = s.playerSteerTilt * 0.85 + Math.sign(steerDelta) * 0.15;

        // Throttle input
        let throttleBonus = 0;
        if (keysRef.current.up) throttleBonus = 4.2;
        if (keysRef.current.down) throttleBonus = -4.5;

        // Current zone check
        let activeCurrentDelta = 0;
        let currentLabel = 'Perairan Normal';
        for (const cur of s.currents) {
          if (
            s.playerZ >= cur.zStart &&
            s.playerZ <= cur.zEnd &&
            Math.abs(s.playerX - cur.xCenter) <= cur.halfWidth
          ) {
            activeCurrentDelta = cur.speedDelta;
            currentLabel = cur.speedDelta > 0 ? 'Arus Dorong (+)' : 'Arus Lawan (-)';
          }
        }

        if (s.playerBoostTimer > 0) s.playerBoostTimer = Math.max(0, s.playerBoostTimer - dt);
        if (s.playerSlowTimer > 0) s.playerSlowTimer = Math.max(0, s.playerSlowTimer - dt);

        const boostSpeed = s.playerBoostTimer > 0 ? 7.5 : 0;
        const slowPenalty = s.playerSlowTimer > 0 ? -5.5 : 0;

        // Obstacle collision check
        for (const obs of s.obstacles) {
          if (obs.hitCooldown > 0) obs.hitCooldown = Math.max(0, obs.hitCooldown - dt);
          const dz = Math.abs(obs.z - s.playerZ);
          const dx = Math.abs(obs.x - s.playerX);
          if (obs.hitCooldown <= 0 && dz < 18 && dx < 0.14) {
            obs.hitCooldown = 2.0;
            s.playerSlowTimer = 1.6;
            soundEngine.playWrong();
            setFloatingBanner(
              obs.kind === 'reef'
                ? 'Menyerempet karang dangkal! Kecepatan berkurang!'
                : 'Terkena pusaran ombak! Kendalikan haluanmu!'
            );
            window.setTimeout(() => setFloatingBanner(null), 2000);
          }
        }

        const rawPlayerSpeed =
          config.playerBaseSpeed + throttleBonus + activeCurrentDelta + boostSpeed + slowPenalty;
        s.playerSpeed = Math.max(config.playerMinSpeed, Math.min(config.playerMaxSpeed, rawPlayerSpeed));
        s.playerZ += s.playerSpeed * dt;

        // Pirate AI pursuit
        if (s.pirateBoostTimer > 0) s.pirateBoostTimer = Math.max(0, s.pirateBoostTimer - dt);
        if (s.pirateSlowTimer > 0) s.pirateSlowTimer = Math.max(0, s.pirateSlowTimer - dt);

        const pirateSteerDir = Math.sign(s.playerX - s.pirateX);
        if (Math.abs(s.playerX - s.pirateX) > 0.04) {
          s.pirateX += pirateSteerDir * 0.42 * dt;
        }

        const pirateProgressRamp = (s.playerZ / config.trackDistanceMeters) * 1.6 * config.pirateAccelFactor;
        const pirateBoost = s.pirateBoostTimer > 0 ? 6.5 : 0;
        const pirateSlow = s.pirateSlowTimer > 0 ? -5.2 : 0;
        s.pirateSpeed = Math.max(
          9,
          config.pirateBaseSpeed + pirateProgressRamp + pirateBoost + pirateSlow
        );
        s.pirateZ += s.pirateSpeed * dt;

        // Spawn boat wake particles
        if (Math.random() < 0.55) {
          s.particles.push({
            x: 0.5 + s.playerX * 0.34 + (Math.random() - 0.5) * 0.03,
            y: 0.67,
            vx: (Math.random() - 0.5) * 0.04,
            vy: 0.18 + Math.random() * 0.08,
            life: 0.55,
            maxLife: 0.55,
            color: s.playerBoostTimer > 0 ? '#67E8F9' : '#FFFFFF',
            size: s.playerBoostTimer > 0 ? 5 : 3.5,
          });
        }

        // Update particles
        s.particles = s.particles
          .map((p) => ({
            ...p,
            x: p.x + p.vx * dt,
            y: p.y + p.vy * dt,
            life: p.life - dt,
          }))
          .filter((p) => p.life > 0);

        // Check Player Coral Trigger
        for (const coral of s.corals) {
          if (coral.usedByPlayer) continue;
          const dz = coral.z - s.playerZ;
          const dx = Math.abs(coral.x - s.playerX);
          const triggerX = level === 'mudah' ? 0.22 : level === 'sedang' ? 0.19 : 0.16;
          if (dz > -12 && dz < 22 && dx < triggerX) {
            soundEngine.playCoralTrigger();
            keysRef.current = { left: false, right: false, up: false, down: false };
            s.autoSteerTargetX = null;
            setEncounter({
              actor: 'player',
              coralId: coral.id,
              question: coral.question,
              selectedOption: null,
              isCorrect: null,
            });
            break;
          }
        }

        // Check Pirate Coral Collision (only if no player encounter active)
        for (const coral of s.corals) {
          if (coral.usedByPirate || coral.usedByPlayer) continue;
          const dz = coral.z - s.pirateZ;
          const dx = Math.abs(coral.x - s.pirateX);
          if (dz > -10 && dz < 16 && dx < 0.16) {
            coral.usedByPirate = true;
            const pQuestion =
              pirateDeck[s.pirateQuestionCursor % pirateDeck.length] || coral.question;
            s.pirateQuestionCursor += 1;

            const successProb = level === 'mudah' ? 0.45 : level === 'sedang' ? 0.6 : 0.72;
            const pirateCorrect = Math.random() < successProb;
            const wrongOpts = (['A', 'B', 'C', 'D'] as const).filter(
              (o) => o !== pQuestion.correctAnswer
            );
            const pirateChoice = pirateCorrect
              ? pQuestion.correctAnswer
              : wrongOpts[Math.floor(Math.random() * wrongOpts.length)];

            soundEngine.playPirateAlert();
            setEncounter({
              actor: 'pirate',
              coralId: coral.id,
              question: pQuestion,
              phase: 'thinking',
              pirateChoice,
              pirateCorrect,
            });
            break;
          }
        }

        // Check Win / Lose conditions
        const gap = s.playerZ - s.pirateZ;
        if (s.playerZ >= config.trackDistanceMeters) {
          finalizeGame(true);
        } else if (gap <= 8) {
          finalizeGame(false, 'caught');
        } else if (s.timeLeft <= 0) {
          finalizeGame(false, 'timeout');
        }

        // Sync React HUD at ~10Hz
        hudSyncAccum += dt;
        if (hudSyncAccum >= 0.1) {
          hudSyncAccum = 0;
          const nextCoral = s.corals.find((c) => !c.usedByPlayer && c.z > s.playerZ - 5);
          let nearestCoralHint = 'Menuju Garis Finish!';
          if (nextCoral) {
            const dist = Math.max(0, Math.round(nextCoral.z - s.playerZ));
            const dir =
              nextCoral.x < s.playerX - 0.08
                ? 'di Kiri'
                : nextCoral.x > s.playerX + 0.08
                  ? 'di Kanan'
                  : 'Lurus di Depan';
            nearestCoralHint = `Karang (?): ${dist} m ${dir}`;
          }

          setHud({
            score: s.score,
            timeLeft: s.timeLeft,
            playerSpeed: Math.round(s.playerSpeed),
            pirateSpeed: Math.round(s.pirateSpeed),
            gapMeters: Math.max(0, Math.round(gap)),
            progressPct: Math.min(100, Math.round((s.playerZ / config.trackDistanceMeters) * 100)),
            coralsCleared: s.coralsCleared,
            windAngleDeg: s.windAngleDeg,
            windKnots: s.windSpeedKnots,
            nearestCoralHint,
            currentStatus: currentLabel,
          });
        }
      }

      // Render Canvas Scene
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          drawOceanScene(ctx, canvas.width, canvas.height, s, config);
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [config, encounter, finalizeGame, level, paused, pirateDeck]);

  // Handle clicking directly on a coral on the canvas to steer toward it
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (paused || encounter) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width;
    const normY = (e.clientY - rect.top) / rect.height;

    const s = simRef.current;
    // Check if user tapped near an upcoming coral
    let closestCoral: CoralEntity | null = null;
    let bestDist = 0.14;
    for (const c of s.corals) {
      if (c.usedByPlayer) continue;
      const dz = c.z - s.playerZ;
      if (dz < -10 || dz > 200) continue;
      const proj = projectWorldToScreen(c.x, dz, canvas.width, canvas.height);
      const sx = proj.sx / canvas.width;
      const sy = proj.sy / canvas.height;
      const dist = Math.hypot(normX - sx, normY - sy);
      if (dist < bestDist) {
        bestDist = dist;
        closestCoral = c;
      }
    }

    if (closestCoral) {
      s.autoSteerTargetX = closestCoral.x;
      soundEngine.playClick();
    } else {
      // Tap left/right half of ocean to steer
      const targetLane = Math.max(-0.8, Math.min(0.8, (normX - 0.5) * 2.1));
      s.autoSteerTargetX = targetLane;
    }
  };

  const pirateSpeedPct = Math.min(100, Math.max(15, Math.round((hud.pirateSpeed / 30) * 100)));
  const dangerClose = hud.gapMeters < 45;

  return (
    <div className="min-h-screen w-full bg-sky-900 flex flex-col overflow-hidden select-none">
      {/* TOP HUD BAR (matching Storyboard Panel 3) */}
      <header className="wood-plank relative z-20 px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2 text-amber-50">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="rounded-xl bg-amber-950/60 border border-amber-300/30 px-3 py-1 flex items-center gap-1.5">
            <span className="text-amber-300 font-bold">★</span>
            <span className="text-xs sm:text-sm font-bold">Skor:</span>
            <span className="font-mono-num text-sm sm:text-base font-bold text-yellow-300">
              {hud.score}
            </span>
          </div>

          <div className="rounded-xl bg-amber-950/60 border border-amber-300/30 px-3 py-1 flex items-center gap-1.5">
            <span className="text-xs sm:text-sm font-bold">Waktu:</span>
            <span
              className={`font-mono-num text-sm sm:text-base font-bold ${
                hud.timeLeft <= 25 ? 'text-rose-300 animate-pulse' : 'text-white'
              }`}
            >
              {formatTime(hud.timeLeft)}
            </span>
          </div>

          <div className="rounded-xl bg-amber-950/60 border border-amber-300/30 px-3 py-1 flex items-center gap-1.5">
            <Compass className="h-4 w-4 text-sky-300" />
            <span className="text-xs sm:text-sm font-bold">Level: {config.label}</span>
          </div>

          <div className="hidden md:flex rounded-xl bg-amber-950/60 border border-amber-300/30 px-3 py-1 items-center gap-1.5">
            <span className="text-xs font-bold">Soal:</span>
            <span className="font-mono-num text-sm font-bold text-emerald-300">
              {hud.coralsCleared}/{config.questionCount}
            </span>
          </div>
        </div>

        {/* Pirate Speed Meter + Controls */}
        <div className="flex items-center gap-2.5 ml-auto">
          <div className="flex flex-col min-w-[140px] sm:min-w-[190px]">
            <div className="flex items-center justify-between text-[11px] font-bold text-amber-100">
              <span>Kecepatan Bajak Laut</span>
              <span className="font-mono-num">{hud.pirateSpeed} m/s</span>
            </div>
            <div className="mt-0.5 h-3 w-full rounded-full bg-slate-900 border border-amber-200/40 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 via-orange-500 to-red-600 transition-all duration-150"
                style={{ width: `${pirateSpeedPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600 hover:bg-sky-500 border-2 border-sky-950 text-white cursor-pointer"
            aria-label={paused ? 'Lanjutkan Game' : 'Jeda Game'}
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleSoundModal}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 hover:bg-amber-300 border-2 border-amber-950 text-amber-950 cursor-pointer"
            aria-label="Pengaturan Suara"
          >
            {musicEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* MAIN GAMEPLAY STAGE: Left Ocean Canvas + Right Question/STEM Panel */}
      <div className="relative flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 p-2.5 sm:p-3.5 max-w-[1600px] w-full mx-auto items-stretch">
        {/* LEFT: 3D Cartoon Ocean Arena */}
        <div className="lg:col-span-8 relative rounded-3xl overflow-hidden border-4 border-amber-900 shadow-2xl bg-sky-500 flex flex-col min-h-[380px] sm:min-h-[470px]">
          <canvas
            ref={canvasRef}
            width={960}
            height={580}
            onClick={handleCanvasClick}
            className="w-full h-full object-cover cursor-pointer flex-1"
          />

          {/* Top-left floating STEM telemetry strip inside canvas */}
          <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
            <div className="rounded-2xl bg-slate-950/70 backdrop-blur-xs px-3 py-1.5 text-white text-xs font-semibold flex items-center gap-3 border border-white/20">
              <span className="flex items-center gap-1">
                <Gauge className="h-3.5 w-3.5 text-cyan-300" />
                Nelayan: <strong className="font-mono-num text-cyan-300">{hud.playerSpeed} m/s</strong>
              </span>
              <span>·</span>
              <span className={dangerClose ? 'text-rose-300 font-bold' : ''}>
                Jarak Aman: <strong className="font-mono-num">{hud.gapMeters} m</strong>
              </span>
              <span>·</span>
              <span>
                Progres: <strong className="font-mono-num text-amber-300">{hud.progressPct}%</strong>
              </span>
            </div>

            {dangerClose && (
              <div className="rounded-xl bg-red-600/95 px-3 py-1 text-xs font-bold text-white flex items-center gap-1.5 shadow-lg animate-pulse">
                <ShieldAlert className="h-4 w-4" />
                Bajak Laut Sangat Dekat!
              </div>
            )}
          </div>

          {/* Floating Event Feedback Toast */}
          {floatingBanner && (
            <div className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 z-10 w-[90%] max-w-md">
              <div className="parchment-panel rounded-2xl px-4 py-2 text-center text-xs sm:text-sm font-bold text-amber-950 shadow-xl">
                {floatingBanner}
              </div>
            </div>
          )}

          {/* Bottom Controls Overlay matching Storyboard ("Arahkan kapal nelayan!") */}
          <div className="absolute bottom-3 inset-x-3 flex items-end justify-between gap-2 pointer-events-none">
            {/* Speed Up / Down */}
            <div className="pointer-events-auto flex flex-col gap-1.5">
              <button
                type="button"
                onMouseDown={() => { keysRef.current.up = true; }}
                onMouseUp={() => { keysRef.current.up = false; }}
                onMouseLeave={() => { keysRef.current.up = false; }}
                onTouchStart={(e) => { e.preventDefault(); keysRef.current.up = true; }}
                onTouchEnd={() => { keysRef.current.up = false; }}
                className="btn-cartoon-green flex h-11 w-11 items-center justify-center rounded-2xl text-white cursor-pointer"
                aria-label="Percepat Kapal"
                title="Percepat (Panah Atas)"
              >
                <ArrowUp className="h-6 w-6" />
              </button>
              <button
                type="button"
                onMouseDown={() => { keysRef.current.down = true; }}
                onMouseUp={() => { keysRef.current.down = false; }}
                onMouseLeave={() => { keysRef.current.down = false; }}
                onTouchStart={(e) => { e.preventDefault(); keysRef.current.down = true; }}
                onTouchEnd={() => { keysRef.current.down = false; }}
                className="btn-cartoon-blue flex h-11 w-11 items-center justify-center rounded-2xl text-white cursor-pointer"
                aria-label="Kurangi Kecepatan"
                title="Kurangi Kecepatan (Panah Bawah)"
              >
                <ArrowDown className="h-6 w-6" />
              </button>
            </div>

            {/* Center Left/Right Steering Arrows */}
            <div className="pointer-events-auto flex flex-col items-center">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onMouseDown={() => {
                    keysRef.current.left = true;
                    simRef.current.autoSteerTargetX = null;
                  }}
                  onMouseUp={() => { keysRef.current.left = false; }}
                  onMouseLeave={() => { keysRef.current.left = false; }}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    keysRef.current.left = true;
                    simRef.current.autoSteerTargetX = null;
                  }}
                  onTouchEnd={() => { keysRef.current.left = false; }}
                  className="btn-cartoon-gold flex h-13 w-16 items-center justify-center rounded-2xl text-amber-950 cursor-pointer"
                  aria-label="Belok Kiri"
                  title="Belok Kiri (Panah Kiri)"
                >
                  <ArrowLeft className="h-7 w-7 stroke-[2.8]" />
                </button>
                <button
                  type="button"
                  onMouseDown={() => {
                    keysRef.current.right = true;
                    simRef.current.autoSteerTargetX = null;
                  }}
                  onMouseUp={() => { keysRef.current.right = false; }}
                  onMouseLeave={() => { keysRef.current.right = false; }}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    keysRef.current.right = true;
                    simRef.current.autoSteerTargetX = null;
                  }}
                  onTouchEnd={() => { keysRef.current.right = false; }}
                  className="btn-cartoon-gold flex h-13 w-16 items-center justify-center rounded-2xl text-amber-950 cursor-pointer"
                  aria-label="Belok Kanan"
                  title="Belok Kanan (Panah Kanan)"
                >
                  <ArrowRight className="h-7 w-7 stroke-[2.8]" />
                </button>
              </div>
              <span className="mt-1 rounded-lg bg-slate-950/65 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                Arahkan kapal nelayan!
              </span>
            </div>

            <div className="w-11 hidden sm:block" />
          </div>

          {/* Pause Overlay */}
          {paused && !encounter && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4">
              <div className="parchment-panel rounded-3xl p-6 text-center max-w-sm w-full space-y-4">
                <h3 className="font-display text-2xl font-bold text-amber-950">Permainan Dijeda</h3>
                <p className="text-sm text-slate-700">
                  Atur napasmu dan siapkan strategi navigasi berikutnya!
                </p>
                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaused(false)}
                    className="btn-cartoon-green rounded-2xl py-2.5 font-display text-lg font-bold text-white cursor-pointer"
                  >
                    Lanjutkan Pelayaran
                  </button>
                  <button
                    type="button"
                    onClick={onExitToDashboard}
                    className="btn-cartoon-red rounded-2xl py-2.5 font-display text-base font-bold text-white cursor-pointer"
                  >
                    Kembali ke Pilih Level
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Docked Question Panel & STEM Navigation Console */}
        <aside className="lg:col-span-4 parchment-panel rounded-3xl p-4 sm:p-5 flex flex-col justify-between">
          {encounter && encounter.actor === 'player' ? (
            <div className="flex flex-col h-full justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-amber-900 pb-2 border-b border-amber-800/20">
                  <span>{encounter.question.topic}</span>
                  <span className="text-sky-800">{encounter.question.stemTag}</span>
                </div>

                <h3 className="font-display text-lg font-bold text-amber-950 mt-2.5 leading-snug">
                  {encounter.question.prompt}
                </h3>

                <div className="mt-3 space-y-2">
                  {(['A', 'B', 'C', 'D'] as const).map((opt) => {
                    const isSelected = encounter.selectedOption === opt;
                    const isRightAnswer = encounter.question.correctAnswer === opt;
                    const answered = encounter.selectedOption !== null;

                    let cardStyle =
                      'bg-white/90 border-amber-800/30 hover:border-sky-600 hover:bg-sky-50 text-slate-900';
                    if (answered) {
                      if (isRightAnswer) {
                        cardStyle = 'bg-emerald-100 border-emerald-700 text-emerald-950 font-bold';
                      } else if (isSelected) {
                        cardStyle = 'bg-rose-100 border-rose-700 text-rose-950';
                      } else {
                        cardStyle = 'bg-white/50 border-slate-300 text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={answered}
                        onClick={() => handleSelectPlayerOption(opt)}
                        className={`w-full text-left rounded-2xl border-2 px-3.5 py-2.5 text-sm transition-colors flex items-start gap-2.5 cursor-pointer disabled:cursor-default ${cardStyle}`}
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-white font-display font-bold text-xs">
                          {opt}
                        </span>
                        <span className="leading-snug">{encounter.question.options[opt]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {encounter.selectedOption !== null && (
                <div className="space-y-2.5 pt-2">
                  <div
                    className={`rounded-2xl border-2 p-3 text-xs sm:text-sm ${
                      encounter.isCorrect
                        ? 'bg-emerald-100 border-emerald-700 text-emerald-950'
                        : 'bg-rose-100 border-rose-700 text-rose-950'
                    }`}
                  >
                    <div className="font-display font-bold text-sm mb-1">
                      {encounter.isCorrect
                        ? 'HEBAT! JAWABAN BENAR!'
                        : 'BELUM TEPAT! COBA PELAJARI KEMBALI.'}
                    </div>
                    <p>{encounter.question.explanation}</p>
                  </div>

                  <button
                    type="button"
                    onClick={handleResumeAfterPlayerQuestion}
                    className="btn-cartoon-gold w-full rounded-2xl py-2.5 font-display text-lg font-bold text-amber-950 cursor-pointer"
                  >
                    Lanjutkan Berlayar!
                  </button>
                </div>
              )}
            </div>
          ) : encounter && encounter.actor === 'pirate' ? (
            <div className="flex flex-col h-full justify-between space-y-3">
              <div>
                <div className="rounded-2xl bg-rose-700 text-white px-3.5 py-2 font-display font-bold text-base flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5" />
                  <span>Kapal Bajak Laut Menabrak Karang!</span>
                </div>
                <p className="text-xs font-semibold text-amber-900 mt-2">
                  Bajak laut berhenti sejenak dan mencoba menjawab tantangan edukasi:
                </p>

                <div className="mt-2.5 rounded-2xl bg-white/85 border-2 border-amber-800/20 p-3.5">
                  <p className="font-bold text-sm text-slate-900 mb-2">{encounter.question.prompt}</p>
                  <div className="space-y-1 text-xs text-slate-700">
                    {(['A', 'B', 'C', 'D'] as const).map((opt) => (
                      <div
                        key={opt}
                        className={`rounded-lg px-2.5 py-1 ${
                          encounter.phase === 'resolved' && opt === encounter.question.correctAnswer
                            ? 'bg-emerald-200 font-bold text-emerald-950'
                            : encounter.phase === 'resolved' && opt === encounter.pirateChoice
                              ? 'bg-rose-200 text-rose-950'
                              : ''
                        }`}
                      >
                        {opt}. {encounter.question.options[opt]}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {encounter.phase === 'thinking' ? (
                <div className="rounded-2xl bg-amber-200/80 border-2 border-amber-700/30 p-3 text-center text-sm font-bold text-amber-950 animate-pulse">
                  Kapal bajak laut sedang berpikir...
                </div>
              ) : (
                <div className="space-y-2">
                  <div
                    className={`rounded-2xl border-2 p-3 text-xs sm:text-sm ${
                      encounter.pirateCorrect
                        ? 'bg-rose-100 border-rose-700 text-rose-950'
                        : 'bg-emerald-100 border-emerald-700 text-emerald-950'
                    }`}
                  >
                    <div className="font-display font-bold mb-1">
                      {encounter.pirateCorrect
                        ? 'Bajak Laut Benar! Kecepatan Bajak Laut Meningkat!'
                        : 'Bajak Laut Salah! Kapal Bajak Laut Melambat!'}
                    </div>
                    <p>{encounter.question.explanation}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEncounter(null)}
                    className="btn-cartoon-blue w-full rounded-2xl py-2 font-display text-base font-bold text-white cursor-pointer"
                  >
                    Lanjutkan
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* STEM NAVIGATION CONSOLE WHEN CRUISING */
            <div className="flex flex-col h-full justify-between space-y-3">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b-2 border-amber-800/20 pb-2">
                  <h3 className="font-display text-lg font-bold text-amber-950 flex items-center gap-2">
                    <Compass className="h-5 w-5 text-sky-700" />
                    Kompas & Navigasi STEM
                  </h3>
                  <span className="font-mono-num text-xs font-bold text-sky-800">
                    {hud.progressPct}% Rute
                  </span>
                </div>

                {/* Progress Bar toward Finish */}
                <div className="rounded-2xl bg-white/80 border border-amber-800/20 p-3">
                  <div className="flex justify-between text-xs font-bold text-amber-950 mb-1">
                    <span>Progres Menuju Garis Finish</span>
                    <span className="font-mono-num">{hud.progressPct}%</span>
                  </div>
                  <div className="h-3.5 w-full rounded-full bg-sky-100 border border-sky-800/30 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-200"
                      style={{ width: `${hud.progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Science & Technology Live Sensors */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl bg-white/80 border border-amber-800/20 p-3">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-sky-900">
                      <Wind className="h-4 w-4 text-sky-600" />
                      Sains: Angin Muson
                    </div>
                    <div className="font-mono-num text-base font-bold text-slate-900 mt-1">
                      {hud.windAngleDeg}° · {hud.windKnots} kt
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5">{hud.currentStatus}</div>
                  </div>

                  <div className="rounded-2xl bg-white/80 border border-amber-800/20 p-3">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                      <Radar className="h-4 w-4 text-amber-600" />
                      Sonar Karang (?)
                    </div>
                    <div className="text-xs font-bold text-slate-900 mt-1 leading-snug">
                      {hud.nearestCoralHint}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-amber-100/90 border border-amber-800/25 p-3 text-xs text-amber-950 leading-relaxed">
                  <div className="font-bold flex items-center gap-1.5 mb-1">
                    <Sparkles className="h-4 w-4 text-amber-600" />
                    Strategi Pelayaran (Engineering):
                  </div>
                  Pilih atau klik bongkahan karang bertanda <strong>?</strong> untuk menjawab pertanyaan IPS & STEM. Jawaban benar memberi <strong>Speed Boost</strong>, sedangkan arus laut pirus mendorong kapal lebih cepat!
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setPaused(true);
                    onOpenStemModal();
                  }}
                  className="btn-cartoon-blue w-full flex items-center justify-center gap-2 rounded-2xl py-2.5 px-3 font-display text-sm font-bold text-white cursor-pointer"
                >
                  <HelpCircle className="h-4 w-4" />
                  <span>Peta Jalur Migrasi & Teknologi Kapal</span>
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

// ================= 2.5D PERSPECTIVE CANVAS RENDERING HELPERS =================

function projectWorldToScreen(
  worldX: number,
  dzAhead: number,
  width: number,
  height: number
): { sx: number; sy: number; scale: number } {
  // dzAhead: 0 = player boat plane (~64% down screen), +220 = distant horizon (~26% down)
  // negative dzAhead (pirate behind): up to -110 -> bottom (~92% down)
  const horizonY = height * 0.25;
  const playerY = height * 0.64;

  if (dzAhead >= 0) {
    const t = Math.min(1, dzAhead / 220);
    const persp = 1 - t * 0.66;
    const sy = playerY - (playerY - horizonY) * Math.pow(t, 0.85);
    const laneHalfW = width * 0.37 * persp;
    const sx = width * 0.5 + worldX * laneHalfW;
    return { sx, sy, scale: persp };
  } else {
    const tBack = Math.min(1.25, -dzAhead / 115);
    const sy = playerY + (height * 0.28) * tBack;
    const persp = 1 + tBack * 0.16;
    const laneHalfW = width * 0.37 * persp;
    const sx = width * 0.5 + worldX * laneHalfW;
    return { sx, sy, scale: persp };
  }
}

function drawOceanScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  s: {
    playerX: number;
    playerZ: number;
    playerSteerTilt: number;
    playerBoostTimer: number;
    playerSlowTimer: number;
    pirateX: number;
    pirateZ: number;
    pirateBoostTimer: number;
    pirateSlowTimer: number;
    wavePhase: number;
    windAngleDeg: number;
    corals: CoralEntity[];
    obstacles: ObstacleEntity[];
    currents: CurrentZone[];
    particles: Particle[];
  },
  config: { trackDistanceMeters: number }
) {
  // 1. Sky Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.26);
  skyGrad.addColorStop(0, '#38BDF8');
  skyGrad.addColorStop(1, '#BAE6FD');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h * 0.27);

  // Clouds
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  drawCloud(ctx, w * 0.18 + Math.sin(s.wavePhase * 0.1) * 12, h * 0.08, 1.0);
  drawCloud(ctx, w * 0.72 - Math.sin(s.wavePhase * 0.08) * 10, h * 0.1, 0.9);

  // Distant Tropical Islands + Lighthouse on Horizon
  drawHorizonIslands(ctx, w, h);

  // 2. Ocean Surface Gradient
  const seaGrad = ctx.createLinearGradient(0, h * 0.25, 0, h);
  seaGrad.addColorStop(0, '#0EA5E9');
  seaGrad.addColorStop(0.5, '#0284C7');
  seaGrad.addColorStop(1, '#075985');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, h * 0.25, w, h * 0.75);

  // Perspective Sea Lane Boundaries (greenish coastal fringes)
  ctx.fillStyle = '#0369A1';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.25);
  ctx.lineTo(w * 0.35, h * 0.25);
  ctx.lineTo(w * 0.06, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(w, h * 0.25);
  ctx.lineTo(w * 0.65, h * 0.25);
  ctx.lineTo(w * 0.94, h);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Animated Scrolling Wave Stripes (gives vivid sense of forward speed)
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.26)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const zBand = ((i * 32 - (s.playerZ % 32) + 256) % 256) - 40;
    const leftP = projectWorldToScreen(-0.9, zBand, w, h);
    const rightP = projectWorldToScreen(0.9, zBand, w, h);
    ctx.beginPath();
    ctx.moveTo(leftP.sx, leftP.sy);
    ctx.quadraticCurveTo(
      (leftP.sx + rightP.sx) / 2,
      leftP.sy + Math.sin(s.wavePhase + i) * 5,
      rightP.sx,
      rightP.sy
    );
    ctx.stroke();
  }

  // Wind Streaks (Science visual cue)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 2;
  const windRad = (s.windAngleDeg * Math.PI) / 180;
  for (let i = 0; i < 5; i++) {
    const wx = ((w * 0.2 * i + s.wavePhase * 35) % w);
    const wy = h * (0.3 + i * 0.12);
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + Math.cos(windRad) * 32, wy + Math.sin(windRad) * 14);
    ctx.stroke();
  }

  // 3. Ocean Current Zones (Arus Laut)
  for (const cur of s.currents) {
    const dzStart = cur.zStart - s.playerZ;
    const dzEnd = cur.zEnd - s.playerZ;
    if (dzEnd < -60 || dzStart > 220) continue;

    const zA = Math.max(-50, dzStart);
    const zB = Math.min(210, dzEnd);
    const p1 = projectWorldToScreen(cur.xCenter - cur.halfWidth, zA, w, h);
    const p2 = projectWorldToScreen(cur.xCenter + cur.halfWidth, zA, w, h);
    const p3 = projectWorldToScreen(cur.xCenter + cur.halfWidth, zB, w, h);
    const p4 = projectWorldToScreen(cur.xCenter - cur.halfWidth, zB, w, h);

    ctx.fillStyle = cur.speedDelta > 0 ? 'rgba(52, 211, 153, 0.24)' : 'rgba(251, 113, 133, 0.24)';
    ctx.beginPath();
    ctx.moveTo(p1.sx, p1.sy);
    ctx.lineTo(p2.sx, p2.sy);
    ctx.lineTo(p3.sx, p3.sy);
    ctx.lineTo(p4.sx, p4.sy);
    ctx.closePath();
    ctx.fill();

    const mid = projectWorldToScreen(cur.xCenter, (zA + zB) / 2, w, h);
    ctx.fillStyle = cur.speedDelta > 0 ? '#A7F3D0' : '#FECDD3';
    ctx.font = `700 ${Math.max(10, Math.round(13 * mid.scale))}px Fredoka, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(cur.speedDelta > 0 ? '▲ ARUS DORONG' : '▼ ARUS LAWAN', mid.sx, mid.sy);
  }

  // 4. Finish Line Banner (when approaching)
  const finishDz = config.trackDistanceMeters - s.playerZ;
  if (finishDz < 230 && finishDz > -30) {
    const leftF = projectWorldToScreen(-0.85, finishDz, w, h);
    const rightF = projectWorldToScreen(0.85, finishDz, w, h);
    const sqCount = 14;
    const stepX = (rightF.sx - leftF.sx) / sqCount;
    const sqH = Math.max(6, 14 * leftF.scale);

    for (let i = 0; i < sqCount; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#0F172A';
      ctx.fillRect(leftF.sx + i * stepX, leftF.sy - sqH, stepX, sqH);
    }
    ctx.fillStyle = '#FDE047';
    ctx.font = `700 ${Math.max(12, Math.round(18 * leftF.scale))}px Fredoka, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('🏁 GARIS FINISH NUSANTARA 🏁', (leftF.sx + rightF.sx) / 2, leftF.sy - sqH - 8);
  }

  // 5. Sea Obstacles (Reefs & Whirlpools)
  for (const obs of s.obstacles) {
    const dz = obs.z - s.playerZ;
    if (dz < -40 || dz > 220) continue;
    const pos = projectWorldToScreen(obs.x, dz, w, h);
    const r = obs.radius * pos.scale;

    if (obs.kind === 'whirlpool') {
      ctx.save();
      ctx.translate(pos.sx, pos.sy);
      ctx.rotate(s.wavePhase * 1.6);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.8)';
      ctx.lineWidth = 3 * pos.scale;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.85, 0, Math.PI * 1.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.45, Math.PI * 0.5, Math.PI * 1.9);
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(pos.sx, pos.sy, r, r * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // 6. Question Coral Rocks (?)
  for (const coral of s.corals) {
    const dz = coral.z - s.playerZ;
    if (dz < -50 || dz > 220) continue;
    const pos = projectWorldToScreen(coral.x, dz, w, h);
    const r = coral.radius * pos.scale;

    if (coral.usedByPlayer) {
      // Cleared subtle rock
      ctx.fillStyle = 'rgba(100, 116, 139, 0.55)';
      ctx.beginPath();
      ctx.ellipse(pos.sx, pos.sy, r * 0.8, r * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }

    // Golden Glow Ring
    const pulse = 1 + Math.sin(s.wavePhase * 2) * 0.12;
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
    ctx.lineWidth = 4 * pos.scale;
    ctx.beginPath();
    ctx.ellipse(pos.sx, pos.sy + r * 0.2, r * 1.25 * pulse, r * 0.55 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 3D Coral Rock Body
    ctx.fillStyle = '#64748B';
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3 * pos.scale;
    ctx.beginPath();
    ctx.moveTo(pos.sx - r, pos.sy + r * 0.35);
    ctx.quadraticCurveTo(pos.sx - r * 0.7, pos.sy - r * 0.65, pos.sx, pos.sy - r * 0.75);
    ctx.quadraticCurveTo(pos.sx + r * 0.8, pos.sy - r * 0.5, pos.sx + r, pos.sy + r * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Question Mark Circle
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2.5 * pos.scale;
    ctx.beginPath();
    ctx.arc(pos.sx, pos.sy - r * 0.25, r * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${Math.max(12, Math.round(r * 0.7))}px Fredoka, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', pos.sx, pos.sy - r * 0.22);
  }

  // 7. Particles (Water Spray & Boost Sparkles)
  for (const p of s.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x * w, p.y * h, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 8. Draw Fishing Boat (Player)
  const playerPos = projectWorldToScreen(s.playerX, 0, w, h);
  drawFishingBoatCanvas(
    ctx,
    playerPos.sx,
    playerPos.sy + Math.sin(s.wavePhase * 1.4) * 3,
    s.playerSteerTilt,
    s.playerBoostTimer > 0,
    s.playerSlowTimer > 0
  );

  // 9. Draw Pirate Ship (Chaser behind)
  const pirateDz = s.pirateZ - s.playerZ; // negative
  if (pirateDz > -135) {
    const piratePos = projectWorldToScreen(s.pirateX, pirateDz, w, h);
    drawPirateShipCanvas(
      ctx,
      piratePos.sx,
      piratePos.sy + Math.cos(s.wavePhase * 1.2) * 3,
      piratePos.scale,
      s.pirateBoostTimer > 0,
      s.pirateSlowTimer > 0
    );
  }
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.arc(x, y, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 22 * s, y - 6 * s, 26 * s, 0, Math.PI * 2);
  ctx.arc(x + 48 * s, y, 20 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawHorizonIslands(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const baseY = h * 0.26;
  // Left Island + Lighthouse
  ctx.fillStyle = '#FDE68A';
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  ctx.quadraticCurveTo(w * 0.14, baseY - 26, w * 0.28, baseY);
  ctx.fill();
  ctx.fillStyle = '#22C55E';
  ctx.beginPath();
  ctx.moveTo(0, baseY - 6);
  ctx.quadraticCurveTo(w * 0.1, baseY - 30, w * 0.21, baseY - 5);
  ctx.fill();

  // Lighthouse
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(w * 0.09, baseY - 62, 14, 44);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(w * 0.09, baseY - 52, 14, 10);
  ctx.fillRect(w * 0.09, baseY - 32, 14, 10);
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(w * 0.09 + 7, baseY - 65, 8, 0, Math.PI * 2);
  ctx.fill();

  // Right Island
  ctx.fillStyle = '#FDE68A';
  ctx.beginPath();
  ctx.moveTo(w * 0.74, baseY);
  ctx.quadraticCurveTo(w * 0.88, baseY - 28, w, baseY);
  ctx.fill();
  ctx.fillStyle = '#16A34A';
  ctx.beginPath();
  ctx.moveTo(w * 0.8, baseY - 4);
  ctx.quadraticCurveTo(w * 0.92, baseY - 34, w, baseY - 6);
  ctx.fill();
}

function drawFishingBoatCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tilt: number,
  isBoost: boolean,
  isSlow: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt * 0.25);

  // Boost aura
  if (isBoost) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 54, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wake foam
  ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.beginPath();
  ctx.ellipse(0, 26, 40, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hull
  ctx.fillStyle = isSlow ? '#64748B' : '#0284C7';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.quadraticCurveTo(36, -10, 30, 24);
  ctx.lineTo(-30, 24);
  ctx.quadraticCurveTo(-36, -10, 0, -42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red deck trim
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.roundRect(-22, -10, 44, 26, 8);
  ctx.fill();

  // White cabin
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = '#1E3A8A';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-16, -24, 32, 22, 6);
  ctx.fill();
  ctx.stroke();

  // Windshield
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(-11, -20, 22, 9);

  // Boy's Straw Hat visible on stern
  ctx.fillStyle = '#FDE047';
  ctx.strokeStyle = '#854D0E';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 6, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.arc(0, 6, 5.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawPirateShipCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  isBoost: boolean,
  isSlow: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (isBoost) {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 10, 56, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wake
  ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
  ctx.beginPath();
  ctx.ellipse(0, 22, 42, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wooden Hull
  ctx.fillStyle = isSlow ? '#57534E' : '#78350F';
  ctx.strokeStyle = '#2E1002';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.quadraticCurveTo(38, -8, 30, 22);
  ctx.lineTo(-30, 22);
  ctx.quadraticCurveTo(-38, -8, 0, -44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark Pirate Sail
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-28, -32, 56, 26, 8);
  ctx.fill();
  ctx.stroke();

  // Skull Emblem on Sail
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.arc(0, -20, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(-2.5, -21, 1.5, 0, Math.PI * 2);
  ctx.arc(2.5, -21, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
