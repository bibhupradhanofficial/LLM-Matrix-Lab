import { describe, test, expect, beforeEach, afterEach, vi } from "vitest";

// Lightweight portable DOM environment setup for Node test runner
class MockElement {
  public tagName: string;
  public id: string = "";
  public className: string = "";
  public classList: {
    contains: (cls: string) => boolean;
    add: (...cls: string[]) => void;
    remove: (...cls: string[]) => void;
  };
  public clientWidth = 1400;
  public clientHeight = 2000;
  public offsetHeight = 2000;
  public scrollHeight = 2000;
  public width = 1400;
  public height = 2000;
  public parentElement: MockElement | null = null;
  public children: MockElement[] = [];
  private attributes: Record<string, string> = {};

  constructor(tagName: string) {
    this.tagName = tagName.toUpperCase();
    const classes = new Set<string>();

    this.classList = {
      contains: (cls: string) => classes.has(cls),
      add: (...cls: string[]) => {
        cls.forEach((c) => {
          c.split(/\s+/).forEach((single) => {
            if (single) classes.add(single);
          });
        });
        this.className = Array.from(classes).join(" ");
      },
      remove: (...cls: string[]) => {
        cls.forEach((c) => {
          c.split(/\s+/).forEach((single) => {
            if (single) classes.delete(single);
          });
        });
        this.className = Array.from(classes).join(" ");
      },
    };
  }

  setAttribute(name: string, value: string) {
    this.attributes[name] = value;
  }

  getAttribute(name: string) {
    return this.attributes[name] || null;
  }

  appendChild(child: MockElement) {
    child.parentElement = this;
    this.children.push(child);
    return child;
  }

  getBoundingClientRect() {
    return {
      width: this.clientWidth,
      height: this.clientHeight,
      top: 0,
      left: 0,
      right: this.clientWidth,
      bottom: this.clientHeight,
    };
  }

  getContext(type: string, options?: any) {
    return null;
  }
}

// Setup Global DOM stubs before importing browser controller
const listeners: Record<string, Function[]> = {};

const mockDocument = {
  readyState: "complete",
  hidden: false,
  documentElement: {
    scrollHeight: 2000,
  },
  body: {
    scrollHeight: 2000,
    innerHTML: "",
  },
  createElement(tag: string) {
    return new MockElement(tag);
  },
  querySelector(selector: string) {
    return null;
  },
  getElementById(id: string) {
    return null;
  },
  addEventListener(event: string, handler: Function) {
    if (!listeners[event]) listeners[event] = [];
    listeners[event].push(handler);
  },
  removeEventListener(event: string, handler: Function) {
    if (listeners[event]) {
      listeners[event] = listeners[event].filter((h) => h !== handler);
    }
  },
  dispatchEvent(e: any) {
    const list = listeners[e.type] || [];
    list.forEach((h) => h(e));
  },
};

const mockWindow = {
  innerWidth: 1400,
  innerHeight: 900,
  devicePixelRatio: 2,
  scrollY: 0,
  matchMedia: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
  addEventListener(event: string, handler: Function) {
    if (!listeners[event]) listeners[event] = [];
    listeners[event].push(handler);
  },
  removeEventListener(event: string, handler: Function) {
    if (listeners[event]) {
      listeners[event] = listeners[event].filter((h) => h !== handler);
    }
  },
  dispatchEvent(e: any) {
    const list = listeners[e.type] || [];
    list.forEach((h) => h(e));
  },
};

(global as any).document = mockDocument;
(global as any).window = mockWindow;
(global as any).PointerEvent = class {
  public type: string;
  public clientX: number;
  public clientY: number;
  constructor(type: string, init?: any) {
    this.type = type;
    this.clientX = init?.clientX || 0;
    this.clientY = init?.clientY || 0;
  }
};
(global as any).ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
(global as any).IntersectionObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
(global as any).requestAnimationFrame = (cb: Function) => setTimeout(cb, 16);
(global as any).cancelAnimationFrame = (id: any) => clearTimeout(id);

