'use client';

import { useEffect, useState, useRef } from 'react';
import gsap from 'gsap';

interface Message {
  id: number;
  text: string;
  sender: 'you' | 'pj';
  showTail: boolean;
}

interface iMessageIntroSlideProps {
  isActive?: boolean;
}

// Message script - tails appear on last message before sender switch
const MESSAGES: Message[] = [
  { id: 1, text: 'good morning mamaii ❤️', sender: 'you', showTail: true },
  { id: 2, text: 'good morning 🥰', sender: 'pj', showTail: true },
  { id: 3, text: 'ok so i finally finished ur christmas present', sender: 'you', showTail: true },
  { id: 4, text: 'wait what 😭', sender: 'pj', showTail: false },
  { id: 5, text: 'it\'s january', sender: 'pj', showTail: true },
  { id: 6, text: 'i know i know', sender: 'you', showTail: false },
  { id: 7, text: 'i had to crunch the numbers lalaii it took time okie', sender: 'you', showTail: true },
  { id: 8, text: 'crunch the numbers???', sender: 'pj', showTail: false },
  { id: 9, text: 'marco what did u make me 😭😭😭', sender: 'pj', showTail: true },
  { id: 10, text: 'you\'ll see 🙂', sender: 'you', showTail: true },
];

// Timing configuration (in ms) - slowed down for realism
const TIMING = {
  initialDelay: 1000,
  typingDuration: { min: 1800, max: 2800 },
  pauseBetweenMessages: { min: 500, max: 900 },
  pauseBeforeTyping: { min: 600, max: 1200 },
  ctaDelay: 1000,
};

