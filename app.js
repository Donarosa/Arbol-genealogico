(() => {
  // 1. Selector de tamaño de texto (Aa) para familiares mayores
  const sizes = ["normal", "large", "xlarge"];
  const root = document.documentElement;
  const saved = localStorage.getItem("af_text_size");
  if (saved && sizes.includes(saved)) root.dataset.textSize = saved;

  const sizeBtn = document.getElementById("text-size-btn");
  if (sizeBtn) {
    sizeBtn.addEventListener("click", () => {
      const idx = sizes.indexOf(root.dataset.textSize || "normal");
      const next = sizes[(idx + 1) % sizes.length];
      root.dataset.textSize = next;
      localStorage.setItem("af_text_size", next);
    });
  }

  // 2. Filtro y búsqueda en Personas
  const searchInput = document.getElementById("people-search");
  const pills = document.querySelectorAll(".pill[data-gen]");
  const cards = document.querySelectorAll(".person-card");
  let activeGen = "all";

  function applyFilters() {
    const q = (searchInput?.value || "").trim().toLowerCase();
    cards.forEach((card) => {
      const matchGen = activeGen === "all" || card.dataset.gen === activeGen;
      const matchText = !q || (card.dataset.search || "").includes(q);
      card.style.display = matchGen && matchText ? "" : "none";
    });
  }

  if (searchInput) searchInput.addEventListener("input", applyFilters);
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("is-active"));
      pill.classList.add("is-active");
      activeGen = pill.dataset.gen || "all";
      applyFilters();
    });
  });

  // 3. Visor de galería
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbCap = document.getElementById("lightbox-caption");
  const lbClose = document.getElementById("lightbox-close");

  document.querySelectorAll(".gallery-item").forEach((item) => {
    item.addEventListener("click", () => {
      if (!lightbox || !lbImg || !lbCap) return;
      lbImg.src = item.dataset.full || "";
      lbCap.textContent = item.dataset.caption || "";
      lightbox.hidden = false;
    });
  });

  function closeLightbox() {
    if (lightbox) lightbox.hidden = true;
  }
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeLightbox();
      const ins = document.getElementById("node-inspector");
      if (ins) ins.hidden = true;
    }
  });

  // 4. Árbol genealógico interactivo 60fps (pinch-to-zoom real con 2 dedos, pan con inercia, doble tap e inspector)
  const svg = document.getElementById("pedigree-svg");
  const viewport = document.getElementById("pedigree-viewport");
  const toggleCand = document.getElementById("toggle-candidates");
  const zoomIn = document.getElementById("zoom-in");
  const zoomOut = document.getElementById("zoom-out");
  const zoomReset = document.getElementById("zoom-reset");
  const inspector = document.getElementById("node-inspector");
  const insClose = document.getElementById("inspector-close");

  if (svg && viewport) {
    const MIN_SCALE = 0.16;
    const MAX_SCALE = 2.2;
    const isMobile = window.innerWidth < 768;

    let scale = isMobile ? 0.56 : 0.72;
    let tx = 0;
    let ty = 0;
    let vx = 0;
    let vy = 0;
    let animId = null;
    let moved = false;

    const clampScale = (s) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));

    const renderTransform = (animate = false) => {
      svg.style.transition = animate ? "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)" : "none";
      svg.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
    };

    const stopInertia = () => {
      if (animId) { cancelAnimationFrame(animId); animId = null; }
      vx = 0; vy = 0;
    };

    const focusPoint = (wx, wy, targetScale = scale, animate = true) => {
      stopInertia();
      scale = clampScale(targetScale);
      tx = viewport.clientWidth / 2 - wx * scale;
      ty = viewport.clientHeight / 2 - wy * scale;
      renderTransform(animate);
    };

    const zoomAt = (newScale, cx, cy, animate = false) => {
      const next = clampScale(newScale);
      const ratio = next / scale;
      tx = cx - (cx - tx) * ratio;
      ty = cy - (cy - ty) * ratio;
      scale = next;
      renderTransform(animate);
    };

    const jumpTargets = {
      root: [2390, 2380, isMobile ? 0.56 : 0.72],
      "1914": [2260, 1980, isMobile ? 0.52 : 0.68],
      "1800": [1100, 1520, isMobile ? 0.5 : 0.65],
      "1500": [740, 260, isMobile ? 0.48 : 0.65],
    };

    // Centrar inicialmente en Yo / Padres / Abuelos
    requestAnimationFrame(() => focusPoint(2390, 2380, isMobile ? 0.56 : 0.72, false));

    document.querySelectorAll(".jump-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".jump-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const t = jumpTargets[btn.dataset.jump];
        if (t) focusPoint(t[0], t[1], t[2], true);
      });
    });

    if (zoomIn) zoomIn.addEventListener("click", () => zoomAt(scale * 1.28, viewport.clientWidth / 2, viewport.clientHeight / 2, true));
    if (zoomOut) zoomOut.addEventListener("click", () => zoomAt(scale / 1.28, viewport.clientWidth / 2, viewport.clientHeight / 2, true));
    if (zoomReset) zoomReset.addEventListener("click", () => focusPoint(2390, 2380, isMobile ? 0.56 : 0.72, true));

    // --- Touch: 1 dedo pan + inercia, 2 dedos pinch-zoom real en el punto medio, doble tap ---
    let touchMode = null;
    let lastX = 0, lastY = 0, lastTime = 0;
    let pinchDist = 0, pinchMidX = 0, pinchMidY = 0;
    let lastTapTime = 0;

    const getTouchDist = (t1, t2) => Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

    viewport.addEventListener("touchstart", (e) => {
      stopInertia();
      moved = false;
      if (e.touches.length === 1) {
        touchMode = "pan";
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
        lastTime = performance.now();
      } else if (e.touches.length === 2) {
        touchMode = "pinch";
        moved = true;
        pinchDist = getTouchDist(e.touches[0], e.touches[1]);
        pinchMidX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        pinchMidY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      }
    }, { passive: true });

    viewport.addEventListener("touchmove", (e) => {
      if (e.touches.length === 1 && touchMode === "pan") {
        e.preventDefault();
        const x = e.touches[0].clientX;
        const y = e.touches[0].clientY;
        const dx = x - lastX;
        const dy = y - lastY;
        if (Math.hypot(dx, dy) > 3) moved = true;
        const now = performance.now();
        const dt = Math.max(8, now - lastTime);
        vx = (dx / dt) * 16;
        vy = (dy / dt) * 16;
        tx += dx;
        ty += dy;
        lastX = x; lastY = y; lastTime = now;
        renderTransform(false);
      } else if (e.touches.length === 2) {
        e.preventDefault();
        const dist = getTouchDist(e.touches[0], e.touches[1]);
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        if (pinchDist > 0) {
          const factor = dist / pinchDist;
          const next = clampScale(scale * factor);
          const ratio = next / scale;
          tx = midX - (pinchMidX - tx) * ratio;
          ty = midY - (pinchMidY - ty) * ratio;
          scale = next;
          renderTransform(false);
        }
        pinchDist = dist;
        pinchMidX = midX;
        pinchMidY = midY;
      }
    }, { passive: false });

    viewport.addEventListener("touchend", (e) => {
      if (e.touches.length === 1) {
        touchMode = "pan";
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
        lastTime = performance.now();
        return;
      }
      if (e.touches.length === 0) {
        if (touchMode === "pan" && moved && Math.hypot(vx, vy) > 1.2) {
          const glide = () => {
            tx += vx;
            ty += vy;
            vx *= 0.92;
            vy *= 0.92;
            renderTransform(false);
            if (Math.hypot(vx, vy) > 0.35) {
              animId = requestAnimationFrame(glide);
            } else {
              animId = null;
            }
          };
          animId = requestAnimationFrame(glide);
        } else if (!moved && !e.target.closest(".ped-node")) {
          const now = performance.now();
          if (now - lastTapTime < 300) {
            const tap = e.changedTouches[0];
            zoomAt(scale < 0.85 ? scale * 1.65 : 0.52, tap.clientX, tap.clientY, true);
            lastTapTime = 0;
          } else {
            lastTapTime = now;
          }
        }
        touchMode = null;
      }
    }, { passive: true });

    // --- Desktop: mouse drag + rueda/trackpad zoom ---
    let dragging = false, startX = 0, startY = 0;
    viewport.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      stopInertia();
      dragging = true;
      moved = false;
      startX = e.clientX; startY = e.clientY;
    });
    window.addEventListener("mouseup", () => { dragging = false; });
    window.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.hypot(dx, dy) > 3) moved = true;
      tx += dx; ty += dy;
      startX = e.clientX; startY = e.clientY;
      renderTransform(false);
    });
    viewport.addEventListener("wheel", (e) => {
      e.preventDefault();
      stopInertia();
      const factor = Math.exp(-e.deltaY * 0.0022);
      const rect = viewport.getBoundingClientRect();
      zoomAt(scale * factor, e.clientX - rect.left, e.clientY - rect.top, false);
    }, { passive: false });

    if (toggleCand) {
      toggleCand.addEventListener("change", () => {
        svg.classList.toggle("hide-candidates", !toggleCand.checked);
      });
    }

    // Inspector al tocar cualquier persona (ignorando arrastres)
    const statusLabels = {
      confirmed: "Confirmado",
      family: "Memoria familiar",
      candidate: "Candidato FamilySearch (a confirmar)"
    };
    document.querySelectorAll(".ped-node").forEach((node) => {
      const open = (e) => {
        if (moved) return;
        if (!inspector) return;
        e.stopPropagation();
        document.getElementById("ins-badge").textContent = statusLabels[node.dataset.status] || "";
        document.getElementById("ins-name").textContent = node.dataset.name || "";
        document.getElementById("ins-meta").textContent = [node.dataset.birth, node.dataset.place].filter(Boolean).join(" · ");
        document.getElementById("ins-note").textContent = node.dataset.note || "";
        const acts = document.getElementById("ins-actions");
        acts.innerHTML = "";
        if (node.dataset.fs) {
          const a = document.createElement("a");
          a.href = node.dataset.fs;
          a.target = "_blank";
          a.rel = "noopener";
          a.className = "btn-primary";
          a.textContent = "Ver acta en FamilySearch";
          acts.appendChild(a);
        }
        if (node.dataset.pid && node.dataset.pid.startsWith("I")) {
          const a2 = document.createElement("a");
          a2.href = "personas.html#" + node.dataset.pid;
          a2.className = "btn-subtle";
          a2.textContent = "Ver ficha";
          acts.appendChild(a2);
        }
        inspector.hidden = false;
      };
      node.addEventListener("click", open);
      node.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); moved = false; open(e); } });
    });

    if (insClose && inspector) {
      insClose.addEventListener("click", () => { inspector.hidden = true; });
    }
    viewport.addEventListener("click", (e) => {
      if (inspector && !inspector.hidden && !moved && !e.target.closest(".ped-node")) {
        inspector.hidden = true;
      }
    });
  }
})();
