import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BlurText from './BlurText';
import { useSettings } from '../hooks/useSettings.jsx';
import { getHeroFontFamily, getHeroFontMeta } from '../lib/fonts';

const Hero = ({ onSelectCar, cars: CARS = [], loading = false }) => {
  const [activeCar, setActiveCar] = useState(null);
  const settings = useSettings();

  const scrollRef = useRef(null);
  const pointerDownPosRef = useRef(null);
  const [isInteracting, setIsInteracting] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [textIndex, setTextIndex] = useState(0);

  const heroTexts = [
    { text: settings.hero_text_1, size: settings.hero_text_1_size, color: settings.hero_text_1_color, id: 1 },
    { text: settings.hero_text_2, size: settings.hero_text_2_size, color: settings.hero_text_2_color, id: 2 },
    { text: settings.hero_text_3, size: settings.hero_text_3_size, color: settings.hero_text_3_color, id: 3 }
  ].filter(t => t.text && t.text.trim() !== '');

  useEffect(() => {
    if (heroTexts.length <= 1) return;
    const interval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % heroTexts.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [heroTexts.length]);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Set first car as active when cars are loaded
  useEffect(() => {
    if (CARS.length > 0 && !activeCar) {
      setActiveCar(CARS[0]);
    }
  }, [CARS, activeCar]);

  // Handle auto-scroll with interaction support
  useEffect(() => {
    let animationFrame;
    const scroll = () => {
      const el = scrollRef.current;
      if (el) {
        if (!isInteracting) {
          el.scrollLeft += 1.2;
        }
        const half = el.scrollWidth / 2;
        if (half > 0 && el.scrollLeft >= half) {
          el.scrollLeft -= half;
        }
      }
      animationFrame = requestAnimationFrame(scroll);
    };

    animationFrame = requestAnimationFrame(scroll);
    return () => cancelAnimationFrame(animationFrame);
  }, [isInteracting, CARS.length]);

  if (loading || !activeCar) {
    return <div className="hero-loading-placeholder" />;
  }

  const carouselCars = CARS.length > 0 ? [...CARS, ...CARS] : [];
  const currentText = heroTexts[textIndex % Math.max(1, heroTexts.length)];
  const heroFontMeta = getHeroFontMeta(settings.hero_font);
  const heroFontFamily = getHeroFontFamily(settings.hero_font);

  return (
    <section className="hero">
      {/* Preload active image for performance */}
      <img src={settings.hero_bg || activeCar.image} alt="" style={{ display: 'none' }} fetchPriority="high" />

      {/* Background with Overlay */}
      <AnimatePresence mode="wait">
        {isMobile && settings.banner_url_mobile ? (
          <motion.div
            key="mobile-banner"
            className="hero-bg-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            style={{
              backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.5), rgba(0,0,0,0.2), rgba(0,0,0,0.8)), url(${settings.banner_url_mobile})`,
            }}
          />
        ) : (
          <motion.div
            key={activeCar.id}
            className="hero-bg-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 1.2, ease: 'easeInOut' } }}
            style={{
              backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.85) 15%, rgba(0,0,0,0.15) 85%), url(${settings.hero_bg || activeCar.image})`,
            }}
          />
        )}
      </AnimatePresence>

      {/* Alternating Texts Overlay */}
      {currentText && (
        <div className="hero-text-overlay">
          <BlurText
            key={`${textIndex}-${currentText.id}-${settings.hero_font || 'Montserrat'}`}
            text={currentText.text}
            delay={50}
            animateBy="letters"
            direction="top"
            className="hero-blur-text"
            singleLineAutoFit
            baseScale={Number(currentText.size) || 1}
            style={{
              color: currentText.color || '#ffffff',
              fontFamily: heroFontFamily,
              fontWeight: heroFontMeta.weight,
              letterSpacing: heroFontMeta.tracking
            }}
          />
        </div>
      )}

      {/* Carousel Miniatures at the bottom - Infinite Scroll */}
      <div className="hero-carousel-wrap">
        <div className="hero-carousel">
          <div
            ref={scrollRef}
            className="hero-carousel-list"
            onMouseEnter={() => setIsInteracting(true)}
            onMouseLeave={() => setIsInteracting(false)}
            onTouchStart={() => setIsInteracting(true)}
            onTouchEnd={() => setIsInteracting(false)}
            onTouchCancel={() => setIsInteracting(false)}
          >
            {carouselCars.map((car, index) => (
              <div
                key={`${car.id}-${index}`}
                role="button"
                tabIndex={0}
                aria-label={`Ver detalhes de ${car.name}`}
                className={`hero-carousel-card ${activeCar.id === car.id ? 'active' : ''}`}
                onPointerDown={(e) => {
                  pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
                }}
                onClick={(e) => {
                  const start = pointerDownPosRef.current;
                  pointerDownPosRef.current = null;
                  if (start && (Math.abs(e.clientX - start.x) > 8 || Math.abs(e.clientY - start.y) > 8)) {
                    return;
                  }
                  setActiveCar(car);
                  onSelectCar?.(car);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveCar(car);
                    onSelectCar?.(car);
                  }
                }}
              >
                <div className="hero-carousel-thumb">
                  <img
                    src={car.image}
                    alt={car.name}
                    loading={index < 8 ? 'eager' : 'lazy'}
                    decoding="async"
                    draggable={false}
                    className="hero-carousel-img"
                  />
                  <div className="hero-carousel-info">
                    <span className="hero-carousel-name">{car.name}</span>
                    <span className="hero-carousel-year">{car.year}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
