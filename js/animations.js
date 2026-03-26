/* ============================================
   ANIMATIONS — GSAP ScrollTrigger registrations
   ============================================ */

export class Animations {
  constructor(container) {
    this.container = container;

    // Check for reduced motion preference
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (this.reducedMotion) {
      this._showAll();
      return;
    }

    this._registerAnimations();
    this._initScrollytelling();
  }

  _showAll() {
    document.querySelectorAll('.anim').forEach(el => {
      el.style.visibility = 'visible';
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    // Also reveal scrollytelling layers
    document.querySelectorAll('.stack-layer-v2').forEach(el => {
      el.classList.add('visible');
    });
    document.querySelectorAll('.stack-step').forEach(el => {
      el.classList.add('active');
    });
    // Reveal all generic scrollytelling elements
    document.querySelectorAll('[data-reveal-step]').forEach(el => {
      el.classList.add('st-revealed');
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    // Reveal all illuminate elements (Concept C)
    document.querySelectorAll('.sdlc-dim').forEach(el => {
      el.classList.add('sdlc-lit');
    });
    document.querySelectorAll('.sdlc-activity__time').forEach(el => {
      el.classList.add('faded');
    });
  }

  _registerAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Process each section
    const sections = this.container.querySelectorAll('.slide-section');
    sections.forEach(section => {
      // Create a timeline for each section
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          scroller: this.container,
          start: 'top 80%',
          end: 'bottom 20%',
          toggleActions: 'play none none none', // only play once on enter
        }
      });

      // ── Fade Up ──
      const fadeUps = section.querySelectorAll('.anim-fade-up');
      if (fadeUps.length) {
        tl.from(fadeUps, {
          y: 60,
          opacity: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          onStart: () => fadeUps.forEach(el => el.style.visibility = 'visible'),
        }, 0);
      }

      // ── Fade In ──
      const fadeIns = section.querySelectorAll('.anim-fade-in');
      if (fadeIns.length) {
        tl.from(fadeIns, {
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power2.out',
          onStart: () => fadeIns.forEach(el => el.style.visibility = 'visible'),
        }, 0.1);
      }

      // ── Fly In Left ──
      const flyLefts = section.querySelectorAll('.anim-fly-left');
      if (flyLefts.length) {
        tl.from(flyLefts, {
          x: -100,
          opacity: 0,
          duration: 0.9,
          stagger: 0.15,
          ease: 'power3.out',
          onStart: () => flyLefts.forEach(el => el.style.visibility = 'visible'),
        }, 0.1);
      }

      // ── Fly In Right ──
      const flyRights = section.querySelectorAll('.anim-fly-right');
      if (flyRights.length) {
        tl.from(flyRights, {
          x: 100,
          opacity: 0,
          duration: 0.9,
          stagger: 0.15,
          ease: 'power3.out',
          onStart: () => flyRights.forEach(el => el.style.visibility = 'visible'),
        }, 0.1);
      }

      // ── Scale In ──
      const scaleIns = section.querySelectorAll('.anim-scale-in');
      if (scaleIns.length) {
        tl.from(scaleIns, {
          scale: 0.8,
          opacity: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: 'back.out(1.4)',
          onStart: () => scaleIns.forEach(el => el.style.visibility = 'visible'),
        }, 0.2);
      }

      // ── Blur In ──
      const blurIns = section.querySelectorAll('.anim-blur-in');
      if (blurIns.length) {
        tl.from(blurIns, {
          filter: 'blur(15px)',
          opacity: 0,
          duration: 1,
          stagger: 0.15,
          ease: 'power2.out',
          onStart: () => blurIns.forEach(el => el.style.visibility = 'visible'),
        }, 0);
      }

      // ── Stagger Children ──
      const staggerGroups = section.querySelectorAll('.anim-stagger');
      staggerGroups.forEach(group => {
        const children = group.children;
        if (children.length) {
          tl.from(children, {
            y: 30,
            opacity: 0,
            duration: 0.5,
            stagger: 0.08,
            ease: 'power2.out',
            onStart: () => {
              group.style.visibility = 'visible';
              Array.from(children).forEach(c => c.style.visibility = 'visible');
            },
          }, 0.3);
        }
      });

      // ── Counter Up ──
      const counters = section.querySelectorAll('.anim-counter');
      counters.forEach(counter => {
        const target = parseFloat(counter.dataset.target) || 0;
        const suffix = counter.dataset.suffix || '';
        const prefix = counter.dataset.prefix || '';
        const decimals = counter.dataset.decimals ? parseInt(counter.dataset.decimals) : 0;

        ScrollTrigger.create({
          trigger: counter,
          scroller: this.container,
          start: 'top 80%',
          once: true,
          onEnter: () => {
            counter.style.visibility = 'visible';
            gsap.to(counter, {
              innerText: target,
              duration: 7,
              ease: 'power1.out',
              snap: { innerText: decimals ? (1 / Math.pow(10, decimals)) : 1 },
              onUpdate: function () {
                const val = decimals
                  ? parseFloat(counter.innerText).toFixed(decimals)
                  : Math.round(parseFloat(counter.innerText));
                counter.innerText = `${prefix}${val}${suffix}`;
              },
            });
          }
        });
      });

      // ── Typewriter ──
      const typewriters = section.querySelectorAll('.anim-typewriter');
      typewriters.forEach(tw => {
        const text = tw.textContent;
        tw.textContent = '';
        tw.style.visibility = 'visible';

        ScrollTrigger.create({
          trigger: tw,
          scroller: this.container,
          start: 'top 80%',
          once: true,
          onEnter: () => {
            let i = 0;
            const interval = setInterval(() => {
              tw.textContent = text.slice(0, ++i);
              if (i >= text.length) clearInterval(interval);
            }, 30);
          }
        });
      });
    });

    // ── Parallax backgrounds ──
    const parallaxElements = this.container.querySelectorAll('.parallax-bg');
    parallaxElements.forEach(el => {
      gsap.to(el, {
        y: -80,
        ease: 'none',
        scrollTrigger: {
          trigger: el.closest('.slide-section'),
          scroller: this.container,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.5,
        }
      });
    });
  }

