'use client';

import { useState, useCallback, useEffect } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import CategoryCard, { Category } from './CategoryCard';

// Categories from README
const categories: Category[] = [
  {
    id: 'love',
    name: 'What I love about you',
    color: 'linear-gradient(164deg, rgba(255, 63, 31, 1) 5%, rgba(238, 34, 0, 1) 100%)',
    pattern: 'hearts',
    messages: [
      'Your laugh when something truly surprises you',
      'How you always know exactly what to say',
      'The way you care so deeply about the people you love',
    ],
  },
  {
    id: 'memories',
    name: 'Memories we share',
    color: '#E07A5F', // Terracotta from Figma
    pattern: 'none',
    messages: [
      'Remember our first road trip to Big Sur?',
      'That time we got lost and found the best restaurant',
      'Our first holiday together',
    ],
  },
  {
    id: 'dates',
    name: 'Date ideas',
    color: '#81B29A', // Sage green
    pattern: 'none',
    messages: [
      'Sunset picnic at our favorite spot',
      'Cooking class together',
      'Stargazing adventure',
    ],
  },
  {
    id: 'open-when',
    name: 'Open when...',
    color: '#F2CC8F', // Warm yellow
    pattern: 'none',
    messages: [
      'Open when you need a smile',
      'Open when you miss me',
      'Open when you need encouragement',
    ],
  },
  {
    id: 'coupons',
    name: 'Coupons',
    color: '#3D405B', // Deep navy
    pattern: 'none',
    messages: [
      'One free backrub - redeemable anytime',
      'Movie night: your pick, no complaints',
      'Breakfast in bed',
    ],
  },
  {
    id: 'reasons',
    name: 'Reasons to smile',
    color: '#9B72AA', // Soft purple
    pattern: 'none',
    messages: [
      "You're doing amazing, even when it doesn't feel like it",
      "I believe in you, always",
      "You make the world better just by being you",
    ],
  },
];

interface CategoryCarouselProps {
  onCategorySelect: (category: Category, rect: DOMRect) => void;
  selectedCategory: Category | null;
  isCardOpen: boolean;
}

export default function CategoryCarousel({
  onCategorySelect,
  selectedCategory,
  isCardOpen,
}: CategoryCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: 'center',
    skipSnaps: false,
    dragFree: false,
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(true);

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Update selected index when carousel scrolls
  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi, onSelect]);

  // Handle card selection
  const handleCardSelect = (category: Category, rect: DOMRect) => {
    onCategorySelect(category, rect);
  };

  // Get current category name for display
  const currentCategory = categories[selectedIndex];

  // Desktop view - show all cards in a grid
  if (!isMobile) {
    return (
      <div
        className="w-full px-8 transition-opacity duration-300"
        style={{ opacity: isCardOpen ? 0 : 1, pointerEvents: isCardOpen ? 'none' : 'auto' }}
      >
        {/* Grid of cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {categories.map((category) => (
            <div key={category.id} className="flex flex-col items-center gap-3">
              <CategoryCard
                category={category}
                isSelected={selectedCategory?.id === category.id}
                onSelect={handleCardSelect}
                isHidden={isCardOpen}
              />
              <span
                className="text-base font-semibold text-center font-[family-name:var(--font-inter)] transition-opacity duration-300"
                style={{
                  color: '#272727',
                  letterSpacing: '-0.04em',
                  opacity: isCardOpen ? 0 : 1,
                }}
              >
                {category.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Mobile view - carousel
  return (
    <div
      className="w-full flex flex-col items-center transition-opacity duration-300"
      style={{ opacity: isCardOpen ? 0 : 1, pointerEvents: isCardOpen ? 'none' : 'auto' }}
    >
      {/* Embla Carousel - edge to edge */}
      <div className="w-full py-4 -my-4">
        <div className="w-full overflow-hidden" ref={emblaRef}>
          <div className="flex py-4">
          {categories.map((category, index) => (
            <div
              key={category.id}
              className="flex-shrink-0 flex justify-center px-2"
              style={{
                flexBasis: '88%',
                marginLeft: index === 0 ? '6%' : 0,
                marginRight: index === categories.length - 1 ? '6%' : 0,
              }}
            >
              <CategoryCard
                category={category}
                isSelected={selectedCategory?.id === category.id}
                onSelect={handleCardSelect}
                isHidden={isCardOpen}
              />
            </div>
          ))}
          </div>
        </div>
      </div>

      {/* Category Title */}
      <h2
        className="mt-6 text-base font-semibold text-center font-[family-name:var(--font-inter)] transition-opacity duration-300"
        style={{
          color: '#272727',
          letterSpacing: '-0.04em',
          opacity: isCardOpen ? 0 : 1,
        }}
      >
        {currentCategory?.name}
      </h2>

      {/* Pagination Dots */}
      <div
        className="flex items-center mt-4 transition-opacity duration-300"
        style={{
          gap: '10.67px',
          opacity: isCardOpen ? 0 : 1,
        }}
      >
        {categories.map((_, index) => (
          <button
            key={index}
            className="rounded-full transition-all duration-200"
            style={{
              width: 8,
              height: 8,
              backgroundColor: index === selectedIndex
                ? '#272727'
                : 'rgba(0, 0, 0, 0.1)',
            }}
            onClick={() => emblaApi?.scrollTo(index)}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

export { categories };
export type { Category };
