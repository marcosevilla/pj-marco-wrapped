'use client';

import {
  StoryContainer,
  IntroSlide,
  FinaleSlide,
  TravelQuizSlide,
  GamingIntroSlide,
  GamingSlide,
  MoviesSlide,
  MovieSuperlativeSlide,
  DaysSlide,
  DaysSlide2,
  LoveSlide,
  WeddingsSlide,
  IMessage2Slide,
  IMessage3Slide,
  IMessageBubblesSlide,
  IMessageBubblesSlide2,
  IMessageBubblesSlide3,
} from '@/components/story';
import type { SlideConfig } from '@/components/story';

export default function Home() {
  const slides: SlideConfig[] = [
    {
      id: 'intro',
      component: <IntroSlide />,
      backgroundColor: '#141414',
    },
    {
      id: 'stat-days',
      component: <DaysSlide />,
      backgroundColor: '#141414',
    },
    {
      id: 'stat-days-2',
      component: <DaysSlide2 />,
      backgroundColor: '#141414',
    },
    {
      id: 'love',
      component: <LoveSlide />,
      backgroundColor: '#EFF1ED',
    },
    {
      id: 'weddings',
      component: <WeddingsSlide />,
      backgroundColor: '#EFF1ED',
    },
    {
      id: 'imessage-2',
      component: <IMessage2Slide />,
      backgroundColor: '#141414',
    },
    {
      id: 'imessage-bubbles',
      component: <IMessageBubblesSlide />,
      backgroundColor: '#141414',
    },
    {
      id: 'imessage-bubbles-2',
      component: <IMessageBubblesSlide2 />,
      backgroundColor: '#141414',
    },
    {
      id: 'imessage-3',
      component: <IMessage3Slide />,
      backgroundColor: '#141414',
    },
    {
      id: 'imessage-bubbles-3',
      component: <IMessageBubblesSlide3 />,
      backgroundColor: '#141414',
    },
    {
      id: 'travel-quiz',
      component: <TravelQuizSlide />,
    },
    {
      id: 'gaming-intro',
      component: <GamingIntroSlide />,
      backgroundColor: '#141414',
    },
    {
      id: 'gaming',
      component: <GamingSlide />,
    },
    {
      id: 'movies',
      component: <MoviesSlide />,
    },
    {
      id: 'movies-superlative',
      component: <MovieSuperlativeSlide />,
    },
    {
      id: 'finale',
      component: (
        <FinaleSlide
          headline="To my forever man..."
          message="I'm so proud of us for how we've grown in 2025. With our milestones: from our families meeting, finally going to Australia, Miss Kathy Kim, and making it through EIGHT weddings in a year. What a year!!! Here's to many more adventures and growth in 2026."
          signature="— Love you always, Marco"
        />
      ),
    },
  ];

  return (
    <main className="w-screen h-screen overflow-hidden">
      <StoryContainer slides={slides} />
    </main>
  );
}
