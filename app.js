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

  // 4. Árbol genealógico interactivo (zoom, pan, toggle candidatos e inspector)
  const svg = document.getElementById("pedigree-svg");
  const viewport = document.getElementById("pedigree-viewport");
  const toggleCand = document.getElementById("toggle-candidates");
  const zoomIn = document.getElementById("zoom-in");
  const zoomOut = document.getElementById("zoom-out");
  const zoomReset = document.getElementById("zoom-reset");
  const inspector = document.getElementById("node-inspector");
  const insClose = document.getElementById("inspector-close");

  if (svg && viewport) {
    let svgWidth = 1550;
    const applyZoom = () => { svg.style.width = svgWidth + "px"; };

    if (zoomIn) zoomIn.addEventListener("click", () => { svgWidth = Math.min(2800, svgWidth + 280); applyZoom(); });
    if (zoomOut) zoomOut.addEventListener("click", () => { svgWidth = Math.max(960, svgWidth - 280); applyZoom(); });
    if (zoomReset) zoomReset.addEventListener("click", () => {
      svgWidth = Math.max(1000, viewport.clientWidth - 16);
      applyZoom();
      viewport.scrollTo({ left: 0, top: 0, behavior: "smooth" });
    });

    // Centrar inicialmente en la zona de padres/abuelos
    setTimeout(() => {
      viewport.scrollLeft = Math.max(0, (svg.clientWidth - viewport.clientWidth) / 2);
    }, 50);

    // Drag-to-pan
    let dragging = false, startX = 0, startY = 0, sLeft = 0, sTop = 0;
    viewport.addEventListener("mousedown", (e) => {
      if (e.target.closest(".ped-node")) return;
      dragging = true;
      startX = e.pageX; startY = e.pageY;
      sLeft = viewport.scrollLeft; sTop = viewport.scrollTop;
    });
    window.addEventListener("mouseup", () => { dragging = false; });
    window.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      e.preventDefault();
      viewport.scrollLeft = sLeft - (e.pageX - startX);
      viewport.scrollTop = sTop - (e.pageY - startY);
    });

    if (toggleCand) {
      toggleCand.addEventListener("change", () => {
        svg.classList.toggle("hide-candidates", !toggleCand.checked);
      });
    }

    // Inspector al hacer clic en cualquier nodo del árbol
    const statusLabels = {
      confirmed: "Confirmado",
      family: "Memoria familiar",
      candidate: "Candidato FamilySearch (a confirmar)"
    };
    document.querySelectorAll(".ped-node").forEach((node) => {
      const open = () => {
        if (!inspector) return;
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
      node.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });

    if (insClose && inspector) {
      insClose.addEventListener("click", () => { inspector.hidden = true; });
    }
  }
})();
