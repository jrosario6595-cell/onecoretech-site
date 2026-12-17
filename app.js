(() => {
  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Accessibility Controls (Theme + Large Text)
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
    textBtn.textContent = savedScale === "large" ? "A-" : "A+";
    textBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-text-scale") === "large" ? "normal" : "large";
      root.setAttribute("data-text-scale", next);
      localStorage.setItem("onecore-text-scale", next);
      textBtn.setAttribute("aria-pressed", next === "large" ? "true" : "false");
      textBtn.textContent = next === "large" ? "A-" : "A+";
    });
  }

  // 2. Mobile Navigation Drawer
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

  // 3. Scrollspy Active Navigation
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
      { rootMargin: "-28% 0px -58% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  // 4. Smooth Scroll-Triggered Reveals
  const reveals = document.querySelectorAll(".reveal");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("visible"));
  } else {
    const obs = new IntersectionObserver(
      (entries, o) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            o.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => obs.observe(el));
  }

  // 5. Copy-to-Clipboard with Live Toast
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
      const value = btn.getAttribute("data-copy");
      const label = btn.getAttribute("data-copy-label") || "Value";
      try {
        await navigator.clipboard.writeText(value);
        showToast(`${label} copied`);
      } catch {
        showToast(`${label}: ${value}`);
      }
    });
  });

  // 6. Sacred-Geometry Sunflower Spiral & Optical Lattice Canvas (pure visual art)
  const canvas = document.getElementById("geometry-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let tick = 0;
    let pointerX = 0;
    let pointerY = 0;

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

    window.addEventListener(
      "pointermove",
      (ev) => {
        pointerX = (ev.clientX / Math.max(1, window.innerWidth) - 0.5) * 18;
        pointerY = (ev.clientY / Math.max(1, window.innerHeight) - 0.5) * 14;
      },
      { passive: true }
    );

    const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

    const render = () => {
      ctx.clearRect(0, 0, w, h);

      // Subtle optical lattice waveguide filaments
      const cols = 7;
      const rows = 4;
      ctx.strokeStyle = "rgba(36, 87, 166, 0.16)";
      ctx.lineWidth = 1;
      for (let i = 1; i < cols; i++) {
        const x = (w / cols) * i + pointerX * 0.25;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let j = 1; j < rows; j++) {
        const y = (h / rows) * j + pointerY * 0.25;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Sunflower spiral constellation anchored on the right side of the hero
      const cx = w * 0.78 + pointerX * 0.6;
      const cy = h * 0.52 + pointerY * 0.6;
      const maxR = Math.min(w, h) * 0.48;
      const count = 144;

      // Concentric sacred rings
      for (let ring = 1; ring <= 3; ring++) {
        ctx.beginPath();
        ctx.arc(cx, cy, (maxR / 3) * ring, 0, Math.PI * 2);
        ctx.strokeStyle = ring === 2 ? "rgba(234, 185, 91, 0.13)" : "rgba(96, 152, 232, 0.11)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      const pts = [];
      for (let n = 1; n <= count; n++) {
        const r = Math.sqrt(n / count) * maxR;
        const theta = n * GOLDEN_ANGLE + tick * 0.12;
        const x = cx + Math.cos(theta) * r;
        const y = cy + Math.sin(theta) * r;
        pts.push({ x, y, n });
      }

      // Faint geometric chords
      ctx.beginPath();
      for (let i = 0; i < pts.length - 13; i += 2) {
        const a = pts[i];
        const b = pts[i + 13];
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.strokeStyle = "rgba(234, 185, 91, 0.085)";
      ctx.lineWidth = 0.85;
      ctx.stroke();

      // Luminous spiral nodes (gold, lapis, and occasional verdigris)
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const pulse = 0.65 + 0.35 * Math.sin(tick * 1.4 + p.n * 0.25);
        const radius = i % 8 === 0 ? 2.6 : 1.55;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        if (i % 13 === 0) {
          ctx.fillStyle = `rgba(126, 227, 188, ${0.42 * pulse})`;
        } else if (i % 3 === 0) {
          ctx.fillStyle = `rgba(234, 185, 91, ${0.65 * pulse})`;
        } else {
          ctx.fillStyle = `rgba(120, 175, 255, ${0.42 * pulse})`;
        }
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        tick += 0.008;
        requestAnimationFrame(render);
      }
    };

    render();
  }
})();
