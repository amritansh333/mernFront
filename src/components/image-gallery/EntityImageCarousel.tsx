import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getOrderedApiImages, resolveApiAssetUrl } from "@/lib/assetUrl";

export type EntityCarouselImage = {
  id: string;
  url: string;
  alt?: string;
  order?: number;
};

type Props = {
  entity: {
    images?: EntityCarouselImage[];
    primaryImageId?: string | null;
    image?: string;
  };
  name: string;
  autoPlay?: boolean;
  intervalMs?: number;
  showNavigation?: boolean;
  onImageClick?: (url: string, index: number) => void;
  className?: string;
};

export default function EntityImageCarousel({
  entity,
  name,
  autoPlay = true,
  intervalMs = 2000,
  showNavigation = true,
  onImageClick,
  className = "",
}: Props) {
  const [slide, setSlide] = React.useState<{
    activeIndex: number;
    previousIndex: number | null;
    direction: 1 | -1;
  }>({ activeIndex: 0, previousIndex: null, direction: 1 });
  const { activeIndex } = slide;
  const [paused, setPaused] = React.useState(false);
  const [brokenUrls, setBrokenUrls] = React.useState<Set<string>>(new Set());
  const touchStartX = React.useRef<number | null>(null);

  const images = React.useMemo(() => {
    const gallery = getOrderedApiImages(entity);
    const normalized = gallery.length
      ? gallery
      : entity.image
        ? [{ id: "legacy-primary", url: entity.image, order: 0 }]
        : [];

    return normalized
      .map((image) => ({
        ...image,
        resolvedUrl: resolveApiAssetUrl(image.url),
      }))
      .filter(
        (image) => image.resolvedUrl && !brokenUrls.has(image.resolvedUrl),
      );
  }, [entity, brokenUrls]);

  React.useEffect(() => {
    setSlide({ activeIndex: 0, previousIndex: null, direction: 1 });
  }, [entity]);

  React.useEffect(() => {
    if (!autoPlay || paused || images.length <= 1) return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    const timer = window.setInterval(() => {
      setSlide((current) => ({
        activeIndex: (current.activeIndex + 1) % images.length,
        previousIndex: current.activeIndex,
        direction: 1,
      }));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [autoPlay, paused, intervalMs, images.length]);

  React.useEffect(() => {
    if (activeIndex >= images.length) {
      setSlide({ activeIndex: 0, previousIndex: null, direction: 1 });
    }
  }, [activeIndex, images.length]);

  const goTo = (index: number, direction?: 1 | -1) => {
    setSlide((current) => {
      if (images.length === 0) return current;
      const nextIndex = (index + images.length) % images.length;
      if (nextIndex === current.activeIndex) return current;
      const forwardDistance =
        (nextIndex - current.activeIndex + images.length) % images.length;
      const backwardDistance =
        (current.activeIndex - nextIndex + images.length) % images.length;

      return {
        activeIndex: nextIndex,
        previousIndex: current.activeIndex,
        direction: direction ?? (forwardDistance <= backwardDistance ? 1 : -1),
      };
    });
  };

  const getSlideOffset = (index: number) => {
    if (index === activeIndex) return 0;
    if (index === slide.previousIndex) return slide.direction === 1 ? -1 : 1;

    let offset = index - activeIndex;
    if (offset > images.length / 2) offset -= images.length;
    if (offset < -images.length / 2) offset += images.length;
    if (Math.abs(offset) === images.length / 2) {
      offset = slide.direction === 1 ? Math.abs(offset) : -Math.abs(offset);
    }
    return offset;
  };

  const previous = (event?: React.MouseEvent) => {
    event?.stopPropagation();
    goTo(activeIndex - 1, -1);
  };

  const next = (event?: React.MouseEvent) => {
    event?.stopPropagation();
    goTo(activeIndex + 1, 1);
  };

  if (images.length === 0) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-100 text-sm text-slate-500 ${className}`}
      >
        No image available
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        if (touchStartX.current === null) return;
        const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
        const distance = endX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(distance) < 40) return;
        if (distance > 0) previous();
        else next();
      }}
    >
      {images.map((image, index) => {
        const imageElement = (
          <img
            src={image.resolvedUrl}
            alt={image.alt || `${name} - image ${index + 1}`}
            aria-hidden={index !== activeIndex}
            loading={index === 0 ? "eager" : "lazy"}
            decoding="async"
            onError={() => {
              setBrokenUrls((current) => {
                const nextValue = new Set(current);
                nextValue.add(image.resolvedUrl);
                return nextValue;
              });
            }}
            className="h-full w-full object-cover"
          />
        );
        const slideClass = `product-gallery-image absolute inset-0 h-full w-full object-cover ${
          index === activeIndex ? "product-gallery-image-active" : ""
        }`;

        return onImageClick ? (
          <button
            key={image.id || image.resolvedUrl}
            type="button"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onImageClick(image.resolvedUrl, index);
            }}
            aria-label={`View ${name} image ${index + 1}`}
            className={`${slideClass} p-0`}
            style={{ transform: `translateX(${getSlideOffset(index) * 100}%)` }}
            tabIndex={index === activeIndex ? 0 : -1}
          >
            {imageElement}
          </button>
        ) : (
          <div
            key={image.id || image.resolvedUrl}
            className={slideClass}
            style={{ transform: `translateX(${getSlideOffset(index) * 100}%)` }}
          >
            {imageElement}
          </div>
        );
      })}

      {images.length > 1 && (
        <>
          {showNavigation && (
            <>
              <button
                type="button"
                onClick={previous}
                aria-label={`Previous ${name} image`}
                className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label={`Next ${name} image`}
                className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
          <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
            {images.map((image, index) => (
              <button
                key={`indicator-${image.id || image.resolvedUrl}`}
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  goTo(index);
                }}
                aria-label={`Show ${name} image ${index + 1}`}
                aria-current={index === activeIndex ? "true" : undefined}
                className={`h-2 w-2 rounded-full transition-colors ${
                  index === activeIndex ? "bg-[#279ECE]" : "bg-white/80"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
