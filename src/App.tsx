import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  BOARD_SIZE,
  type Board,
  type FloatingText,
  type Particle,
  type PersistentProfile,
  type Piece,
  type UndoSnapshot,
} from './game/types';
import {
  applyBombAt,
  applyReviveBoard,
  canPlacePiece,
  cloneBoard,
  createEmptyBoard,
  getPreviewClears,
  hasAnyValidMove,
  placePieceAndClear,
} from './game/engine';
import { spawnTray } from './game/pieces';
import { sound } from './game/sound';
import {
  DAILY_REWARD_COINS,
  getTodayDateKey,
  loadProfile,
  saveProfile,
} from './game/storage';
import { haptics } from './services/haptics';
import { adMobService, type SimulatedAdRequest } from './services/admob';
import { iapService } from './services/iap';
import { TRANSLATIONS, type TranslationKey } from './config/i18n';
import { getThemeById, type ThemeId } from './config/themes';
import { BOOSTER_COIN_COST, type IapProductId } from './config/monetization';

import { HeaderBar } from './components/HeaderBar';
import { GameBoard } from './components/GameBoard';
import { PieceTray } from './components/PieceTray';
import { BoosterBar } from './components/BoosterBar';
import { ShopModal } from './components/ShopModal';
import { ThemesModal } from './components/ThemesModal';
import { DailyRewardModal } from './components/DailyRewardModal';
import { GameOverModal } from './components/GameOverModal';
import { SettingsModal } from './components/SettingsModal';
import { AdSimulatorOverlay } from './components/AdSimulatorOverlay';

interface DragState {
  trayIndex: number;
  piece: Piece;
  clientX: number;
  clientY: number;
  liftY: number;
  cellSize: number;
  boardRow: number | null;
  boardCol: number | null;
  valid: boolean;
}

