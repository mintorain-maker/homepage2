export interface QuoteItem {
  text: string;
  author: string;
}

export interface StrengthItem {
  id: string;
  number: string;
  title: string;
  shortDesc: string;
  points: string[];
  detailStory: string;
}

export const PROFILE_INFO = {
  name: '민토레인',
  tagline: '배우고 만들며 나아가는 사람',
  goalTitle: '하고 싶은 일',
  goalStatement: '취업을 꼭 하고 싶어',
  goalDescription:
    '바이브코딩으로 빠르게 만들고, AI교육으로 쉽게 나누며, 책만들기로 깊이 정리해 온 힘을 이제는 현장의 팀과 함께 펼치고 싶습니다.',
};

export const RECOMMENDED_QUOTES: QuoteItem[] = [
  {
    text: '천 리 길도 한 걸음부터 시작된다.',
    author: '노자',
  },
  {
    text: '행동은 모든 성공의 가장 기본적인 열쇠다.',
    author: '파블로 피카소',
  },
  {
    text: '기회는 준비된 사람이 만났을 때 비로소 빛을 발한다.',
    author: '루이 파스퇴르',
  },
  {
    text: '배움을 멈추는 순간, 성장도 멈춘다.',
    author: '알베르트 아인슈타인',
  },
  {
    text: '오늘 심은 작은 노력이 내일의 큰 나무가 된다.',
    author: '작자 미상',
  },
  {
    text: '할 수 있다고 믿는 사람은 결국 길을 찾아낸다.',
    author: '베르길리우스',
  },
  {
    text: '어제의 나보다 조금 더 나은 오늘의 나를 만들자.',
    author: '공자',
  },
  {
    text: '실패를 두려워하지 말고, 도전하지 않음을 경계하라.',
    author: '넬슨 만델라',
  },
  {
    text: '꾸준함은 재능을 넘어서는 가장 조용하고 강한 힘이다.',
    author: '정약용',
  },
  {
    text: '새로운 생각은 언제나 부지런히 시도하는 손끝에서 태어난다.',
    author: '토머스 에디슨',
  },
];

export const STRENGTHS: StrengthItem[] = [
  {
    id: 'vibe-coding',
    number: '01',
    title: '바이브코딩',
    shortDesc:
      '떠오른 아이디어를 막연한 생각으로 남기지 않고, 빠르고 유연하게 실제 화면과 동작하는 결과물로 만들어 냅니다.',
    points: [
      '아이디어에서 첫 화면 구현까지의 빠른 실행력',
      '사용자 시선에서 편안한 흐름과 화면 구성 설계',
      '시행착오를 두려워하지 않고 바로 고쳐 쓰는 태도',
    ],
    detailStory:
      '머릿속에 그린 모습을 빠르게 눈앞의 화면으로 옮기는 과정에서 큰 즐거움을 느낍니다. 작은 불편함도 직접 고쳐 보며 더 쓰기 좋은 결과를 만드는 데 강점이 있습니다.',
  },
  {
    id: 'ai-education',
    number: '02',
    title: 'AI교육',
    shortDesc:
      '낯설고 어렵게 느껴지는 기술도 배우는 사람의 눈높이에 맞춰 차근차근, 바로 써먹을 수 있게 쉽게 풀어냅니다.',
    points: [
      '처음 접하는 사람도 이해하는 쉬운 비유와 설명',
      '따라 하기만 해도 손에 익는 실습 중심 안내',
      '배우는 분의 막히는 지점을 먼저 살피는 소통',
    ],
    detailStory:
      '좋은 교육은 어려운 말을 늘어놓는 것이 아니라, 듣는 사람이 "나도 해볼 수 있겠다"는 자신감을 얻게 돕는 일이라고 믿습니다. 친절하고 명쾌하게 지식을 나눕니다.',
  },
  {
    id: 'book-making',
    number: '03',
    title: '책만들기',
    shortDesc:
      '흩어져 있는 생각과 경험을 읽기 좋은 순서로 엮어, 처음부터 끝까지 흐름이 살아 있는 한 권의 책으로 완성합니다.',
    points: [
      '복잡한 내용을 핵심 구조로 단단하게 정리하는 힘',
      '독자가 끝까지 편하게 읽을 수 있는 문장과 구성',
      '기획부터 원고 정리, 마무리 편집까지 끝맺는 끈기',
    ],
    detailStory:
      '한 권의 책을 만드는 일은 긴 호흡과 꼼꼼한 정리가 필요합니다. 배운 것과 겪은 것을 다른 사람에게 전할 수 있는 단정한 글과 구조로 남기는 일을 잘합니다.',
  },
];