  /* ═══════════════════════════════════════════════════
     SCROLLYTELLING — Step-based platform stack build-up
     ═══════════════════════════════════════════════════ */
  _initScrollytelling() {
    this.scrollytellingSections = this.container.querySelectorAll('.slide-section--scrollytelling');
    // No ScrollTrigger pin/scrub — sections are 100vh with snap.
    // All layers start hidden (CSS opacity: 0).
    // Navigation.js controls step changes via setScrollytellingStep().
  }

  /**
   * Set the active scrollytelling step.
   * @param {HTMLElement} sectionEl  The scrollytelling section element
   * @param {number} stepIndex 0-indexed step (0 = "Step 1" in HTML data-step="1")
   * @param {number} direction  1 = forward, -1 = backward, 0 = instant (initial entry)
   */
  setScrollytellingStep(sectionEl, stepIndex, direction) {
    if (!sectionEl) return;

    const displayStep = stepIndex + 1; // Convert to 1-indexed (data-step is 1-based)

    // ── Slide 08 specific: Reveal / hide diagram layers ──
    const layers = sectionEl.querySelectorAll('.stack-layer-v2');
    layers.forEach(layer => {
      const layerStep = parseInt(layer.dataset.step);
      if (layerStep <= displayStep) {
        layer.classList.add('visible');
      } else {
        layer.classList.remove('visible');
      }
    });

    // ── Slide 08 specific: Animate narrative text steps ──
    const steps = sectionEl.querySelectorAll('.stack-step');
    steps.forEach((step, i) => {
      if (i === stepIndex) {
        gsap.killTweensOf(step);
        step.classList.add('active');

        if (direction === 0) {
          gsap.set(step, { y: 0, opacity: 1 });
        } else {
          gsap.fromTo(step,
            { y: direction > 0 ? 60 : -60, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }
          );
        }
      } else if (step.classList.contains('active')) {
        gsap.killTweensOf(step);
        gsap.to(step, {
          y: direction > 0 ? -60 : 60,
          opacity: 0,
          duration: 0.4,
          ease: 'power2.in',
          onComplete: () => step.classList.remove('active')
        });
      }
    });

    // ── Generic reveal: elements with data-reveal-step ──
    const revealEls = sectionEl.querySelectorAll('[data-reveal-step]');
    revealEls.forEach(el => {
      const revealAt = parseInt(el.dataset.revealStep);
      const shouldBeVisible = displayStep >= revealAt;

      if (shouldBeVisible && !el.classList.contains('st-revealed')) {
        el.classList.add('st-revealed');
        if (direction === 0) {
          gsap.set(el, { opacity: 1, x: 0, y: 0 });
        } else {
          gsap.to(el, { opacity: 1, x: 0, y: 0, duration: 0.6, ease: 'power2.out' });
        }
      } else if (!shouldBeVisible && el.classList.contains('st-revealed')) {
        el.classList.remove('st-revealed');
        if (direction === 0) {
          gsap.set(el, { opacity: 0 });
        } else {
          // Reverse to initial hidden state
          const hideX = el.dataset.revealFrom === 'right' ? 60 : 0;
          const hideY = el.dataset.revealFrom === 'bottom' ? 40 : 0;
          gsap.to(el, { opacity: 0, x: hideX, y: hideY, duration: 0.4, ease: 'power2.in' });
        }
      }
    });

    // ── Concept C: Dashboard Illuminate — data-illuminate elements ──
    if (sectionEl.classList.contains('concept-c')) {
      this._illuminateDashboard(sectionEl, displayStep, direction);
    }

    // ── Concept A: Fade time annotations on step 2 ──
    if (sectionEl.classList.contains('concept-a')) {
      const timeEls = sectionEl.querySelectorAll('[data-time]');
      const totalEl = sectionEl.querySelector('[data-total]');
      if (displayStep >= 2) {
        timeEls.forEach(el => el.classList.add('faded'));
        if (totalEl) {
          totalEl.textContent = 'hours to days';
          totalEl.style.color = 'var(--accent-green)';
          totalEl.closest('.sdlc-total').classList.remove('sdlc-total--traditional');
          totalEl.closest('.sdlc-total').classList.add('sdlc-total--compressed');
        }
      } else {
        timeEls.forEach(el => el.classList.remove('faded'));
        if (totalEl) {
          totalEl.textContent = '3–9 months';
          totalEl.style.color = '';
          totalEl.closest('.sdlc-total').classList.add('sdlc-total--traditional');
          totalEl.closest('.sdlc-total').classList.remove('sdlc-total--compressed');
        }
      }
    }
  }

