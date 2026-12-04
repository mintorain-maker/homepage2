import { useRef, useState } from 'react';
import { Check, Coffee, Download } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { BreakPage } from './components/BreakPage';
import { GoalSection } from './components/GoalSection';
import { ProfilePhotoSlot } from './components/ProfilePhotoSlot';
import { QuoteRotator } from './components/QuoteRotator';
import { SkillCards } from './components/SkillCards';
import { PROFILE_INFO, RECOMMENDED_QUOTES, type QuoteItem } from './data/profile';

export default function App() {
  const [currentQuote, setCurrentQuote] = useState<QuoteItem>(RECOMMENDED_QUOTES[0]);
  const [isBreakModalOpen, setIsBreakModalOpen] = useState(false);
  const [downloadState, setDownloadState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  const heroSectionRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });

  const smoothHeroProgress = useSpring(heroScrollProgress, {
    stiffness: 150,
    damping: 22,
    mass: 0.5,
  });

  // 상단 버튼 날아가기
  const buttonX = useTransform(smoothHeroProgress, [0, 1], [0, 220]);
  const buttonY = useTransform(smoothHeroProgress, [0, 1], [0, -110]);
  const buttonRotate = useTransform(smoothHeroProgress, [0, 1], [0, 18]);
  const buttonOpacity = useTransform(smoothHeroProgress, [0, 0.75], [1, 0]);

  // 동그란 프로필 사진 날아가기 (왼쪽 위로 회전하며 이동)
  const photoX = useTransform(smoothHeroProgress, [0, 1], [0, -280]);
  const photoY = useTransform(smoothHeroProgress, [0, 1], [0, -130]);
  const photoRotate = useTransform(smoothHeroProgress, [0, 1], [0, -28]);
  const photoScale = useTransform(smoothHeroProgress, [0, 1], [1, 0.78]);
  const photoOpacity = useTransform(smoothHeroProgress, [0, 0.85], [1, 0]);

  // 이름 블록 날아가기 (오른쪽 위로 이동)
  const nameX = useTransform(smoothHeroProgress, [0, 1], [0, 260]);
  const nameY = useTransform(smoothHeroProgress, [0, 1], [0, -140]);
  const nameRotate = useTransform(smoothHeroProgress, [0, 1], [0, 10]);
  const nameOpacity = useTransform(smoothHeroProgress, [0, 0.85], [1, 0]);

  // 오늘의 한마디 날아가기 (아래쪽 대각선으로 날아감)
  const quoteX = useTransform(smoothHeroProgress, [0, 1], [0, 180]);
  const quoteY = useTransform(smoothHeroProgress, [0, 1], [0, -60]);
  const quoteRotate = useTransform(smoothHeroProgress, [0, 1], [0, -8]);
  const quoteOpacity = useTransform(smoothHeroProgress, [0, 0.9], [1, 0]);

  // 카드 틀 전체 살짝 들리며 사라짐
  const headerBoxY = useTransform(smoothHeroProgress, [0, 1], [0, -50]);
  const headerBoxScale = useTransform(smoothHeroProgress, [0, 1], [1, 0.94]);
  const headerBoxOpacity = useTransform(smoothHeroProgress, [0.15, 0.95], [1, 0]);

  const handleDownloadWebZip = async () => {
    if (downloadState === 'loading') return;
    setDownloadState('loading');

    try {
      const response = await fetch('./downloads/mintorain-web-deploy.zip');
      if (!response.ok) {
        throw new Error('파일을 찾을 수 없습니다.');
      }
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'mintorain-web-deploy.zip';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);

      setDownloadState('done');
      window.setTimeout(() => setDownloadState('idle'), 2600);
    } catch {
      setDownloadState('error');
      window.setTimeout(() => setDownloadState('idle'), 3000);
    }
  };

  return (
    <div className="min-h-screen text-black overflow-x-clip">
      <main className="max-w-6xl mx-auto px-5 sm:px-10 pt-8 sm:pt-12 pb-36 sm:pb-48 space-y-14 sm:space-y-20">
        <div ref={heroSectionRef} className="space-y-8 sm:space-y-10">
          {/* 상단 우측: 웹서버 바로 올리기용 ZIP 다운로드 & 쉬어가는 페이지 팝업 버튼 */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -28, rotate: -4 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            style={
              prefersReducedMotion
                ? undefined
                : {
                    x: buttonX,
                    y: buttonY,
                    rotate: buttonRotate,
                    opacity: buttonOpacity,
                  }
            }
            className="flex flex-wrap justify-end gap-3"
          >
            <motion.button
              type="button"
              onClick={() => void handleDownloadWebZip()}
              disabled={downloadState === 'loading'}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.04, rotate: 1.5 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              aria-label="웹서버에 바로 올릴 수 있는 압축파일 다운로드"
              className="group inline-flex items-center gap-3 px-4 py-2.5 bg-white border-[3px] border-black shadow-[4px_4px_0_0_#000] hover:bg-[#C7F9CC] hover:shadow-[6px_6px_0_0_#000] disabled:opacity-70 transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-black"
            >
              <span className="w-10 h-10 bg-[#C7F9CC] group-hover:bg-white border-2 border-black flex items-center justify-center transition-colors duration-100 shrink-0">
                {downloadState === 'done' ? (
                  <Check className="w-5 h-5 text-black" aria-hidden="true" />
                ) : (
                  <Download className="w-5 h-5 text-black" aria-hidden="true" />
                )}
              </span>
              <span className="text-base sm:text-lg font-black text-black whitespace-nowrap">
                {downloadState === 'loading'
                  ? '압축파일 준비 중...'
                  : downloadState === 'done'
                    ? '다운로드 완료!'
                    : downloadState === 'error'
                      ? '다시 눌러주세요'
                      : '웹서버용 ZIP 받기'}
              </span>
            </motion.button>

            <motion.button
              type="button"
              onClick={() => setIsBreakModalOpen(true)}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.04, rotate: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              aria-label="쉬어가는 페이지 팝업 열기 (폭탄찾기 게임)"
              className="group inline-flex items-center gap-3 px-4 py-2.5 bg-white border-[3px] border-black shadow-[4px_4px_0_0_#000] hover:bg-[#FFE500] hover:shadow-[6px_6px_0_0_#000] transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-black"
            >
              <span className="w-10 h-10 bg-[#FFE500] group-hover:bg-white border-2 border-black flex items-center justify-center transition-colors duration-100 shrink-0">
                <Coffee className="w-5 h-5 text-black" aria-hidden="true" />
              </span>
              <span className="text-base sm:text-lg font-black text-black whitespace-nowrap">
                쉬어가는 페이지
              </span>
            </motion.button>
          </motion.div>

          {/* 맨 위: 동그란 사진 자리 + 이름 + 한마디(랜덤 추천명언) */}
          <motion.header
            initial={prefersReducedMotion ? false : { opacity: 0, y: 44, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            style={
              prefersReducedMotion
                ? undefined
                : {
                    y: headerBoxY,
                    scale: headerBoxScale,
                    opacity: headerBoxOpacity,
                  }
            }
            className="bg-white border-[3px] border-black shadow-[8px_8px_0_0_#000] p-8 sm:p-12"
          >
            <div className="flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-12">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.8, rotate: -10 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.08 }}
                style={
                  prefersReducedMotion
                    ? undefined
                    : {
                        x: photoX,
                        y: photoY,
                        rotate: photoRotate,
                        scale: photoScale,
                        opacity: photoOpacity,
                      }
                }
              >
                <ProfilePhotoSlot />
              </motion.div>

              <div className="flex-1 w-full text-center md:text-left">
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, x: 36 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ type: 'spring', stiffness: 210, damping: 18, delay: 0.12 }}
                  style={
                    prefersReducedMotion
                      ? undefined
                      : {
                          x: nameX,
                          y: nameY,
                          rotate: nameRotate,
                          opacity: nameOpacity,
                        }
                  }
                  className="space-y-2"
                >
                  <p className="text-base sm:text-lg font-black text-neutral-700">
                    {PROFILE_INFO.tagline}
                  </p>
                  <h1 className="text-5xl sm:text-7xl font-black tracking-tight text-black">
                    {PROFILE_INFO.name}
                  </h1>
                </motion.div>

                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.2 }}
                  style={
                    prefersReducedMotion
                      ? undefined
                      : {
                          x: quoteX,
                          y: quoteY,
                          rotate: quoteRotate,
                          opacity: quoteOpacity,
                        }
                  }
                  className="mt-8 pt-8 border-t-[3px] border-black text-left"
                >
                  <QuoteRotator onQuoteChange={setCurrentQuote} />
                </motion.div>
              </div>
            </div>
          </motion.header>
        </div>

        {/* 가운데: 잘하는 일 3가지 카드 */}
        <SkillCards />

        {/* 아래: 하고 싶은 일 */}
        <GoalSection currentQuote={currentQuote} />

        <footer className="pt-4 pb-6 text-center text-base font-black text-black">
          {PROFILE_INFO.name} · 한 장 소개 페이지
        </footer>
      </main>

      {/* 쉬어가는 페이지 별도 팝업창 */}
      <BreakPage
        isOpen={isBreakModalOpen}
        onClose={() => setIsBreakModalOpen(false)}
      />
    </div>
  );
}
