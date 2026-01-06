'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { Category } from './CategoryCarousel';

interface FlippingCardProps {
  category: Category;
  isOpen: boolean;
  onClose: () => void;
  onClosingStart?: () => void;
  startRect: DOMRect | null;
}

export default function FlippingCard({
  category,
  isOpen,
  onClose,
  onClosingStart,
  startRect,
}: FlippingCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isScratching, setIsScratching] = useState(false);
  const [canScratch, setCanScratch] = useState(false);
  const [scratchKey, setScratchKey] = useState(0); // Force re-render of canvas
  const isDrawing = useRef(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  // 3D tilt state for parallax effect
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [shinePosition, setShinePosition] = useState({ x: 50, y: 50 });
  const maxTilt = 15;

  // Card dimensions - 80% viewport width, maintain aspect ratio
  const aspectRatio = 373 / 215;
  const [dimensions, setDimensions] = useState({ width: 373, height: 215 });

  // Calculate dimensions based on viewport
  useEffect(() => {
    const updateDimensions = () => {
      const vw = window.innerWidth * 0.8;
      const maxWidth = 600; // Cap max width
      const width = Math.min(vw, maxWidth);
      const height = width / aspectRatio;
      setDimensions({ width, height });
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // Get random message
  const [message] = useState(() => {
    const messages = category.messages;
    return messages[Math.floor(Math.random() * messages.length)];
  });

  // Animation states
  const [animationStyle, setAnimationStyle] = useState<React.CSSProperties>({});

  // Handle open animation
  useEffect(() => {
    if (isOpen && startRect) {
      setIsAnimating(true);
      setIsFlipped(false);
      setCanScratch(false);

      // Start position (from the clicked card) - NO rotation here, inner wrapper handles flip
      const startStyle: React.CSSProperties = {
        position: 'fixed',
        left: startRect.left,
        top: startRect.top,
        width: startRect.width,
        height: startRect.height,
        transition: 'none',
      };
      setAnimationStyle(startStyle);

      // Trigger animation to center after a frame
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const endStyle: React.CSSProperties = {
            position: 'fixed',
            left: '50%',
            top: '50%',
            width: dimensions.width,
            height: dimensions.height,
            transform: 'translate(-50%, -50%)',
            transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
          };
          setAnimationStyle(endStyle);
          setIsFlipped(true);

          // Enable scratching after animation
          setTimeout(() => {
            setIsAnimating(false);
            setCanScratch(true);
          }, 600);
        });
      });
    }
  }, [isOpen, startRect, dimensions]);

  // Track if we're closing (for fade timing)
  const [isClosing, setIsClosing] = useState(false);

  // Handle close animation
  const handleClose = useCallback(() => {
    if (!startRect || isAnimating) return;

    setIsAnimating(true);
    setIsClosing(true); // Signal to parent to start fading in UI
    setCanScratch(false);

    // Notify parent immediately so UI can start fading in
    onClosingStart?.();

    // Animate back to original position - NO rotation here, inner wrapper handles flip
    const closeStyle: React.CSSProperties = {
      position: 'fixed',
      left: startRect.left,
      top: startRect.top,
      width: startRect.width,
      height: startRect.height,
      transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
    };
    setAnimationStyle(closeStyle);
    setIsFlipped(false);

    // Reset scratch state and close after animation
    setTimeout(() => {
      setScratchKey(prev => prev + 1); // Reset canvas
      setIsAnimating(false);
      setIsClosing(false);
      onClose();
    }, 600);
  }, [startRect, isAnimating, onClose, onClosingStart]);

  // Add metallic sheen to canvas
  const addMetallicSheen = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const sheenGradient = ctx.createLinearGradient(0, 0, width, height);
    sheenGradient.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
    sheenGradient.addColorStop(0.3, 'rgba(255, 255, 255, 0.08)');
    sheenGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.12)');
    sheenGradient.addColorStop(0.7, 'rgba(0, 0, 0, 0.05)');
    sheenGradient.addColorStop(1, 'rgba(255, 255, 255, 0.1)');
    ctx.fillStyle = sheenGradient;
    ctx.fillRect(0, 0, width, height);
  }, []);

  // Create scratch surface - draws the colored overlay that will be scratched away
  const createScratchSurface = useCallback((canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas first
    ctx.clearRect(0, 0, width, height);

    if (category.pattern === 'hearts') {
      // Hearts pattern with red gradient
      const angleRad = (164 - 90) * (Math.PI / 180);
      const gradientLength = Math.sqrt(width * width + height * height);
      const centerX = width / 2;
      const centerY = height / 2;

      const gradient = ctx.createLinearGradient(
        centerX - Math.cos(angleRad) * gradientLength / 2,
        centerY - Math.sin(angleRad) * gradientLength / 2,
        centerX + Math.cos(angleRad) * gradientLength / 2,
        centerY + Math.sin(angleRad) * gradientLength / 2
      );
      gradient.addColorStop(0.05, 'rgba(255, 63, 31, 1)');
      gradient.addColorStop(1, 'rgba(238, 34, 0, 1)');

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Load heart pattern
      const heartImage = new Image();
      heartImage.src = '/heart-pattern.png';
      heartImage.onload = () => {
        const patternSize = width * 0.14;
        const scale = patternSize / heartImage.width;

        const patternCanvas = document.createElement('canvas');
        patternCanvas.width = patternSize;
        patternCanvas.height = heartImage.height * scale;
        const patternCtx = patternCanvas.getContext('2d');

        if (patternCtx) {
          patternCtx.drawImage(heartImage, 0, 0, patternSize, heartImage.height * scale);
          const pattern = ctx.createPattern(patternCanvas, 'repeat');
          if (pattern) {
            ctx.fillStyle = pattern;
            ctx.fillRect(0, 0, width, height);
          }
        }
        addMetallicSheen(ctx, width, height);
      };
    } else {
      // Solid color - parse hex and fill
      ctx.fillStyle = category.color;
      ctx.fillRect(0, 0, width, height);
      addMetallicSheen(ctx, width, height);
    }
  }, [category, addMetallicSheen]);

  // Initialize canvas when canScratch becomes true
  useEffect(() => {
    if (canScratch && canvasRef.current) {
      const canvas = canvasRef.current;
      // Set canvas internal dimensions to match display size
      canvas.width = dimensions.width;
      canvas.height = dimensions.height;
      // Draw the scratch surface
      createScratchSurface(canvas);
    }
  }, [canScratch, dimensions, scratchKey, createScratchSurface]);

  // Canvas style for proper scaling and touch handling
  const canvasStyle: React.CSSProperties = {
    touchAction: 'none',
    width: '100%',
    height: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 10,
  };

  // Handle 3D tilt on mouse/touch move
  const handleCardMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!canScratch || isAnimating) return;

    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const rotateY = ((e.clientX - centerX) / (rect.width / 2)) * maxTilt;
    const rotateX = ((centerY - e.clientY) / (rect.height / 2)) * maxTilt;

    setTilt({ rotateX, rotateY });

    const shineX = ((e.clientX - rect.left) / rect.width) * 100;
    const shineY = ((e.clientY - rect.top) / rect.height) * 100;
    setShinePosition({ x: shineX, y: shineY });
  }, [canScratch, isAnimating, maxTilt]);

  const handleCardMouseEnter = useCallback(() => {
    if (canScratch && !isAnimating) setIsHovering(true);
  }, [canScratch, isAnimating]);

  const handleCardMouseLeave = useCallback(() => {
    setIsHovering(false);
    setTilt({ rotateX: 0, rotateY: 0 });
    setShinePosition({ x: 50, y: 50 });
  }, []);

  // Scratch handlers
  const getCoordinates = useCallback((e: MouseEvent | TouchEvent): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();

    if ('touches' in e) {
      const touch = e.touches[0];
      if (!touch) return null;
      return {
        x: (touch.clientX - rect.left) * (dimensions.width / rect.width),
        y: (touch.clientY - rect.top) * (dimensions.height / rect.height),
      };
    }

    return {
      x: (e.clientX - rect.left) * (dimensions.width / rect.width),
      y: (e.clientY - rect.top) * (dimensions.height / rect.height),
    };
  }, [dimensions]);

  const scratch = useCallback((point: { x: number; y: number }, isTouch: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const brushSize = isTouch ? 50 : 40;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushSize;

    if (lastPoint.current) {
      ctx.beginPath();
      ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(point.x, point.y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
    }

    lastPoint.current = point;
  }, []);

  const handleScratchStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!canScratch) return;
    e.preventDefault();
    isDrawing.current = true;
    setIsScratching(true);

    const nativeEvent = e.nativeEvent as MouseEvent | TouchEvent;
    const point = getCoordinates(nativeEvent);
    const isTouch = 'touches' in nativeEvent;

    if (point) scratch(point, isTouch);
  }, [canScratch, getCoordinates, scratch]);

  const handleScratchMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing.current || !canScratch) return;
    e.preventDefault();

    const nativeEvent = e.nativeEvent as MouseEvent | TouchEvent;
    const point = getCoordinates(nativeEvent);
    const isTouch = 'touches' in nativeEvent;

    if (point) scratch(point, isTouch);
  }, [canScratch, getCoordinates, scratch]);

  const handleScratchEnd = useCallback(() => {
    isDrawing.current = false;
    lastPoint.current = null;
    setIsScratching(false);
  }, []);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 transition-opacity duration-500"
        style={{
          backgroundColor: '#FAF7F2',
          opacity: isFlipped && !isClosing ? 1 : 0,
        }}
      />

      {/* Back button */}
      <button
        onClick={handleClose}
        className="fixed top-6 left-6 z-50 px-4 py-2 text-sm font-medium rounded-full transition-all duration-300 font-[family-name:var(--font-inter)]"
        style={{
          backgroundColor: 'rgba(39, 39, 39, 0.1)',
          color: '#272727',
          opacity: isFlipped && !isAnimating ? 1 : 0,
          transform: isFlipped && !isAnimating ? 'translateX(0)' : 'translateX(-20px)',
          pointerEvents: isFlipped && !isAnimating ? 'auto' : 'none',
        }}
      >
        &larr; Back
      </button>

      {/* Flipping card container */}
      <div
        ref={containerRef}
        className="z-50"
        style={{
          ...animationStyle,
          transformStyle: 'preserve-3d',
          perspective: '1500px',
        }}
      >
        {/* Card inner wrapper for flip */}
        <div
          className="relative w-full h-full"
          style={{
            transformStyle: 'preserve-3d',
            transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          {/* Front face */}
          <div
            className="absolute inset-0 rounded-[16px] overflow-hidden"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.25)',
            }}
          >
            {/* Background */}
            <div
              className="absolute inset-0"
              style={{
                background: category.pattern === 'hearts'
                  ? 'linear-gradient(164deg, rgba(255, 63, 31, 1) 5%, rgba(238, 34, 0, 1) 100%)'
                  : category.color,
              }}
            />
            {category.pattern === 'hearts' && (
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage: 'url(/heart-pattern.png)',
                  backgroundRepeat: 'repeat',
                  backgroundSize: '14%',
                }}
              />
            )}
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 50%, rgba(0,0,0,0.05) 100%)',
              }}
            />
            <div className="absolute inset-0 rounded-[16px] border-2 border-white/30" />
          </div>

          {/* Back face (scratchable) - with parallax tilt */}
          <div
            ref={cardRef}
            className="absolute inset-0 rounded-[16px] overflow-hidden transition-transform duration-150 ease-out"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: `rotateY(180deg) ${canScratch && isHovering && !isScratching ? `rotateX(${tilt.rotateX}deg) rotateY(${-tilt.rotateY}deg) scale(1.02)` : ''}`,
              boxShadow: isHovering && canScratch && !isScratching
                ? `${tilt.rotateY * 0.5}px ${tilt.rotateX * 0.5 + 10}px 30px 5px rgba(0, 0, 0, 0.25)`
                : '0px 4px 20px rgba(0, 0, 0, 0.25)',
            }}
            onMouseMove={handleCardMouseMove}
            onMouseEnter={handleCardMouseEnter}
            onMouseLeave={handleCardMouseLeave}
          >
            {/* Message layer underneath */}
            <div className="absolute inset-0 flex items-center justify-center p-6 bg-gradient-to-br from-rose-50 to-amber-50">
              <p
                className="text-center text-gray-800 leading-relaxed font-medium font-[family-name:var(--font-inter)]"
                style={{ fontSize: Math.min(dimensions.width * 0.05, 24) }}
              >
                {message}
              </p>
            </div>

            {/* Scratch canvas */}
            <canvas
              key={scratchKey}
              ref={canvasRef}
              width={dimensions.width}
              height={dimensions.height}
              className="cursor-pointer"
              style={canvasStyle}
              onMouseDown={handleScratchStart}
              onMouseMove={handleScratchMove}
              onMouseUp={handleScratchEnd}
              onMouseLeave={handleScratchEnd}
              onTouchStart={handleScratchStart}
              onTouchMove={handleScratchMove}
              onTouchEnd={handleScratchEnd}
            />

            {/* Shine/reflection overlay for metallic effect */}
            <div
              className="absolute inset-0 pointer-events-none transition-opacity duration-150"
              style={{
                background: `
                  radial-gradient(ellipse 80% 50% at ${shinePosition.x}% ${shinePosition.y}%, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0.1) 30%, transparent 60%),
                  linear-gradient(${105 - tilt.rotateY}deg, transparent 0%, rgba(255, 255, 255, 0.1) 45%, rgba(255, 255, 255, 0.25) 50%, rgba(255, 255, 255, 0.1) 55%, transparent 100%)
                `,
                opacity: isHovering && canScratch && !isScratching ? 1 : 0,
                zIndex: 20,
              }}
            />

            {/* Border */}
            <div className="absolute inset-0 rounded-[16px] border-2 border-white/30 pointer-events-none" style={{ zIndex: 21 }} />
          </div>
        </div>
      </div>
    </>
  );
}
