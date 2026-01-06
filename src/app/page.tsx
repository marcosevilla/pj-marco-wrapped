'use client';

import {
  StoryContainer,
  IntroSlide,
  TitleSlide,
  StatSlide,
  PhotoSlide,
  FinaleSlide,
  TravelQuizSlide,
  GamingSlide,
  IMessageIntroSlide,
  MessagingIntroSlide,
  MoviesSlide,
  MovieSuperlativeSlide,
  DaysSlide,
  LoveSlide,
  WeddingsSlide,
  IMessage2Slide,
} from '@/components/story';
import type { SlideConfig } from '@/components/story';

export default function Home() {
  const slides: SlideConfig[] = [
    {
      id: 'intro',
      component: <IntroSlide />,
      backgroundColor: '#272727',
    },
    {
      id: 'stat-days',
      component: <DaysSlide />,
      backgroundColor: '#272727',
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
      backgroundColor: '#FFFFFF',
    },
    {
      id: 'messaging-intro',
      component: <MessagingIntroSlide />,
    },
    {
      id: 'travel-quiz',
      component: <TravelQuizSlide />,
    },
    {
      id: 'gaming',
      component: <GamingSlide />,
    },
    {
      id: 'travel-photo',
      component: (
        <PhotoSlide
          imageSrc=""
          caption="Our favorite destination"
          subcaption="Placeholder • 2025"
          backgroundClass="bg-travel"
        />
      ),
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
      id: 'relationship-title',
      component: (
        <TitleSlide
          title="Us"
          subtitle="Together in 2025"
          year="❤️"
          backgroundClass="bg-relationship"
        />
      ),
    },
    {
      id: 'finale',
      component: (
        <FinaleSlide
          headline="Here's to 2026"
          message="Another year of adventures, laughter, and love. I'm so proud of us and everything we've built together. Can't wait to see what next year brings."
          signature="— With all my love, Marco"
          backgroundClass="bg-finale"
        />
      ),
    },
    {
      id: 'imessage',
      component: <IMessageIntroSlide />,
      backgroundColor: '#272727',
    },
  ];

  return (
    <main className="w-screen h-screen overflow-hidden">
      <StoryContainer slides={slides} />
    </main>
  );
}
