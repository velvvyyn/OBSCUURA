/* =====================================================
   OBSCURA — OPTIMISED INTERACTION ENGINE
   Complete consolidated version
===================================================== */

(() => {
  "use strict";

  /* ================================================
     01 — SETTINGS
  ================================================= */

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const hasGSAP = typeof window.gsap !== "undefined";
  const hasScrollTrigger =
    typeof window.ScrollTrigger !== "undefined";

  if (hasGSAP && hasScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  let lenis = null;

  /* ================================================
     02 — SMOOTH SCROLL
  ================================================= */

  if (!reduceMotion && typeof window.Lenis !== "undefined") {
    lenis = new Lenis({
      duration: 1.2,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.9,
      touchMultiplier: 1,
      infinite: false
    });

    if (hasGSAP && hasScrollTrigger) {
      lenis.on("scroll", ScrollTrigger.update);

      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });

      gsap.ticker.lagSmoothing(0);
    } else {
      function lenisFrame(time) {
        lenis.raf(time);
        requestAnimationFrame(lenisFrame);
      }

      requestAnimationFrame(lenisFrame);
    }
  }

  /* ================================================
     03 — HERO + SCROLL REVEALS
  ================================================= */

  if (hasGSAP && !reduceMotion) {
    const heroTimeline = gsap.timeline({
      defaults: {
        ease: "power3.out"
      }
    });

    heroTimeline.fromTo(
      ".hero .reveal",
      {
        y: 45,
        opacity: 0
      },
      {
        y: 0,
        opacity: 1,
        duration: 1.2,
        stagger: 0.18
      }
    );

    gsap.utils.toArray(
      ".panel:not(.hero) .reveal"
    ).forEach((element) => {
      gsap.fromTo(
        element,
        {
          y: 55,
          opacity: 0
        },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: element,
            start: "top 85%",
            toggleActions: "play none none reverse"
          }
        }
      );
    });

    gsap.to(".geometry-svg", {
      rotation: 45,
      scale: 1.18,
      transformOrigin: "50% 50%",
      ease: "none",
      scrollTrigger: {
        trigger: "main",
        start: "top top",
        end: "bottom bottom",
        scrub: 2
      }
    });

    gsap.to(".ambient-grid", {
      backgroundPosition: "0px 500px",
      ease: "none",
      scrollTrigger: {
        trigger: "main",
        start: "top top",
        end: "bottom bottom",
        scrub: 2
      }
    });

    gsap.utils.toArray(
      ".identity-content, .mind-content, .archive-content"
    ).forEach((element) => {
      gsap.to(element, {
        y: -65,
        ease: "none",
        scrollTrigger: {
          trigger: element,
          start: "top bottom",
          end: "bottom top",
          scrub: 1
        }
      });
    });

    gsap.utils.toArray(".project-art").forEach((art, index) => {
      const direction = index % 2 === 0 ? -1 : 1;

      gsap.fromTo(
        art,
        {
          y: 35 * direction,
          opacity: 0.4,
          scale: 0.94
        },
        {
          y: -35 * direction,
          opacity: 1,
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: art,
            start: "top 90%",
            end: "top 35%",
            scrub: 1
          }
        }
      );
    });

    gsap.to(".unknown-symbol", {
      rotation: 180,
      scale: 1.25,
      ease: "none",
      scrollTrigger: {
        trigger: ".unknown",
        start: "top bottom",
        end: "bottom top",
        scrub: 1
      }
    });
  }

  /* ================================================
     04 — HORIZONTAL PROJECT GALLERY
  ================================================= */

  if (hasGSAP && hasScrollTrigger && !reduceMotion) {
    let projectAnimation = null;
    let projectResizeTimer;

    function setupProjectScroll() {
      const track = document.querySelector(".project-track");
      const lab = document.querySelector(".lab");

      if (projectAnimation) {
        if (projectAnimation.scrollTrigger) {
          projectAnimation.scrollTrigger.kill();
        }

        projectAnimation.kill();
        projectAnimation = null;
      }

      if (!track || !lab || window.innerWidth <= 700) {
        ScrollTrigger.refresh();
        return;
      }

      const distance = Math.max(
        0,
        track.scrollWidth - lab.clientWidth + 40
      );

      if (distance <= 0) return;

      projectAnimation = gsap.to(track, {
        x: -distance,
        ease: "none",
        scrollTrigger: {
          trigger: lab,
          start: "top top",
          end: () => "+=" + distance,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true
        }
      });

      ScrollTrigger.refresh();
    }

    window.addEventListener("resize", () => {
      clearTimeout(projectResizeTimer);

      projectResizeTimer = setTimeout(
        setupProjectScroll,
        300
      );
    });

    if (document.readyState === "complete") {
      setupProjectScroll();
    } else {
      window.addEventListener("load", setupProjectScroll, {
        once: true
      });
    }
  }

  /* ================================================
     05 — SYSTEM HUD
  ================================================= */

  const progress = document.createElement("div");
  progress.id = "obscura-progress";

  const progressFill = document.createElement("div");
  progressFill.id = "obscura-progress-fill";

  progress.appendChild(progressFill);
  document.body.appendChild(progress);

  const telemetry = document.createElement("div");
  telemetry.id = "obscura-telemetry";

  telemetry.innerHTML = `
    <div>SYSTEM ONLINE</div>
    <div id="obscura-active-section">SECTION: HOME</div>
    <div id="obscura-scroll-value">SCROLL: 00%</div>
  `;

  document.body.appendChild(telemetry);

  const scrollValue = document.getElementById(
    "obscura-scroll-value"
  );

  function updateHUD() {
    const maxScroll =
      document.documentElement.scrollHeight -
      window.innerHeight;

    const percent = maxScroll > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (window.scrollY / maxScroll) * 100
          )
        )
      : 0;

    progressFill.style.width = percent + "%";

    scrollValue.textContent =
      "SCROLL: " + Math.round(percent) + "%";
  }

  window.addEventListener("scroll", updateHUD, {
    passive: true
  });

  window.addEventListener("resize", updateHUD);
  updateHUD();

  const activeSection = document.getElementById(
    "obscura-active-section"
  );

  if ("IntersectionObserver" in window && activeSection) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            activeSection.textContent =
              "SECTION: " +
              (entry.target.id || "HOME").toUpperCase();
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0
      }
    );

    document.querySelectorAll("main .panel").forEach(
      (section) => observer.observe(section)
    );
  }

  /* ================================================
     06 — ORBIT GEOMETRY
  ================================================= */

  const orbit = document.createElement("div");
  orbit.id = "obscura-orbit";

  orbit.innerHTML = `
    <svg viewBox="0 0 1200 900"
         preserveAspectRatio="xMidYMid slice"
         aria-hidden="true">

      <g id="orbit-back">
        <circle class="orbit-path" cx="600" cy="450" r="290"/>
        <circle class="orbit-path" cx="600" cy="450" r="230"/>

        <path class="orbit-path"
          d="M600 120 L850 265 L850 555 L600 700 L350 555 L350 265 Z"/>
      </g>

      <g id="orbit-main">
        <path class="orbit-path"
          d="M600 180 L830 315 L830 585 L600 720 L370 585 L370 315 Z"/>

        <circle class="orbit-path" cx="600" cy="450" r="175"/>

        <path class="orbit-cross"
          d="M600 100 V800 M200 450 H1000"/>
      </g>

    </svg>
  `;

  document.body.appendChild(orbit);

  if (hasGSAP && !reduceMotion) {
    gsap.to("#orbit-main", {
      rotation: 360,
      transformOrigin: "50% 50%",
      duration: 100,
      repeat: -1,
      ease: "none"
    });

    gsap.to("#orbit-back", {
      rotation: -360,
      transformOrigin: "50% 50%",
      duration: 160,
      repeat: -1,
      ease: "none"
    });

    if (
      window.matchMedia(
        "(hover: hover) and (pointer: fine)"
      ).matches
    ) {
      const orbitMain = document.getElementById("orbit-main");
      const orbitBack = document.getElementById("orbit-back");

      const moveMainX = gsap.quickTo(orbitMain, "x", {
        duration: 1,
        ease: "power2.out"
      });

      const moveMainY = gsap.quickTo(orbitMain, "y", {
        duration: 1,
        ease: "power2.out"
      });

      const moveBackX = gsap.quickTo(orbitBack, "x", {
        duration: 1.4,
        ease: "power2.out"
      });

      const moveBackY = gsap.quickTo(orbitBack, "y", {
        duration: 1.4,
        ease: "power2.out"
      });

      window.addEventListener("pointermove", (event) => {
        const x =
          (event.clientX / window.innerWidth - .5) * 18;

        const y =
          (event.clientY / window.innerHeight - .5) * 18;

        moveMainX(x);
        moveMainY(y);
        moveBackX(-x * .6);
        moveBackY(-y * .6);
      }, { passive: true });
    }
  }

  /* ================================================
     07 — OPTIMISED CONSTELLATION ENGINE
  ================================================= */

  (() => {
    if (reduceMotion) return;

    const engine = document.createElement("div");
    engine.id = "obscura-particle-engine";
    engine.setAttribute("aria-hidden", "true");

    const canvas = document.createElement("canvas");
    engine.appendChild(canvas);
    document.body.appendChild(engine);

    const ctx = canvas.getContext("2d");

    if (!ctx) {
      engine.remove();
      console.error("OBSCURA PARTICLES: Canvas unavailable");
      return;
    }

    // Optimised for tablet performance.
    const settings = {
      desktopCount: 55,
      mobileCount: 26,
      connectionDistance: 95,
      pointerRadius: 115,
      speed: .22,
      dprLimit: 1
    };

    let width = 0;
    let height = 0;
    let particles = [];
    let frame = null;
    let visible = !document.hidden;

    const pointer = {
      x: -1000,
      y: -1000,
      active: false
    };

    function createParticles() {
      const count = window.innerWidth <= 650
        ? settings.mobileCount
        : settings.desktopCount;

      particles = [];

      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - .5) * settings.speed,
          vy: (Math.random() - .5) * settings.speed,
          radius: Math.random() * 1.3 + .6,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function resize() {
      const dpr = Math.min(
        window.devicePixelRatio || 1,
        settings.dprLimit
      );

      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      canvas.style.width = width + "px";
      canvas.style.height = height + "px";

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      createParticles();
    }

    function draw() {
      if (!visible) {
        frame = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      const maxDistance = settings.connectionDistance;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.phase += .012;
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distance = Math.hypot(dx, dy);

          if (
            distance < settings.pointerRadius &&
            distance > 0
          ) {
            const force =
              (settings.pointerRadius - distance) /
              settings.pointerRadius;

            p.x += (dx / distance) * force * 1.5;
            p.y += (dy / distance) * force * 1.5;
          }
        }

        const pulse = .7 + Math.sin(p.phase) * .3;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(199,181,141,${pulse})`;
        ctx.fill();
      }

      // Connect nearby stars.
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];

          const distance = Math.hypot(
            a.x - b.x,
            a.y - b.y
          );

          if (distance < maxDistance) {
            const opacity =
              (1 - distance / maxDistance) * .42;

            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);

            ctx.strokeStyle =
              `rgba(180,154,101,${opacity})`;

            ctx.lineWidth = .65;
            ctx.stroke();
          }
        }
      }

      frame = requestAnimationFrame(draw);
    }

    function start() {
      if (!visible || frame !== null) return;
      frame = requestAnimationFrame(draw);
    }

    function stop() {
      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
    }

    window.addEventListener("pointermove", (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    }, { passive: true });

    window.addEventListener("pointerout", (event) => {
      if (!event.relatedTarget) {
        pointer.active = false;
      }
    });

    document.addEventListener("visibilitychange", () => {
      visible = !document.hidden;

      if (visible) start();
      else stop();
    });

    let resizeTimer;

    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 180);
    }, { passive: true });

    resize();
    start();

    console.log("OBSCURA CONSTELLATIONS: ONLINE");
    console.log("Particles:", particles.length);
  })();

  /* ================================================
     08 — ARCHITECTURAL DEPTH
  ================================================= */

  (() => {
    if (reduceMotion) return;

    const environment = document.createElement("div");
    environment.id = "obscura-depth-environment";
    environment.setAttribute("aria-hidden", "true");

    environment.innerHTML = `
      <div id="depth-camera">

        <div class="depth-structure" id="depth-cube-one"
             style="top:18%;left:13%;">
          <div class="depth-cube">
            <span class="depth-face front"></span>
            <span class="depth-face back"></span>
            <span class="depth-face right"></span>
            <span class="depth-face left"></span>
            <span class="depth-face top"></span>
            <span class="depth-face bottom"></span>
          </div>
        </div>

        <div class="depth-structure" id="depth-cube-two"
             style="top:62%;left:78%;">
          <div class="depth-cube">
            <span class="depth-face front"></span>
            <span class="depth-face back"></span>
            <span class="depth-face right"></span>
            <span class="depth-face left"></span>
            <span class="depth-face top"></span>
            <span class="depth-face bottom"></span>
          </div>
        </div>

        <div class="depth-structure" id="depth-orbit-one"
             style="top:35%;left:72%;">
          <div class="depth-orbit"></div>
        </div>

        <div class="depth-structure" id="depth-diamond-one"
             style="top:72%;left:20%;">
          <div class="depth-diamond"></div>
        </div>

        <div class="depth-structure"
             style="top:12%;left:73%;">
          <div class="depth-crosshair"></div>
        </div>

      </div>
    `;

    document.body.appendChild(environment);

    if (!hasGSAP) return;

    const camera = environment.querySelector("#depth-camera");
    const cubeOne = environment.querySelector("#depth-cube-one");
    const cubeTwo = environment.querySelector("#depth-cube-two");
    const orbitOne = environment.querySelector("#depth-orbit-one");
    const diamondOne = environment.querySelector("#depth-diamond-one");

    gsap.to(cubeOne.querySelector(".depth-cube"), {
      rotationX: 360,
      rotationY: 360,
      duration: 32,
      repeat: -1,
      ease: "none"
    });

    gsap.to(cubeTwo.querySelector(".depth-cube"), {
      rotationX: -360,
      rotationY: 360,
      duration: 42,
      repeat: -1,
      ease: "none"
    });

    gsap.to(orbitOne.querySelector(".depth-orbit"), {
      rotationY: 360,
      rotationX: 65,
      duration: 36,
      repeat: -1,
      ease: "none"
    });

    gsap.to(diamondOne.querySelector(".depth-diamond"), {
      rotation: 405,
      duration: 28,
      repeat: -1,
      ease: "none"
    });

    gsap.to(cubeOne, {
      y: -35,
      duration: 5,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });

    gsap.to(cubeTwo, {
      y: 30,
      duration: 6,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });

    gsap.to(orbitOne, {
      y: -24,
      duration: 7,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });

    if (hasScrollTrigger) {
      gsap.to(camera, {
        y: -100,
        ease: "none",
        scrollTrigger: {
          trigger: "main",
          start: "top top",
          end: "bottom bottom",
          scrub: 2
        }
      });
    }

    if (
      window.matchMedia(
        "(hover: hover) and (pointer: fine)"
      ).matches
    ) {
      const rotateX = gsap.quickTo(camera, "rotationX", {
        duration: 1.2,
        ease: "power2.out"
      });

      const rotateY = gsap.quickTo(camera, "rotationY", {
        duration: 1.2,
        ease: "power2.out"
      });

      window.addEventListener("pointermove", (event) => {
        const x = event.clientX / window.innerWidth - .5;
        const y = event.clientY / window.innerHeight - .5;

        rotateX(-y * 5);
        rotateY(x * 5);
      }, { passive: true });

      document.addEventListener("pointerout", (event) => {
        if (!event.relatedTarget) {
          rotateX(0);
          rotateY(0);
        }
      });
    }

    console.log("OBSCURA ARCHITECTURAL DEPTH: ONLINE");
  })();

  /* ================================================
     09 — 3D PROJECT CARDS
  ================================================= */

  if (
    hasGSAP &&
    !reduceMotion &&
    window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches
  ) {
    document.querySelectorAll(".project-card").forEach((card) => {
      const rotateX = gsap.quickTo(card, "rotationX", {
        duration: .5,
        ease: "power2.out"
      });

      const rotateY = gsap.quickTo(card, "rotationY", {
        duration: .5,
        ease: "power2.out"
      });

      const moveZ = gsap.quickTo(card, "z", {
        duration: .5,
        ease: "power2.out"
      });

      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        rotateX((.5 - y) * 12);
        rotateY((x - .5) * 12);
        moveZ(14);

        const art = card.querySelector(".project-art");

        if (art) {
          art.style.setProperty("--light-x", (x * 100) + "%");
          art.style.setProperty("--light-y", (y * 100) + "%");
        }
      });

      card.addEventListener("pointerleave", () => {
        rotateX(0);
        rotateY(0);
        moveZ(0);
      });
    });
  }

  /* ================================================
     10 — CINEMATIC PROJECT INTERFACE
  ================================================= */

  (() => {
    const overlay = document.createElement("div");
    overlay.id = "obscura-project-interface";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Project details");

    overlay.innerHTML = `
      <div class="project-interface-content">

        <div class="project-interface-visual">
          <div id="project-interface-art"></div>
        </div>

        <div class="project-interface-info">
          <div class="project-interface-index">
            PROJECT / <span id="project-interface-number">01</span>
          </div>

          <h2 id="project-interface-title">Project</h2>

          <p id="project-interface-description">
            Project details.
          </p>
        </div>

        <button class="project-interface-close"
                type="button"
                aria-label="Close project">
          CLOSE ×
        </button>

      </div>
    `;

    document.body.appendChild(overlay);

    const closeButton = overlay.querySelector(
      ".project-interface-close"
    );

    const artContainer = overlay.querySelector(
      "#project-interface-art"
    );

    const titleElement = overlay.querySelector(
      "#project-interface-title"
    );

    const descriptionElement = overlay.querySelector(
      "#project-interface-description"
    );

    const numberElement = overlay.querySelector(
      "#project-interface-number"
    );

    let previousFocus = null;
    let isOpen = false;

    function openProject(card, index) {
      if (isOpen) return;

      const art = card.querySelector(".project-art");
      const title = card.querySelector("h3");
      const description = card.querySelector("p");

      if (!art || !title) return;

      isOpen = true;
      previousFocus = document.activeElement;

      artContainer.innerHTML = "";
      artContainer.appendChild(art.cloneNode(true));

      titleElement.textContent = title.textContent;

      descriptionElement.textContent =
        description ? description.textContent : "";

      numberElement.textContent =
        String(index + 1).padStart(2, "0");

      overlay.classList.add("is-open");
      document.body.style.overflow = "hidden";

      if (lenis) lenis.stop();

      if (hasGSAP) {
        gsap.to(overlay, {
          autoAlpha: 1,
          duration: .45,
          ease: "power2.out"
        });

        gsap.fromTo(
          ".project-interface-content",
          {
            y: 35,
            opacity: 0
          },
          {
            y: 0,
            opacity: 1,
            duration: .65,
            ease: "power3.out"
          }
        );
      } else {
        overlay.style.opacity = "1";
        overlay.style.visibility = "visible";
      }

      closeButton.focus();
    }

    function closeProject() {
      if (!isOpen) return;

      isOpen = false;

      function finishClose() {
        overlay.classList.remove("is-open");
        artContainer.innerHTML = "";
        document.body.style.overflow = "";

        if (lenis) lenis.start();

        if (previousFocus && previousFocus.focus) {
          previousFocus.focus();
        }
      }

      if (hasGSAP) {
        gsap.to(overlay, {
          autoAlpha: 0,
          duration: .3,
          onComplete: finishClose
        });
      } else {
        overlay.style.opacity = "0";
        overlay.style.visibility = "hidden";
        finishClose();
      }
    }

    document.querySelectorAll(".project-card").forEach(
      (card, index) => {
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");
        card.setAttribute("aria-haspopup", "dialog");

        card.addEventListener("click", () => {
          openProject(card, index);
        });

        card.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openProject(card, index);
          }
        });
      }
    );

    closeButton.addEventListener("click", closeProject);

    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) {
        closeProject();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isOpen) {
        closeProject();
      }
    });
  })();

  /* ================================================
     11 — FINAL STATUS
  ================================================= */

  function finalRefresh() {
    if (hasScrollTrigger) {
      ScrollTrigger.refresh();
    }

    updateHUD();

    console.log("========== OBSCURA STATUS ==========");
    console.log("GSAP:", hasGSAP);
    console.log("ScrollTrigger:", hasScrollTrigger);
    console.log("Lenis:", !!lenis);

    console.log(
      "Constellations:",
      !!document.getElementById("obscura-particle-engine")
    );

    console.log(
      "Architectural depth:",
      !!document.getElementById("obscura-depth-environment")
    );

    console.log(
      "Project interface:",
      !!document.getElementById("obscura-project-interface")
    );

    console.log("OBSCURA SYSTEM: ONLINE");
    console.log("====================================");
  }

  if (document.readyState === "complete") {
    setTimeout(finalRefresh, 500);
  } else {
    window.addEventListener("load", () => {
      setTimeout(finalRefresh, 500);
    }, { once: true });
  }

})();
