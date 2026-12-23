const profileSettings = window.portfolioConfig ?? {};
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const motionRoot = document.documentElement;

function motionIsPaused() {
  return motionRoot.classList.contains("motion-paused");
}

function setupMotionPreference() {
  function syncMotion() {
    motionRoot.classList.toggle("motion-paused", reducedMotion.matches);
    document.dispatchEvent(new Event("portfolio:motionchange"));
  }

  reducedMotion.addEventListener("change", syncMotion);
  syncMotion();
}

function setupCV() {
  const link = document.querySelector("#cv-link");
  const placeholder = document.querySelector("#cv-placeholder");
  const status = document.querySelector("#cv-status");

  if (!profileSettings.cvUrl) return;

  try {
    const url = new URL(profileSettings.cvUrl);
    if (url.protocol !== "https:") return;
    link.href = url.href;
    link.hidden = false;
    placeholder.hidden = true;
    status.hidden = true;
  } catch {
    // Keep the visible placeholder until a valid public link is configured.
  }
}

function setupPortrait() {
  const portrait = document.querySelector("#portrait");
  const label = document.querySelector("#portrait-note");
  const fallback = portrait.dataset.placeholder;

  function syncCaption() {
    const hasPhoto = portrait.getAttribute("src") !== fallback;
    portrait.alt = hasPhoto ? "Foto Hafizh Geraldy Chandra" : "";
    label.hidden = hasPhoto;
  }
  function useFallback() {
    portrait.alt = "";
    label.hidden = false;
    if (portrait.getAttribute("src") !== fallback) portrait.src = fallback;
  }

  portrait.addEventListener("load", syncCaption);
  portrait.addEventListener("error", useFallback);
  if (
    profileSettings.photoPath &&
    profileSettings.photoPath !== portrait.getAttribute("src")
  ) {
    portrait.src = profileSettings.photoPath;
  } else if (portrait.complete && !portrait.naturalWidth) {
    useFallback();
  }
}

function setupMenu() {
  const button = document.querySelector(".menu-toggle");
  const menu = document.querySelector("#site-nav");
  const compact = window.matchMedia("(max-width: 760px)");
  const compactClass = "menu-enabled";

  function setMenu(open) {
    const expanded = compact.matches && open;
    if (expanded) menu.classList.add("menu-animated");
    menu.classList.toggle("is-open", expanded);
    menu.inert = compact.matches && !expanded;
    button.setAttribute("aria-expanded", String(expanded));
    button.setAttribute(
      "aria-label",
      expanded ? "Tutup navigasi" : "Buka navigasi",
    );
  }

  function syncViewport() {
    button.hidden = !compact.matches;
    document.documentElement.classList.toggle(compactClass, compact.matches);
    menu.classList.remove("menu-animated");
    setMenu(false);
  }

  button.addEventListener("click", () =>
    setMenu(!menu.classList.contains("is-open")),
  );
  menu.addEventListener("click", (event) => {
    if (compact.matches && event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !menu.classList.contains("is-open")) return;
    setMenu(false);
    button.focus({ preventScroll: true });
  });
  document.addEventListener("click", (event) => {
    if (!menu.classList.contains("is-open")) return;
    if (!menu.contains(event.target) && !button.contains(event.target))
      setMenu(false);
  });
  compact.addEventListener("change", syncViewport);
  syncViewport();
}

function typeNameOnce() {
  if (motionIsPaused()) return;

  const title = document.querySelector("#nama");
  const lines = [...title.querySelectorAll(".name-line")].map((line) => ({
    line,
    text: line.querySelector(".name-text"),
    value: line.dataset.name,
  }));
  const totalLength = lines.reduce((sum, item) => sum + item.value.length, 0);

  function display(length) {
    let offset = 0;
    lines.forEach(({ line, text, value }, index) => {
      text.textContent = value.slice(0, Math.max(0, length - offset));
      line.classList.toggle(
        "is-current",
        (index === 0 || length > offset) && length <= offset + value.length,
      );
      offset += value.length;
    });
  }

  function start() {
    if (motionIsPaused()) return;

    title.classList.add("name-typing");
    display(0);
    const started = performance.now();

    function tick(now) {
      const progress = motionIsPaused()
        ? 1
        : Math.min((now - started) / 1320, 1);
      display(Math.floor(totalLength * progress));
      if (progress < 1) requestAnimationFrame(tick);
      else title.classList.remove("name-typing");
    }

    requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      start();
    });
    observer.observe(title);
  } else {
    start();
  }
}