// iOS-style typing indicator with three bouncing dots
function TypingIndicator({ sender }: { sender: 'you' | 'pj' }) {
  const dotsRef = useRef<HTMLDivElement>(null);
  const isPJ = sender === 'pj';

  useEffect(() => {
    if (!dotsRef.current) return;

    const dots = dotsRef.current.querySelectorAll('.typing-dot');
    const tl = gsap.timeline({ repeat: -1 });

    dots.forEach((dot, i) => {
      tl.to(dot, {
        y: -4,
        duration: 0.3,
        ease: 'power2.out',
      }, i * 0.15)
      .to(dot, {
        y: 0,
        duration: 0.3,
        ease: 'power2.in',
      }, i * 0.15 + 0.3);
    });

    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div className={`flex ${isPJ ? 'justify-end' : 'justify-start'} px-4`}>
      <div
        className={`
          rounded-[18px] px-4 py-3 flex items-center gap-1
          ${isPJ ? 'bg-[#007AFF]' : 'bg-[#E9E9EB]'}
        `}
      >
        <div ref={dotsRef} className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`
                typing-dot w-2 h-2 rounded-full
                ${isPJ ? 'bg-white/70' : 'bg-[#8E8E93]'}
              `}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// Message bubble component
function MessageBubble({
  message,
  visible,
  onRef,
  textRef,
}: {
  message: Message;
  visible: boolean;
  onRef?: (el: HTMLDivElement | null) => void;
  textRef?: (el: HTMLDivElement | null) => void;
}) {
  const isPJ = message.sender === 'pj';

  return (
    <div
      ref={onRef}
      className={`
        flex ${isPJ ? 'justify-end' : 'justify-start'} ds-page-padding
        ${visible ? '' : 'opacity-0 pointer-events-none'}
      `}
    >
      <div
        ref={textRef}
        className={`
          rounded-[18px] px-3 py-[6px] overflow-hidden max-w-[260px] ds-body
          ${isPJ ? 'bg-[#007AFF] ds-text-primary' : 'bg-[#E9E9EB] ds-text-primary-dark'}
        `}
      >
        <span className="message-text inline-block">
          {message.text}
        </span>
      </div>
    </div>
  );
}

export default function IMessageIntroSlide({
  isActive,
}: iMessageIntroSlideProps) {
  const [visibleMessages, setVisibleMessages] = useState<number[]>([]);
  const [showTyping, setShowTyping] = useState(false);
  const [currentTypingSender, setCurrentTypingSender] = useState<'you' | 'pj'>('you');
  const [showCTA, setShowCTA] = useState(false);
  const [animationComplete, setAnimationComplete] = useState(false);

  const messageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bubbleRefs = useRef<(HTMLDivElement | null)[]>([]);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const typingIndicatorRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const swipeHintRef = useRef<HTMLDivElement>(null);

  // Track if we ever started the animation
  const hasStartedRef = useRef(false);

  // Random timing helper
  const randomBetween = (min: number, max: number) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  // Animation sequence
  useEffect(() => {
    if (!isActive || animationComplete) return;

    hasStartedRef.current = true;
    let cancelled = false;
    const timeouts: NodeJS.Timeout[] = [];

    const animateMessage = (index: number) => {
      const message = MESSAGES[index];
      const messageEl = messageRefs.current[index];
      const bubbleEl = bubbleRefs.current[index];

      // First, animate all existing visible messages upward with bounce
      const visibleEls = messageRefs.current.slice(0, index).filter(el => el !== null);
      if (visibleEls.length > 0) {
        gsap.to(visibleEls, {
          y: '-=8',
          duration: 0.2,
          ease: 'elastic.out(1, 0.5)',
          stagger: 0.01,
        });
      }

      if (messageEl && bubbleEl) {
        const narrowWidth = 56;
        const textEl = bubbleEl.querySelector('.message-text');

        setVisibleMessages(prev => [...prev, message.id]);

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            const finalWidth = bubbleEl.scrollWidth;
            const finalHeight = bubbleEl.scrollHeight;

            gsap.set(bubbleEl, {
              width: narrowWidth,
              height: finalHeight,
              opacity: 0,
              filter: 'blur(10px)',
              overflow: 'hidden',
            });

            gsap.set(messageEl, {
              opacity: 1,
              y: 15,
            });

            if (textEl) {
              gsap.set(textEl, { opacity: 0 });
            }

            gsap.to(messageEl, {
              y: 0,
              duration: 0.2,
              ease: 'power2.out',
            });

            gsap.to(bubbleEl, {
              width: finalWidth,
              opacity: 1,
              filter: 'blur(0px)',
              duration: 0.2,
              ease: 'power2.out',
              onComplete: () => {
                gsap.set(bubbleEl, { clearProps: 'width,height,filter,overflow' });
                if (textEl) {
                  gsap.to(textEl, {
                    opacity: 1,
                    duration: 0.12,
                    ease: 'power2.out',
                  });
                }
              }
            });
          });
        });
      } else {
        setVisibleMessages(prev => [...prev, message.id]);
        if (messageEl) {
          gsap.fromTo(messageEl,
            { opacity: 0, y: 15, filter: 'blur(10px)' },
            { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.2, ease: 'power2.out' }
          );
        }
      }
    };

    const runSequence = async () => {
      await new Promise(r => {
        const t = setTimeout(r, TIMING.initialDelay);
        timeouts.push(t);
      });

      for (let i = 0; i < MESSAGES.length; i++) {
        if (cancelled) return;

        const message = MESSAGES[i];
        const nextMessage = MESSAGES[i + 1];

        setCurrentTypingSender(message.sender);
        setShowTyping(true);

        const typingDuration = randomBetween(
          TIMING.typingDuration.min,
          TIMING.typingDuration.max
        );
        await new Promise(r => {
          const t = setTimeout(r, typingDuration);
          timeouts.push(t);
        });

        if (cancelled) return;

        setShowTyping(false);
        animateMessage(i);

        const pauseDuration = randomBetween(
          TIMING.pauseBetweenMessages.min,
          TIMING.pauseBetweenMessages.max
        );
        await new Promise(r => {
          const t = setTimeout(r, pauseDuration);
          timeouts.push(t);
        });

        if (nextMessage && nextMessage.sender !== message.sender) {
          const extraPause = randomBetween(
            TIMING.pauseBeforeTyping.min,
            TIMING.pauseBeforeTyping.max
          );
          await new Promise(r => {
            const t = setTimeout(r, extraPause);
            timeouts.push(t);
          });
        }
      }

      if (cancelled) return;

      await new Promise(r => {
        const t = setTimeout(r, TIMING.ctaDelay);
        timeouts.push(t);
      });

      if (cancelled) return;

      // Show CTA and swipe hint
      setShowCTA(true);
      setAnimationComplete(true);

      if (ctaRef.current) {
        gsap.fromTo(ctaRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }
        );
      }

      // Animate swipe hint with floating animation
      if (swipeHintRef.current) {
        gsap.fromTo(swipeHintRef.current,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            delay: 0.3,
            ease: 'power2.out',
            onComplete: () => {
              // Start continuous floating animation
              if (swipeHintRef.current) {
                gsap.to(swipeHintRef.current, {
                  y: -8,
                  duration: 1,
                  ease: 'sine.inOut',
                  repeat: -1,
                  yoyo: true,
                });
              }
            }
          }
        );
      }
    };

    runSequence();

    return () => {
      cancelled = true;
      timeouts.forEach(t => clearTimeout(t));
    };
  }, [isActive, animationComplete]);

  // When slide becomes inactive, reset the animation
  useEffect(() => {
    if (!isActive && hasStartedRef.current) {
      // Reset all state
      setVisibleMessages([]);
      setShowTyping(false);
      setShowCTA(false);
      setAnimationComplete(false);
      hasStartedRef.current = false;
    }
  }, [isActive]);

  return (
    <div className="absolute inset-0" style={{ backgroundColor: 'var(--bg-primary)' }}>

      {/* Content */}
      <div className="absolute inset-0 flex flex-col">
        {/* Messages container - positioned higher on screen */}
        <div className="flex-1 flex flex-col justify-center relative" style={{ marginTop: '-10vh' }}>
          <div
            ref={messagesContainerRef}
            className="flex flex-col max-w-md mx-auto w-full px-2"
          >
            {MESSAGES.map((message, index) => {
              const prevMessage = MESSAGES[index - 1];
              const isConsecutive = prevMessage && prevMessage.sender === message.sender;

              return (
                <div
                  key={message.id}
                  style={{ marginTop: index === 0 ? 0 : isConsecutive ? '2px' : '10px' }}
                >
                  <MessageBubble
                    message={message}
                    visible={visibleMessages.includes(message.id)}
                    onRef={(el) => { messageRefs.current[index] = el; }}
                    textRef={(el) => { bubbleRefs.current[index] = el; }}
                  />
                </div>
              );
            })}

            {/* CTA Section - right below the last message */}
            <div
              ref={ctaRef}
              className={`flex flex-col items-center mt-10 ${showCTA ? '' : 'opacity-0 pointer-events-none'}`}
            >
              {/* Button text (no background) */}
              <div className="ds-header ds-text-primary-dark px-8 py-4">
                Let&apos;s take a journey
              </div>

              {/* Swipe up hint with floating animation */}
              <div
                ref={swipeHintRef}
                className="mt-2 ds-label ds-text-tertiary-dark opacity-0"
              >
                Swipe up
              </div>
            </div>
          </div>

          {/* Typing indicator - absolutely positioned so it doesn't shift messages */}
          {showTyping && (
            <div
              ref={typingIndicatorRef}
              className="absolute left-0 right-0 max-w-md mx-auto px-2"
              style={{ bottom: 'calc(50% - 10vh - 60px)' }}
            >
              <TypingIndicator sender={currentTypingSender} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
