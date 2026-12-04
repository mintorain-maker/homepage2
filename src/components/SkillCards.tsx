import { useEffect, useRef, useState } from 'react';
import { BookOpen, Code2, GraduationCap, X } from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { STRENGTHS, type StrengthItem } from '../data/profile';

const CARD_ACCENTS: Record<string, string> = {
  'vibe-coding': 'bg-[#FFE500]',
  'ai-education': 'bg-[#C7F9CC]',
  'book-making': 'bg-[#BAE6FD]',
};

function StrengthIcon({ id }: { id: string }) {
  if (id === 'vibe-coding') {
    return <Code2 className="w-7 h-7 text-black" aria-hidden="true" />;
  }
  if (id === 'ai-education') {
    return <GraduationCap className="w-7 h-7 text-black" aria-hidden="true" />;
  }
  return <BookOpen className="w-7 h-7 text-black" aria-hidden="true" />;
}

interface AnimatedSkillCardProps {
  skill: StrengthItem;
  index: number;
  progress: MotionValue<number>;
  prefersReducedMotion: boolean | null;
  onSelect: (skill: StrengthItem) => void;
}

function AnimatedSkillCard({
  skill,
  index,
  progress,
  prefersReducedMotion,
  onSelect,
}: AnimatedSkillCardProps) {
  // 카드 3개가 스크롤에 따라 왼쪽 위 / 정중앙 위 / 오른쪽 위로 흩어지며 날아감
  const targetX = index === 0 ? -340 : index === 1 ? 0 : 340;
  const targetY = index === 1 ? -260 : -170;
  const targetRotate = index === 0 ? -20 : index === 1 ? 8 : 20;

  const x = useTransform(progress, [0, 1], [0, targetX]);
  const y = useTransform(progress, [0, 1], [0, targetY]);
  const rotate = useTransform(progress, [0, 1], [0, targetRotate]);
  const scale = useTransform(progress, [0, 1], [1, 0.82]);
  const opacity = useTransform(progress, [0, 0.88], [1, 0]);

  const accentBg = CARD_ACCENTS[skill.id] ?? 'bg-[#FFE500]';

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(skill)}
      initial={
        prefersReducedMotion
          ? false
          : {
              opacity: 0,
              y: 56,
              rotate: index === 0 ? -4 : index === 2 ? 4 : 0,
              scale: 0.94,
            }
      }
      animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
      transition={{
        type: 'spring',
        stiffness: 210,
        damping: 18,
        delay: 0.14 + index * 0.08,
      }}
      whileHover={
        prefersReducedMotion
          ? undefined
          : {
              y: -8,
              x: -4,
              rotate: index === 0 ? -1.5 : index === 2 ? 1.5 : -1,
            }
      }
      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
      style={
        prefersReducedMotion
          ? undefined
          : {
              x,
              y,
              rotate,
              scale,
              opacity,
            }
      }
      className="group text-left bg-white border-[3px] border-black shadow-[6px_6px_0_0_#000] hover:shadow-[10px_10px_0_0_#000] p-7 sm:p-8 flex flex-col justify-between transition-shadow duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-black"
    >
      <div>
        <div className="flex items-center justify-between gap-4 mb-6">
          <div
            className={`w-14 h-14 border-2 border-black shadow-[3px_3px_0_0_#000] flex items-center justify-center ${accentBg}`}
          >
            <StrengthIcon id={skill.id} />
          </div>
          <span className="text-2xl font-black text-black tabular-nums">
            {skill.number}
          </span>
        </div>

        <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-black mb-3">
          {skill.title}
        </h3>

        <p className="text-lg font-medium leading-relaxed text-neutral-800">
          {skill.shortDesc}
        </p>
      </div>

      <div className="mt-8 pt-5 border-t-[3px] border-black flex items-center justify-between">
        <span className="text-base font-black text-black whitespace-nowrap">
          자세히 보기
        </span>
        <span
          aria-hidden="true"
          className="text-xl font-black text-black transition-transform duration-100 group-hover:translate-x-1"
        >
          →
        </span>
      </div>
    </motion.button>
  );
}

export function SkillCards() {
  const [selectedSkill, setSelectedSkill] = useState<StrengthItem | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 18%', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 22,
    mass: 0.5,
  });

  const headingX = useTransform(smoothProgress, [0, 1], [0, -140]);
  const headingY = useTransform(smoothProgress, [0, 1], [0, -80]);
  const headingOpacity = useTransform(smoothProgress, [0, 0.75], [1, 0]);

  useEffect(() => {
    if (!selectedSkill) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedSkill(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedSkill]);

  return (
    <section ref={sectionRef} aria-labelledby="skills-heading" className="w-full">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, x: -32 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.1 }}
        style={
          prefersReducedMotion
            ? undefined
            : {
                x: headingX,
                y: headingY,
                opacity: headingOpacity,
              }
        }
        className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3"
      >
        <div>
          <h2
            id="skills-heading"
            className="text-3xl sm:text-4xl font-black tracking-tight text-black"
          >
            잘하는 일 세 가지
          </h2>
          <p className="mt-2 text-lg sm:text-xl font-bold text-neutral-700">
            카드를 누르면 각 분야의 자세한 이야기를 볼 수 있습니다.
          </p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        {STRENGTHS.map((skill, index) => (
          <AnimatedSkillCard
            key={skill.id}
            skill={skill}
            index={index}
            progress={smoothProgress}
            prefersReducedMotion={prefersReducedMotion}
            onSelect={setSelectedSkill}
          />
        ))}
      </div>

      {selectedSkill && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-skill-title"
          onClick={() => setSelectedSkill(null)}
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            className="w-full max-w-xl bg-white border-[3px] border-black shadow-[10px_10px_0_0_#000] p-8 sm:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-6 pb-6 border-b-[3px] border-black">
              <div className="flex items-center gap-4">
                <div
                  className={`w-14 h-14 border-2 border-black shadow-[3px_3px_0_0_#000] flex items-center justify-center shrink-0 ${
                    CARD_ACCENTS[selectedSkill.id] ?? 'bg-[#FFE500]'
                  }`}
                >
                  <StrengthIcon id={selectedSkill.id} />
                </div>
                <div>
                  <div className="text-sm font-black text-black tabular-nums">
                    {selectedSkill.number}. 잘하는 일
                  </div>
                  <h3
                    id="modal-skill-title"
                    className="text-3xl font-black tracking-tight text-black"
                  >
                    {selectedSkill.title}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSkill(null)}
                aria-label="창 닫기"
                className="w-11 h-11 bg-white border-2 border-black shadow-[3px_3px_0_0_#000] hover:bg-[#FFE500] text-black flex items-center justify-center transition-colors duration-100 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <p className="text-lg sm:text-xl font-medium leading-relaxed text-black mb-6">
              {selectedSkill.detailStory}
            </p>

            <div className="border-t-[3px] border-black pt-6">
              <h4 className="text-base font-black text-black mb-3">
                이런 점이 강점입니다
              </h4>
              <ul className="space-y-3">
                {selectedSkill.points.map((point) => (
                  <li
                    key={point}
                    className="text-lg font-medium text-neutral-900 leading-relaxed flex items-start gap-3"
                  >
                    <span className="font-black text-black shrink-0" aria-hidden="true">
                      ■
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedSkill(null)}
                className="px-6 py-3 text-base font-black text-black bg-[#FFE500] border-2 border-black shadow-[4px_4px_0_0_#000] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all duration-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
              >
                닫기
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </section>
  );
}
