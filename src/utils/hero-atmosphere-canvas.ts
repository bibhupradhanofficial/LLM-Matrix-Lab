/**
 * Hero Atmosphere Interactive Constellation Canvas Controller
 * 
 * Full-page, seamless interactive AI constellation background inspired by
 * Google Antigravity (antigravity.google) and NVIDIA Build (build.nvidia.com).
 * Features continuous organic wandering motion, vertical opacity falloff from top
 * (high opacity) to bottom (decreased subtle opacity), pointer attraction beams,
 * floating token labels, and radial shockwaves on click across the entire page.
 */

interface EtherealParticle {
  x: number;
  y: number;
  originX: number;
  originY: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  alpha: number;
  color: string;
  glowColor: string;
  tokenLabel?: string;
  phase: number;
  phaseSpeed: number;
  wanderAngle: number;
  wanderSpeed: number;
  driftSpeed: number;
  zone: 'left' | 'right' | 'ambient';
}

interface ClickShockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
  lineWidth: number;
  speed: number;
}

interface ClickSparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  decay: number;
}

const BRAND_PALETTE = [
  { color: '#00dfd8', glow: 'rgba(0, 223, 216, 0.6)' },  // Neon Cyan
  { color: '#7928ca', glow: 'rgba(121, 40, 202, 0.6)' }, // Electric Violet
  { color: '#ff0080', glow: 'rgba(255, 0, 128, 0.6)' },  // Highlight Magenta
  { color: '#0070f3', glow: 'rgba(0, 112, 243, 0.6)' },  // Vercel Link Blue
  { color: '#f9cb28', glow: 'rgba(249, 203, 40, 0.6)' }, // Radiant Amber
  { color: '#171717', glow: 'rgba(23, 23, 23, 0.3)' },   // Deep Ink Accent
];

const TOKEN_LABELS = [
  '[BPE]', '[GPT-4o]', '[WASM]', '[0x7F]', '[Attn]', '[d_model]',
  '[ViT]', '[Audio]', '[Tensor]', '[Softmax]', '[Tokens]', '[QKV]',
  '[Embed]', '[Decoder]', '[Linear]', '[Context]', '[Loss]', '[Logits]'
];

export class HeroAtmosphereCanvasController {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  
  private particles: EtherealParticle[] = [];
  private shockwaves: ClickShockwave[] = [];
  private sparkles: ClickSparkle[] = [];
  
  private width = 0;
  private height = 0;
  private dpr = 1;
  
  private pointerX: number | null = null;
  private pointerY: number | null = null;
  private isHovered = false;
  private isRunning = false;
  private isVisible = true;
  private prefersReducedMotion = false;
  
  private rafId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private intersectionObserver: IntersectionObserver | null = null;
  private mediaQueryList: MediaQueryList | null = null;

