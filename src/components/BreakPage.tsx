import { useEffect } from 'react';
import { Bomb, Coffee, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { MinesweeperGame } from './MinesweeperGame';

interface BreakPageProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BreakPage({ isOpen, onClose }: BreakPageProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="break-modal-heading"
      onClick={onClose}
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9, y: 28, rotate: -1.5 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#F4F3EC] border-[3px] border-black shadow-[12px_12px_0_0_#000] p-5 sm:p-8 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 팝업 상단 헤더 */}
        <div className="flex items-start justify-between gap-4 pb-5 border-b-[3px] border-black">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-[#FFE500] border-[3px] border-black shadow-[4px_4px_0_0_#000] flex items-center justify-center shrink-0">
              <Coffee className="w-7 h-7 text-black" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-sm sm:text-base font-black text-black">
                <Bomb className="w-4 h-4" aria-hidden="true" />
                <span>쉬어가는 페이지</span>
              </div>
              <h2
                id="break-modal-heading"
                className="mt-0.5 text-2xl sm:text-3xl font-black tracking-tight text-black"
              >
                잠깐 쉬며 폭탄찾기
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="쉬어가는 페이지 팝업 닫기"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border-2 border-black shadow-[3px_3px_0_0_#000] hover:bg-[#FFE500] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-base font-black text-black transition-all duration-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
          >
            <X className="w-5 h-5" aria-hidden="true" />
            <span>닫기</span>
          </button>
        </div>

        {/* 폭탄찾기 게임 */}
        <MinesweeperGame />
      </motion.div>
    </div>
  );
}
