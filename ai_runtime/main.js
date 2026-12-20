(() => {
  // Backend API connection (FastAPI from udaan-road-to-future)
  const API = (window.API_BASE_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

  async function api(path, options = {}, token = "") {
    const headers = {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };
    const response = await fetch(`${API}${path}`, { ...options, headers });
    if (!response.ok) {
      let message = `Request failed (${response.status})`;
      try {
        const body = await response.json();
        const d = body.detail;
        message =
          typeof d === "string"
            ? d
            : Array.isArray(d) && d[0]?.msg
            ? String(d[0].msg).replace(/^Value error, /, "")
            : message;
      } catch {}
      const error = new Error(message);
      error.status = response.status;
      throw error;
    }
    if (response.status === 204) return null;
    const type = response.headers.get("content-type") || "";
    return type.includes("application/json") ? response.json() : response.blob();
  }

  window.udaanApi = { API, api };

  // Mobile menu
  const burgerBtn = document.querySelector(".burger-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileOverlay = document.getElementById("mobile-overlay");

  function setMenuOpen(open) {
    if (!burgerBtn || !mobileMenu || !mobileOverlay) return;
    burgerBtn.setAttribute("aria-expanded", String(open));
    mobileMenu.hidden = !open;
    mobileOverlay.hidden = !open;
    document.body.classList.toggle("menu-open", open);
  }

  if (burgerBtn && mobileMenu && mobileOverlay) {
    burgerBtn.addEventListener("click", () => {
      const isOpen = burgerBtn.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    mobileOverlay.addEventListener("click", () => setMenuOpen(false));

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 720) {
        setMenuOpen(false);
      }
    });
  }

  // Stats count-up
  const countEls = document.querySelectorAll(".count");
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  function formatValue(value, decimals, suffix) {
    return `${value.toFixed(decimals)}${suffix}`;
  }

  function animateCount(el, index) {
    const target = parseFloat(el.dataset.target || "0");
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";

    if (prefersReducedMotion) {
      el.textContent = formatValue(target, decimals, suffix);
      return;
    }

    const duration = 1500 + index * 80;
    const delay = 480 + index * 90;

    setTimeout(() => {
      const start = performance.now();

      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = target * eased;

        el.textContent = formatValue(current, decimals, suffix);

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = formatValue(target, decimals, suffix);
        }
      }

      requestAnimationFrame(tick);
    }, delay);
  }

  const statsSection = document.querySelector(".stats");
  if (statsSection && countEls.length > 0) {
    let hasRun = false;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasRun) {
            hasRun = true;
            countEls.forEach((el, i) => animateCount(el, i));
            observer.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(statsSection);
  }
})();
