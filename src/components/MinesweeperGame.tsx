import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bomb,
  Flag,
  MousePointerClick,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';

type DifficultyKey = 'easy' | 'normal' | 'hard';
type GameStatus = 'READY' | 'PLAYING' | 'WON' | 'LOST';
type InteractionMode = 'reveal' | 'flag';

interface DifficultyConfig {
  key: DifficultyKey;
  label: string;
  rows: number;
  cols: number;
  mines: number;
}

interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  adjacentMines: number;
  isExploded?: boolean;
}

const DIFFICULTIES: Record<DifficultyKey, DifficultyConfig> = {
  easy: { key: 'easy', label: '쉬움 (9×9)', rows: 9, cols: 9, mines: 10 },
  normal: { key: 'normal', label: '보통 (12×12)', rows: 12, cols: 12, mines: 22 },
  hard: { key: 'hard', label: '어려움 (15×10)', rows: 10, cols: 15, mines: 28 },
};

const BEST_SCORE_STORAGE_KEY = 'mintorain_minesweeper_best_v1';

const NUMBER_COLORS: Record<number, string> = {
  1: 'text-[#0044CC]',
  2: 'text-[#006B2E]',
  3: 'text-[#D6001C]',
  4: 'text-[#4B0082]',
  5: 'text-[#9A3412]',
  6: 'text-[#0F766E]',
  7: 'text-black',
  8: 'text-neutral-700',
};

function createEmptyBoard(rows: number, cols: number): Cell[][] {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col) => ({
      row,
      col,
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      adjacentMines: 0,
    }))
  );
}

function getNeighbors(row: number, col: number, rows: number, cols: number): [number, number][] {
  const result: [number, number][] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        result.push([nr, nc]);
      }
    }
  }
  return result;
}

function placeMinesSafely(
  board: Cell[][],
  safeRow: number,
  safeCol: number,
  mineCount: number
): Cell[][] {
  const rows = board.length;
  const cols = board[0].length;
  const next = board.map((r) => r.map((c) => ({ ...c })));

  const safeZone = new Set<string>();
  safeZone.add(`${safeRow},${safeCol}`);
  for (const [nr, nc] of getNeighbors(safeRow, safeCol, rows, cols)) {
    safeZone.add(`${nr},${nc}`);
  }

  const candidates: [number, number][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!safeZone.has(`${r},${c}`)) {
        candidates.push([r, c]);
      }
    }
  }

  if (candidates.length < mineCount) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if ((r !== safeRow || c !== safeCol) && safeZone.has(`${r},${c}`)) {
          candidates.push([r, c]);
        }
      }
    }
  }

  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  for (let i = 0; i < Math.min(mineCount, candidates.length); i++) {
    const [mr, mc] = candidates[i];
    next[mr][mc].isMine = true;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (next[r][c].isMine) continue;
      let count = 0;
      for (const [nr, nc] of getNeighbors(r, c, rows, cols)) {
        if (next[nr][nc].isMine) count++;
      }
      next[r][c].adjacentMines = count;
    }
  }

  return next;
}

function floodReveal(board: Cell[][], startRow: number, startCol: number): Cell[][] {
  const rows = board.length;
  const cols = board[0].length;
  const next = board.map((r) => r.map((c) => ({ ...c })));
  const queue: [number, number][] = [[startRow, startCol]];
  const visited = new Set<string>([`${startRow},${startCol}`]);

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    const cell = next[r][c];
    if (cell.isFlagged || cell.isMine) continue;
    cell.isRevealed = true;

    if (cell.adjacentMines === 0) {
      for (const [nr, nc] of getNeighbors(r, c, rows, cols)) {
        const key = `${nr},${nc}`;
        if (!visited.has(key) && !next[nr][nc].isRevealed && !next[nr][nc].isFlagged) {
          visited.add(key);
          queue.push([nr, nc]);
        }
      }
    }
  }

  return next;
}

function checkWin(board: Cell[][]): boolean {
  for (const row of board) {
    for (const cell of row) {
      if (!cell.isMine && !cell.isRevealed) {
        return false;
      }
    }
  }
  return true;
}

function useGameSound(enabled: boolean) {
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playTone = useCallback(
    (freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.06, delay = 0) => {
      if (!enabled || typeof window === 'undefined') return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration);
      } catch {
        // Ignore audio restrictions
      }
    },
    [enabled]
  );

  return useMemo(
    () => ({
      playReveal: () => playTone(520, 0.06, 'sine', 0.045),
      playFlag: () => playTone(680, 0.07, 'triangle', 0.05),
      playBoom: () => {
        playTone(150, 0.24, 'sawtooth', 0.08, 0);
        playTone(95, 0.32, 'triangle', 0.08, 0.06);
      },
      playWin: () => {
        playTone(523.25, 0.14, 'sine', 0.06, 0);
        playTone(659.25, 0.14, 'sine', 0.06, 0.09);
        playTone(783.99, 0.24, 'sine', 0.07, 0.18);
      },
    }),
    [playTone]
  );
}

