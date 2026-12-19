import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Gauge, Zap, Cog, Maximize2, ChevronLeft, ChevronRight } from 'lucide-react';
import GlareHover from './GlareHover';
import { useSettings } from '../hooks/useSettings.jsx';
import './CarModal.css';

const CarModal = ({ car, isOpen, onClose }) => {
  const settings = useSettings();
  const whatsappNumber = settings.whatsapp_number || '5511995819077';

  const images = useMemo(() => {
    if (!car) return [];
    const list = Array.isArray(car.gallery) ? car.gallery.filter(Boolean) : [];
    if (car.image && !list.includes(car.image)) {
      return [car.image, ...list];
    }
    return list.length > 0 ? list : (car.image ? [car.image] : []);
  }, [car]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const touchStartXRef = useRef(null);
  const swipedRef = useRef(false);

  const activeImage = images[activeIndex] || car?.image || '';
  const hasMultiple = images.length > 1;

  // Reset image index when car changes or modal reopens
  useEffect(() => {
    if (car) {
      setActiveIndex(0);
      setIsZoomed(false);
    }
  }, [car, isOpen]);

  const goPrev = useCallback(() => {
    if (images.length < 2) return;
    setActiveIndex(prev => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  const goNext = useCallback(() => {
    if (images.length < 2) return;
    setActiveIndex(prev => (prev + 1) % images.length);
  }, [images.length]);

  // Keyboard navigation + Escape handling
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isZoomed) setIsZoomed(false);
        else onClose?.();
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      } else if (e.key === 'ArrowRight') {
        goNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isZoomed, goPrev, goNext, onClose]);

  // Lock body scroll while modal is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
    swipedRef.current = false;
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current == null || !hasMultiple) return;
    const endX = e.changedTouches[0]?.clientX;
    if (endX == null) return;
    const deltaX = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(deltaX) > 40) {
      swipedRef.current = true;
      if (deltaX < 0) goNext();
      else goPrev();
    }
  };

  const handleMainImageClick = () => {
    if (swipedRef.current) {
      swipedRef.current = false;
      return;
    }
    setIsZoomed(true);
  };

  if (!car) return null;

  const kmText = car.km ? (/km/i.test(car.km) ? car.km : `${car.km} km`) : '-';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="modal-backdrop"
          />

          {/* Modal Wrapper for Centering */}
          <div className="modal-wrapper">
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.96 }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
              className="modal-content glass-effect"
              role="dialog"
              aria-modal="true"
              aria-label={car.name}
            >
              <button
                type="button"
                className="modal-close"
                onClick={onClose}
                aria-label="Fechar detalhes do veículo"
              >
                <X size={22} strokeWidth={1.75} />
              </button>

              <div className="modal-grid">
                {/* Gallery Section */}
                <div className="modal-gallery">
                  <div
                    className="main-image-container"
                    onClick={handleMainImageClick}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                  >
                    <img src={activeImage} alt={`${car.name} - foto ${activeIndex + 1}`} className="main-image" />

                    {hasMultiple && (
                      <>
                        <button
                          type="button"
                          className="gallery-nav-btn gallery-nav-prev"
                          onClick={(e) => { e.stopPropagation(); goPrev(); }}
                          aria-label="Foto anterior"
                        >
                          <ChevronLeft size={20} />
                        </button>
                        <button
                          type="button"
                          className="gallery-nav-btn gallery-nav-next"
                          onClick={(e) => { e.stopPropagation(); goNext(); }}
                          aria-label="Próxima foto"
                        >
                          <ChevronRight size={20} />
                        </button>
                        <span className="gallery-counter">
                          {activeIndex + 1} / {images.length}
                        </span>
                      </>
                    )}

                    <div className="zoom-hint">
                      <Maximize2 size={15} strokeWidth={1.5} />
                      <span>Ampliar</span>
                    </div>
                  </div>

                  {hasMultiple && (
                    <div className="thumbnail-row">
                      {images.map((img, idx) => (
                        <button
                          type="button"
                          key={`${idx}-${img}`}
                          className={`thumbnail ${activeIndex === idx ? 'active' : ''}`}
                          onClick={() => setActiveIndex(idx)}
                          aria-label={`Ver foto ${idx + 1} de ${car.name}`}
                        >
                          <img src={img} alt={`${car.name} ${idx + 1}`} loading="lazy" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Details Section */}
                <div className="modal-details">
                  <span className="modal-brand">{car.brand}</span>
                  <h2 className="modal-title">{car.name}</h2>
                  {car.description && (
                    <p className="modal-description">{car.description}</p>
                  )}

                  <div className="modal-specs-grid">
                    <div className="modal-spec-item">
                      <Calendar size={18} strokeWidth={1.5} className="gold-text spec-icon" />
                      <div className="spec-text">
                        <span className="spec-label">Ano</span>
                        <span className="spec-value">{car.year || '-'}</span>
                      </div>
                    </div>
                    <div className="modal-spec-item">
                      <Gauge size={18} strokeWidth={1.5} className="gold-text spec-icon" />
                      <div className="spec-text">
                        <span className="spec-label">Quilometragem</span>
                        <span className="spec-value">{kmText}</span>
                      </div>
                    </div>
                    <div className="modal-spec-item">
                      <Zap size={18} strokeWidth={1.5} className="gold-text spec-icon" />
                      <div className="spec-text">
                        <span className="spec-label">Motor</span>
                        <span className="spec-value">{car.engine || '-'}</span>
                      </div>
                    </div>
                    <div className="modal-spec-item">
                      <Cog size={18} strokeWidth={1.5} className="gold-text spec-icon" />
                      <div className="spec-text">
                        <span className="spec-label">Câmbio</span>
                        <span className="spec-value">{car.transmission || '-'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="modal-footer">
                    <div className="modal-price-container">
                      <span className="price-label">Valor sugerido</span>
                      <span className="modal-price">{car.price}</span>
                    </div>

                    <div className="modal-actions">
                      <GlareHover borderRadius="12px" width="100%">
                        <button
                          type="button"
                          className="contact-btn saiba-mais-btn"
                          onClick={() => {
                            const message = `🚀 *Interesse em Veículo - Brito Motors* 🚀\n\n` +
                                           `Olá! Gostaria de mais informações e simular um financiamento para este veículo:\n\n` +
                                           `🚗 *Modelo:* ${car.name}\n` +
                                           `🏷️ *Marca:* ${car.brand}\n` +
                                           `📅 *Ano:* ${car.year}\n` +
                                           `🛣️ *Km:* ${car.km}\n` +
                                           `⚙️ *Motor:* ${car.engine}\n` +
                                           `⚙️ *Câmbio:* ${car.transmission}\n` +
                                           `💰 *Valor:* ${car.price}\n\n` +
                                           `Vi no site e aguardo seu retorno! ✨`;
                            window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank');
                          }}
                        >
                          <svg viewBox="0 0 448 512" width="18" height="18" fill="currentColor" style={{ flexShrink: 0 }}>
                            <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0-39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-5.5-2.8-23.4-8.6-44.6-27.5-16.4-14.7-27.5-32.8-30.7-38.3-3.2-5.5-.3-8.5 2.5-11.2 2.5-2.5 5.5-6.5 8.3-9.7 2.8-3.3 3.7-5.5 5.5-9.3 1.9-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 13.2 5.8 23.5 9.2 31.5 11.8 13.3 4.2 25.4 3.6 35 2.2 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>
                          </svg>
                          SIMULAR AGORA
                        </button>
                      </GlareHover>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Lightbox / Fullscreen Swipeable Gallery */}
          <AnimatePresence>
            {isZoomed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="lightbox-overlay"
                onClick={() => setIsZoomed(false)}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {hasMultiple && (
                  <div className="lightbox-counter" onClick={(e) => e.stopPropagation()}>
                    {activeIndex + 1} / {images.length}
                  </div>
                )}

                <button
                  type="button"
                  className="lightbox-close"
                  onClick={(e) => { e.stopPropagation(); setIsZoomed(false); }}
                  aria-label="Fechar visualização em tela cheia"
                >
                  <X size={28} strokeWidth={1.75} />
                </button>

                {hasMultiple && (
                  <button
                    type="button"
                    className="lightbox-nav lightbox-prev"
                    onClick={(e) => { e.stopPropagation(); goPrev(); }}
                    aria-label="Foto anterior"
                  >
                    <ChevronLeft size={28} />
                  </button>
                )}

                <div className="lightbox-stage" onClick={(e) => e.stopPropagation()}>
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={`${activeIndex}-${activeImage}`}
                      src={activeImage}
                      alt={`${car.name} - foto ${activeIndex + 1}`}
                      className="lightbox-image"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.18 }}
                      draggable={false}
                    />
                  </AnimatePresence>
                </div>

                {hasMultiple && (
                  <button
                    type="button"
                    className="lightbox-nav lightbox-next"
                    onClick={(e) => { e.stopPropagation(); goNext(); }}
                    aria-label="Próxima foto"
                  >
                    <ChevronRight size={28} />
                  </button>
                )}

                {hasMultiple && (
                  <div className="lightbox-thumbs" onClick={(e) => e.stopPropagation()}>
                    {images.map((img, idx) => (
                      <button
                        type="button"
                        key={`lb-${idx}-${img}`}
                        className={`lightbox-thumb ${activeIndex === idx ? 'active' : ''}`}
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Ir para foto ${idx + 1}`}
                      >
                        <img src={img} alt={`${car.name} ${idx + 1}`} />
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </AnimatePresence>
  );
};

export default CarModal;