  // Bound listeners
  private onPointerMoveBound: (e: PointerEvent) => void;
  private onPointerLeaveBound: () => void;
  private onPointerDownBound: (e: PointerEvent) => void;
  private onVisibilityChangeBound: () => void;
  private onReducedMotionChangeBound: (e: MediaQueryListEvent) => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true });

    this.onPointerMoveBound = this.handlePointerMove.bind(this);
    this.onPointerLeaveBound = this.handlePointerLeave.bind(this);
    this.onPointerDownBound = this.handlePointerDown.bind(this);
    this.onVisibilityChangeBound = this.handleVisibilityChange.bind(this);
    this.onReducedMotionChangeBound = this.handleReducedMotionChange.bind(this);

    this.init();
  }

  private init(): void {
    if (!this.ctx) return;

    if (typeof window !== 'undefined') {
      this.mediaQueryList = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.prefersReducedMotion = this.mediaQueryList.matches;
      this.mediaQueryList.addEventListener('change', this.onReducedMotionChangeBound);
    }

    this.updateDimensions();
    this.initParticles();
    this.bindEvents();

    if (this.prefersReducedMotion) {
      this.renderFrame();
    } else {
      this.start();
    }
  }

  private updateDimensions(): void {
    const parent = this.canvas.parentElement;
    const parentHeight = parent ? Math.max(parent.offsetHeight, parent.scrollHeight) : 0;
    const docHeight = typeof document !== 'undefined' ? Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) : 0;
    
    this.dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    this.width = (parent ? parent.clientWidth : window.innerWidth) || window.innerWidth || 1400;
    this.height = Math.max(parentHeight, docHeight, window.innerHeight || 800);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);

    if (this.ctx) {
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.ctx.scale(this.dpr, this.dpr);
    }
  }

  private initParticles(): void {
    this.particles = [];
    
    // Scale count based on display width and full document height
    const isDesktop = this.width > 1024;
    const isTablet = this.width > 640;
    const heightFactor = Math.max(1, this.height / 1000);
    const baseCount = isDesktop ? 60 : isTablet ? 38 : 22;
    const particleCount = Math.min(140, Math.floor(baseCount * heightFactor));

    const leftMargin = this.width * (isDesktop ? 0.32 : 0.24);
    const rightStart = this.width * (isDesktop ? 0.68 : 0.76);

    let labelIdx = 0;

    for (let i = 0; i < particleCount; i++) {
      const palette = BRAND_PALETTE[i % BRAND_PALETTE.length];
      let x = 0;
      let y = 0;
      let zone: 'left' | 'right' | 'ambient' = 'left';

      // 60% particles clustered in upper half, 40% in lower page
      const isUpper = Math.random() < 0.60;
      if (isUpper) {
        y = 40 + Math.random() * (Math.min(this.height * 0.45, 900));
      } else {
        const lowerStart = Math.min(this.height * 0.45, 900);
        y = lowerStart + Math.random() * (this.height - lowerStart - 60);
      }

      const sideRand = Math.random();
      if (sideRand < 0.46) {
        x = 20 + Math.random() * (leftMargin - 20);
        zone = 'left';
      } else if (sideRand < 0.92) {
        x = rightStart + Math.random() * (this.width - rightStart - 20);
        zone = 'right';
      } else {
        x = 40 + Math.random() * (this.width - 80);
        zone = 'ambient';
      }

      // Assign token label to every 4th particle in upper region
      const hasLabel = isUpper && i % 4 === 0 && labelIdx < TOKEN_LABELS.length;
      const tokenLabel = hasLabel ? TOKEN_LABELS[labelIdx++] : undefined;

      const wanderAngle = Math.random() * Math.PI * 2;
      const driftSpeed = 0.20 + Math.random() * 0.20;

      // Vertical opacity decay: high opacity at top (1.0), gradually lower toward bottom (down to 0.15)
      const progressY = Math.min(1.0, y / Math.max(1, this.height));
      const verticalFade = Math.max(0.12, Math.pow(1 - progressY, 0.7));

      this.particles.push({
        x,
        y,
        originX: x,
        originY: y,
        vx: Math.cos(wanderAngle) * driftSpeed,
        vy: Math.sin(wanderAngle) * driftSpeed,
        radius: hasLabel ? 3.8 : 2.0 + Math.random() * 2.2,
        baseAlpha: (0.55 + Math.random() * 0.35) * verticalFade,
        alpha: (0.55 + Math.random() * 0.35) * verticalFade,
        color: palette.color,
        glowColor: palette.glow,
        tokenLabel,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.015 + Math.random() * 0.02,
        wanderAngle,
        wanderSpeed: (Math.random() - 0.5) * 0.01,
        driftSpeed,
        zone,
      });
    }
  }

  private bindEvents(): void {
    window.addEventListener('pointermove', this.onPointerMoveBound, { passive: true });
    window.addEventListener('pointerleave', this.onPointerLeaveBound, { passive: true });
    window.addEventListener('pointerdown', this.onPointerDownBound, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibilityChangeBound);

    if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
      this.resizeObserver = new ResizeObserver(() => {
        this.updateDimensions();
        this.initParticles();
        if (this.prefersReducedMotion) {
          this.renderFrame();
        }
      });
      this.resizeObserver.observe(this.canvas.parentElement);
    }

    if (typeof IntersectionObserver !== 'undefined') {
      this.intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          this.isVisible = entry ? entry.isIntersecting : true;
          if (this.isVisible && !this.isRunning && !this.prefersReducedMotion) {
            this.start();
          } else if (!this.isVisible && this.isRunning) {
            this.stop();
          }
        },
        { threshold: 0.01 }
      );
      this.intersectionObserver.observe(this.canvas);
    }
  }

  private handlePointerMove(e: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    if (px >= -50 && px <= rect.width + 50 && py >= -50 && py <= rect.height + 50) {
      this.pointerX = px;
      this.pointerY = py;
      this.isHovered = true;
    } else {
      this.pointerX = null;
      this.pointerY = null;
      this.isHovered = false;
    }

    if (this.prefersReducedMotion) {
      this.renderFrame();
    }
  }

  private handlePointerLeave(): void {
    this.pointerX = null;
    this.pointerY = null;
    this.isHovered = false;

    if (this.prefersReducedMotion) {
      this.renderFrame();
    }
  }

  private handlePointerDown(e: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    if (clickX < 0 || clickX > rect.width || clickY < 0 || clickY > rect.height) {
      return;
    }

    const color1 = BRAND_PALETTE[Math.floor(Math.random() * BRAND_PALETTE.length)].color;
    const color2 = BRAND_PALETTE[Math.floor(Math.random() * BRAND_PALETTE.length)].color;

    // Primary expanding shockwave
    this.shockwaves.push({
      x: clickX,
      y: clickY,
      radius: 6,
      maxRadius: 240,
      alpha: 1.0,
      color: color1,
      lineWidth: 2.8,
      speed: 4.8,
    });

    // Secondary delayed echo ring
    setTimeout(() => {
      this.shockwaves.push({
        x: clickX,
        y: clickY,
        radius: 4,
        maxRadius: 190,
        alpha: 0.8,
        color: color2,
        lineWidth: 1.6,
        speed: 3.8,
      });
    }, 60);

    // Burst sparkles
    for (let i = 0; i < 18; i++) {
      const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.4;
      const speed = 2.2 + Math.random() * 4.8;
      this.sparkles.push({
        x: clickX,
        y: clickY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2.0 + Math.random() * 2.5,
        alpha: 1.0,
        color: i % 2 === 0 ? color1 : color2,
        decay: 0.02 + Math.random() * 0.025,
      });
    }

    // Kinetic impulse to nearby particles
    for (const p of this.particles) {
      const dx = p.x - clickX;
      const dy = p.y - clickY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 240) {
        const force = (1 - dist / 240) * 11.0;
        const angle = Math.atan2(dy, dx);
        p.vx += Math.cos(angle) * force;
        p.vy += Math.sin(angle) * force;
        p.alpha = 1.0;
      }
    }

    if (this.prefersReducedMotion) {
      this.renderFrame();
    }
  }

  private handleVisibilityChange(): void {
    if (document.hidden) {
      this.stop();
    } else if (this.isVisible && !this.prefersReducedMotion) {
      this.start();
    }
  }

  private handleReducedMotionChange(e: MediaQueryListEvent): void {
    this.prefersReducedMotion = e.matches;
    if (this.prefersReducedMotion) {
      this.stop();
      this.renderFrame();
    } else if (this.isVisible) {
      this.start();
    }
  }

  private start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    const tick = () => {
      if (!this.isRunning) return;
      this.updatePhysics();
      this.renderFrame();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stop(): void {
    this.isRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private updatePhysics(): void {
    const attractionDistance = 210;
    const isDesktop = this.width > 1024;
    const leftLimit = this.width * (isDesktop ? 0.35 : 0.28);
    const rightLimit = this.width * (isDesktop ? 0.65 : 0.72);

    // Update continuous particle motion
    for (const p of this.particles) {
      // Calculate vertical opacity fade from top to bottom
      const progressY = Math.min(1.0, Math.max(0, p.y / Math.max(1, this.height)));
      const verticalFade = Math.max(0.12, Math.pow(1 - progressY, 0.75));

      // Phase breathing for luminescence
      p.phase += p.phaseSpeed;
      const breathing = Math.sin(p.phase) * 0.12;
      p.alpha = Math.max(0.06, Math.min(1.0, (p.baseAlpha + breathing) * verticalFade));

      // Continuous organic wander vector
      p.wanderAngle += p.wanderSpeed;
      const continuousForceX = Math.cos(p.wanderAngle) * p.driftSpeed + Math.sin(p.phase * 0.8) * 0.06;
      const continuousForceY = Math.sin(p.wanderAngle) * p.driftSpeed + Math.cos(p.phase * 0.6) * 0.06;

      // Smooth acceleration toward continuous wander target
      p.vx += (continuousForceX - p.vx) * 0.03;
      p.vy += (continuousForceY - p.vy) * 0.03;

      // Cursor hover gravitational attraction
      if (this.pointerX !== null && this.pointerY !== null) {
        const dx = this.pointerX - p.x;
        const dy = this.pointerY - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < attractionDistance) {
          const force = (1 - dist / attractionDistance) * 0.28;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
          p.alpha = Math.min(1.0, p.alpha + 0.40 * verticalFade);
        }
      }

      // Physics integration
      p.x += p.vx;
      p.y += p.vy;

      // Zone containment & soft boundary reflections
      if (p.zone === 'left') {
        if (p.x < 15) { p.x = 15; p.wanderAngle = Math.PI - p.wanderAngle; }
        if (p.x > leftLimit) { p.x = leftLimit; p.wanderAngle = Math.PI - p.wanderAngle; }
      } else if (p.zone === 'right') {
        if (p.x < rightLimit) { p.x = rightLimit; p.wanderAngle = Math.PI - p.wanderAngle; }
        if (p.x > this.width - 15) { p.x = this.width - 15; p.wanderAngle = Math.PI - p.wanderAngle; }
      } else {
        if (p.x < 15) { p.x = 15; p.wanderAngle = Math.PI - p.wanderAngle; }
        if (p.x > this.width - 15) { p.x = this.width - 15; p.wanderAngle = Math.PI - p.wanderAngle; }
      }

      if (p.y < 20) { p.y = 20; p.wanderAngle = -p.wanderAngle; }
      if (p.y > this.height - 20) { p.y = this.height - 20; p.wanderAngle = -p.wanderAngle; }
    }

    // Update shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += (sw.maxRadius - sw.radius) * 0.09 + sw.speed;
      sw.alpha *= 0.94;

      if (sw.alpha < 0.02 || sw.radius >= sw.maxRadius) {
        this.shockwaves.splice(i, 1);
      }
    }

    // Update sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vx *= 0.92;
      s.vy *= 0.92;
      s.alpha -= s.decay;

      if (s.alpha <= 0.01) {
        this.sparkles.splice(i, 1);
      }
    }
  }

  private renderFrame(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Pointer Ambient Glow Aura
    if (this.pointerX !== null && this.pointerY !== null) {
      const pointerProgressY = Math.min(1.0, Math.max(0, this.pointerY / Math.max(1, this.height)));
      const auraFade = Math.max(0.15, 1 - pointerProgressY * 0.7);

      const aura = ctx.createRadialGradient(
        this.pointerX,
        this.pointerY,
        0,
        this.pointerX,
        this.pointerY,
        160
      );
      if (aura) {
        aura.addColorStop(0, `rgba(121, 40, 202, ${0.20 * auraFade})`);
        aura.addColorStop(0.4, `rgba(0, 223, 216, ${0.10 * auraFade})`);
        aura.addColorStop(0.8, `rgba(255, 0, 128, ${0.04 * auraFade})`);
        aura.addColorStop(1, 'transparent');

        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(this.pointerX, this.pointerY, 160, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Dynamic Synaptic Filament Lines Between Neighbors
    const maxDist = 145;
    const n = this.particles.length;

    for (let i = 0; i < n; i++) {
      const p1 = this.particles[i];

      for (let j = i + 1; j < n; j++) {
        const p2 = this.particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < maxDist) {
          const proximity = 1 - dist / maxDist;
          let lineAlpha = proximity * 0.35 * Math.min(p1.alpha, p2.alpha);

          // Boost brightness near cursor
          if (this.pointerX !== null && this.pointerY !== null) {
            const midX = (p1.x + p2.x) / 2;
            const midY = (p1.y + p2.y) / 2;
            const cursorDist = Math.hypot(midX - this.pointerX, midY - this.pointerY);
            if (cursorDist < 150) {
              lineAlpha = Math.min(0.9, lineAlpha + (1 - cursorDist / 150) * 0.50);
            }
          }

          if (lineAlpha > 0.015) {
            const lineGrad = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
            lineGrad.addColorStop(0, p1.color);
            lineGrad.addColorStop(1, p2.color);

            ctx.strokeStyle = lineGrad;
            ctx.globalAlpha = lineAlpha;
            ctx.lineWidth = lineAlpha > 0.35 ? 1.5 : 0.90;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      // Direct laser synaptic tether to cursor if within range
      if (this.pointerX !== null && this.pointerY !== null) {
        const pDist = Math.hypot(p1.x - this.pointerX, p1.y - this.pointerY);
        if (pDist < 130) {
          const tetherAlpha = (1 - pDist / 130) * 0.60 * Math.max(0.3, p1.alpha);
          const tetherGrad = ctx.createLinearGradient(p1.x, p1.y, this.pointerX, this.pointerY);
          tetherGrad.addColorStop(0, p1.color);
          tetherGrad.addColorStop(1, 'rgba(255, 255, 255, 0.8)');

          ctx.strokeStyle = tetherGrad;
          ctx.globalAlpha = tetherAlpha;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(this.pointerX, this.pointerY);
          ctx.stroke();
        }
      }
    }

    ctx.globalAlpha = 1;

    // 3. Radial Shockwaves
    for (const sw of this.shockwaves) {
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = sw.alpha;
      ctx.lineWidth = sw.lineWidth;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();

      // Outer delicate echo
      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = sw.alpha * 0.7;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, Math.max(1, sw.radius - 3), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Sparkling Light Particles
    for (const s of this.sparkles) {
      ctx.save();
      ctx.fillStyle = s.color;
      ctx.globalAlpha = Math.max(0, s.alpha);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();

      // White star glint
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = Math.max(0, s.alpha * 0.8);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. High-Vibrancy Glowing Nodes & Floating Token Labels
    for (const p of this.particles) {
      ctx.save();

      // Glowing outer halo
      ctx.shadowColor = p.glowColor;
      ctx.shadowBlur = p.radius > 3 ? 12 : 7;
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();

      // Sharp white inner core
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = Math.min(1.0, p.alpha * 1.3);
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1.0, p.radius * 0.45), 0, Math.PI * 2);
      ctx.fill();

      // Floating Token Badge Label (pure floating text without any box background)
      if (p.tokenLabel) {
        ctx.font = '500 11px "Geist Mono", monospace, system-ui';
        ctx.fillStyle = '#666666';
        ctx.globalAlpha = Math.max(0.20, Math.min(0.85, p.alpha));
        const textX = p.zone === 'left' ? p.x + 9 : p.x - ctx.measureText(p.tokenLabel).width - 9;
        ctx.fillText(p.tokenLabel, textX, p.y + 4);
      }

      ctx.restore();
    }

    // 6. Interactive Square Matrix Node at Pointer
    if (this.pointerX !== null && this.pointerY !== null) {
      ctx.save();
      const px = this.pointerX;
      const py = this.pointerY;
      const reticleHalf = 11;
      const bracketLen = 4;

      // Outer matrix corner reticle brackets
      ctx.strokeStyle = '#7928ca';
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 0.8;

      // Top-Left
      ctx.beginPath();
      ctx.moveTo(px - reticleHalf, py - reticleHalf + bracketLen);
      ctx.lineTo(px - reticleHalf, py - reticleHalf);
      ctx.lineTo(px - reticleHalf + bracketLen, py - reticleHalf);
      ctx.stroke();

      // Top-Right
      ctx.beginPath();
      ctx.moveTo(px + reticleHalf - bracketLen, py - reticleHalf);
      ctx.lineTo(px + reticleHalf, py - reticleHalf);
      ctx.lineTo(px + reticleHalf, py - reticleHalf + bracketLen);
      ctx.stroke();

      // Bottom-Right
      ctx.beginPath();
      ctx.moveTo(px + reticleHalf, py + reticleHalf - bracketLen);
      ctx.lineTo(px + reticleHalf, py + reticleHalf);
      ctx.lineTo(px + reticleHalf - bracketLen, py + reticleHalf);
      ctx.stroke();

      // Bottom-Left
      ctx.beginPath();
      ctx.moveTo(px - reticleHalf + bracketLen, py + reticleHalf);
      ctx.lineTo(px - reticleHalf, py + reticleHalf);
      ctx.lineTo(px - reticleHalf, py + reticleHalf - bracketLen);
      ctx.stroke();

      // Center square matrix node
      ctx.fillStyle = '#171717';
      ctx.globalAlpha = 0.85;
      ctx.fillRect(px - 3.5, py - 3.5, 7, 7);

      ctx.fillStyle = '#00dfd8';
      ctx.globalAlpha = 1.0;
      ctx.fillRect(px - 1.5, py - 1.5, 3, 3);

      ctx.restore();
    }

    ctx.globalAlpha = 1;
  }

  public destroy(): void {
    this.stop();

    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('pointerleave', this.onPointerLeaveBound);
    window.removeEventListener('pointerdown', this.onPointerDownBound);
    document.removeEventListener('visibilitychange', this.onVisibilityChangeBound);

    if (this.mediaQueryList) {
      this.mediaQueryList.removeEventListener('change', this.onReducedMotionChangeBound);
    }

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    if (this.intersectionObserver) {
      this.intersectionObserver.disconnect();
      this.intersectionObserver = null;
    }

    this.particles = [];
    this.shockwaves = [];
    this.sparkles = [];
  }
}

/**
 * Initializes the hero atmosphere constellation canvas
 */
export function initHeroAtmosphereCanvas(): () => void {
  const canvas = document.querySelector<HTMLCanvasElement>('canvas[data-hero-atmosphere-canvas]');
  if (!canvas) return () => {};

  const controller = new HeroAtmosphereCanvasController(canvas);
  return () => {
    controller.destroy();
  };
}
