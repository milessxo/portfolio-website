"use client";

import Image from "next/image";
import {
  useRef,
  useState,
  useEffect,
  useCallback,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type TouchEvent,
} from "react";
import type { ProjectMedia } from "@/types/content";

type ProjectMediaCarouselProps = {
  projectName: string;
  media: ProjectMedia[];
};

export function ProjectMediaCarousel({ projectName, media }: ProjectMediaCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const activeImageTriggerRef = useRef<HTMLButtonElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const activeMedia = media[activeIndex];

  const goTo = (index: number) => {
    setActiveIndex((index + media.length) % media.length);
  };

  const closeLightbox = useCallback(() => {
    setIsLightboxOpen(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setIsDragging(false);
    window.requestAnimationFrame(() => activeImageTriggerRef.current?.focus());
  }, []);

  const openLightbox = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setIsLightboxOpen(true);
  };

  const updateZoom = (nextZoom: number) => {
    const normalizedZoom = Math.min(3, Math.max(1, nextZoom));
    setZoom(normalizedZoom);
    if (normalizedZoom === 1) setPan({ x: 0, y: 0 });
  };

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const dragStart = dragStartRef.current;
    if (!dragStart) return;
    setPan({
      x: dragStart.panX + event.clientX - dragStart.x,
      y: dragStart.panY + event.clientY - dragStart.y,
    });
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragStartRef.current = null;
    setIsDragging(false);
  };

  useEffect(() => {
    if (!isLightboxOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusableSelector = 'button:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusCloseButton = () => {
      lightboxRef.current?.querySelector<HTMLButtonElement>("button:not([disabled])")?.focus();
    };
    window.requestAnimationFrame(focusCloseButton);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(
        lightboxRef.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? [],
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeLightbox, isLightboxOpen]);

  if (!activeMedia?.src) return null;

  const getRelativeOffset = (index: number) => {
    const rawOffset = index - activeIndex;
    const midpoint = media.length / 2;
    if (rawOffset > midpoint) return rawOffset - media.length;
    if (rawOffset < -midpoint) return rawOffset + media.length;
    return rawOffset;
  };

  const getSlideStyle = (offset: number) => {
    const distance = Math.abs(offset);
    return {
      "--coverflow-x": `${offset * 33}%`,
      "--coverflow-rotation": `${offset * -16}deg`,
      "--coverflow-scale": distance === 0 ? "1" : `${Math.max(0.54, 0.76 - (distance - 1) * 0.12)}`,
      "--coverflow-opacity": distance === 0 ? "1" : `${Math.max(0, 0.5 - (distance - 1) * 0.18)}`,
      "--coverflow-depth": distance === 0 ? "0px" : `-${70 + distance * 35}px`,
      "--coverflow-z": `${20 - distance}`,
    } as CSSProperties;
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeIndex + 1);
    }
  };

  const onTouchStart = (event: TouchEvent<HTMLElement>) => {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  };

  const onTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const startX = touchStartX.current;
    const endX = event.changedTouches[0]?.clientX;
    touchStartX.current = null;
    if (startX === null || endX === undefined || Math.abs(endX - startX) < 40) return;
    goTo(endX < startX ? activeIndex + 1 : activeIndex - 1);
  };

  return (
    <section
      className="project-carousel"
      aria-label={`${projectName} evidence gallery`}
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="project-carousel__stage">
        {media.map((item, index) => {
          const offset = getRelativeOffset(index);
          const isActive = index === activeIndex;
          return (
            <figure
              key={item.src ?? `${item.caption}-${index}`}
              className={`project-carousel__slide${isActive ? " is-active" : ""}`}
              style={getSlideStyle(offset)}
              aria-hidden={!isActive}
            >
              {item.src ? isActive ? (
                <button
                  ref={activeImageTriggerRef}
                  className="project-carousel__expand"
                  type="button"
                  style={{ "--carousel-media-ratio": `${(item.width ?? 1200) / (item.height ?? 700)}` } as CSSProperties}
                  aria-label={`View image ${index + 1} in full size: ${item.caption}`}
                  onClick={openLightbox}
                >
                  <Image
                    className="project-carousel__image"
                    src={item.src}
                    width={item.width ?? 1200}
                    height={item.height ?? 700}
                    alt={item.alt}
                    sizes="(max-width: 48rem) calc(100vw - 2rem), 50rem"
                    priority
                  />
                </button>
              ) : (
                <Image
                  className="project-carousel__image"
                  src={item.src}
                  width={item.width ?? 1200}
                  height={item.height ?? 700}
                  alt=""
                  sizes="(max-width: 48rem) calc(100vw - 2rem), 50rem"
                />
              ) : null}
            </figure>
          );
        })}
        {media.length > 1 ? (
          <div className="project-carousel__arrow-controls" role="group" aria-label="Carousel controls">
            <button
              type="button"
              className="project-carousel__arrow project-carousel__arrow--previous"
              onClick={() => goTo(activeIndex - 1)}
              aria-label="Show previous image"
            >
              <span aria-hidden="true">‹</span>
            </button>
            <button
              type="button"
              className="project-carousel__arrow project-carousel__arrow--next"
              onClick={() => goTo(activeIndex + 1)}
              aria-label="Show next image"
            >
              <span aria-hidden="true">›</span>
            </button>
          </div>
        ) : null}
      </div>
      <div className="project-carousel__meta" aria-live="polite">
        <p>{String(activeIndex + 1).padStart(2, "0")} / {String(media.length).padStart(2, "0")}</p>
        <p>{activeMedia.caption}</p>
      </div>
      {media.length > 1 ? (
        <div className="project-carousel__controls">
          <div className="project-carousel__dots" aria-label="Choose gallery image">
            {media.map((item, index) => (
              <button
                key={item.src ?? `${item.caption}-${index}`}
                type="button"
                className={index === activeIndex ? "is-active" : undefined}
                aria-label={`Show image ${index + 1}: ${item.caption}`}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={() => goTo(index)}
              />
            ))}
          </div>
        </div>
      ) : null}
      {isLightboxOpen ? (
        <div
          ref={lightboxRef}
          className="project-lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-lightbox-caption"
          onMouseDown={(event) => {
            if (!(event.target instanceof Element) || !event.target.closest("[data-lightbox-interactive]")) {
              closeLightbox();
            }
          }}
        >
          <div className="project-lightbox__content">
            <div className="project-lightbox__controls" data-lightbox-interactive>
              <button type="button" onClick={() => updateZoom(zoom - 0.5)} disabled={zoom <= 1} aria-label="Zoom out">
                −
              </button>
              <button type="button" onClick={() => updateZoom(zoom + 0.5)} disabled={zoom >= 3} aria-label="Zoom in">
                +
              </button>
              <button type="button" onClick={() => { updateZoom(1); }} disabled={zoom === 1 && pan.x === 0 && pan.y === 0}>
                Reset
              </button>
            </div>
            <div
              className={`project-lightbox__image-surface${zoom > 1 ? " is-zoomed" : ""}${isDragging ? " is-dragging" : ""}`}
              data-lightbox-interactive
              onPointerDown={(event) => {
                if (event.target === event.currentTarget) {
                  closeLightbox();
                  return;
                }
                startDrag(event);
              }}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
            >
              <Image
                className="project-lightbox__image"
                src={activeMedia.src}
                width={activeMedia.width ?? 1600}
                height={activeMedia.height ?? 1000}
                alt={activeMedia.alt}
                sizes="(max-width: 48rem) 92vw, 88vw"
                priority
                draggable={false}
                onDragStart={(event) => event.preventDefault()}
                style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
              />
            </div>
            <p id="project-lightbox-caption">{activeMedia.caption}</p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