function typeProfile() {
  const code = document.querySelector("#typed-profile");
  const panel = code.closest(".code-panel");
  const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
  const parts = [];
  let totalLength = 0;

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const value = node.nodeValue;
    parts.push({ node, value, start: totalLength });
    totalLength += value.length;
  }

  function display(length) {
    for (const part of parts) {
      part.node.nodeValue = part.value.slice(
        0,
        Math.max(0, length - part.start),
      );
    }
  }

  let length = 0;
  let deleting = false;
  let timer = 0;
  let inView = true;

  function canType() {
    return inView && !document.hidden && !motionIsPaused();
  }

  function tick() {
    if (!canType()) return;
    length = deleting
      ? Math.max(0, length - 5)
      : Math.min(totalLength, length + 3);
    display(length);
    let delay = deleting ? 26 : 34;
    if (length === totalLength) {
      deleting = true;
      delay = 2600;
    } else if (length === 0) {
      deleting = false;
      delay = 550;
    }
    timer = window.setTimeout(tick, delay);
  }

  function syncPlayback() {
    window.clearTimeout(timer);
    if (!canType()) {
      length = totalLength;
      deleting = true;
      display(totalLength);
      return;
    }
    display(length);
    timer = window.setTimeout(tick, length === totalLength ? 2600 : 220);
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (inView === entry.isIntersecting) return;
      inView = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(panel);
  }
  document.addEventListener("portfolio:motionchange", syncPlayback);
  document.addEventListener("visibilitychange", syncPlayback);
  syncPlayback();
}

