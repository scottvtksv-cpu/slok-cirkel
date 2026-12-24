import React from 'react';
import { ArrowRight, Play, RotateCcw, Star, Trophy, X } from 'lucide-react';
import { LevelDef, LevelRecord } from '../game/types';
import { PropBadgeIcon } from './PropBadgeIcon';

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

interface TitleOverlayProps {
  level: LevelDef;
  onPlay: () => void;
  onOpenLevels: () => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({ level, onPlay, onOpenLevels }) => {
  return (
    <div className="modal-backdrop modal-backdrop-soft">
      <div className="title-card">
        <div className="title-emblem">
          <div className="emblem-hole" />
        </div>
        <h1 className="game-title">SlokCirkel</h1>
        <p className="game-subtitle">
          Beweeg je cirkel onder gestapelde torens door, scoor punten en groei steeds groter om alle
          doel-voorwerpen op te slokken.
        </p>

        <div className="howto-grid">
          <div className="howto-step">
            <span className="step-num">1</span>
            <div>
              <strong>Laat stapels vallen</strong>
              <span>Raak aan naast de cirkel, of gebruik de muis</span>
            </div>
          </div>
          <div className="howto-step">
            <span className="step-num">2</span>
            <div>
              <strong>Groei groter</strong>
              <span>Elk voorwerp maakt je cirkel breder</span>
            </div>
          </div>
          <div className="howto-step">
            <span className="step-num">3</span>
            <div>
              <strong>Voltooi alle doelen</strong>
              <span>Grote doelen passen pas na groei!</span>
            </div>
          </div>
        </div>

        <div className="title-actions">
          <button className="primary-btn" onClick={onPlay}>
            <Play size={19} fill="currentColor" />
            <span>Start Level {level.id}: {level.name}</span>
          </button>
          <button className="secondary-btn" onClick={onOpenLevels}>
            Alle 5 Levels bekijken
          </button>
        </div>
      </div>
    </div>
  );
};

interface LevelSelectModalProps {
  levels: LevelDef[];
  currentLevelId: number;
  records: Record<number, LevelRecord>;
  onSelect: (levelId: number) => void;
  onClose: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  levels,
  currentLevelId,
  records,
  onSelect,
  onClose,
}) => {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel level-select-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>Kies een Level</h2>
            <p className="modal-sub">Elk level heeft eigen gestapelde bouwwerken en grote einddoelen</p>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Sluiten">
            <X size={20} />
          </button>
        </div>

        <div className="level-grid">
          {levels.map((lvl) => {
            const rec = records[lvl.id];
            const isActive = lvl.id === currentLevelId;
            return (
              <button
                key={lvl.id}
                className={`level-card ${isActive ? 'is-active' : ''}`}
                onClick={() => onSelect(lvl.id)}
              >
                <div
                  className="level-card-swatch"
                  style={{
                    background: `linear-gradient(135deg, ${lvl.theme.floorPrimary}, ${lvl.theme.rimColor})`,
                  }}
                >
                  <span className="level-card-num">Level {lvl.id}</span>
                  <div className="level-card-stars">
                    {[1, 2, 3].map((i) => (
                      <Star
                        key={i}
                        size={14}
                        className={rec && rec.stars >= i ? 'star-filled' : 'star-empty'}
                        fill={rec && rec.stars >= i ? '#fbbf24' : 'none'}
                      />
                    ))}
                  </div>
                </div>

                <div className="level-card-body">
                  <h3>{lvl.name}</h3>
                  <p>{lvl.subtitle}</p>
                  <div className="level-card-targets">
                    {lvl.targets.map((t) => (
                      <span key={t.kind} className="mini-target-pill" title={t.label}>
                        <PropBadgeIcon kind={t.kind} color={t.accentColor} size={18} />
                        <span>×{t.required}</span>
                      </span>
                    ))}
                  </div>
                  {rec?.completed && (
                    <div className="level-card-best">
                      Beste: <strong>{rec.bestScore.toLocaleString('nl-NL')}</strong> pt · {formatTime(rec.bestTime)}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface LevelCompleteModalProps {
  level: LevelDef;
  hasNextLevel: boolean;
  score: number;
  elapsedSeconds: number;
  stars: number;
  swallowedCount: number;
  totalProps: number;
  onReplay: () => void;
  onNext: () => void;
  onOpenLevels: () => void;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({
  level,
  hasNextLevel,
  score,
  elapsedSeconds,
  stars,
  swallowedCount,
  totalProps,
  onReplay,
  onNext,
  onOpenLevels,
}) => {
  return (
    <div className="modal-backdrop">
      <div className="modal-panel win-panel">
        <div className="win-badge">
          <Trophy size={30} />
        </div>
        <h2 className="win-title">Level {level.id} Voltooid!</h2>
        <p className="win-sub">{level.name} — Alle doel-voorwerpen opgeslokt</p>

        <div className="win-stars">
          {[1, 2, 3].map((i) => (
            <Star
              key={i}
              size={38}
              className={`win-star ${stars >= i ? 'star-filled' : 'star-empty'}`}
              fill={stars >= i ? '#fbbf24' : 'none'}
            />
          ))}
        </div>

        <div className="win-stats">
          <div className="win-stat">
            <span className="micro-label">Score</span>
            <strong>{score.toLocaleString('nl-NL')}</strong>
          </div>
          <div className="win-stat">
            <span className="micro-label">Tijd</span>
            <strong>{formatTime(elapsedSeconds)}</strong>
          </div>
          <div className="win-stat">
            <span className="micro-label">Opgeslokt</span>
            <strong>
              {swallowedCount}/{totalProps}
            </strong>
          </div>
        </div>

        <div className="win-actions">
          {hasNextLevel ? (
            <button className="primary-btn" onClick={onNext}>
              <span>Volgende Level</span>
              <ArrowRight size={19} />
            </button>
          ) : (
            <button className="primary-btn" onClick={onOpenLevels}>
              <span>Alle Levels Voltooid! Kies Level</span>
            </button>
          )}
          <div className="win-secondary-row">
            <button className="secondary-btn" onClick={onReplay}>
              <RotateCcw size={16} />
              <span>Opnieuw spelen</span>
            </button>
            <button className="secondary-btn" onClick={onOpenLevels}>
              <span>Level kiezen</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
