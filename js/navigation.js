/* ============================================
   NAVIGATION — Keyboard, Dot Nav, Scroll Sync
   Step-based scrollytelling support
   ============================================ */

export class Navigation {
  constructor(container) {
    this.container = container;
    this.sections = Array.from(container.querySelectorAll('.slide-section'));
    this.currentIndex = 0;
    this.isAnimating = false;
    this.lockDuration = 700; // ms debounce

    this.dotNav = null;
    this.slideCounter = null;

    // Scrollytelling awareness — supports multiple scrollytelling sections
    this.scrollytellingSections = new Map();
    this.sections.forEach((s, i) => {
      if (s.classList.contains('slide-section--scrollytelling')) {
        this.scrollytellingSections.set(i, {
          steps: parseInt(s.dataset.scrollytellingSteps) || 6,
          currentStep: 0
        });
      }
    });

    this._buildDotNav();
    this._buildSlideCounter();
    this._buildKeyboardHint();
    this._bindEvents();
    this._syncNav();
  }

  /* ── Build dot navigation ── */
  _buildDotNav() {
    this.dotNav = document.createElement('nav');
    this.dotNav.className = 'dot-nav';
    this.dotNav.setAttribute('aria-label', 'Slide navigation');

    this.sections.forEach((section, i) => {
      const dot = document.createElement('button');
      dot.className = 'dot-nav__dot';
      dot.setAttribute('data-index', i);
      dot.setAttribute('data-title', section.dataset.title || `Slide ${i}`);
      dot.setAttribute('aria-label', `Go to ${section.dataset.title || `slide ${i + 1}`}`);
      dot.addEventListener('click', () => this.goTo(i));
      this.dotNav.appendChild(dot);
    });

    document.body.appendChild(this.dotNav);
  }

  /* ── Build slide counter ── */
  _buildSlideCounter() {
    this.slideCounter = document.createElement('div');
    this.slideCounter.className = 'slide-counter';
    document.body.appendChild(this.slideCounter);
  }

  /* ── Keyboard hint ── */
  _buildKeyboardHint() {
    this.keyHint = document.createElement('div');
    this.keyHint.className = 'keyboard-hint';
    this.keyHint.innerHTML = `
      <div class="keyboard-hint__key">▲</div>
      <div class="keyboard-hint__key">▼</div>
    `;
    document.body.appendChild(this.keyHint);

    // Hide after first interaction
    setTimeout(() => this.keyHint.classList.add('hidden'), 8000);
  }

  /* ── Bind all events ── */
  _bindEvents() {
    // Keyboard
    document.addEventListener('keydown', (e) => this._onKeydown(e));

    // Mouse wheel
    this.container.addEventListener('wheel', (e) => this._onWheel(e), { passive: false });

    // Touch (swipe)
    let touchStartY = 0;
    this.container.addEventListener('touchstart', (e) => {
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    this.container.addEventListener('touchend', (e) => {
      const diff = touchStartY - e.changedTouches[0].clientY;
      if (Math.abs(diff) > 50) {
        if (this._isInScrollytelling()) {
          this._scrollytellingStep(diff > 0 ? 1 : -1);
        } else {
          diff > 0 ? this.next() : this.prev();
        }
      }
    }, { passive: true });

    // Scroll-based sync (IntersectionObserver)
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const idx = this.sections.indexOf(entry.target);
          if (idx !== -1 && idx !== this.currentIndex) {
            this.currentIndex = idx;
            this._syncNav();
          }
        }
      });
    }, {
      root: this.container,
      threshold: 0.05
    });

    this.sections.forEach(s => observer.observe(s));
  }

  _onKeydown(e) {
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowRight':
      case 'PageDown':
      case ' ':
        e.preventDefault();
        if (this._isInScrollytelling()) {
          this._scrollytellingStep(1);
        } else {
          this.next();
        }
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
      case 'PageUp':
        e.preventDefault();
        if (this._isInScrollytelling()) {
          this._scrollytellingStep(-1);
        } else {
          this.prev();
        }
        break;
      case 'Home':
        e.preventDefault();
        this.goTo(0);
        break;
      case 'End':
        e.preventDefault();
        this.goTo(this.sections.length - 1);
        break;
    }
    // Hide hint on first keypress
    this.keyHint?.classList.add('hidden');
  }

  _onWheel(e) {
    e.preventDefault();
    if (this.isAnimating) return;

    if (this._isInScrollytelling()) {
      if (e.deltaY > 30) {
        this._scrollytellingStep(1);
      } else if (e.deltaY < -30) {
        this._scrollytellingStep(-1);
      }
      return;
    }

    if (e.deltaY > 30) this.next();
    else if (e.deltaY < -30) this.prev();
  }

  /* ── Navigation methods ── */
  next() {
    if (this.currentIndex < this.sections.length - 1) {
      this.goTo(this.currentIndex + 1);
    }
  }

  prev() {
    if (this.currentIndex > 0) {
      this.goTo(this.currentIndex - 1);
    }
  }

  goTo(index) {
    if (this.isAnimating || index === this.currentIndex) return;
    if (index < 0 || index >= this.sections.length) return;

    const oldIndex = this.currentIndex;
    this.isAnimating = true;
    this.currentIndex = index;

    const target = this.sections[index];
    const isScrollytelling = this.scrollytellingSections.has(index);

    // Initialize scrollytelling step based on entry direction
    if (isScrollytelling) {
      const data = this.scrollytellingSections.get(index);
      const enteringFromBefore = oldIndex < index;
      data.currentStep = enteringFromBefore ? 0 : data.steps - 1;
      // Update visual immediately (direction 0 = no animation)
      window.anims?.setScrollytellingStep(target, data.currentStep, 0);
    }

    // Use GSAP for smooth scroll if available
    if (window.gsap && window.ScrollToPlugin) {
      gsap.to(this.container, {
        scrollTo: { y: target },
        duration: 0.8,
        ease: 'power2.inOut',
        onComplete: () => {
          this.isAnimating = false;
        }
      });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => { this.isAnimating = false; }, this.lockDuration);
    }

    this._syncNav();
  }

  /* ── Check if currently viewing the scrollytelling section ── */
  _isInScrollytelling() {
    return this.scrollytellingSections.has(this.currentIndex);
  }

  /* ── Step within the scrollytelling section ── */
  _scrollytellingStep(direction) {
    if (this.isAnimating) return;

    const data = this.scrollytellingSections.get(this.currentIndex);
    if (!data) return;

    const nextStep = data.currentStep + direction;

    // Past the end → go to next slide
    if (nextStep >= data.steps) {
      this.goTo(this.currentIndex + 1);
      return;
    }

    // Before the start → go to previous slide
    if (nextStep < 0) {
      this.goTo(this.currentIndex - 1);
      return;
    }

    this.isAnimating = true;
    data.currentStep = nextStep;

    // Update visual with direction for fly-in/fly-out animation
    window.anims?.setScrollytellingStep(this.sections[this.currentIndex], nextStep, direction);

    setTimeout(() => { this.isAnimating = false; }, this.lockDuration);
  }

  /* ── Sync UI ── */
  _syncNav() {
    // Dots
    const dots = this.dotNav?.querySelectorAll('.dot-nav__dot');
    dots?.forEach((dot, i) => {
      dot.classList.toggle('active', i === this.currentIndex);
    });

    // Counter
    if (this.slideCounter) {
      this.slideCounter.textContent = `${this.currentIndex + 1} / ${this.sections.length}`;
    }
  }
}