function setupOrbit() {
  const stage = document.querySelector(".hero-art");
  const canvases = [...stage.querySelectorAll("canvas")];
  const contexts = canvases.map((canvas) => canvas.getContext("2d"));
  if (contexts.some((context) => !context)) return;

  const snippets = [
    ['const focus = "web";', "#cdb7ff"],
    ["<ProjectCard />", "#a6f3dc"],
    ["await response.json();", "#fada8d"],
    ["fetchQR().then(show);", "#f8b9e9"],
    ["detectObjects(image);", "#a6f3dc"],
    ["export default Portfolio;", "#cdb7ff"],
    ["useState(false);", "#ffba9d"],
  ];
  const turnDuration = 10800;
  const transitionDepth = 0.38;
  let viewport = { width: 1, height: 1 };
  let frame = 0;
  let lastTime;
  let rotation = -0.55;
  let inView = true;
  const pointer = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  const orbit3D = window.createPortfolioOrbit3D?.(
    snippets,
    contexts,
    layerOpacities,
  );

  function layerOpacities(depth) {
    const opacity = 0.62 + (depth + 1) * 0.18;
    const phase = Math.max(
      0,
      Math.min(1, (depth + transitionDepth) / (2 * transitionDepth)),
    );
    const front = opacity * phase * phase * (3 - 2 * phase);
    return [(opacity - front) / (1 - front), front];
  }

  function canMove() {
    return !motionIsPaused() && inView && !document.hidden;
  }

  function paintCard(
    context,
    { code, color, depth, x, y, skew },
    fontSize,
    opacity,
  ) {
    if (opacity <= 0) return;

    const scale = 0.84 + depth * 0.21;
    context.save();
    context.translate(x, y);
    context.rotate(skew + pointer.x * 0.08 + pointer.y * 0.04);
    context.scale(scale, scale);
    context.font = `600 ${fontSize}px Consolas, "Courier New", monospace`;
    const cardWidth = context.measureText(code).width + 22;
    const cardHeight = fontSize + 16;
    context.globalAlpha = opacity;
    context.fillStyle = "#191622";
    context.strokeStyle = color;
    context.lineWidth = 0.8;
    context.beginPath();
    if (context.roundRect)
      context.roundRect(
        -cardWidth / 2,
        -cardHeight / 2,
        cardWidth,
        cardHeight,
        6,
      );
    else context.rect(-cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight);
    context.fill();
    context.stroke();
    context.fillStyle = color;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(code, 0, 1);
    context.restore();
  }

  function paint() {
    const { width, height } = viewport;
    for (const context of contexts) {
      // Clear the backing pixels at identity scale, including the fractional outer edge.
      context.save();
      context.resetTransform();
      context.clearRect(0, 0, context.canvas.width, context.canvas.height);
      context.restore();
    }
    const rendered3D = orbit3D?.paint(rotation, pointer);
    const renderer = rendered3D ? "three" : "canvas";
    if (stage.dataset.orbitRenderer !== renderer)
      stage.dataset.orbitRenderer = renderer;
    if (rendered3D) return;

    const fontSize = Math.max(8, Math.min(14, width / 43));
    const center = width * 0.55;
    const longest = Math.max(...snippets.map(([code]) => code.length));
    const edgeInset = (longest * fontSize * 0.62 + 22) * 0.53 + 6;
    const radius = Math.min(
      width * 0.31,
      Math.max(0, width - center - edgeInset),
    );
    const cards = snippets.map(([code, color], index) => {
      const angle = rotation + (Math.PI * 2 * index) / snippets.length;
      const depth = Math.sin(angle);
      const across = Math.cos(angle);
      return {
        code,
        color,
        depth,
        x: center + across * radius,
        y: height * (0.6 + depth * 0.19 - across * 0.105),
        skew: across * 0.13,
      };
    });
    cards.sort((a, b) => a.depth - b.depth);
    for (const card of cards) {
      const [backOpacity, frontOpacity] = layerOpacities(card.depth);
      paintCard(contexts[0], card, fontSize, backOpacity);
      paintCard(contexts[1], card, fontSize, frontOpacity);
    }
  }

  function draw(now) {
    frame = 0;
    if (!canMove()) return;
    if (lastTime !== undefined) {
      const elapsed = Math.min(50, now - lastTime);
      const response = 1 - Math.exp(-elapsed / 130);
      pointer.x += (target.x - pointer.x) * response;
      pointer.y += (target.y - pointer.y) * response;
      rotation =
        (rotation + (elapsed / turnDuration) * Math.PI * 2) % (Math.PI * 2);
    }
    lastTime = now;
    paint();
    frame = requestAnimationFrame(draw);
  }

  function syncPlayback() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = undefined;
    paint();
    if (canMove()) frame = requestAnimationFrame(draw);
  }

  function syncSize() {
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    viewport = { width, height };
    canvases.forEach((canvas, index) => {
      canvas.width = Math.ceil(width * density);
      canvas.height = Math.ceil(height * density);
      contexts[index].setTransform(
        canvas.width / width,
        0,
        0,
        canvas.height / height,
        0,
        0,
      );
    });
    orbit3D?.resize(width, height, density);
    paint();
  }

  stage.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || !canMove()) return;
    const bounds = stage.getBoundingClientRect();
    target.x = Math.max(
      -1,
      Math.min(1, ((event.clientX - bounds.left) / bounds.width) * 2 - 1),
    );
    target.y = Math.max(
      -1,
      Math.min(1, ((event.clientY - bounds.top) / bounds.height) * 2 - 1),
    );
  });
  stage.addEventListener("pointerleave", () => {
    target.x = 0;
    target.y = 0;
  });
  document.addEventListener("portfolio:motionchange", syncPlayback);
  document.addEventListener("visibilitychange", syncPlayback);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(stage);
  }

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(syncSize);
    observer.observe(stage);
  } else {
    window.addEventListener("resize", syncSize);
  }
  syncSize();
  syncPlayback();
}

