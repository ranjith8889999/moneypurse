/* ═══════════════════════════════════════════════════════════════
   MONEY PURSE — main.js
   Handles: Particles · Scroll Reveal · Counters · Navbar · Menu
═══════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── 1. PARTICLE CANVAS ─────────────────────────────────────── */
  const canvas = document.getElementById('particleCanvas');
  const ctx    = canvas.getContext('2d');

  let particles = [];
  let animId;

  function resizeCanvas() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(); }

    reset() {
      this.x     = Math.random() * canvas.width;
      this.y     = Math.random() * canvas.height;
      this.size  = Math.random() * 2.5 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.speedY = (Math.random() - 0.5) * 0.4;
      this.alpha  = Math.random() * 0.5 + 0.1;
      this.color  = Math.random() > 0.6 ? '#FFB400' : '#FFFFFF';
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x < 0 || this.x > canvas.width ||
          this.y < 0 || this.y > canvas.height) this.reset();
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle   = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function initParticles() {
    const count = Math.min(Math.floor((canvas.width * canvas.height) / 8000), 140);
    particles   = Array.from({ length: count }, () => new Particle());
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw connecting lines between nearby particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.save();
          ctx.globalAlpha = (1 - dist / 120) * 0.12;
          ctx.strokeStyle = '#FFB400';
          ctx.lineWidth   = 0.6;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    particles.forEach(p => { p.update(); p.draw(); });
    animId = requestAnimationFrame(animateParticles);
  }

  resizeCanvas();
  initParticles();
  animateParticles();

  window.addEventListener('resize', () => {
    cancelAnimationFrame(animId);
    resizeCanvas();
    initParticles();
    animateParticles();
  });

  /* ── 2. NAVBAR SCROLL ───────────────────────────────────────── */
  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });

  /* ── 3. HAMBURGER MENU ──────────────────────────────────────── */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    hamburger.classList.toggle('active');
  });

  // Close menu on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
    });
  });

  /* ── 4. SCROLL REVEAL ───────────────────────────────────────── */
  const revealEls = document.querySelectorAll(
    '.reveal-up, .reveal-left, .reveal-right, .reveal-fade'
  );

  function isInView(el) {
    const rect = el.getBoundingClientRect();
    return rect.top < window.innerHeight * 0.98 && rect.bottom > 0;
  }

  function makeVisible(el) {
    el.classList.add('visible');
  }

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          makeVisible(entry.target);
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05 }
  );

  // Immediately reveal elements already in viewport; observe the rest
  revealEls.forEach(el => {
    if (isInView(el)) {
      makeVisible(el);
    } else {
      revealObserver.observe(el);
    }
  });

  // Fallback: after full page load, catch any missed elements
  window.addEventListener('load', () => {
    revealEls.forEach(el => {
      if (isInView(el) && !el.classList.contains('visible')) {
        setTimeout(() => makeVisible(el), 50);
      }
    });
  });

  /* ── 5. COUNTER ANIMATION ───────────────────────────────────── */
  function formatNumber(num, target) {
    if (target >= 1000000) {
      return (num / 1000000).toFixed(num / 1000000 >= 1 ? 2 : 1) + 'M';
    }
    if (target >= 1000) {
      return num.toLocaleString();
    }
    return num.toString();
  }

  function animateCounter(el) {
    const target   = parseFloat(el.dataset.target);
    const duration = 2000;
    const steps    = 60;
    const stepTime = duration / steps;
    let current    = 0;
    let step       = 0;

    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      current = Math.round(target * eased);
      el.textContent = formatNumber(current, target);

      if (step >= steps) {
        el.textContent = formatNumber(target, target);
        clearInterval(timer);
      }
    }, stepTime);
  }

  // Hero stats counters (animate on load after short delay)
  const heroCounters = document.querySelectorAll('.hstat-num');
  setTimeout(() => {
    heroCounters.forEach(c => animateCounter(c));
  }, 800);

  // Section stats counters (animate on scroll)
  const sectionCounters = document.querySelectorAll('.counter');

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  sectionCounters.forEach(c => counterObserver.observe(c));

  /* ── 6. STAT BAR ANIMATION ──────────────────────────────────── */
  const statBars = document.querySelectorAll('.stat-bar-fill');

  const barObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.width = entry.target.style.getPropertyValue('--fill') || '0%';
          barObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  statBars.forEach(b => barObserver.observe(b));

  /* ── 7. SMOOTH SCROLL FOR ANCHOR LINKS ──────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80; // navbar height
        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ── 8. ACTIVE NAV LINK HIGHLIGHT ───────────────────────────── */
  const sections    = document.querySelectorAll('section[id]');
  const navAnchors  = document.querySelectorAll('.nav-links a[href^="#"]');

  function updateActiveLink() {
    const scrollPos = window.scrollY + 100;
    sections.forEach(section => {
      const top    = section.offsetTop;
      const bottom = top + section.offsetHeight;
      const id     = section.getAttribute('id');
      if (scrollPos >= top && scrollPos < bottom) {
        navAnchors.forEach(a => {
          a.classList.remove('active');
          if (a.getAttribute('href') === `#${id}`) a.classList.add('active');
        });
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });

  /* ── 9. CARD TILT EFFECT (LEARN CARDS) ──────────────────────── */
  document.querySelectorAll('.learn-card, .stat-card, .trust-card').forEach(card => {
    card.addEventListener('mousemove', function (e) {
      const rect   = this.getBoundingClientRect();
      const x      = e.clientX - rect.left;
      const y      = e.clientY - rect.top;
      const midX   = rect.width  / 2;
      const midY   = rect.height / 2;
      const rotateX = ((y - midY) / midY) * -5;
      const rotateY = ((x - midX) / midX) * 5;
      this.style.transform = `translateY(-8px) perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    card.addEventListener('mouseleave', function () {
      this.style.transform = '';
    });
  });

  /* ── 10. TYPED TEXT EFFECT (HERO SUBTITLE) ───────────────────── */
  const texts   = [
    "Telugu's Largest Financial Education Platform",
    'Your Guide to Smart Investing',
    'Building Financially Aware Communities',
    'Free Finance Education in Telugu'
  ];
  let tIdx = 0;
  let cIdx = 0;
  let isDeleting = false;

  const typedEl = document.querySelector('.hero-subtitle');
  if (typedEl) {
    typedEl.innerHTML = '<span id="typed-text"></span><span class="cursor">|</span>';
    const typedSpan = document.getElementById('typed-text');

    // Add cursor blink style
    const cursorStyle = document.createElement('style');
    cursorStyle.textContent = `
      .cursor { animation: cursorBlink 0.75s step-end infinite; color: #FFB400; }
      @keyframes cursorBlink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
      .nav-links a.active { color: #FFB400 !important; }
    `;
    document.head.appendChild(cursorStyle);

    function typeEffect() {
      const current = texts[tIdx];
      const speed   = isDeleting ? 35 : 60;

      if (!isDeleting) {
        typedSpan.textContent = current.substring(0, cIdx + 1);
        cIdx++;
        if (cIdx === current.length) {
          isDeleting = true;
          setTimeout(typeEffect, 2500);
          return;
        }
      } else {
        typedSpan.textContent = current.substring(0, cIdx - 1);
        cIdx--;
        if (cIdx === 0) {
          isDeleting = false;
          tIdx = (tIdx + 1) % texts.length;
        }
      }
      setTimeout(typeEffect, speed);
    }

    setTimeout(typeEffect, 1500);
  }

  /* ── 11. FLOATING ANIMATION FOR HERO LOGO ────────────────────── */
  const heroLogo = document.querySelector('.hero-logo-ring');
  if (heroLogo) {
    let floatY = 0;
    let floatDir = 1;

    function floatLogo() {
      floatY += 0.03 * floatDir;
      if (floatY > 10 || floatY < 0) floatDir *= -1;
      heroLogo.style.transform = `translateY(${floatY}px)`;
      requestAnimationFrame(floatLogo);
    }
    floatLogo();
  }

  /* ── 12. SCROLL PROGRESS BAR ────────────────────────────────── */
  const progressBar = document.createElement('div');
  progressBar.style.cssText = `
    position: fixed; top: 0; left: 0; height: 3px; z-index: 9999;
    background: linear-gradient(90deg, #FFB400, #FF6B35);
    width: 0%; transition: width 0.1s linear;
    box-shadow: 0 0 10px rgba(255,180,0,0.6);
  `;
  document.body.appendChild(progressBar);

  window.addEventListener('scroll', () => {
    const total    = document.body.scrollHeight - window.innerHeight;
    const progress = (window.scrollY / total) * 100;
    progressBar.style.width = `${progress}%`;
  }, { passive: true });

})();
