"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CardItem {
  id: string | number;
  title: string;
  description: string;
  imgSrc?: string;
  gradientClass?: string;
  glowClass?: string;
  accentColor?: string;
  routeLabel?: string;
  tags?: string[];
  icon: React.ReactNode;
  linkHref: string;
  badge?: string;
}

export interface ExpandingCardsProps extends React.HTMLAttributes<HTMLDivElement> {
  items: CardItem[];
  defaultActiveIndex?: number;
  enableStickyScroll?: boolean;
  scrollTrackHeight?: string;
}

export const ExpandingCards = React.forwardRef<
  HTMLDivElement,
  ExpandingCardsProps
>(
  (
    {
      className,
      items,
      defaultActiveIndex = 0,
      enableStickyScroll = false,
      scrollTrackHeight = "280vh",
      ...props
    },
    ref,
  ) => {
    const [activeIndex, setActiveIndex] = React.useState<number | null>(
      defaultActiveIndex,
    );

    const [isDesktop, setIsDesktop] = React.useState(false);
    const trackRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
      const handleResize = () => {
        setIsDesktop(window.innerWidth >= 768);
      };
      handleResize();
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }, []);

    React.useEffect(() => {
      if (!enableStickyScroll) return;

      let ticking = false;

      const handleScroll = () => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            if (!trackRef.current) {
              ticking = false;
              return;
            }

            const rect = trackRef.current.getBoundingClientRect();
            const stickyTopOffset = 80;
            const trackTop = rect.top;
            const trackHeight = rect.height;
            const viewportHeight = window.innerHeight;

            const totalScrollDistance = trackHeight - viewportHeight;
            if (totalScrollDistance <= 0) {
              ticking = false;
              return;
            }

            const scrolled = stickyTopOffset - trackTop;
            const progress = Math.max(
              0,
              Math.min(1, scrolled / totalScrollDistance),
            );

            const nextIndex = Math.min(
              items.length - 1,
              Math.floor(progress * items.length),
            );

            setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
            ticking = false;
          });
          ticking = true;
        }
      };

      window.addEventListener("scroll", handleScroll, { passive: true });
      handleScroll();

      return () => {
        window.removeEventListener("scroll", handleScroll);
      };
    }, [enableStickyScroll, items.length]);

    const scrollToCard = (index: number) => {
      setActiveIndex(index);
      if (!enableStickyScroll || !trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const stickyTopOffset = 80;
      const viewportHeight = window.innerHeight;
      const totalScrollDistance = rect.height - viewportHeight;
      if (totalScrollDistance <= 0) return;

      const cardProgress = (index + 0.1) / items.length;
      const targetY =
        window.scrollY +
        rect.top -
        stickyTopOffset +
        cardProgress * totalScrollDistance;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    };

    const gridStyle = React.useMemo(() => {
      if (activeIndex === null) return {};

      if (isDesktop) {
        const columns = items
          .map((_, index) => (index === activeIndex ? "5fr" : "1fr"))
          .join(" ");
        return { gridTemplateColumns: columns };
      } else {
        const rows = items
          .map((_, index) => (index === activeIndex ? "5fr" : "1fr"))
          .join(" ");
        return { gridTemplateRows: rows };
      }
    }, [activeIndex, items.length, isDesktop]);

    const handleInteraction = (index: number) => {
      setActiveIndex(index);
    };

    const handleCardClick = (index: number) => {
      if (enableStickyScroll) {
        scrollToCard(index);
      } else {
        setActiveIndex(index);
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (enableStickyScroll) {
          scrollToCard(index);
        } else {
          setActiveIndex(index);
        }
      }
    };

    const cardsList = (
      <ul
        className={cn(
          "w-full gap-3",
          "grid",
          "h-[560px] md:h-[520px]",
          "transition-[grid-template-columns,grid-template-rows] duration-500 ease-out",
          !enableStickyScroll && className,
        )}
        style={{
          ...gridStyle,
          ...(isDesktop
            ? { gridTemplateRows: "1fr" }
            : { gridTemplateColumns: "1fr" }),
        }}
      >
        {items.map((item, index) => {
          const isActive = activeIndex === index;

          return (
            <li
              key={item.id}
              className={cn(
                "group relative overflow-hidden rounded-3xl border border-[#ebebeb] bg-white text-[#171717] shadow-sm transition-all duration-300",
                "hover:border-[#171717] hover:shadow-xl",
                "md:min-w-[84px]",
                "min-h-0 min-w-0",
                isActive
                  ? "cursor-default select-text ring-1 ring-black/10 shadow-xl"
                  : "cursor-pointer select-none hover:bg-[#fafafa]",
              )}
              onMouseEnter={() => handleInteraction(index)}
              onFocus={() => handleInteraction(index)}
              onClick={() => handleCardClick(index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              tabIndex={0}
              role="button"
              aria-expanded={isActive}
              aria-label={`${item.title} card, ${isActive ? "expanded" : "click to expand"}`}
              data-active={isActive}
            >
            {/* Background Graphic or Light Theme Gradient */}
            {item.imgSrc ? (
              <img
                src={item.imgSrc}
                alt={item.title}
                className="absolute inset-0 h-full w-full object-cover transition-all duration-500 ease-out group-data-[active=true]:scale-100 group-data-[active=true]:grayscale-0 scale-110 grayscale opacity-80"
              />
            ) : (
              <div
                className={cn(
                  "absolute inset-0 transition-opacity duration-500",
                  item.gradientClass || "bg-gradient-to-br from-white via-[#fafafa] to-[#f5f5f5]",
                )}
              />
            )}

            {/* Glowing Accent Radial Tint */}
            <div
              className={cn(
                "absolute -top-24 -right-24 h-64 w-64 rounded-full blur-3xl pointer-events-none transition-opacity duration-500",
                item.glowClass || "bg-purple-200/40",
                isActive ? "opacity-100" : "opacity-30",
              )}
            />

            {/* Subtle light vignette for clean edge contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-transparent to-transparent pointer-events-none md:hidden" />

            {/* Inactive Vertical Title Banner on Desktop */}
            <div className="absolute inset-0 flex flex-col justify-between items-center p-5 pointer-events-none md:flex hidden group-data-[active=true]:opacity-0 transition-opacity duration-200">
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-xl shadow-2xs border transition-transform group-hover:scale-105",
                  item.accentColor || "bg-neutral-100 text-[#171717] border-neutral-200",
                )}
              >
                {item.icon}
              </div>
              <h3 className="origin-center -rotate-90 whitespace-nowrap text-xs font-mono font-medium uppercase tracking-widest text-[#666666] group-hover:text-[#171717] transition-colors">
                {item.title}
              </h3>
              <div className="h-6 w-6 rounded-full border border-[#ebebeb] bg-white flex items-center justify-center text-[#888888] text-[10px] shadow-2xs">
                {index + 1}
              </div>
            </div>

            {/* Inactive Horizontal Title on Mobile */}
            <div className="absolute inset-0 flex items-center justify-between px-5 py-3 pointer-events-none md:hidden group-data-[active=true]:opacity-0 transition-opacity duration-200">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-lg shadow-2xs border",
                    item.accentColor || "bg-neutral-100 text-[#171717] border-neutral-200",
                  )}
                >
                  {item.icon}
                </div>
                <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#171717]">
                  {item.title}
                </h3>
              </div>
              <span className="text-xs font-mono text-[#888888]">#{index + 1}</span>
            </div>

            {/* Expanded Active Article Content */}
            <article
              className={cn(
                "absolute inset-0 flex flex-col justify-between p-6 sm:p-8 z-10 transition-all duration-300 select-text",
                isActive ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none",
              )}
            >
              {/* Header Badge & Icon Bar */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm border transition-transform duration-300",
                      item.accentColor || "bg-neutral-100 text-[#171717] border-neutral-200",
                    )}
                  >
                    {item.icon}
                  </div>

                  <div>
                    {item.badge && (
                      <span className="inline-flex items-center rounded-full bg-[#f5f5f5] px-2.5 py-0.5 text-[10px] font-mono font-semibold text-[#171717] border border-[#ebebeb] mb-1">
                        {item.badge}
                      </span>
                    )}
                    {item.routeLabel && (
                      <p className="text-xs font-mono text-[#888888]">
                        {item.routeLabel}
                      </p>
                    )}
                  </div>
                </div>

                <span className="hidden sm:inline-flex items-center rounded-full bg-white border border-[#ebebeb] px-3 py-1 text-xs font-mono text-[#666666] shadow-2xs select-none">
                  0{index + 1} / 0{items.length}
                </span>
              </div>

              {/* Title, Description & Capability Tags */}
              <div className="space-y-4 max-w-2xl my-auto py-2">
                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#171717] leading-tight select-text">
                  {item.title}
                </h3>

                <p className="text-xs sm:text-sm text-[#666666] leading-relaxed font-sans select-text">
                  {item.description}
                </p>

                {item.tags && item.tags.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1 select-text">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center rounded-lg bg-[#fafafa] border border-[#ebebeb] px-2.5 py-1 text-[11px] font-mono text-[#4d4d4d] shadow-2xs select-text"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Launch Button */}
              <div className="pt-2 select-none">
                <a
                  href={item.linkHref}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#171717] text-white px-6 py-2.5 text-xs font-semibold shadow-sm transition-all duration-200 hover:bg-black hover:shadow-md hover:translate-x-0.5 active:scale-95 select-none"
                >
                  <span>Launch {item.title}</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );

  if (enableStickyScroll) {
    return (
      <div
        ref={trackRef}
        className={cn("relative w-full", className)}
        style={{ minHeight: scrollTrackHeight }}
        {...props}
      >
        <div className="sticky top-20 z-10 w-full py-2">
          {cardsList}
          {/* Progress Indicator Pills */}
          <div
            className="mt-4 flex items-center justify-center gap-2 select-none"
            aria-hidden="true"
          >
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => handleInteraction(idx)}
                onClick={() => scrollToCard(idx)}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
                  idx === activeIndex
                    ? "w-8 bg-[#171717]"
                    : "w-2 bg-[#e5e5e5] hover:bg-[#a3a3a3]",
                )}
                aria-label={`Jump to ${item.title}`}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className={cn("w-full", className)} {...props}>
      {cardsList}
    </div>
  );
});

ExpandingCards.displayName = "ExpandingCards";
export default ExpandingCards;