function setupScrollEffects() {
  const progress = document.querySelector(".reading-progress");
  const hero = document.querySelector(".hero");
  const atmosphere = hero.querySelector(".hero-glow");
  const stage = hero.querySelector(".hero-art");
  const timelines = [...document.querySelectorAll(".timeline")];
  const media = [
    ...document.querySelectorAll(".project-device, [data-scroll-layer]"),
  ];
  progress.hidden = false;
  let pending = 0;

  function updateParallax() {
    if (motionIsPaused()) return;

    const scroll = Math.min(Math.max(window.scrollY, 0), hero.offsetHeight);
    const height = window.innerHeight;
    const small = window.innerWidth <= 760;
    const shifts = media.flatMap((element) => {
      const layer = element.dataset.scrollLayer;
      const anchor =
        layer === "skill" || layer === "certificate"
          ? element
          : element.parentElement;
      const {
        top,
        bottom,
        height: layerHeight,
      } = anchor.getBoundingClientRect();
      if (bottom < -50 || top > height + 50) return [];
      const pace = layer ? 0.027 : 0.036;
      const limit = layer === "skill" || layer === "certificate" ? 8 : 15;
      const shift =
        (height / 2 - top - layerHeight / 2) * pace * (small ? 0.58 : 1);
      return [[element, Math.max(-limit, Math.min(limit, shift))]];
    });

    atmosphere.style.setProperty(
      "--parallax-y",
      Math.min(54, scroll * 0.13) + "px",
    );
    stage.style.setProperty(
      "--parallax-y",
      Math.min(small ? 15 : 23, scroll * 0.057) + "px",
    );
    stage.style.setProperty(
      "--portrait-scroll-y",
      -Math.min(small ? 28 : 48, scroll * (small ? 0.1 : 0.15)) + "px",
    );
    stage.style.setProperty(
      "--code-scroll-y",
      Math.min(small ? 6 : 10, scroll * 0.035) + "px",
    );
    for (const [element, shift] of shifts)
      element.style.setProperty("--parallax-y", shift + "px");
  }

  function updateProgress() {
    pending = 0;
    const root = document.documentElement;
    const range = root.scrollHeight - root.clientHeight;
    progress.style.setProperty(
      "--read",
      String(range > 0 ? Math.min(1, window.scrollY / range) : 0),
    );
    updateParallax();
    if (motionIsPaused()) return;
    for (const timeline of timelines) {
      const bounds = timeline.getBoundingClientRect();
      const fill =
        (window.innerHeight * 0.87 - bounds.top) / (bounds.height || 1);
      timeline.style.setProperty(
        "--timeline-fill",
        String(Math.max(0, Math.min(1, fill))),
      );
    }
  }
  function queueProgress() {
    if (!pending) pending = requestAnimationFrame(updateProgress);
  }
  window.addEventListener("scroll", queueProgress, { passive: true });
  window.addEventListener("resize", queueProgress);
  document.addEventListener("toggle", queueProgress, true);
  document.addEventListener("portfolio:motionchange", queueProgress);
  updateProgress();

  if (!("IntersectionObserver" in window)) return;

  const groups = [
    ".about > div:first-child",
    ".skill-groups > h3",
    ".skill-group",
    ".section-heading",
    ".feature",
    ".project-gallery > h3",
    ".project-tile",
    ".history > h2",
    ".history-columns h3",
    ".organization > h3",
    ".timeline-item",
    ".achievements > h2",
    ".achievement-card",
    ".registered > h3",
    ".credential-item",
    ".site-footer > *",
  ];
  const enter = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) entry.target.classList.add("is-revealed");
      }
    },
    { rootMargin: "0px 0px -4% 0px", threshold: 0.08 },
  );
  // Reset outside the viewport so the reveal's own movement cannot retrigger it at the edge.
  const exit = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) entry.target.classList.remove("is-revealed");
      }
    },
    { rootMargin: "64px 0px" },
  );

  const items = [...document.querySelectorAll(groups.join(","))];
  for (const item of items) item.classList.add("reveal-ready");
  const trace = document.querySelector("[data-trace]");
  if (trace) {
    motionRoot.classList.add("trace-ready");
    items.push(trace);
  }
  for (const item of items) {
    enter.observe(item);
    exit.observe(item);
  }
}