export function MinesweeperGame() {
  const [difficulty, setDifficulty] = useState<DifficultyKey>('easy');
  const config = DIFFICULTIES[difficulty];

  const [board, setBoard] = useState<Cell[][]>(() =>
    createEmptyBoard(DIFFICULTIES.easy.rows, DIFFICULTIES.easy.cols)
  );
  const [status, setStatus] = useState<GameStatus>('READY');
  const [mode, setMode] = useState<InteractionMode>('reveal');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [bestRecords, setBestRecords] = useState<Partial<Record<DifficultyKey, number>>>(() => {
    try {
      const raw = window.localStorage.getItem(BEST_SCORE_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Partial<Record<DifficultyKey, number>>) : {};
    } catch {
      return {};
    }
  });

  const sounds = useGameSound(soundEnabled);

  useEffect(() => {
    if (status !== 'PLAYING') return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  const resetGame = useCallback(
    (nextDifficulty: DifficultyKey = difficulty) => {
      const nextConfig = DIFFICULTIES[nextDifficulty];
      setDifficulty(nextDifficulty);
      setBoard(createEmptyBoard(nextConfig.rows, nextConfig.cols));
      setStatus('READY');
      setElapsedSeconds(0);
    },
    [difficulty]
  );

  const flaggedCount = useMemo(
    () => board.flat().filter((cell) => cell.isFlagged).length,
    [board]
  );
  const remainingMines = config.mines - flaggedCount;

  const finalizeWin = useCallback(
    (wonBoard: Cell[][]) => {
      const flaggedAll = wonBoard.map((row) =>
        row.map((cell) => (cell.isMine ? { ...cell, isFlagged: true } : cell))
      );
      setBoard(flaggedAll);
      setStatus('WON');
      sounds.playWin();

      setBestRecords((prev) => {
        const currentBest = prev[difficulty];
        const finalTime = elapsedSeconds;
        if (currentBest === undefined || finalTime < currentBest) {
          const updated = { ...prev, [difficulty]: finalTime };
          try {
            window.localStorage.setItem(BEST_SCORE_STORAGE_KEY, JSON.stringify(updated));
          } catch {
            // Ignore storage errors
          }
          return updated;
        }
        return prev;
      });
    },
    [difficulty, elapsedSeconds, sounds]
  );

  const triggerLoss = useCallback(
    (currentBoard: Cell[][], boomRow: number, boomCol: number) => {
      const revealedBoard = currentBoard.map((row) =>
        row.map((cell) => ({
          ...cell,
          isRevealed: cell.isMine ? true : cell.isRevealed,
          isExploded: cell.row === boomRow && cell.col === boomCol,
        }))
      );
      setBoard(revealedBoard);
      setStatus('LOST');
      sounds.playBoom();
    },
    [sounds]
  );

  const toggleFlag = useCallback(
    (row: number, col: number) => {
      if (status === 'WON' || status === 'LOST') return;
      const target = board[row][col];
      if (target.isRevealed) return;

      const next = board.map((r) => r.map((c) => ({ ...c })));
      next[row][col].isFlagged = !next[row][col].isFlagged;
      setBoard(next);
      sounds.playFlag();
    },
    [board, sounds, status]
  );

  const revealCell = useCallback(
    (row: number, col: number) => {
      if (status === 'WON' || status === 'LOST') return;

      let workingBoard = board;
      if (status === 'READY') {
        workingBoard = placeMinesSafely(board, row, col, config.mines);
        setStatus('PLAYING');
      }

      const target = workingBoard[row][col];
      if (target.isFlagged) return;

      if (target.isRevealed) {
        if (target.adjacentMines === 0) return;
        const neighbors = getNeighbors(row, col, config.rows, config.cols);
        const adjacentFlags = neighbors.filter(([nr, nc]) => workingBoard[nr][nc].isFlagged).length;
        if (adjacentFlags !== target.adjacentMines) return;

        let nextBoard = workingBoard;
        for (const [nr, nc] of neighbors) {
          const neighbor = nextBoard[nr][nc];
          if (!neighbor.isRevealed && !neighbor.isFlagged) {
            if (neighbor.isMine) {
              triggerLoss(nextBoard, nr, nc);
              return;
            }
            nextBoard = floodReveal(nextBoard, nr, nc);
          }
        }
        if (checkWin(nextBoard)) {
          finalizeWin(nextBoard);
        } else {
          setBoard(nextBoard);
          sounds.playReveal();
        }
        return;
      }

      if (target.isMine) {
        triggerLoss(workingBoard, row, col);
        return;
      }

      const revealed = floodReveal(workingBoard, row, col);
      if (checkWin(revealed)) {
        finalizeWin(revealed);
      } else {
        setBoard(revealed);
        sounds.playReveal();
      }
    },
    [board, config.cols, config.mines, config.rows, finalizeWin, sounds, status, triggerLoss]
  );

  const handleCellClick = (row: number, col: number) => {
    if (mode === 'flag' && !board[row][col].isRevealed) {
      toggleFlag(row, col);
    } else {
      revealCell(row, col);
    }
  };

  const handleCellContextMenu = (e: React.MouseEvent, row: number, col: number) => {
    e.preventDefault();
    toggleFlag(row, col);
  };

  const bestTime = bestRecords[difficulty];

  return (
    <div className="bg-white border-[3px] border-black shadow-[8px_8px_0_0_#000] p-6 sm:p-10">
      {/* 상단 게임 제어 및 난이도 선택 */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b-[3px] border-black">
        <div className="flex flex-wrap items-center gap-2.5">
          {(Object.values(DIFFICULTIES) as DifficultyConfig[]).map((item) => {
            const active = item.key === difficulty;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => resetGame(item.key)}
                className={`px-4 py-2.5 text-base font-black border-2 border-black transition-all duration-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black ${
                  active
                    ? 'bg-[#FFE500] text-black shadow-[3px_3px_0_0_#000]'
                    : 'bg-white text-black hover:bg-neutral-100 shadow-[2px_2px_0_0_#000]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* 열기 / 깃발 모드 전환 */}
          <div className="inline-flex items-center border-2 border-black bg-[#F4F3EC] p-1">
            <button
              type="button"
              onClick={() => setMode('reveal')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm sm:text-base font-black transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'reveal'
                  ? 'bg-black text-white'
                  : 'text-black hover:bg-white'
              }`}
            >
              <MousePointerClick className="w-4 h-4" aria-hidden="true" />
              <span>칸 열기</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('flag')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm sm:text-base font-black transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'flag'
                  ? 'bg-[#FF3B30] text-white'
                  : 'text-black hover:bg-white'
              }`}
            >
              <Flag className="w-4 h-4" aria-hidden="true" />
              <span>깃발 꽂기</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            aria-label={soundEnabled ? '효과음 끄기' : '효과음 켜기'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm sm:text-base font-black text-black bg-white border-2 border-black shadow-[3px_3px_0_0_#000] hover:bg-neutral-100 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all duration-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-black" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 text-neutral-500" aria-hidden="true" />
            )}
            <span>{soundEnabled ? '소리 켜짐' : '소리 꺼짐'}</span>
          </button>

          <button
            type="button"
            onClick={() => resetGame(difficulty)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm sm:text-base font-black text-white bg-black border-2 border-black shadow-[3px_3px_0_0_#FFE500] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all duration-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>다시 하기</span>
          </button>
        </div>
      </div>

      {/* 게임 정보 HUD */}
      <div className="grid grid-cols-3 gap-4 py-6">
        <div className="bg-[#F4F3EC] border-2 border-black p-4 text-center">
          <div className="text-sm font-black text-neutral-700">남은 폭탄</div>
          <div className="mt-1 text-2xl sm:text-3xl font-black text-black tabular-nums flex items-center justify-center gap-2">
            <Bomb className="w-6 h-6 text-[#D6001C] shrink-0" aria-hidden="true" />
            <span>{remainingMines}개</span>
          </div>
        </div>

        <div className="bg-[#F4F3EC] border-2 border-black p-4 text-center">
          <div className="text-sm font-black text-neutral-700">걸린 시간</div>
          <div className="mt-1 text-2xl sm:text-3xl font-black text-black tabular-nums">
            {elapsedSeconds}초
          </div>
        </div>

        <div className="bg-[#FFFDF0] border-2 border-black p-4 text-center">
          <div className="text-sm font-black text-neutral-700">최고 기록</div>
          <div className="mt-1 text-2xl sm:text-3xl font-black text-black tabular-nums flex items-center justify-center gap-1.5">
            <Trophy className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{bestTime !== undefined ? `${bestTime}초` : '—'}</span>
          </div>
        </div>
      </div>

      {/* 게임 결과 안내 배너 */}
      {status === 'WON' && (
        <div
          role="status"
          className="mb-6 bg-[#C7F9CC] border-[3px] border-black shadow-[5px_5px_0_0_#000] p-5 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div>
            <p className="text-xl sm:text-2xl font-black text-black">
              축하합니다! 폭탄을 모두 찾았어요!
            </p>
            <p className="mt-1 text-base font-bold text-black/85 tabular-nums">
              {config.label} 난이도를 {elapsedSeconds}초 만에 깔끔하게 성공했습니다.
            </p>
          </div>
          <button
            type="button"
            onClick={() => resetGame(difficulty)}
            className="px-5 py-3 text-base font-black text-black bg-[#FFE500] border-2 border-black shadow-[3px_3px_0_0_#000] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all duration-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            한 판 더 하기
          </button>
        </div>
      )}

      {status === 'LOST' && (
        <div
          role="status"
          className="mb-6 bg-[#FFD6D6] border-[3px] border-black shadow-[5px_5px_0_0_#000] p-5 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div>
            <p className="text-xl sm:text-2xl font-black text-black">
              앗, 폭탄을 건드렸어요!
            </p>
            <p className="mt-1 text-base font-bold text-black/85">
              잠시 숨 고르고 다시 한 번 도전해 보세요.
            </p>
          </div>
          <button
            type="button"
            onClick={() => resetGame(difficulty)}
            className="px-5 py-3 text-base font-black text-white bg-black border-2 border-black shadow-[3px_3px_0_0_#FFE500] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all duration-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            다시 도전하기
          </button>
        </div>
      )}

      {/* 게임판 */}
      <div className="w-full overflow-x-auto pb-2">
        <div className="flex justify-center min-w-fit">
          <div
            className="inline-grid gap-1.5 p-3 sm:p-4 bg-[#E6E4DC] border-[3px] border-black select-none"
            style={{
              gridTemplateColumns: `repeat(${config.cols}, minmax(0, 1fr))`,
            }}
            role="grid"
            aria-label="폭탄찾기 게임판"
          >
            {board.map((row) =>
              row.map((cell) => {
                const isWrongFlag = status === 'LOST' && cell.isFlagged && !cell.isMine;

                let cellClass =
                  'bg-[#FFFDF5] hover:bg-[#FFE500] border-2 border-black shadow-[2px_2px_0_0_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none text-black';
                if (cell.isRevealed) {
                  if (cell.isExploded) {
                    cellClass = 'bg-[#FF3B30] border-2 border-black text-white';
                  } else if (cell.isMine) {
                    cellClass = 'bg-[#FFD6D6] border-2 border-black text-black';
                  } else {
                    cellClass = 'bg-white border border-black/30';
                  }
                } else if (isWrongFlag) {
                  cellClass = 'bg-[#FFE500] border-2 border-black text-black';
                }

                const tileSize =
                  difficulty === 'hard'
                    ? 'w-10 h-10 sm:w-11 sm:h-11 text-lg'
                    : difficulty === 'normal'
                      ? 'w-10 h-10 sm:w-11 sm:h-11 text-lg'
                      : 'w-11 h-11 sm:w-12 sm:h-12 text-xl';

                return (
                  <button
                    key={`${cell.row}-${cell.col}`}
                    type="button"
                    onClick={() => handleCellClick(cell.row, cell.col)}
                    onContextMenu={(e) => handleCellContextMenu(e, cell.row, cell.col)}
                    aria-label={`${cell.row + 1}행 ${cell.col + 1}열 ${
                      cell.isRevealed
                        ? cell.isMine
                          ? '폭탄'
                          : cell.adjacentMines > 0
                            ? `주변 폭탄 ${cell.adjacentMines}개`
                            : '빈 칸'
                        : cell.isFlagged
                          ? '깃발 표시됨'
                          : '닫힌 칸'
                    }`}
                    className={`${tileSize} font-black flex items-center justify-center transition-colors duration-75 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black ${cellClass}`}
                  >
                    {cell.isRevealed ? (
                      cell.isMine ? (
                        <Bomb className="w-5 h-5" aria-hidden="true" />
                      ) : cell.adjacentMines > 0 ? (
                        <span className={NUMBER_COLORS[cell.adjacentMines]}>
                          {cell.adjacentMines}
                        </span>
                      ) : null
                    ) : isWrongFlag ? (
                      <span className="text-base font-black" aria-hidden="true">
                        ✕
                      </span>
                    ) : cell.isFlagged ? (
                      <Flag className="w-5 h-5 text-[#D6001C] fill-[#D6001C]" aria-hidden="true" />
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* 간단한 놀이 안내 */}
      <p className="mt-6 text-center text-base font-bold text-neutral-700">
        왼쪽 클릭으로 칸을 열고, 오른쪽 클릭(또는 상단의 깃발 꽂기)으로 폭탄 자리를 표시하세요. 첫 클릭은 언제나 안전합니다.
      </p>
    </div>
  );
}
