// ===== Scroll progress bar =====
(function initScrollProgress() {
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  document.body.prepend(bar);
  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = pct + "%";
  }, { passive: true });
})();

// ===== Tab title trick =====
(function initTabTitleTrick() {
  const originalTitle = document.title;
  document.addEventListener("visibilitychange", () => {
    document.title = document.hidden ? "Seni bekliyoruz!" : originalTitle;
  });
})();

// ===== Mobile nav toggle =====
(function initNavToggle() {
  const toggle = document.getElementById("navToggle");
  const inner = document.getElementById("navbarInner");
  if (!toggle || !inner) return;
  toggle.addEventListener("click", () => {
    toggle.classList.toggle("open");
    inner.classList.toggle("open");
  });
  inner.querySelectorAll(".nav-links a").forEach((link) => {
    link.addEventListener("click", () => {
      toggle.classList.remove("open");
      inner.classList.remove("open");
    });
  });
})();

// ===== Testimonial drag-to-scroll carousel =====
(function initTestimonialTrack() {
  const track = document.getElementById("testimonialTrack");
  const prevBtn = document.getElementById("tPrev");
  const nextBtn = document.getElementById("tNext");
  if (!track) return;

  let isDown = false;
  let startX = 0;
  let scrollStart = 0;

  track.addEventListener("mousedown", (e) => {
    isDown = true;
    track.classList.add("dragging");
    startX = e.pageX;
    scrollStart = track.scrollLeft;
  });
  window.addEventListener("mouseup", () => {
    isDown = false;
    track.classList.remove("dragging");
  });
  window.addEventListener("mousemove", (e) => {
    if (!isDown) return;
    e.preventDefault();
    track.scrollLeft = scrollStart - (e.pageX - startX);
  });

  function cardStep() {
    const card = track.querySelector(".testimonial");
    return card ? card.getBoundingClientRect().width + 24 : 320;
  }
  prevBtn && prevBtn.addEventListener("click", () => track.scrollBy({ left: -cardStep(), behavior: "smooth" }));
  nextBtn && nextBtn.addEventListener("click", () => track.scrollBy({ left: cardStep(), behavior: "smooth" }));
})();

// ===== Weekly schedule day slider =====
(function initDaySlider() {
  const tabs = document.getElementById("dayTabs");
  const track = document.getElementById("daySlidesTrack");
  const prevBtn = document.getElementById("dayPrev");
  const nextBtn = document.getElementById("dayNext");
  if (!tabs || !track) return;

  const tabButtons = Array.from(tabs.querySelectorAll(".day-tab"));
  const slideCount = track.children.length;
  let activeIndex = 0;

  function goTo(index) {
    activeIndex = (index + slideCount) % slideCount;
    track.style.transform = `translateX(-${activeIndex * 100}%)`;
    tabButtons.forEach((btn, i) => btn.classList.toggle("active", i === activeIndex));
  }

  tabButtons.forEach((btn, i) => btn.addEventListener("click", () => goTo(i)));
  prevBtn && prevBtn.addEventListener("click", () => goTo(activeIndex - 1));
  nextBtn && nextBtn.addEventListener("click", () => goTo(activeIndex + 1));

  let touchStartX = null;
  track.addEventListener("touchstart", (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener("touchend", (e) => {
    if (touchStartX === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 40) goTo(activeIndex + (diff < 0 ? 1 : -1));
    touchStartX = null;
  });
})();

// ===== Scroll reveal =====
(function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  items.forEach((item) => observer.observe(item));
})();

// ===== Stat counters =====
(function initCounters() {
  const counters = document.querySelectorAll(".stat-num[data-count]");
  if (!counters.length) return;
  const duration = 1400;

  function animate(el) {
    const target = parseInt(el.dataset.count, 10);
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    }
    requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((el) => observer.observe(el));
})();

// ===== Hero glow follows cursor (mousemove writes only, rAF reads) =====
(function initHeroGlow() {
  const hero = document.querySelector(".hero");
  const glow = document.getElementById("heroGlow");
  if (!hero || !glow) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  let targetX = null;
  let targetY = null;
  let currentX = 0;
  let currentY = 0;
  let rectCache = null;
  let dirty = true;
  let ticking = false;

  function refreshRect() {
    rectCache = hero.getBoundingClientRect();
    dirty = false;
  }

  hero.addEventListener("mousemove", (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(tick);
    }
  });

  window.addEventListener("resize", () => { dirty = true; });
  window.addEventListener("scroll", () => { dirty = true; }, { passive: true });

  function tick() {
    ticking = false;
    if (targetX === null) return;
    if (dirty || !rectCache) refreshRect();
    const localX = targetX - rectCache.left;
    const localY = targetY - rectCache.top;
    currentX += (localX - currentX) * 0.12;
    currentY += (localY - currentY) * 0.12;
    glow.style.transform = `translate(${currentX - 240}px, ${currentY - 240}px)`;
    if (Math.abs(localX - currentX) > 0.5 || Math.abs(localY - currentY) > 0.5) {
      ticking = true;
      requestAnimationFrame(tick);
    }
  }
})();
