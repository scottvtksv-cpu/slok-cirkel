import React from 'react';
import { Check, Lock, Map, Maximize2, Minimize2, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { FloatingPopup, GameSnapshot } from '../game/types';
import { PropBadgeIcon } from './PropBadgeIcon';

interface Props {
  snapshot: GameSnapshot;
  popups: FloatingPopup[];
  muted: boolean;
  isFullscreen: boolean;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onRestart: () => void;
  onOpenLevels: () => void;
}

export const GameHUD: React.FC<Props> = ({
  snapshot,
  popups,
  muted,
  isFullscreen,
  onToggleMute,
  onToggleFullscreen,
  onRestart,
  onOpenLevels,
}) => {
  return (
    <div className="hud-layer">
      {/* Top Bar — ultra compact so the 3D arena fills the screen */}
      <div className="hud-top">
        <div className="hud-cluster hud-left">
          <button className="glass-btn level-pill" onClick={onOpenLevels} title="Kies level">
            <Map size={14} />
            <span className="level-badge-num">Lv {snapshot.levelId}</span>
            <span className="score-inline">{snapshot.score.toLocaleString('nl-NL')}</span>
            {snapshot.combo >= 3 && <span className="combo-inline">{snapshot.combo}×</span>}
          </button>
        </div>

        {/* Center: Compact Target Checklist */}
        <div className="hud-targets" aria-label="Doel-voorwerpen">
          {snapshot.targets.map((t) => {
            const done = t.collected >= t.required;
            return (
              <div
                key={t.kind}
                className={`target-chip ${done ? 'is-done' : t.canFitNow ? 'is-ready' : 'is-locked'}`}
                title={
                  done
                    ? `${t.label} voltooid`
                    : t.canFitNow
                      ? `${t.label} past nu in je cirkel!`
                      : `${t.label} is nog te groot — groei eerst je cirkel`
                }
              >
                <div className="target-icon-wrap">
                  <PropBadgeIcon kind={t.kind} color={t.accentColor} size={24} />
                  {done && (
                    <span className="target-status-dot dot-done">
                      <Check size={10} strokeWidth={3} />
                    </span>
                  )}
                  {!done && !t.canFitNow && (
                    <span className="target-status-dot dot-locked">
                      <Lock size={9} strokeWidth={2.5} />
                    </span>
                  )}
                </div>
                <span className="target-count">
                  {t.collected}/{t.required}
                </span>
              </div>
            );
          })}
          {snapshot.bombsRemaining > 0 && (
            <div className="target-chip bomb-chip" title="Als een bom in de cirkel valt, begint het level opnieuw">
              <span className="bomb-chip-mark">BOM</span>
              <span className="target-count">{snapshot.bombsRemaining}</span>
            </div>
          )}
        </div>

        {/* Right: Minimal Size Pill + Fullscreen / Restart / Mute */}
        <div className="hud-cluster hud-right">
          <div className="glass-card size-pill" title={`Cirkel Maat ${snapshot.holeTier}`}>
            <span className="size-tier">M{snapshot.holeTier}</span>
            <div className="size-bar-track">
              <div
                className="size-bar-fill"
                style={{ width: `${Math.round(snapshot.tierProgress * 100)}%` }}
              />
            </div>
          </div>

          <div className="icon-btn-group">
            <button
              className="glass-btn icon-only"
              onClick={onToggleFullscreen}
              title={isFullscreen ? 'Volledig scherm sluiten' : 'Volledig scherm'}
              aria-label={isFullscreen ? 'Volledig scherm sluiten' : 'Volledig scherm openen'}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
            <button
              className="glass-btn icon-only"
              onClick={onRestart}
              title="Herstart level (R)"
              aria-label="Herstart level"
            >
              <RotateCcw size={16} />
            </button>
            <button
              className="glass-btn icon-only"
              onClick={onToggleMute}
              title={muted ? 'Geluid aan' : 'Geluid uit'}
              aria-label={muted ? 'Geluid aanzetten' : 'Geluid uitzetten'}
            >
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
          </div>
        </div>
      </div>

      {/* Off-screen Target Directional Arrows */}
      {snapshot.offscreenHints.map((hint) => (
        <div
          key={hint.id}
          className={`offscreen-hint ${hint.canFitNow ? 'hint-ready' : 'hint-locked'}`}
          style={{ left: `${hint.x}%`, top: `${hint.y}%` }}
        >
          <div className="hint-arrow" style={{ transform: `rotate(${hint.angle}deg)` }} />
          <div className="hint-icon">
            <PropBadgeIcon kind={hint.kind} color={hint.accentColor} size={20} />
          </div>
        </div>
      ))}

      {/* Floating Score / Size-Up Popups */}
      {popups.map((p) => (
        <div
          key={p.id}
          className={`floating-popup tone-${p.tone}`}
          style={{ left: `${p.x}%`, top: `${p.y}%` }}
        >
          <span className="popup-main">{p.text}</span>
          {p.subtext && <span className="popup-sub">{p.subtext}</span>}
        </div>
      ))}

      {/* Too-Big Feedback Banner */}
      {snapshot.tooBigMessage && (
        <div className="toobig-toast">
          {!snapshot.tooBigMessage.startsWith('Een bom') && <Lock size={15} />}
          <span>{snapshot.tooBigMessage}</span>
        </div>
      )}

      {/* Touch Floating Virtual Thumbstick */}
      {snapshot.joystick.active && (
        <div
          className="virtual-joystick-base"
          style={{
            left: snapshot.joystick.originX,
            top: snapshot.joystick.originY,
            width: snapshot.joystick.radius * 2,
            height: snapshot.joystick.radius * 2,
          }}
        >
          <div
            className="virtual-joystick-knob"
            style={{
              transform: `translate(${snapshot.joystick.knobX - snapshot.joystick.originX}px, ${snapshot.joystick.knobY - snapshot.joystick.originY}px)`,
            }}
          />
        </div>
      )}

      {/* Subtle control hint fades immediately on first touch/move */}
      {snapshot.status === 'playing' && !snapshot.hasMoved && (
        <div className="controls-hint">Raak aan naast de cirkel, hij volgt je vinger</div>
      )}
    </div>
  );
};
