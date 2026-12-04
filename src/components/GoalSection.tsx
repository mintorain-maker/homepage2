import { useRef, useState } from 'react';
import { Check, Copy, Compass } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { PROFILE_INFO, STRENGTHS, type QuoteItem } from '../data/profile';

interface GoalSectionProps {
  currentQuote: QuoteItem;
}

export function GoalSection({ currentQuote }: GoalSectionProps) {
  const [copied, setCopied] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // 화면 아래에서 들어올 때는 역동적으로 날아 들어오고, 스크롤해 지나가면 오른쪽 위로 날아감
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 22,
    mass: 0.5,
  });

  const cardX = useTransform(smoothProgress, [0, 0.22, 0.72, 1], [-120, 0, 0, 260]);
  const cardY = useTransform(smoothProgress, [0, 0.22, 0.72, 1], [110, 0, 0, -140]);
  const cardRotate = useTransform(smoothProgress, [0, 0.22, 0.72, 1], [-5, 0, 0, 12]);
  const cardScale = useTransform(smoothProgress, [0, 0.22, 0.72, 1], [0.9, 1, 1, 0.85]);
  const cardOpacity = useTransform(smoothProgress, [0, 0.18, 0.75, 1], [0.25, 1, 1, 0]);

  const handleCopySummary = async () => {
    const summaryText = [
      `이름: ${PROFILE_INFO.name}`,
      `오늘의 한마디: "${currentQuote.text}" — ${currentQuote.author}`,
      `잘하는 일: ${STRENGTHS.map((s) => s.title).join(', ')}`,
      `하고 싶은 일: ${PROFILE_INFO.goalStatement}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section ref={sectionRef} aria-labelledby="goal-heading" className="w-full">
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : {
                x: cardX,
                y: cardY,
                rotate: cardRotate,
                scale: cardScale,
                opacity: cardOpacity,
              }
        }
        whileHover={prefersReducedMotion ? undefined : { y: -4, rotate: -0.5 }}
        className="bg-[#FFE500] border-[3px] border-black shadow-[8px_8px_0_0_#000] p-8 sm:p-12"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-white border-2 border-black shadow-[3px_3px_0_0_#000] flex items-center justify-center shrink-0">
                <Compass className="w-6 h-6 text-black" aria-hidden="true" />
              </div>
              <h2
                id="goal-heading"
                className="text-xl sm:text-2xl font-black text-black"
              >
                {PROFILE_INFO.goalTitle}
              </h2>
            </div>

            <p className="text-3xl sm:text-5xl font-black tracking-tight text-black leading-tight">
              “{PROFILE_INFO.goalStatement}”
            </p>

            <p className="mt-5 text-lg sm:text-xl font-bold leading-relaxed text-black/90">
              {PROFILE_INFO.goalDescription}
            </p>
          </div>

          <div className="shrink-0 flex items-center">
            <motion.button
              type="button"
              onClick={handleCopySummary}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.04, rotate: -1.5 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-4 text-lg font-black text-black bg-white border-[3px] border-black shadow-[5px_5px_0_0_#000] hover:shadow-[7px_7px_0_0_#000] transition-shadow duration-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-black"
            >
              {copied ? (
                <>
                  <Check className="w-5 h-5" aria-hidden="true" />
                  <span>소개를 복사했어요</span>
                </>
              ) : (
                <>
                  <Copy className="w-5 h-5" aria-hidden="true" />
                  <span>내 소개 복사하기</span>
                </>
              )}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
