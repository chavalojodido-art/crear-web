/* CREAR Studio — Interactive Motion & Media Controller */
(function () {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // 1. Sticky Nav Scroll State
  const nav = document.getElementById("siteNav");
  const onScrollNav = () => {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 40);
  };
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  // 2. Mobile Navigation Drawer
  const burger = document.getElementById("navBurger");
  const drawer = document.getElementById("mobileDrawer");
  if (burger && drawer) {
    const toggleDrawer = (force) => {
      const open = typeof force === "boolean" ? force : !drawer.classList.contains("is-open");
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      burger.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    };
    burger.addEventListener("click", () => toggleDrawer());
    drawer.querySelectorAll(".drawer-link").forEach((link) => {
      link.addEventListener("click", () => toggleDrawer(false));
    });
  }

  // 3. Kolibrie Hero Cursor-Following Photo Card (Desktop fine pointer only)
  const hero = document.getElementById("inicio");
  const cursorCard = document.getElementById("heroCursorCard");
  const cursorImg = document.getElementById("heroCursorImg");
  const cursorTag = document.getElementById("heroCursorTag");

  if (hero && cursorCard && cursorImg && cursorTag && finePointer && window.innerWidth >= 992 && !reducedMotion) {
    const slides = [
      { src: "media/studio_toppers.webp", tag: "Toppers 3D" },
      { src: "media/studio_bordado.webp", tag: "Bordado" },
      { src: "media/studio_camisetas.webp", tag: "Sublimación" },
      { src: "media/studio_termos.webp", tag: "Termos" },
      { src: "media/studio_retratera.webp", tag: "Acrílico LED" }
    ];
    let slideIdx = 0;
    let lastX = 0, lastY = 0, dist = 0;
    let targetX = window.innerWidth / 2, targetY = window.innerHeight / 2;
    let curX = targetX, curY = targetY;

    hero.addEventListener("mouseenter", () => cursorCard.classList.add("is-visible"));
    hero.addEventListener("mouseleave", () => cursorCard.classList.remove("is-visible"));

    hero.addEventListener("mousemove", (e) => {
      const overInteractive = e.target.closest("a, button");
      cursorCard.classList.toggle("is-visible", !overInteractive);
      targetX = e.clientX;
      targetY = e.clientY;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      dist += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;

      if (dist > 340) {
        dist = 0;
        slideIdx = (slideIdx + 1) % slides.length;
        cursorImg.src = slides[slideIdx].src;
        cursorTag.textContent = slides[slideIdx].tag;
      }
    });

    const animateCard = () => {
      curX += (targetX - curX) * 0.14;
      curY += (targetY - curY) * 0.14;
      const tilt = Math.max(-12, Math.min(12, (targetX - curX) * 0.12));
      cursorCard.style.transform = `translate(${curX}px, ${curY}px) translate(-50%, -50%) rotate(${tilt}deg)`;
      requestAnimationFrame(animateCard);
    };
    requestAnimationFrame(animateCard);
  }

  // 4. Desktop "Ver detalle →" Floating Cursor Pill on Work & Portfolio Cards
  const cursorPill = document.getElementById("cursorPill");
  if (cursorPill && finePointer && window.innerWidth >= 992) {
    document.addEventListener("mousemove", (e) => {
      cursorPill.style.left = e.clientX + "px";
      cursorPill.style.top = e.clientY + "px";
    });
    document.querySelectorAll(".work-card, .port-item").forEach((el) => {
      el.addEventListener("mouseenter", () => cursorPill.classList.add("is-active"));
      el.addEventListener("mouseleave", () => cursorPill.classList.remove("is-active"));
    });
  }

  // 5. Work Stack Progress Counter
  const workCards = document.querySelectorAll(".work-card");
  const workCounter = document.getElementById("workCounter");
  const workBarFill = document.getElementById("workBarFill");
  if (workCards.length && workCounter && workBarFill && "IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-index") || 0) + 1;
            workCounter.textContent = `0${idx} / 0${workCards.length}`;
            workBarFill.style.width = `${(idx / workCards.length) * 100}%`;
          }
        });
      },
      { threshold: 0.55 }
    );
    workCards.forEach((c) => obs.observe(c));
  }

  // 6. Kolibrie Cream -> Night Theme Switch on Reels Section
  const reelsSection = document.getElementById("reels");
  if (reelsSection && "IntersectionObserver" in window) {
    const themeObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          document.body.classList.toggle("theme-dark", entry.isIntersecting);
        });
      },
      { threshold: 0.18 }
    );
    themeObs.observe(reelsSection);
  }

  // 7. Interactive Reels Player (One active reel with sound at a time, mobile playsinline)
  const reelFrames = document.querySelectorAll(".reel-frame");
  reelFrames.forEach((frame) => {
    const video = frame.querySelector(".reel-video");
    const btn = frame.querySelector(".reel-play-btn");
    if (!video) return;

    const togglePlay = () => {
      if (video.paused) {
        // Pause all other reels first
        reelFrames.forEach((other) => {
          if (other !== frame) {
            const ov = other.querySelector(".reel-video");
            if (ov && !ov.paused) ov.pause();
            other.classList.remove("is-playing");
          }
        });
        video.muted = false;
        const p = video.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {
            video.muted = true;
            video.play().catch(() => {});
          });
        }
        frame.classList.add("is-playing");
      } else {
        video.pause();
        frame.classList.remove("is-playing");
      }
    };

    frame.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      togglePlay();
    });
    if (btn) {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        togglePlay();
      });
    }
  });

  // 8. Portfolio Category Filters
  const filterBtns = document.querySelectorAll(".filter-btn");
  const portItems = document.querySelectorAll(".port-item");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.getAttribute("data-filter");
      filterBtns.forEach((b) => {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      portItems.forEach((item) => {
        const show = cat === "all" || item.getAttribute("data-cat") === cat;
        item.classList.toggle("is-hidden", !show);
      });
    });
  });

  // 9. Lightbox Modal for Specialty Cards & Portfolio Photos
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightboxImg");
  const lbTitle = document.getElementById("lightboxTitle");
  const lbDesc = document.getElementById("lightboxDesc");
  const lbWa = document.getElementById("lightboxWa");
  const lbClose = document.getElementById("lightboxClose");
  const lbBackdrop = document.getElementById("lightboxBackdrop");

  const openLightbox = (src, title, desc) => {
    if (!lightbox || !lbImg) return;
    lbImg.src = src;
    lbImg.alt = title;
    lbTitle.textContent = title;
    lbDesc.textContent = desc;
    const msg = encodeURIComponent(`Hola CREAR, vi "${title}" en su portafolio web y me gustaría cotizar algo parecido.`);
    lbWa.href = `https://wa.me/50581018204?text=${msg}`;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  document.querySelectorAll("[data-lightbox-src]").forEach((el) => {
    el.addEventListener("click", () => {
      openLightbox(
        el.getAttribute("data-lightbox-src") || "",
        el.getAttribute("data-lightbox-title") || "",
        el.getAttribute("data-lightbox-desc") || ""
      );
    });
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbBackdrop) lbBackdrop.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  // 10. Optional Smooth Scroll (Lenis) + Subtle GSAP Scroll Reveals
  if (!reducedMotion && typeof window.Lenis === "function") {
    const lenis = new window.Lenis({ duration: 1.05, smoothWheel: true });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  if (!reducedMotion && typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined") {
    window.gsap.registerPlugin(window.ScrollTrigger);
    window.gsap.from("[data-reveal]", {
      y: 26,
      opacity: 0,
      duration: 0.8,
      stagger: 0.12,
      ease: "power3.out",
      clearProps: "transform,opacity"
    });
  }
})();