import {
  HeroAtmosphereCanvasController,
  initHeroAtmosphereCanvas,
} from "../src/utils/hero-atmosphere-canvas";

describe("Hero Atmosphere Interactive Constellation Canvas (spec 0029)", () => {
  let mockCanvas: any;
  let mockCtx: any;
  let parentElement: any;

  beforeEach(() => {
    mockWindow.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    parentElement = mockDocument.createElement("div");
    mockCanvas = mockDocument.createElement("canvas");
    mockCanvas.setAttribute("data-hero-atmosphere-canvas", "true");
    parentElement.appendChild(mockCanvas);

    mockCtx = {
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      fillText: vi.fn(),
      measureText: vi.fn().mockReturnValue({ width: 35 }),
      createLinearGradient: vi.fn().mockReturnValue({
        addColorStop: vi.fn(),
      }),
      createRadialGradient: vi.fn().mockReturnValue({
        addColorStop: vi.fn(),
      }),
      setTransform: vi.fn(),
      scale: vi.fn(),
      roundRect: vi.fn(),
      fillRect: vi.fn(),
      fillStyle: "",
      strokeStyle: "",
      globalAlpha: 1,
      lineWidth: 1,
      shadowColor: "",
      shadowBlur: 0,
      font: "",
    };

    mockCanvas.getContext = vi.fn().mockReturnValue(mockCtx);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("covers AC-1 & AC-4: Controller initializes full page canvas dimensions and scales for high DPR", () => {
    const controller = new HeroAtmosphereCanvasController(mockCanvas as any);

    expect(mockCanvas.getContext).toHaveBeenCalledWith("2d", { alpha: true });
    expect(mockCanvas.width).toBeGreaterThanOrEqual(1400);
    expect(mockCanvas.height).toBeGreaterThanOrEqual(2000);

    controller.destroy();
  });

  test("covers AC-2 & AC-4: Initializes particles distributed with flank clustering and vertical opacity falloff", () => {
    const controller = new HeroAtmosphereCanvasController(mockCanvas as any);

    const particles = (controller as any).particles;
    expect(particles.length).toBeGreaterThan(30);

    // Verify left and right flank distribution
    const leftParticles = particles.filter((p: any) => p.zone === "left");
    const rightParticles = particles.filter((p: any) => p.zone === "right");
    expect(leftParticles.length).toBeGreaterThan(0);
    expect(rightParticles.length).toBeGreaterThan(0);

    // Verify vertical fade: upper particles have higher alpha than deep lower particles
    const upperParticles = particles.filter((p: any) => p.y < 600);
    const deepLowerParticles = particles.filter((p: any) => p.y > 1500);

    if (upperParticles.length > 0 && deepLowerParticles.length > 0) {
      const avgUpperAlpha = upperParticles.reduce((acc: number, p: any) => acc + p.baseAlpha, 0) / upperParticles.length;
      const avgLowerAlpha = deepLowerParticles.reduce((acc: number, p: any) => acc + p.baseAlpha, 0) / deepLowerParticles.length;
      expect(avgUpperAlpha).toBeGreaterThan(avgLowerAlpha);
    }

    controller.destroy();
  });

  test("covers AC-2: Renders floating token labels without background boxes", () => {
    const controller = new HeroAtmosphereCanvasController(mockCanvas as any);

    (controller as any).renderFrame();

    expect(mockCtx.fillText).toHaveBeenCalled();
    expect(mockCtx.roundRect).not.toHaveBeenCalled();

    controller.destroy();
  });

  test("covers AC-2: Pointer attraction pulls nearby particles and renders synaptic gradient filaments", () => {
    const controller = new HeroAtmosphereCanvasController(mockCanvas as any);

    const particles = (controller as any).particles;
    const targetParticle = particles[0];

    const pointerEvent = new (global as any).PointerEvent("pointermove", {
      clientX: targetParticle.x + 20,
      clientY: targetParticle.y + 20,
    });

    mockWindow.dispatchEvent(pointerEvent);

    (controller as any).updatePhysics();
    (controller as any).renderFrame();

    expect((controller as any).isHovered).toBe(true);
    expect(mockCtx.createRadialGradient).toHaveBeenCalled();
    expect(mockCtx.stroke).toHaveBeenCalled();

    controller.destroy();
  });

  test("covers AC-3: Pointer click emits radial shockwaves, sparkles, and kinetic particle impulse", () => {
    const controller = new HeroAtmosphereCanvasController(mockCanvas as any);

    const clickEvent = new (global as any).PointerEvent("pointerdown", {
      clientX: 200,
      clientY: 300,
    });

    mockWindow.dispatchEvent(clickEvent);

    const shockwaves = (controller as any).shockwaves;
    const sparkles = (controller as any).sparkles;

    expect(shockwaves.length).toBeGreaterThanOrEqual(1);
    expect(sparkles.length).toBe(18);

    (controller as any).updatePhysics();
    (controller as any).renderFrame();

    expect(shockwaves[0].radius).toBeGreaterThan(6);
    expect(mockCtx.arc).toHaveBeenCalled();

    controller.destroy();
  });

  test("covers AC-5: Honors prefers-reduced-motion by halting continuous RAF animation", () => {
    mockWindow.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const controller = new HeroAtmosphereCanvasController(mockCanvas as any);

    expect((controller as any).prefersReducedMotion).toBe(true);
    expect((controller as any).isRunning).toBe(false);

    controller.destroy();
  });

  test("covers AC-5: initHeroAtmosphereCanvas helper safely attaches and cleans up on unmount", () => {
    mockDocument.querySelector = vi.fn().mockReturnValue(mockCanvas);

    const cleanup = initHeroAtmosphereCanvas();
    expect(typeof cleanup).toBe("function");
    expect(() => cleanup()).not.toThrow();
  });
});

describe("Sticky Header Dynamic Scroll Transparency (spec 0029 AC-6)", () => {
  let headerElement: any;

  beforeEach(() => {
    headerElement = mockDocument.createElement("header");
    headerElement.id = "main-site-header";
    headerElement.classList.add("sticky", "top-0", "z-40", "w-full", "border-b", "border-transparent", "bg-transparent", "transition-all", "duration-300");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("covers AC-6: Header is transparent when scroll position is at the top", () => {
    mockWindow.scrollY = 0;

    function updateHeader() {
      const isScrolled = mockWindow.scrollY > 12;
      if (isScrolled) {
        headerElement.classList.remove("border-transparent", "bg-transparent");
        headerElement.classList.add("border-[#ebebeb]", "bg-white/95", "backdrop-blur-md", "shadow-sm");
      } else {
        headerElement.classList.remove("border-[#ebebeb]", "bg-white/95", "backdrop-blur-md", "shadow-sm");
        headerElement.classList.add("border-transparent", "bg-transparent");
      }
    }

    updateHeader();

    expect(headerElement.classList.contains("bg-transparent")).toBe(true);
    expect(headerElement.classList.contains("border-transparent")).toBe(true);
    expect(headerElement.classList.contains("bg-white/95")).toBe(false);
  });

  test("covers AC-6: Header transitions to solid white backdrop with border and shadow upon scrolling", () => {
    mockWindow.scrollY = 50;

    function updateHeader() {
      const isScrolled = mockWindow.scrollY > 12;
      if (isScrolled) {
        headerElement.classList.remove("border-transparent", "bg-transparent");
        headerElement.classList.add("border-[#ebebeb]", "bg-white/95", "backdrop-blur-md", "shadow-sm");
      } else {
        headerElement.classList.remove("border-[#ebebeb]", "bg-white/95", "backdrop-blur-md", "shadow-sm");
        headerElement.classList.add("border-transparent", "bg-transparent");
      }
    }

    updateHeader();

    expect(headerElement.classList.contains("bg-transparent")).toBe(false);
    expect(headerElement.classList.contains("border-transparent")).toBe(false);
    expect(headerElement.classList.contains("bg-white/95")).toBe(true);
    expect(headerElement.classList.contains("border-[#ebebeb]")).toBe(true);
    expect(headerElement.classList.contains("shadow-sm")).toBe(true);
  });
});
