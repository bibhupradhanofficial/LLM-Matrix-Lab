// Built using Hyperiux Vault: https://vault.hyperiux.com

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

type CSSVars = CSSProperties & Record<string, string | number | undefined>;

export interface HoverStackCard {
  id?: number;
  quote?: string;
  tag?: string;
  bg: string;
  accent?: string;
  title?: string;
  description?: string;
  href?: string;
  icon?: ReactNode;
  iconBg?: string;
  iconColor?: string;
  iconBorder?: string;
  openLabel?: string;
}

interface PreparedHoverStackCard extends HoverStackCard {
  _rotation: number;
  _baseX: number;
  _baseZ: number;
}

export interface HoverStackProps {
  cards?: HoverStackCard[];
  cardWidth?: number;
  cardHeight?: number;
  overlap?: number;
  hoverLift?: number;
  pushDistance?: number;
  spread?: number;
  rotation?: number;
  duration?: number;
  accentColor?: string;
  className?: string;
}

const PRESET_ROTATIONS = [-8, 4, -3, 5, -4, 6, 3, -6, 2, -5];

export const DEFAULT_CARDS: HoverStackCard[] = [
  { quote: "A must-have for anyone looking to save time and boost productivity.", tag: "Efficiency", bg: "#E4FF1A", accent: "text-[#1A1A1A]" },
  { quote: "This tech has completely streamlined my daily tasks.", tag: "Workflow", bg: "#DD1155", accent: "text-white" },
  { quote: "Innovative and powerful, yet so easy to use!", tag: "Simplicity", bg: "#FF5714", accent: "text-[#1A1A1A]" },
  { quote: "It made everything smoother. Highly recommend!", tag: "Reliability", bg: "#E980FC", accent: "text-[#1A1A1A]" },
  { quote: "Fast, reliable, and user-friendly. Exactly what I needed.", tag: "Speed", bg: "#67D6A3", accent: "text-[#1A1A1A]" },
  { quote: "I can't imagine my workflow without it now. Simply amazing!", tag: "Impact", bg: "#3454D1", accent: "text-white" },
  { quote: "Performance is a game changer. So much smoother now.", tag: "Performance", bg: "#B98CFF", accent: "text-[#1A1A1A]" },
];

