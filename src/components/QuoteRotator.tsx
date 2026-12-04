import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Pause, Play, Shuffle } from 'lucide-react';
import { RECOMMENDED_QUOTES, type QuoteItem } from '../data/profile';

interface QuoteRotatorProps {
  onQuoteChange?: (quote: QuoteItem) => void;
}

function getRandomNextIndex(currentIndex: number, length: number): number {
  if (length <= 1) return 0;
  let next = Math.floor(Math.random() * length);
  if (next === currentIndex) {
    next = (currentIndex + 1 + Math.floor(Math.random() * (length - 1))) % length;
  }
  return next;
}

export function QuoteRotator({ onQuoteChange }: QuoteRotatorProps) {
  const [quoteIndex, setQuoteIndex] = useState<number>(() =>
    Math.floor(Math.random() * RECOMMENDED_QUOTES.length)
  );
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const currentQuote = RECOMMENDED_QUOTES[quoteIndex];

  useEffect(() => {
    onQuoteChange?.(currentQuote);
  }, [currentQuote, onQuoteChange]);

  const pickNextRandomQuote = useCallback(() => {
    setQuoteIndex((prev) => getRandomNextIndex(prev, RECOMMENDED_QUOTES.length));
  }, []);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setInterval(() => {
      pickNextRandomQuote();
    }, 6000);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, pickNextRandomQuote]);

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <span className="inline-block px-3 py-1 text-base font-black text-black bg-[#FFE500] border-2 border-black">
          오늘의 한마디
        </span>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsAutoPlaying((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-black text-black bg-white border-2 border-black shadow-[3px_3px_0_0_#000] hover:bg-neutral-100 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all duration-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
            aria-label={isAutoPlaying ? '명언 자동 넘김 멈추기' : '명언 자동 넘김 켜기'}
          >
            {isAutoPlaying ? (
              <>
                <Pause className="w-4 h-4" aria-hidden="true" />
                <span>잠깐 멈춤</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>자동 넘김</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={pickNextRandomQuote}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-black text-black bg-[#FFE500] border-2 border-black shadow-[3px_3px_0_0_#000] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all duration-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
          >
            <Shuffle className="w-4 h-4" aria-hidden="true" />
            <span>다른 명언</span>
          </button>
        </div>
      </div>

      <div className="min-h-[5.5rem] flex items-center">
        <AnimatePresence mode="wait">
          <motion.blockquote
            key={quoteIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            <p className="font-serif text-2xl sm:text-3xl font-bold text-black leading-snug">
              “{currentQuote.text}”
            </p>
            <footer className="mt-2.5 text-base sm:text-lg font-bold text-neutral-700">
              — {currentQuote.author}
            </footer>
          </motion.blockquote>
        </AnimatePresence>
      </div>
    </div>
  );
}