  /* ── Concept C: Illuminate dashboard cells by step ── */
  _illuminateDashboard(sectionEl, displayStep, direction) {
    const illuminateEls = sectionEl.querySelectorAll('[data-illuminate]');
    const instant = direction === 0;

    illuminateEls.forEach(el => {
      const lightAt = parseInt(el.dataset.illuminate);
      const shouldLight = displayStep >= lightAt;

      if (shouldLight && !el.classList.contains('sdlc-lit')) {
        el.classList.add('sdlc-lit');
        // Activate agent icon glow
        const icon = el.querySelector('.sdlc-agent__icon');
        if (icon) icon.classList.add('active');
        // Brief sweep effect on deliver cells
        if (el.classList.contains('sdlc-delivers__cell') && !instant) {
          el.classList.add('sweep');
          setTimeout(() => el.classList.remove('sweep'), 700);
        }
      } else if (!shouldLight && el.classList.contains('sdlc-lit')) {
        el.classList.remove('sdlc-lit');
        const icon = el.querySelector('.sdlc-agent__icon');
        if (icon) icon.classList.remove('active');
      }
    });

    // Update time annotations and total for concept C
    const timeEls = sectionEl.querySelectorAll('[data-time]');
    const totalEl = sectionEl.querySelector('[data-c-total]');
    const labelEl = sectionEl.querySelector('[data-c-label]');

    if (displayStep >= 2) {
      timeEls.forEach(el => el.classList.add('faded'));
      if (totalEl) {
        totalEl.textContent = 'hours to days';
        totalEl.style.color = 'var(--accent-green)';
      }
      if (labelEl) {
        labelEl.textContent = 'AI-Compressed — ';
        labelEl.style.color = 'var(--accent-cyan)';
      }
    } else {
      timeEls.forEach(el => el.classList.remove('faded'));
      if (totalEl) {
        totalEl.textContent = '3–9 months';
        totalEl.style.color = 'var(--accent-red)';
      }
      if (labelEl) {
        labelEl.textContent = 'Traditional SDLC — ';
        labelEl.style.color = '';
      }
    }
  }
}