export function ArrowUpRight({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

/** Shared card footer: divider + explore button link + index number. */
export function CardFooter({ index, href, openLabel }: { index: number; href?: string; openLabel?: string }) {
  const exploreButton = (
    <div className="group/explore flex items-center gap-2.5">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#171717] text-white shadow-[0_4px_12px_rgba(0,0,0,0.18)] transition-transform duration-200 group-hover/explore:scale-110">
        <ArrowUpRight className="size-[14px]" />
      </span>
      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] group-hover/explore:underline">
        {openLabel || (href ? "Open Tool" : "Explore")}
      </span>
    </div>
  );

  return (
    <div className="relative z-[2] mt-auto flex flex-col gap-3.5">
      <div className="h-px w-full bg-current/15" />
      <div className="flex items-center justify-between gap-3">
        {href ? (
          <a
            href={href}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center text-inherit no-underline hover:text-inherit outline-none focus:outline-none focus:ring-0 active:outline-none focus-visible:outline-none rounded-lg"
          >
            {exploreButton}
          </a>
        ) : (
          exploreButton
        )}
        <span className="text-[11px] font-mono font-medium uppercase tabular-nums tracking-[0.16em] opacity-60">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}

export function HoverStack({
  cards = DEFAULT_CARDS,
  cardWidth = 285,
  cardHeight = 395,
  overlap = 88,
  hoverLift = 38,
  pushDistance = 155,
  spread = 22,
  rotation = 6,
  duration = 0.45,
  accentColor = "rgba(23, 23, 23, 0.15)",
  className = "",
}: HoverStackProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);
  const [isTouch, setIsTouch] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef<boolean>(false);
  const activeIndexRef = useRef<number>(0);
  const reachedLastCardRef = useRef<boolean>(false);
  const reachedFirstCardRef = useRef<boolean>(true);
  const hasExitedDownRef = useRef<boolean>(false);
  const hasExitedUpRef = useRef<boolean>(false);
  const lastWheelTime = useRef<number>(0);

  const [reduceMotion, setReduceMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false)
  );

  // Keep activeIndexRef in sync with state
  useEffect(() => {
    activeIndexRef.current = activeIndex ?? 0;
  }, [activeIndex]);

  useEffect(() => {
    setHasMounted(true);
    const mq = window.matchMedia("(pointer: coarse)");
    const update = () => setIsTouch(mq.matches);
    update();
    mq.addEventListener("change", update);

    const onResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      mq.removeEventListener("change", update);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;

    const onChange = (event: MediaQueryListEvent) => {
      setReduceMotion(event.matches);
      if (event.matches) setActiveIndex(null);
    };

    setReduceMotion(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  // Adapt spacing proportionally on screens narrower than 1180px
  const effectiveCardWidth = useMemo(() => {
    if (windowWidth < 1024) return Math.max(250, cardWidth * 0.88);
    if (windowWidth < 1180) return Math.max(265, cardWidth * 0.94);
    return cardWidth;
  }, [cardWidth, windowWidth]);

  const effectiveOverlap = useMemo(() => {
    if (windowWidth < 1024) return Math.max(68, overlap * 0.8);
    if (windowWidth < 1180) return Math.max(76, overlap * 0.9);
    return overlap;
  }, [overlap, windowWidth]);

  const effectivePush = useMemo(() => {
    if (windowWidth < 1024) return Math.max(100, pushDistance * 0.72);
    if (windowWidth < 1180) return Math.max(120, pushDistance * 0.84);
    return pushDistance;
  }, [pushDistance, windowWidth]);

  // SCROLL-JACKING & SEQUENTIAL PINNED CARD ANIMATION:
  // When the user scrolls the page and reaches this section:
  // 1. The animation starts from the first card (Card 0).
  // 2. Scrolling the mouse advances through each card: Card 0 -> 1 -> 2 -> 3 -> 4 -> 5 -> 6 (last card).
  // 3. The vertical scroll of the page remains locked while stepping through the cards.
  // 4. After reaching the last card (Card 6), only when the user scrolls the mouse again does the page scroll move to the section below!
  useEffect(() => {
    if (isTouch) return;

    const handleWindowWheel = (e: WheelEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Check if the section is occupying the active viewport viewing window
      const inView = rect.top <= windowHeight * 0.45 && rect.bottom >= windowHeight * 0.45;
      const isHovered = isHoveredRef.current;

      // If the section is out of view, update entrance directional state
      if (!inView && !isHovered) {
        if (rect.bottom < windowHeight * 0.25) {
          // Scrolled completely past the section to below
          hasExitedDownRef.current = true;
          hasExitedUpRef.current = false;
        } else if (rect.top > windowHeight * 0.75) {
          // Scrolled completely above the section to top
          hasExitedDownRef.current = false;
          hasExitedUpRef.current = true;
          // Reset to first card when returning from above
          activeIndexRef.current = 0;
          setActiveIndex(0);
          reachedLastCardRef.current = false;
          reachedFirstCardRef.current = true;
        }
        return;
      }

      const now = Date.now();
      const current = activeIndexRef.current;

      if (e.deltaY > 0) {
        // User scrolling DOWN
        if (!hasExitedDownRef.current) {
          if (current < cards.length - 1) {
            // Intercept wheel scroll and keep page scroll locked
            e.preventDefault();
            e.stopPropagation();

            if (now - lastWheelTime.current > 120) {
              lastWheelTime.current = now;
              const next = current + 1;
              activeIndexRef.current = next;
              setActiveIndex(next);
              if (next === cards.length - 1) {
                // Reached the last card!
                reachedLastCardRef.current = true;
              }
            }
          } else if (current === cards.length - 1) {
            // At the last card:
            // First time reaching the last card, pause and hold it so the user inspects it
            if (reachedLastCardRef.current) {
              e.preventDefault();
              e.stopPropagation();
              if (now - lastWheelTime.current > 120) {
                lastWheelTime.current = now;
                // Prime for next scroll to move to below section
                reachedLastCardRef.current = false;
              }
            } else {
              // User scrolls again after reaching the last card:
              // Unlock and allow page vertical scroll to move to the section below!
              hasExitedDownRef.current = true;
              hasExitedUpRef.current = false;
            }
          }
        }
      } else if (e.deltaY < 0) {
        // User scrolling UP
        if (!hasExitedUpRef.current) {
          if (current > 0) {
            // Intercept wheel scroll and step backwards
            e.preventDefault();
            e.stopPropagation();

            if (now - lastWheelTime.current > 120) {
              lastWheelTime.current = now;
              const prev = current - 1;
              activeIndexRef.current = prev;
              setActiveIndex(prev);
              if (prev === 0) {
                // Reached the first card!
                reachedFirstCardRef.current = true;
              }
            }
          } else if (current === 0) {
            // At the first card:
            if (reachedFirstCardRef.current) {
              e.preventDefault();
              e.stopPropagation();
              if (now - lastWheelTime.current > 120) {
                lastWheelTime.current = now;
                reachedFirstCardRef.current = false;
              }
            } else {
              // User scrolls again after reaching first card:
              // Unlock and allow page vertical scroll to move to the section above!
              hasExitedUpRef.current = true;
              hasExitedDownRef.current = false;
            }
          }
        }
      }
    };

    window.addEventListener("wheel", handleWindowWheel, { passive: false });
    return () => window.removeEventListener("wheel", handleWindowWheel);
  }, [cards.length, isTouch]);

  const preparedCards: PreparedHoverStackCard[] = useMemo(() => {
    const rotationScale = rotation / 7;

    return cards.map((card, index) => {
      const presetRotation =
        PRESET_ROTATIONS[index % PRESET_ROTATIONS.length] +
        (index % 2 === 0 ? 0 : 1);

      const baseX = index * effectiveOverlap;

      return {
        ...card,
        _rotation: presetRotation * rotationScale,
        _baseX: baseX,
        _baseZ: index + 1,
      };
    });
  }, [cards, effectiveOverlap, rotation]);

  const getCardStyle = (card: PreparedHoverStackCard, index: number): CSSVars => {
    const isActive = activeIndex === index;
    const hasActive = activeIndex !== null;

    let x = card._baseX;
    let y = 0;
    let rotate = card._rotation;
    let zIndex = card._baseZ;
    let scale = 1;

    if (reduceMotion) {
      if (isActive) zIndex = 999;

      return {
        "--card-width": `${effectiveCardWidth}px`,
        "--card-height": `${cardHeight}px`,
        transform: `translate3d(${x}px, ${y}px, 0) rotate(${rotate}deg) scale(1)`,
        zIndex,
        transition: "none",
        background: card.bg,
      };
    }

    let boxShadow;

    if (hasActive) {
      if (index < activeIndex) {
        x -= effectivePush;
        y += spread * 0.4;
      } else if (index > activeIndex) {
        x += effectivePush;
        y += spread * 0.4;
      }

      if (isActive) {
        x = card._baseX;
        y = -hoverLift;
        rotate = 0;
        zIndex = 999;
        scale = 1.04;
        boxShadow = `0 20px 42px -12px rgba(0, 0, 0, 0.22), 0 0 0 2px ${accentColor}`;
      }
    }

    const activeMs = Math.max(0, duration) * 1000;
    const transition = isActive
      ? `transform ${activeMs}ms cubic-bezier(0.22, 1.6, 0.32, 1), box-shadow ${activeMs * (900 / 700)}ms cubic-bezier(0.22, 1.6, 0.32, 1)`
      : hasActive
        ? `transform ${activeMs}ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow ${activeMs}ms cubic-bezier(0.22, 1, 0.36, 1)`
        : `transform ${activeMs * (480 / 700)}ms cubic-bezier(0.4, 0, 0.2, 1), box-shadow ${activeMs * (380 / 700)}ms cubic-bezier(0.4, 0, 0.2, 1)`;

    return {
      "--card-width": `${effectiveCardWidth}px`,
      "--card-height": `${cardHeight}px`,
      transform: `translate3d(${x}px, ${y}px, 0) rotate(${rotate}deg) scale(${scale})`,
      zIndex,
      transition,
      background: card.bg,
      boxShadow,
    };
  };

  const totalWidth =
    preparedCards.length > 0
      ? preparedCards.at(-1)!._baseX + effectiveCardWidth
      : effectiveCardWidth;

  if (!hasMounted) {
    return (
      <div className={`relative w-full min-h-[460px] flex items-center justify-center overflow-visible ${className}`}>
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#171717] border-t-transparent opacity-40" />
      </div>
    );
  }

  const renderCardContent = (card: HoverStackCard, index: number) => {
    if (card.title) {
      return (
        <div className="relative z-[2] flex flex-col justify-between h-full text-left">
          {/* Card Top: Icon and Badge (only badge is a link, not the whole card) */}
          <div className="flex items-center justify-between gap-2">
            {card.icon ? (
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl border shadow-xs transition-transform duration-300 group-hover:scale-105 ${card.iconBg || "bg-white/80"
                  } ${card.iconColor || "text-[#171717]"} ${card.iconBorder || "border-[#ebebeb]"
                  }`}
              >
                {card.icon}
              </div>
            ) : card.tag ? (
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-black/5 text-[#171717] border border-black/10">
                {card.tag}
              </span>
            ) : (
              <div />
            )}

            {card.href && (
              <a
                href={card.href}
                onClick={(e) => e.stopPropagation()}
                className="text-[11px] font-mono font-medium px-2.5 py-1 rounded-md bg-white/90 border border-black/10 text-[#171717] inline-flex items-center gap-1 shadow-2xs hover:bg-[#171717] hover:text-white transition-colors duration-200 no-underline cursor-pointer outline-none focus:outline-none focus:ring-0 active:outline-none focus-visible:outline-none"
              >
                <span>{card.href}</span>
                <span>&rarr;</span>
              </a>
            )}
          </div>

          {/* Card Center: Title & Description */}
          <div className="my-auto py-1 space-y-2 select-text">
            <h3 className="text-lg font-bold tracking-tight text-[#171717] leading-snug select-text">
              {card.title}
            </h3>
            <p className="text-xs text-[#4d4d4d] leading-relaxed select-text">
              {card.description}
            </p>
          </div>

          {/* Card Bottom: CardFooter with explicit link */}
          <CardFooter index={index} href={card.href} openLabel={card.openLabel} />
        </div>
      );
    }

    return (
      <>
        <div />
        <div className="relative z-[2] flex flex-1 items-center select-text">
          <p className="m-0 max-w-[95%] text-[1.75rem] leading-[1.05] tracking-[-0.03em] select-text">
            “{card.quote}”
          </p>
        </div>
        <CardFooter index={index} href={card.href} openLabel={card.openLabel} />
      </>
    );
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
      className={`relative w-full max-w-full overflow-visible py-12 sm:py-12 ${className}`}
    >
      {isTouch ? (
        <div className="flex flex-col gap-5 px-4 overflow-visible">
          {cards.map((card, index) => (
            <div
              key={card.id ?? index}
              onClick={() => setActiveIndex(index)}
              className={`group relative flex min-h-[280px] w-full select-text flex-col justify-between overflow-hidden rounded-2xl border border-black/10 p-6 shadow-sm transition-all duration-300 hover:shadow-md cursor-pointer outline-none focus:outline-none focus:ring-0 active:outline-none ${card.accent || "text-[#171717]"
                }`}
              style={{
                background: card.bg,
              }}
            >
              {renderCardContent(card, index)}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center overflow-visible">
          {/* Main cards display area with overflow-visible to completely prevent horizontal scrollbars and card clipping */}
          <div className="w-full overflow-visible pt-2 px-6 flex justify-center">
            <div
              className="relative overflow-visible"
              style={
                {
                  "--stack-width": `${totalWidth}px`,
                  "--stack-height": `${cardHeight + (reduceMotion ? 0 : hoverLift) + 48
                    }px`,
                  width: "var(--stack-width)",
                  height: "var(--stack-height)",
                } as CSSVars
              }
            >
              {preparedCards.map((card, index) => (
                <div
                  key={card.id ?? index}
                  tabIndex={0}
                  role="article"
                  aria-label={card.title || card.quote || `Card ${index + 1}`}
                  className={`group absolute left-0 top-0 flex h-[var(--card-height)] w-[var(--card-width)] origin-[center_center] cursor-pointer select-text flex-col justify-between overflow-hidden rounded-2xl border border-black/10 p-6 will-change-transform outline-none focus:outline-none focus:ring-0 focus-visible:outline-none active:outline-none ${card.accent || "text-[#171717]"
                    }`}
                  style={getCardStyle(card, index)}
                  onMouseEnter={() => {
                    isHoveredRef.current = true;
                    setActiveIndex(index);
                  }}
                  onFocus={() => setActiveIndex(index)}
                  onBlur={() => setActiveIndex(null)}
                  onClick={() => setActiveIndex(index)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveIndex(index);
                    }
                  }}
                >
                  {renderCardContent(card, index)}
                </div>
              ))}
            </div>
          </div>

          {/* Interactive dots indicator + scroll guide */}
          <div className="flex flex-col items-center gap-2.5">
            <div className="flex items-center justify-center gap-1.5">
              {cards.map((card, index) => (
                <button
                  key={card.id ?? index}
                  type="button"
                  aria-label={`Highlight card ${index + 1}: ${card.title || card.tag || "Card"}`}
                  onClick={() => {
                    setActiveIndex(index);
                    if (index === cards.length - 1) {
                      reachedLastCardRef.current = true;
                    }
                  }}
                  className={`transition-all duration-300 rounded-full cursor-pointer outline-none focus:outline-none focus:ring-0 active:outline-none ${activeIndex === index
                    ? "w-7 h-2 bg-[#171717]"
                    : "w-2 h-2 bg-black/20 hover:bg-black/40"
                    }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HoverStack;
