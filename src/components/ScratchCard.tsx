'use client';

import { useRef, useEffect, useState, useCallback } from 'react';

interface ScratchCardProps {
  message: string;
  category?: string;
  categoryColor?: string;
  categoryPattern?: 'hearts' | 'none';
  width?: number;
  height?: number;
  revealThreshold?: number;
}

type CardState = 'unscratched' | 'scratching' | 'revealed';

export default function ScratchCard({
  message,
  category = 'Memories We Share',
  categoryColor = '#E07A5F',
  categoryPattern = 'none',
  width = 300,
  height = 200,
  revealThreshold = 0.7,
}: ScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [cardState, setCardState] = useState<CardState>('unscratched');
  const [scratchPercentage, setScratchPercentage] = useState(0);
  const isDrawing = useRef(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  // 3D tilt state
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [shinePosition, setShinePosition] = useState({ x: 50, y: 50 });

  // 3D settings
  const maxTilt = 20; // Maximum rotation in degrees

  // Brush size - larger for touch devices
  const getBrushSize = useCallback((isTouch: boolean) => {
    return isTouch ? 40 : 30;
  }, []);

  // Create the scratch surface based on category pattern
  const createScratchSurface = useCallback((ctx: CanvasRenderingContext2D) => {
    if (categoryPattern === 'hearts') {
      // Hearts pattern with red gradient background (from Figma: 164deg angle)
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

      // Load and tile the heart pattern on top
      const heartImage = new Image();
      heartImage.src = '/heart-pattern.png';
      heartImage.onload = () => {
        const patternSize = width * 0.14; // 14% from Figma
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

        // Add metallic sheen
        addMetallicSheen(ctx);
      };
    } else {
      // Solid color background
      ctx.fillStyle = categoryColor;
      ctx.fillRect(0, 0, width, height);

      // Add metallic sheen
      addMetallicSheen(ctx);
    }
  }, [width, height, categoryColor, categoryPattern]);

  // Add metallic sheen overlay
  const addMetallicSheen = (ctx: CanvasRenderingContext2D) => {
    const sheenGradient = ctx.createLinearGradient(0, 0, width, height);
    sheenGradient.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
    sheenGradient.addColorStop(0.3, 'rgba(255, 255, 255, 0.08)');
    sheenGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.12)');
    sheenGradient.addColorStop(0.7, 'rgba(0, 0, 0, 0.05)');
    sheenGradient.addColorStop(1, 'rgba(255, 255, 255, 0.1)');

    ctx.fillStyle = sheenGradient;
    ctx.fillRect(0, 0, width, height);
  };

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    createScratchSurface(ctx);
  }, [createScratchSurface]);

  // Calculate scratch percentage
  const calculateScratchPercentage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;

    const ctx = canvas.getContext('2d');
    if (!ctx) return 0;

    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    let transparentPixels = 0;
    const totalPixels = width * height;

    for (let i = 3; i < data.length; i += 4) {
      if (data[i] === 0) {
        transparentPixels++;
      }
    }

    return transparentPixels / totalPixels;
  }, [width, height]);

  // Get coordinates from event (accounting for 3D transform)
  const getCoordinates = useCallback((e: MouseEvent | TouchEvent): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();

    if ('touches' in e) {
      const touch = e.touches[0];
      if (!touch) return null;
      return {
        x: (touch.clientX - rect.left) * (width / rect.width),
        y: (touch.clientY - rect.top) * (height / rect.height),
      };
    }

    return {
      x: (e.clientX - rect.left) * (width / rect.width),
      y: (e.clientY - rect.top) * (height / rect.height),
    };
  }, [width, height]);

  // Draw scratch line
  const scratch = useCallback((point: { x: number; y: number }, isTouch: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = getBrushSize(isTouch);

    if (lastPoint.current) {
      ctx.beginPath();
      ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(point.x, point.y, getBrushSize(isTouch) / 2, 0, Math.PI * 2);
      ctx.fill();
    }

    lastPoint.current = point;
  }, [getBrushSize]);

  // Check if should reveal
  const checkReveal = useCallback(() => {
    const percentage = calculateScratchPercentage();
    setScratchPercentage(percentage);

    if (percentage >= revealThreshold && cardState !== 'revealed') {
      setCardState('revealed');
    }
  }, [calculateScratchPercentage, revealThreshold, cardState]);

  // Handle 3D tilt on mouse move over card
  const handleCardMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Calculate rotation based on mouse position relative to center
    const rotateY = ((e.clientX - centerX) / (rect.width / 2)) * maxTilt;
    const rotateX = ((centerY - e.clientY) / (rect.height / 2)) * maxTilt;

    setTilt({ rotateX, rotateY });

    // Update shine position (percentage from 0-100)
    const shineX = ((e.clientX - rect.left) / rect.width) * 100;
    const shineY = ((e.clientY - rect.top) / rect.height) * 100;
    setShinePosition({ x: shineX, y: shineY });
  }, [maxTilt]);

  const handleCardMouseEnter = useCallback(() => {
    setIsHovering(true);
  }, []);

  const handleCardMouseLeave = useCallback(() => {
    setIsHovering(false);
    setTilt({ rotateX: 0, rotateY: 0 });
    setShinePosition({ x: 50, y: 50 });
  }, []);

  // Handle start scratching
  const handleStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (cardState === 'revealed') return;

    e.preventDefault();
    isDrawing.current = true;

    if (cardState === 'unscratched') {
      setCardState('scratching');
    }

    const nativeEvent = e.nativeEvent as MouseEvent | TouchEvent;
    const point = getCoordinates(nativeEvent);
    const isTouch = 'touches' in nativeEvent;

    if (point) {
      scratch(point, isTouch);
    }
  }, [cardState, getCoordinates, scratch]);

  // Handle scratching movement
  const handleMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing.current || cardState === 'revealed') return;

    e.preventDefault();

    const nativeEvent = e.nativeEvent as MouseEvent | TouchEvent;
    const point = getCoordinates(nativeEvent);
    const isTouch = 'touches' in nativeEvent;

    if (point) {
      scratch(point, isTouch);
    }
  }, [cardState, getCoordinates, scratch]);

  // Handle stop scratching
  const handleEnd = useCallback(() => {
    isDrawing.current = false;
    lastPoint.current = null;
    checkReveal();
  }, [checkReveal]);

  // Apply reveal effect with subtle metallic remnants
  const applyRevealEffect = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Create scattered remnant particles with subtle metallic tint
    ctx.globalCompositeOperation = 'source-over';

    const particleCount = 25;
    for (let i = 0; i < particleCount; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = Math.random() * 6 + 2;
      const opacity = Math.random() * 0.15 + 0.05;

      // Subtle gray/silver remnants that work with any color
      const gray = Math.floor(180 + Math.random() * 50);
      ctx.fillStyle = `rgba(${gray}, ${gray}, ${gray}, ${opacity})`;
      ctx.beginPath();
      ctx.ellipse(x, y, size, size * 0.6, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // Add some edge remnants
    for (let i = 0; i < 12; i++) {
      const edge = Math.floor(Math.random() * 4);
      let x, y;

      switch (edge) {
        case 0: x = Math.random() * width; y = Math.random() * 15; break;
        case 1: x = Math.random() * width; y = height - Math.random() * 15; break;
        case 2: x = Math.random() * 15; y = Math.random() * height; break;
        default: x = width - Math.random() * 15; y = Math.random() * height;
      }

      const size = Math.random() * 12 + 4;
      const gray = Math.floor(200 + Math.random() * 40);
      ctx.fillStyle = `rgba(${gray}, ${gray}, ${gray}, ${Math.random() * 0.2 + 0.1})`;
      ctx.beginPath();
      ctx.ellipse(x, y, size, size * 0.5, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [width, height]);

  // Apply reveal effect when state changes to revealed
  useEffect(() => {
    if (cardState === 'revealed') {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Clear most of the canvas
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 1)';
      ctx.fillRect(0, 0, width, height);

      // Add remnant particles
      applyRevealEffect();
    }
  }, [cardState, width, height, applyRevealEffect]);

  // Calculate dynamic shadow based on tilt
  const shadowX = -tilt.rotateY * 0.5;
  const shadowY = tilt.rotateX * 0.5;
  const shadowBlur = isHovering ? 30 : 20;
  const shadowSpread = isHovering ? 5 : 0;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* 3D Card wrapper - maintains perspective and handles responsive scaling */}
      <div
        className="relative w-full"
        style={{
          perspective: '1000px',
          perspectiveOrigin: 'center',
          maxWidth: width,
          aspectRatio: `${width} / ${height}`,
        }}
      >
        {/* Card container with 3D transform */}
        <div
          ref={cardRef}
          className="relative w-full h-full rounded-[16px] overflow-hidden transition-transform duration-150 ease-out"
          style={{
            transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) ${isHovering ? 'scale(1.02)' : 'scale(1)'}`,
            transformStyle: 'preserve-3d',
            boxShadow: `${shadowX}px ${shadowY + 10}px ${shadowBlur}px ${shadowSpread}px rgba(0, 0, 0, 0.25)`,
          }}
          onMouseMove={handleCardMouseMove}
          onMouseEnter={handleCardMouseEnter}
          onMouseLeave={handleCardMouseLeave}
        >
          {/* Message layer (underneath) */}
          <div
            className="absolute inset-0 flex items-center justify-center p-8 bg-gradient-to-br from-rose-50 to-amber-50"
          >
            <p className="text-center text-gray-800 text-xl leading-relaxed font-medium font-[family-name:var(--font-geist-sans)]">
              {message}
            </p>
          </div>

          {/* Scratch canvas (on top) */}
          <canvas
            ref={canvasRef}
            width={width}
            height={height}
            className="absolute inset-0 w-full h-full cursor-pointer"
            style={{ touchAction: 'none' }}
            onMouseDown={handleStart}
            onMouseMove={handleMove}
            onMouseUp={handleEnd}
            onMouseLeave={handleEnd}
            onTouchStart={handleStart}
            onTouchMove={handleMove}
            onTouchEnd={handleEnd}
          />

          {/* Shine/reflection overlay - enhanced metallic effect */}
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-150"
            style={{
              background: `
                radial-gradient(ellipse 80% 50% at ${shinePosition.x}% ${shinePosition.y}%, rgba(255, 255, 255, 0.5) 0%, rgba(255, 200, 200, 0.2) 25%, transparent 50%),
                linear-gradient(${105 + tilt.rotateY}deg, transparent 0%, rgba(255, 255, 255, 0.15) 45%, rgba(255, 255, 255, 0.3) 50%, rgba(255, 255, 255, 0.15) 55%, transparent 100%)
              `,
              opacity: isHovering ? 1 : 0,
            }}
          />

          {/* Card border overlay */}
          <div className="absolute inset-0 rounded-[16px] border-2 border-white/30 pointer-events-none" />
        </div>
      </div>

    </div>
  );
}
