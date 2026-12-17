(() => {
  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Theme & Large-Text Accessibility Controls
  const themeBtn = document.getElementById("theme-toggle");
  const textBtn = document.getElementById("text-toggle");

  const savedTheme = localStorage.getItem("onecore-theme") || "dark";
  root.setAttribute("data-theme", savedTheme);
  if (themeBtn) {
    themeBtn.textContent = savedTheme === "dark" ? "Light" : "Dark";
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("onecore-theme", next);
      themeBtn.textContent = next === "dark" ? "Light" : "Dark";
    });
  }

  const savedScale = localStorage.getItem("onecore-text-scale") || "normal";
  root.setAttribute("data-text-scale", savedScale);
  if (textBtn) {
    textBtn.setAttribute("aria-pressed", savedScale === "large" ? "true" : "false");
    textBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-text-scale") === "large" ? "normal" : "large";
      root.setAttribute("data-text-scale", next);
      localStorage.setItem("onecore-text-scale", next);
      textBtn.setAttribute("aria-pressed", next === "large" ? "true" : "false");
      textBtn.textContent = next === "large" ? "A-" : "A+";
    });
    textBtn.textContent = savedScale === "large" ? "A-" : "A+";
  }

  // 2. Mobile Menu Drawer
  const menuBtn = document.getElementById("menu-toggle");
  const navList = document.getElementById("nav-links");
  if (menuBtn && navList) {
    menuBtn.addEventListener("click", () => {
      const open = navList.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navList.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        navList.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Scrollspy Active Nav Link
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
  if ("IntersectionObserver" in window && sections.length && navLinks.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );
    sections.forEach((sec) => spy.observe(sec));
  }

  // 4. Reveal-on-Scroll & Animated Corpus Counters
  const revealEls = document.querySelectorAll(".reveal");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("visible"));
  } else {
    const revObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => revObs.observe(el));
  }

  const counters = document.querySelectorAll("[data-count]");
  const animateCount = (el) => {
    const target = Number(el.getAttribute("data-count"));
    const suffix = el.getAttribute("data-suffix") || "";
    if (prefersReducedMotion || !Number.isFinite(target)) {
      el.textContent = target.toLocaleString() + suffix;
      return;
    }
    const duration = 750;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased).toLocaleString() + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if ("IntersectionObserver" in window && counters.length) {
    const cObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    counters.forEach((c) => cObs.observe(c));
  } else {
    counters.forEach(animateCount);
  }

  // 5. Interactive Portfolio Pillar Filter
  const filterBtns = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".card[data-category]");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      cards.forEach((card) => {
        const cat = card.getAttribute("data-category");
        const show = filter === "all" || cat === filter;
        card.classList.toggle("hidden", !show);
      });
    });
  });

  // 6. Accessible Methodology Accordion
  document.querySelectorAll(".acc-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      trigger.setAttribute("aria-expanded", expanded ? "false" : "true");
      const icon = trigger.querySelector(".acc-icon");
      if (icon) icon.textContent = expanded ? "+" : "−";
      if (panel) panel.hidden = expanded;
    });
  });

  // 7. Copy Contact Info with Live Toast
  const toast = document.getElementById("toast");
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  };

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy");
      const label = btn.getAttribute("data-copy-label") || "Copied";
      try {
        await navigator.clipboard.writeText(text);
        showToast(`${label} copied to clipboard`);
      } catch {
        showToast(`${label}: ${text}`);
      }
    });
  });

  // 8. Subtle Optical Wave Canvas Backdrop (auto-pauses under reduced motion)
  const canvas = document.getElementById("optical-canvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let phase = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const waves = [
        { amp: 24, freq: 0.0055, speed: 0.012, y: h * 0.36, alpha: 0.22 },
        { amp: 18, freq: 0.0085, speed: -0.009, y: h * 0.56, alpha: 0.16 },
        { amp: 14, freq: 0.011, speed: 0.007, y: h * 0.72, alpha: 0.12 }
      ];
      waves.forEach((wv) => {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 10) {
          const y = wv.y + Math.sin(x * wv.freq + phase * wv.speed * 60) * wv.amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(242, 208, 122, ${wv.alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
      phase += 0.016;
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
})();