export default function App() {
  const [profile, setProfile] = useState<PersistentProfile>(() => loadProfile());
  const [board, setBoard] = useState<Board>(() => createEmptyBoard());
  const [tray, setTray] = useState<(Piece | null)[]>(() => spawnTray(createEmptyBoard(), 0));
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [undoStack, setUndoStack] = useState<UndoSnapshot[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [revivedThisRun, setRevivedThisRun] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const [bombMode, setBombMode] = useState(false);
  const [bombHover, setBombHover] = useState<{ row: number; col: number } | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);

  const [recentCells, setRecentCells] = useState<Set<string>>(new Set());
  const [particles, setParticles] = useState<Particle[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [shaking, setShaking] = useState(false);

  const [activeModal, setActiveModal] = useState<
    null | 'shop' | 'themes' | 'daily' | 'settings'
  >(null);
  const [toast, setToast] = useState<string | null>(null);
  const [simAd, setSimAd] = useState<SimulatedAdRequest | null>(null);

  const boardRef = useRef<HTMLDivElement>(null);
  const effectIdRef = useRef(1);

  const theme = useMemo(() => getThemeById(profile.activeTheme), [profile.activeTheme]);
  const t = useCallback(
    (k: TranslationKey) => TRANSLATIONS[profile.lang][k],
    [profile.lang]
  );

  const todayKey = getTodayDateKey();
  const claimedDailyToday = profile.lastDailyClaimDate === todayKey;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  }, []);

  // Sync settings & persist profile
  useEffect(() => {
    sound.enabled = profile.soundEnabled;
    haptics.enabled = profile.hapticsEnabled;
    saveProfile(profile);
  }, [profile]);

  // Initialize AdMob + RevenueCat IAP on startup
  useEffect(() => {
    adMobService.registerWebSimulator((req) => setSimAd(req));
    adMobService.initialize(profile.adFree);
    iapService.initialize();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (profile.adFree) {
      adMobService.hideBanner();
    }
  }, [profile.adFree]);

  // Spawn visual particles & floating score callouts
  const spawnBurst = useCallback(
    (cells: Array<{ row: number; col: number; colorIndex: number }>) => {
      const nextParticles: Particle[] = [];
      for (const cell of cells) {
        const color = theme.palette[cell.colorIndex % theme.palette.length];
        for (let i = 0; i < 3; i++) {
          const angle = Math.random() * Math.PI * 2;
          const dist = 24 + Math.random() * 44;
          nextParticles.push({
            id: effectIdRef.current++,
            row: cell.row,
            col: cell.col,
            color,
            dx: Math.cos(angle) * dist,
            dy: Math.sin(angle) * dist,
          });
        }
      }
      setParticles((prev) => [...prev, ...nextParticles]);
      window.setTimeout(() => {
        const ids = new Set(nextParticles.map((p) => p.id));
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      }, 560);
    },
    [theme.palette]
  );

  const spawnFloating = useCallback(
    (text: string, row: number, col: number, subtext?: string, accent = false) => {
      const id = effectIdRef.current++;
      setFloatingTexts((prev) => [...prev, { id, text, subtext, row, col, accent }]);
      window.setTimeout(() => {
        setFloatingTexts((prev) => prev.filter((f) => f.id !== id));
      }, 980);
    },
    []
  );

  // Convert pointer coords -> board target (startRow, startCol)
  const computeBoardTarget = useCallback(
    (clientX: number, clientY: number, liftY: number, piece: Piece, currentBoard: Board) => {
      const el = boardRef.current;
      if (!el) return { row: null, col: null, valid: false, cellSize: 40 };

      const rect = el.getBoundingClientRect();
      const pad = 8;
      const innerW = rect.width - pad * 2;
      const cellSize = innerW / BOARD_SIZE;

      const rows = piece.shape.length;
      const cols = piece.shape[0].length;

      // Center of the dragged piece (lifted above finger on touch)
      const pieceCenterX = clientX;
      const pieceCenterY = clientY - liftY;

      // Top-left cell center of the piece
      const relX = pieceCenterX - (rect.left + pad) - (cols * cellSize) / 2;
      const relY = pieceCenterY - (rect.top + pad) - (rows * cellSize) / 2;

      const col = Math.round(relX / cellSize);
      const row = Math.round(relY / cellSize);

      if (
        row < -1 ||
        col < -1 ||
        row > BOARD_SIZE - rows + 1 ||
        col > BOARD_SIZE - cols + 1
      ) {
        return { row: null, col: null, valid: false, cellSize };
      }

      const clampedRow = Math.max(0, Math.min(BOARD_SIZE - rows, row));
      const clampedCol = Math.max(0, Math.min(BOARD_SIZE - cols, col));
      const valid = canPlacePiece(currentBoard, piece, clampedRow, clampedCol);

      return { row: clampedRow, col: clampedCol, valid, cellSize };
    },
    []
  );

  const handleStartDrag = (index: number, piece: Piece, e: React.PointerEvent) => {
    e.preventDefault();
    sound.playPickup();
    haptics.light();

    const liftY = e.pointerType === 'touch' ? 76 : 10;
    const target = computeBoardTarget(e.clientX, e.clientY, liftY, piece, board);
    setDrag({
      trayIndex: index,
      piece,
      clientX: e.clientX,
      clientY: e.clientY,
      liftY,
      cellSize: target.cellSize,
      boardRow: target.row,
      boardCol: target.col,
      valid: target.valid,
    });
  };

  // Commit placement on pointer release
  const commitPlacement = useCallback(
    (dragState: DragState) => {
      if (!dragState.valid || dragState.boardRow === null || dragState.boardCol === null) {
        return;
      }

      const { piece, trayIndex, boardRow, boardCol } = dragState;

      // Save undo snapshot (keep last 5 moves)
      setUndoStack((prev) => [
        ...prev.slice(-4),
        {
          board: cloneBoard(board),
          tray: [...tray],
          score,
          streak,
        },
      ]);

      const result = placePieceAndClear(board, piece, boardRow, boardCol, streak);

      // Highlight newly placed cells briefly
      const placedSet = new Set<string>();
      for (let r = 0; r < piece.shape.length; r++) {
        for (let c = 0; c < piece.shape[0].length; c++) {
          if (piece.shape[r][c] === 1) {
            placedSet.add(`${boardRow + r},${boardCol + c}`);
          }
        }
      }
      setRecentCells(placedSet);
      window.setTimeout(() => setRecentCells(new Set()), 250);

      const newScore = score + result.pointsEarned;
      setBoard(result.newBoard);
      setScore(newScore);
      setStreak(result.newStreak);

      const totalLines = result.clearedRows.length + result.clearedCols.length;
      if (totalLines > 0) {
        sound.playClear(totalLines, result.newStreak);
        haptics.success();
        spawnBurst(result.clearedCells);
        setShaking(true);
        window.setTimeout(() => setShaking(false), 260);

        const midR = Math.min(BOARD_SIZE - 1, Math.max(1, boardRow + piece.shape.length / 2));
        const midC = Math.min(BOARD_SIZE - 2, Math.max(1, boardCol + piece.shape[0].length / 2));

        let label = `+${result.pointsEarned}`;
        if (result.isAllClear) {
          label = t('perfectClear');
        } else if (totalLines >= 3) {
          label = `${t('unbelievable')} ×${totalLines}`;
        } else if (totalLines === 2) {
          label = `${t('amazing')} ×2`;
        } else if (result.newStreak >= 2) {
          label = `${t('combo')} ×${result.newStreak}!`;
        }

        spawnFloating(
          label,
          midR,
          midC,
          result.coinsEarned > 0 ? `+${result.coinsEarned} 🪙` : undefined,
          totalLines >= 2 || result.isAllClear
        );
      } else {
        sound.playPlace();
        haptics.light();
      }

      // Update profile best score & earned coins
      setProfile((prev) => {
        const beatBest = newScore > prev.bestScore;
        if (beatBest) setIsNewRecord(true);
        return {
          ...prev,
          bestScore: beatBest ? newScore : prev.bestScore,
          coins: prev.coins + result.coinsEarned,
        };
      });

      // Update tray — refill when all 3 used
      let nextTray = tray.map((p, i) => (i === trayIndex ? null : p));
      if (nextTray.every((p) => p === null)) {
        nextTray = spawnTray(result.newBoard, newScore);
      }
      setTray(nextTray);

      // Check Game Over
      if (!hasAnyValidMove(result.newBoard, nextTray)) {
        sound.playGameOver();
        setGameOver(true);
        setProfile((prev) => ({ ...prev, gamesPlayed: prev.gamesPlayed + 1 }));
      }
    },
    [board, score, spawnBurst, spawnFloating, streak, t, tray]
  );

  // Global pointer move / up while dragging
  useEffect(() => {
    if (!drag) return;

    const handleMove = (e: PointerEvent) => {
      const target = computeBoardTarget(
        e.clientX,
        e.clientY,
        drag.liftY,
        drag.piece,
        board
      );
      setDrag((prev) =>
        prev
          ? {
              ...prev,
              clientX: e.clientX,
              clientY: e.clientY,
              cellSize: target.cellSize,
              boardRow: target.row,
              boardCol: target.col,
              valid: target.valid,
            }
          : null
      );
    };

    const handleUp = () => {
      commitPlacement(drag);
      setDrag(null);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [board, commitPlacement, computeBoardTarget, drag]);

  // Preview lines that will clear if dropped now
  const previewClears = useMemo(() => {
    if (!drag || !drag.valid || drag.boardRow === null || drag.boardCol === null) {
      return { rows: [], cols: [] };
    }
    return getPreviewClears(board, drag.piece, drag.boardRow, drag.boardCol);
  }, [board, drag]);

  // Restart game (shows smart Interstitial Ad if eligible!)
  const restartGame = async () => {
    sound.playClick();
    await adMobService.showInterstitialIfEligible(profile.adFree, profile.gamesPlayed);
    const fresh = createEmptyBoard();
    setBoard(fresh);
    setTray(spawnTray(fresh, 0));
    setScore(0);
    setStreak(0);
    setUndoStack([]);
    setGameOver(false);
    setRevivedThisRun(false);
    setIsNewRecord(false);
    setBombMode(false);
  };

  // Rewarded Revive (clears center 4x4 + spawns 3 fresh pieces)
  const handleReviveWithAd = async () => {
    const completed = await adMobService.showRewardedAd();
    if (!completed) return;

    sound.playBomb();
    haptics.success();
    const { newBoard, clearedCells } = applyReviveBoard(board);
    spawnBurst(clearedCells);
    setBoard(newBoard);
    setTray(spawnTray(newBoard, score));
    setGameOver(false);
    setRevivedThisRun(true);
    showToast(t('toastAdReward'));
  };

  // Helper: Consume booster from inventory, coins, or Rewarded Ad
  const consumeBoosterOrAd = async (kind: 'undo' | 'bomb' | 'refresh'): Promise<boolean> => {
    if (profile.boosters[kind] > 0) {
      setProfile((prev) => ({
        ...prev,
        boosters: { ...prev.boosters, [kind]: prev.boosters[kind] - 1 },
      }));
      return true;
    }
    const cost = BOOSTER_COIN_COST[kind];
    if (profile.coins >= cost) {
      setProfile((prev) => ({ ...prev, coins: prev.coins - cost }));
      return true;
    }
    const watched = await adMobService.showRewardedAd();
    if (watched) {
      showToast(t('toastAdReward'));
      return true;
    }
    return false;
  };

  const handleUseUndo = async () => {
    if (undoStack.length === 0) {
      showToast(t('toastNoUndo'));
      return;
    }
    const ok = await consumeBoosterOrAd('undo');
    if (!ok) return;
    sound.playClick();
    haptics.medium();
    const last = undoStack[undoStack.length - 1];
    setBoard(last.board);
    setTray(last.tray);
    setScore(last.score);
    setStreak(last.streak);
    setUndoStack((prev) => prev.slice(0, -1));
    setGameOver(false);
  };

  const handleToggleBomb = async () => {
    if (bombMode) {
      setBombMode(false);
      setBombHover(null);
      return;
    }
    if (profile.boosters.bomb > 0 || profile.coins >= BOOSTER_COIN_COST.bomb) {
      sound.playClick();
      setBombMode(true);
      return;
    }
    // Watch Rewarded Ad to get +1 Bomb and activate immediately!
    const watched = await adMobService.showRewardedAd();
    if (watched) {
      setProfile((prev) => ({
        ...prev,
        boosters: { ...prev.boosters, bomb: prev.boosters.bomb + 1 },
      }));
      showToast(t('toastAdReward'));
      setBombMode(true);
    }
  };

  const handleBombCellClick = async (row: number, col: number) => {
    const ok = await consumeBoosterOrAd('bomb');
    if (!ok) {
      setBombMode(false);
      return;
    }
    sound.playBomb();
    haptics.success();
    const { newBoard, clearedCells, pointsEarned } = applyBombAt(board, row, col);
    spawnBurst(clearedCells);
    spawnFloating(`+${pointsEarned}`, row, col, '💣 3×3', true);
    setBoard(newBoard);
    setScore((s) => s + pointsEarned);
    setBombMode(false);
    setBombHover(null);
    setShaking(true);
    window.setTimeout(() => setShaking(false), 260);
  };

  const handleUseRefresh = async () => {
    const ok = await consumeBoosterOrAd('refresh');
    if (!ok) return;
    sound.playPickup();
    haptics.medium();
    setTray(spawnTray(board, score));
  };

  // IAP Purchase Flow
  const handleBuyProduct = async (productId: IapProductId) => {
    const res = await iapService.purchase(productId);
    if (!res.success || !res.product) return;

    const p = res.product;
    sound.playCoin();
    haptics.success();
    setProfile((prev) => ({
      ...prev,
      adFree: prev.adFree || Boolean(p.removesAds),
      starterPackOwned:
        prev.starterPackOwned || p.id === 'meteblock_starter_pack',
      coins: prev.coins + (p.coins || 0),
      boosters: {
        undo: prev.boosters.undo + (p.undos || 0),
        bomb: prev.boosters.bomb + (p.bombs || 0),
        refresh: prev.boosters.refresh + (p.refreshes || 0),
      },
    }));
    showToast(t('toastPurchased'));
  };

  const handleRestorePurchases = async () => {
    const restored = await iapService.restorePurchases();
    if (restored.adFree || restored.starterPackOwned) {
      setProfile((prev) => ({
        ...prev,
        adFree: prev.adFree || restored.adFree,
        starterPackOwned: prev.starterPackOwned || restored.starterPackOwned,
      }));
    }
    showToast(t('toastRestored'));
  };

  // Daily Login Reward
  const handleClaimDaily = async (doubled: boolean) => {
    if (claimedDailyToday) return;
    if (doubled) {
      const ok = await adMobService.showRewardedAd();
      if (!ok) return;
    }
    const base = DAILY_REWARD_COINS[profile.dailyStreak % 7];
    const reward = doubled ? base * 2 : base;
    sound.playCoin();
    haptics.success();
    setProfile((prev) => ({
      ...prev,
      coins: prev.coins + reward,
      dailyStreak: prev.dailyStreak + 1,
      lastDailyClaimDate: todayKey,
    }));
    showToast(`+${reward} 🪙 ${t('toastAdReward')}`);
    setActiveModal(null);
  };

  // Theme unlock
  const handleUnlockThemeCoins = (id: ThemeId, cost: number) => {
    if (profile.coins < cost) {
      showToast(t('toastNotEnoughCoins'));
      return;
    }
    sound.playCoin();
    setProfile((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      unlockedThemes: [...prev.unlockedThemes, id],
      activeTheme: id,
    }));
  };

  const handleUnlockThemeAd = async (id: ThemeId) => {
    const ok = await adMobService.showRewardedAd();
    if (!ok) return;
    sound.playCoin();
    setProfile((prev) => ({
      ...prev,
      unlockedThemes: prev.unlockedThemes.includes(id)
        ? prev.unlockedThemes
        : [...prev.unlockedThemes, id],
      activeTheme: id,
    }));
    showToast(t('toastAdReward'));
  };

  return (
    <div className="app-shell" style={{ background: theme.bgGradient }}>
      {toast && <div className="toast-banner">{toast}</div>}

      <div className="game-column">
        <HeaderBar
          score={score}
          bestScore={profile.bestScore}
          coins={profile.coins}
          streak={streak}
          hasDailyReward={!claimedDailyToday}
          adFree={profile.adFree}
          theme={theme}
          t={t}
          onOpenShop={() => {
            sound.playClick();
            setActiveModal('shop');
          }}
          onOpenThemes={() => {
            sound.playClick();
            setActiveModal('themes');
          }}
          onOpenDaily={() => {
            sound.playClick();
            setActiveModal('daily');
          }}
          onOpenSettings={() => {
            sound.playClick();
            setActiveModal('settings');
          }}
        />

        <GameBoard
          boardRef={boardRef}
          board={board}
          theme={theme}
          ghostPiece={drag?.piece ?? null}
          ghostPos={
            drag && drag.boardRow !== null && drag.boardCol !== null
              ? { row: drag.boardRow, col: drag.boardCol }
              : null
          }
          ghostValid={drag?.valid ?? false}
          previewClears={previewClears}
          recentCells={recentCells}
          particles={particles}
          floatingTexts={floatingTexts}
          shaking={shaking}
          bombMode={bombMode}
          bombHover={bombHover}
          onBombCellClick={handleBombCellClick}
          onBombCellHover={setBombHover}
        />

        <BoosterBar
          boosters={profile.boosters}
          coins={profile.coins}
          bombMode={bombMode}
          canUndo={undoStack.length > 0}
          t={t}
          onUseUndo={handleUseUndo}
          onToggleBomb={handleToggleBomb}
          onUseRefresh={handleUseRefresh}
        />

        <PieceTray
          tray={tray}
          board={board}
          theme={theme}
          draggingIndex={drag?.trayIndex ?? null}
          disabled={bombMode || gameOver}
          onStartDrag={handleStartDrag}
        />
      </div>

      {/* Safe Anchored Banner Ad Slot (Hidden automatically if user buys Remove Ads!) */}
      {!profile.adFree && (
        <div
          style={{
            width: '100%',
            height: 52,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: Capacitor.isNativePlatform()
              ? 'transparent'
              : 'rgba(15, 10, 32, 0.72)',
            borderTop: Capacitor.isNativePlatform()
              ? 'none'
              : '1px solid rgba(255, 255, 255, 0.08)',
            fontSize: 11,
            fontWeight: 700,
            color: '#94A3B8',
            flexShrink: 0,
          }}
        >
          {!Capacitor.isNativePlatform() && t('bannerDemo')}
        </div>
      )}

      {/* Floating Dragged Piece */}
      {drag && (
        <div
          style={{
            position: 'fixed',
            left: drag.clientX,
            top: drag.clientY - drag.liftY,
            transform: 'translate(-50%, -50%) scale(1.04)',
            pointerEvents: 'none',
            zIndex: 60,
            filter: 'drop-shadow(0 14px 20px rgba(0, 0, 0, 0.55))',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${drag.piece.shape[0].length}, ${Math.max(26, drag.cellSize - 4)}px)`,
              gridTemplateRows: `repeat(${drag.piece.shape.length}, ${Math.max(26, drag.cellSize - 4)}px)`,
              gap: 4,
            }}
          >
            {drag.piece.shape.map((row, r) =>
              row.map((val, c) => (
                <div
                  key={`${r}-${c}`}
                  className={val === 1 ? 'gem-cell' : undefined}
                  style={{
                    width: Math.max(26, drag.cellSize - 4),
                    height: Math.max(26, drag.cellSize - 4),
                    background:
                      val === 1
                        ? theme.palette[drag.piece.colorIndex % theme.palette.length]
                        : 'transparent',
                  }}
                />
              ))
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      {activeModal === 'shop' && (
        <ShopModal
          lang={profile.lang}
          adFree={profile.adFree}
          starterPackOwned={profile.starterPackOwned}
          t={t}
          onBuy={handleBuyProduct}
          onRestore={handleRestorePurchases}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'themes' && (
        <ThemesModal
          lang={profile.lang}
          coins={profile.coins}
          activeTheme={profile.activeTheme}
          unlockedThemes={profile.unlockedThemes}
          t={t}
          onSelectTheme={(id) => {
            sound.playClick();
            setProfile((prev) => ({ ...prev, activeTheme: id }));
          }}
          onUnlockWithCoins={handleUnlockThemeCoins}
          onUnlockWithAd={handleUnlockThemeAd}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'daily' && (
        <DailyRewardModal
          dailyStreak={profile.dailyStreak}
          claimedToday={claimedDailyToday}
          t={t}
          onClaim={handleClaimDaily}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'settings' && (
        <SettingsModal
          soundEnabled={profile.soundEnabled}
          hapticsEnabled={profile.hapticsEnabled}
          lang={profile.lang}
          t={t}
          onToggleSound={() =>
            setProfile((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
          }
          onToggleHaptics={() =>
            setProfile((prev) => ({ ...prev, hapticsEnabled: !prev.hapticsEnabled }))
          }
          onToggleLang={() =>
            setProfile((prev) => ({ ...prev, lang: prev.lang === 'tr' ? 'en' : 'tr' }))
          }
          onRestorePurchases={handleRestorePurchases}
          onNewGame={restartGame}
          onClose={() => setActiveModal(null)}
        />
      )}

      {gameOver && (
        <GameOverModal
          score={score}
          bestScore={profile.bestScore}
          isNewRecord={isNewRecord}
          canRevive={!revivedThisRun}
          t={t}
          onReviveWithAd={handleReviveWithAd}
          onRestart={restartGame}
        />
      )}

      <AdSimulatorOverlay
        request={simAd}
        t={t}
        onFinish={(completed) => {
          simAd?.resolve(completed);
          setSimAd(null);
        }}
      />
    </div>
  );
}
