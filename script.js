/* OneCore Tech — Accessible Navigation, Copy Feedback, and Dynamic 4K Lightbox */
(() => {
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  const srStatus = document.getElementById("sr-status");

  function announce(msg) {
    if (!srStatus) return;
    srStatus.textContent = "";
    window.requestAnimationFrame(() => {
      srStatus.textContent = msg;
    });
  }

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.getAttribute("data-copy") || "";
      const label = btn.getAttribute("data-copy-label") || "Value";
      const origText = btn.textContent || "Copy";
      try {
        await navigator.clipboard.writeText(val);
        btn.textContent = "Copied";
        announce(label + " copied to clipboard");
      } catch {
        announce(label + ": " + val);
      }
      window.setTimeout(() => {
        btn.textContent = origText;
      }, 2200);
    });
  });

  // Keyboard-accessible Lightbox — dynamically injects and removes <img> so static HTML has zero empty-src <img> tags
  const lightbox = document.getElementById("lightbox");
  const lightboxWrap = document.getElementById("lightbox-img-wrap");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxClose = document.getElementById("lightbox-close");
  let lastTrigger = null;

  function openLightbox(src, alt, title, trigger) {
    if (!lightbox || !lightboxWrap || !lightboxTitle || !src) return;
    lastTrigger = trigger || null;
    lightboxWrap.replaceChildren();
    const img = document.createElement("img");
    img.src = src;
    img.alt = alt;
    lightboxWrap.appendChild(img);
    lightboxTitle.textContent = title;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightboxWrap) return;
    lightbox.hidden = true;
    lightboxWrap.replaceChildren();
    document.body.style.overflow = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  document.querySelectorAll("[data-lightbox-src]").forEach((el) => {
    el.addEventListener("click", () => {
      openLightbox(
        el.getAttribute("data-lightbox-src") || "",
        el.getAttribute("data-lightbox-alt") || "",
        el.getAttribute("data-lightbox-title") || "Diagram Preview",
        el
      );
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });
})();