function setupCardMotion() {
  for (const card of document.querySelectorAll(
    ".feature, .project-tile, .credential-item, .timeline-card, .achievement-card",
  )) {
    const hasGlint = card.matches(
      ".credential-item, .timeline-card, .achievement-card",
    );
    const hasTilt = !card.classList.contains("timeline-card");
    card.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse" || motionIsPaused()) return;
      const bounds = card.getBoundingClientRect();
      const x = Math.max(
        0,
        Math.min(1, (event.clientX - bounds.left) / bounds.width),
      );
      const y = Math.max(
        0,
        Math.min(1, (event.clientY - bounds.top) / bounds.height),
      );
      if (hasTilt) {
        card.style.setProperty("--turn-x", `${(0.5 - y) * 11}deg`);
        card.style.setProperty("--turn-y", `${(x - 0.5) * 14}deg`);
      }
      if (hasGlint) {
        card.style.setProperty("--glint-x", `${x * 100}%`);
        card.style.setProperty("--glint-y", `${y * 100}%`);
      } else {
        card.style.setProperty("--art-lift", "-4px");
      }
    });
    card.addEventListener("pointerleave", () => {
      for (const property of [
        "--turn-x",
        "--turn-y",
        "--art-lift",
        "--glint-x",
        "--glint-y",
      ])
        card.style.removeProperty(property);
    });
  }
}

function setupProjectSwipe(surface, advance) {
  let swipe;
  let didSwipe = false;

  surface.addEventListener("pointerdown", (event) => {
    didSwipe = false;
    swipe = undefined;
    if (!event.isPrimary || event.button !== 0 || !event.target.matches("img"))
      return;
    const mouseDrag =
      event.pointerType === "mouse" &&
      surface.classList.contains("project-device-pair");
    if (!mouseDrag && event.pointerType !== "touch") return;
    const distance = Math.max(
      24,
      Math.min(44, event.target.clientWidth * 0.44),
    );
    swipe = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      distance,
    };
    if (mouseDrag) event.target.setPointerCapture(event.pointerId);
  });

  surface.addEventListener("pointerup", (event) => {
    if (swipe?.id !== event.pointerId) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    const distance = swipe.distance;
    swipe = undefined;
    if (Math.abs(dx) >= distance && Math.abs(dx) > Math.abs(dy) * 1.3) {
      didSwipe = advance(dx < 0 ? 1 : -1) !== false;
    }
  });

  surface.addEventListener("pointercancel", () => {
    swipe = undefined;
  });
  surface.addEventListener(
    "click",
    (event) => {
      if (didSwipe && event.detail > 0) event.preventDefault();
      didSwipe = false;
    },
    { capture: true },
  );
}

