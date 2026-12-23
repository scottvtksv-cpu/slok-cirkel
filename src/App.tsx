import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LEVELS } from './game/levels';
import { HoleGameEngine } from './game/HoleGameEngine';
import { FloatingPopup, GameSnapshot, LevelRecord } from './game/types';
import { soundEngine } from './game/sound';
import { GameHUD } from './components/GameHUD';
import { LevelCompleteModal, LevelSelectModal } from './components/Modals';

const STORAGE_KEY = 'slokcirkel_records_v1';

function loadRecords(): Record<number, LevelRecord> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<number, LevelRecord>;
  } catch {
    return {};
  }
}

function saveRecords(records: Record<number, LevelRecord>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

export const App: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<HoleGameEngine | null>(null);

  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showLevelSelect, setShowLevelSelect] = useState(false);
  const [records, setRecords] = useState<Record<number, LevelRecord>>(() => loadRecords());

  const currentLevel = LEVELS[currentLevelIdx];

  const handlePopup = useCallback((popup: FloatingPopup) => {
    setPopups((prev) => [...prev.slice(-10), popup]);
    window.setTimeout(() => {
      setPopups((prev) => prev.filter((item) => item.id !== popup.id));
    }, 950);
  }, []);

  const handleLevelComplete = useCallback(
    (stats: { levelId: number; score: number; elapsedSeconds: number; stars: number }) => {
      setRecords((prev) => {
        const existing = prev[stats.levelId];
        const next: Record<number, LevelRecord> = {
          ...prev,
          [stats.levelId]: {
            completed: true,
            bestScore: existing ? Math.max(existing.bestScore, stats.score) : stats.score,
            bestTime: existing
              ? Math.min(existing.bestTime, stats.elapsedSeconds)
              : stats.elapsedSeconds,
            stars: existing ? Math.max(existing.stars, stats.stars) : stats.stars,
          },
        };
        saveRecords(next);
        return next;
      });
    },
    []
  );

  useEffect(() => {
    if (!containerRef.current) return;
    const engine = new HoleGameEngine(containerRef.current, {
      onSnapshot: setSnapshot,
      onPopup: handlePopup,
      onLevelComplete: handleLevelComplete,
    });
    engineRef.current = engine;
    engine.loadLevel(LEVELS[0], true);

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [handlePopup, handleLevelComplete]);

  const handleRestart = () => {
    setPopups([]);
    engineRef.current?.restartLevel();
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleSelectLevel = (levelId: number) => {
    const idx = LEVELS.findIndex((l) => l.id === levelId);
    if (idx === -1) return;
    setCurrentLevelIdx(idx);
    setShowLevelSelect(false);
    setPopups([]);
    engineRef.current?.loadLevel(LEVELS[idx], true);
  };

  const handleNextLevel = () => {
    const nextIdx = currentLevelIdx + 1;
    if (nextIdx < LEVELS.length) {
      setCurrentLevelIdx(nextIdx);
      setPopups([]);
      engineRef.current?.loadLevel(LEVELS[nextIdx], true);
    }
  };

  return (
    <div className="game-shell">
      <div ref={containerRef} className="canvas-stage" />

      {snapshot && (
        <GameHUD
          snapshot={snapshot}
          popups={popups}
          muted={muted}
          isFullscreen={isFullscreen}
          onToggleMute={handleToggleMute}
          onToggleFullscreen={handleToggleFullscreen}
          onRestart={handleRestart}
          onOpenLevels={() => setShowLevelSelect(true)}
        />
      )}

      {snapshot && snapshot.status === 'won' && !showLevelSelect && (
        <LevelCompleteModal
          level={currentLevel}
          hasNextLevel={currentLevelIdx < LEVELS.length - 1}
          score={snapshot.score}
          elapsedSeconds={snapshot.elapsedSeconds}
          stars={snapshot.starsEarned}
          swallowedCount={snapshot.swallowedCount}
          totalProps={snapshot.totalProps}
          onReplay={handleRestart}
          onNext={handleNextLevel}
          onOpenLevels={() => setShowLevelSelect(true)}
        />
      )}

      {showLevelSelect && (
        <LevelSelectModal
          levels={LEVELS}
          currentLevelId={currentLevel.id}
          records={records}
          onSelect={handleSelectLevel}
          onClose={() => setShowLevelSelect(false)}
        />
      )}
    </div>
  );
};

export default App;