function setupProjectPreviews() {
  const viewer = document.querySelector(".project-viewer");
  if (!viewer?.showModal) return;

  const heading = viewer.querySelector("h2");
  const primary = viewer.querySelector(".project-viewer-primary");
  const enlarged = primary.querySelector("img");
  const status = viewer.querySelector(".project-viewer-status");
  const stage = viewer.querySelector(".project-viewer-stage");
  const media = viewer.querySelector(".project-viewer-media");
  const companion = viewer.querySelector(".project-viewer-companion");
  const companionImage = companion.querySelector("img");
  const arrows = [...viewer.querySelectorAll(".project-viewer-arrow")];
  let viewerSlides = [];
  let viewerIndex = 0;
  let startedOnEmptyArea = false;

  function isEmptyArea(target) {
    return target === viewer || target === stage || target === media;
  }

  viewer.addEventListener("pointerdown", (event) => {
    startedOnEmptyArea = event.button === 0 && isEmptyArea(event.target);
  });
  viewer.addEventListener("pointercancel", () => {
    startedOnEmptyArea = false;
  });
  viewer.addEventListener("click", (event) => {
    if (startedOnEmptyArea && isEmptyArea(event.target) && viewer.open) {
      viewer.close();
    }
    startedOnEmptyArea = false;
  });

  function showViewerSlide(index) {
    viewerIndex = (index + viewerSlides.length) % viewerSlides.length;
    const { image, web } = viewerSlides[viewerIndex];
    enlarged.src = image.currentSrc || image.src;
    enlarged.alt = image.alt;
    if (web) {
      companionImage.src = web.currentSrc || web.src;
      companionImage.alt = web.alt;
    }
    const description = web
      ? `Mobile ${image.dataset.screen}, web ${web.dataset.screen}`
      : image.dataset.screen;
    status.textContent =
      viewerSlides.length > 1
        ? `Tampilan ${viewerIndex + 1} dari ${viewerSlides.length}. ${description}.`
        : "";
  }

  function setViewerSlides(slides, index) {
    viewerSlides = slides;
    const paired = Boolean(slides[0].web);
    const hasMultipleSlides = slides.length > 1;
    viewer.classList.toggle("has-multiple-slides", hasMultipleSlides);
    media.classList.toggle("project-device-pair", paired);
    primary.classList.toggle("project-phone", paired);
    companion.hidden = !paired;
    for (const arrow of arrows) arrow.hidden = !hasMultipleSlides;
    showViewerSlide(index);
  }

  for (const arrow of arrows) {
    arrow.addEventListener("click", () =>
      showViewerSlide(viewerIndex + Number(arrow.dataset.step)),
    );
  }
  viewer.addEventListener("keydown", (event) => {
    if (
      viewerSlides.length < 2 ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    showViewerSlide(viewerIndex + (event.key === "ArrowLeft" ? -1 : 1));
  });
  setupProjectSwipe(media, (step) => {
    if (!viewer.open || viewerSlides.length < 2) return false;
    showViewerSlide(viewerIndex + step);
  });

  for (const card of document.querySelectorAll("[data-project-preview]")) {
    const title = card.querySelector("h3, h4").textContent;
    const frame = card.querySelector(".project-frame");
    const phone = frame.querySelector(".project-phone");
    const webSlides = frame.querySelectorAll(
      ".project-device-pair .project-laptop .project-slide",
    );
    const slides = [...(phone ?? frame).querySelectorAll(".project-slide")].map(
      (image, index) => ({
        image,
        web: webSlides[index],
      }),
    );
    const links = [...card.querySelectorAll("[data-project-view]")];
    let selected = 0;

    for (const link of links) {
      link.setAttribute("aria-label", "Lihat tampilan " + title);
      link.setAttribute("aria-haspopup", "dialog");
      link.addEventListener("click", (event) => {
        if (
          event.defaultPrevented ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        event.preventDefault();
        heading.textContent = title;
        setViewerSlides(slides, selected);
        viewer.showModal();
      });
    }

    if (slides.length < 2) continue;

    const navigation = card.querySelector(".project-dots");
    const dots = [...navigation.querySelectorAll("button")];
    let visible = !("IntersectionObserver" in window);
    let timeout;

    function select(index) {
      selected = index;
      for (const [position, { image, web }] of slides.entries()) {
        const active = position === index;
        for (const slide of web ? [image, web] : [image]) {
          slide.classList.toggle("is-current", active);
          slide.setAttribute("aria-hidden", String(!active));
        }
        dots[position].setAttribute("aria-pressed", String(active));
      }
      for (const link of links) link.href = slides[index].image.src;
    }

    function canRotate() {
      return (
        visible &&
        !document.hidden &&
        !viewer.open &&
        !motionIsPaused() &&
        !card.querySelector(":focus-visible")
      );
    }

    function schedule() {
      clearTimeout(timeout);
      if (!canRotate()) return;
      timeout = setTimeout(() => {
        if (!canRotate()) return;
        select((selected + 1) % slides.length);
        schedule();
      }, 4200);
    }

    navigation.hidden = false;
    dots.forEach((button, index) => {
      button.addEventListener("click", () => {
        select(index);
        schedule();
      });
    });
    if (webSlides.length) {
      setupProjectSwipe(frame, (step) => {
        select((selected + step + slides.length) % slides.length);
        schedule();
      });
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        ([entry]) => {
          visible = entry.intersectionRatio >= 0.25;
          schedule();
        },
        { threshold: 0.25 },
      ).observe(frame);
    }
    card.addEventListener("focusin", schedule);
    card.addEventListener("focusout", () => queueMicrotask(schedule));
    viewer.addEventListener("close", schedule);
    document.addEventListener("visibilitychange", schedule);
    document.addEventListener("portfolio:motionchange", schedule);
    schedule();
  }
}

setupCV();
setupPortrait();
setupMenu();
setupMotionPreference();
typeNameOnce();
typeProfile();
setupOrbit();
setupScrollEffects();
setupCardMotion();
setupProjectPreviews();
