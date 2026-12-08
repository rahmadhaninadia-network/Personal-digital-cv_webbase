document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Theme ---------- */
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme) root.dataset.theme = savedTheme;
  else if (window.matchMedia("(prefers-color-scheme: dark)").matches) root.dataset.theme = "dark";

  document.getElementById("themeToggle").addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    localStorage.setItem("theme", next);
  });

  /* ---------- Mobile nav ---------- */
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = document.querySelectorAll(".nav-link");

  navToggle.addEventListener("click", () => {
    const open = navMenu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  navLinks.forEach((l) => l.addEventListener("click", () => {
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }));

  const header = document.querySelector(".site-header");
  const scrollProgress = document.getElementById("scrollProgress");
  const geos = document.querySelectorAll(".geo[data-speed]");
  const timeline = document.getElementById("experienceTimeline");
  const timelineProgress = document.getElementById("timelineProgress");
  const portal = document.querySelector(".optical-portal");
  const zoomTargets = document.querySelectorAll(".tuner, .section-head h2, .roadmap, .edu, .project, .cert-feature, .contact");
  zoomTargets.forEach((el) => el.classList.add("scroll-zoom"));

  let scrollTicking = false;
  function updateScrollZoom() {
    scrollTicking = false;
    const sy = window.scrollY;
    const vh = window.innerHeight;
    header.classList.toggle("scrolled", sy > 8);

    const maxScroll = document.documentElement.scrollHeight - vh;
    if (scrollProgress && maxScroll > 0) {
      scrollProgress.style.width = `${Math.min(100, (sy / maxScroll) * 100)}%`;
    }

    if (!reduceMotion) {
      if (portal && maxScroll > 0) {
        const ratio = sy / maxScroll;
        portal.style.transform = `translate(-50%, -50%) scale(${(1 + ratio * 0.55).toFixed(3)}) rotate(${(ratio * 45).toFixed(1)}deg)`;
      }
      geos.forEach((el) => {
        const speed = Number(el.dataset.speed) || 0;
        const zoomGeo = 1 + Math.min(0.25, (sy / Math.max(1, maxScroll)) * 0.25);
        el.style.transform = `translate3d(0, ${sy * speed}px, 0) rotate(${sy * speed * 0.15}deg) scale(${zoomGeo.toFixed(3)})`;
      });

      // Lusion-inspired continuous scroll-zoom based on distance from viewport center
      zoomTargets.forEach((el) => {
        if (el.matches(":hover")) return;
        const r = el.getBoundingClientRect();
        if (r.bottom < -80 || r.top > vh + 80) return;
        const centerDist = Math.abs((r.top + r.height / 2) - vh / 2) / (vh * 0.75);
        const clamped = Math.max(0, Math.min(1, centerDist));
        const scale = 1.03 - clamped * 0.09; // 1.03 at center -> 0.94 at edges
        el.style.transform = `scale(${scale.toFixed(3)})`;
      });
    }

    if (timeline && timelineProgress) {
      const rect = timeline.getBoundingClientRect();
      const viewMid = vh * 0.65;
      const filled = Math.max(0, Math.min(rect.height - 24, viewMid - rect.top));
      timelineProgress.style.height = `${filled}px`;
    }
  }

  function onScrollEffects() {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollZoom);
    }
  }
  window.addEventListener("scroll", onScrollEffects, { passive: true });
  updateScrollZoom();

  /* ---------- Custom Interactive Cursor ---------- */
  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    const dot = document.getElementById("cursorDot");
    const ring = document.getElementById("cursorRing");
    let mx = -100, my = -100, rx = -100, ry = -100;
    document.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      document.body.classList.add("has-cursor");
      if (dot) dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    }, { passive: true });
    const loopCursor = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      if (ring) ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      requestAnimationFrame(loopCursor);
    };
    requestAnimationFrame(loopCursor);
    document.querySelectorAll("a, button, input, .project, .cert, .skill").forEach((el) => {
      el.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
      el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
    });
  }

  /* ---------- Radio tuner ---------- */
  const stations = [
    { name: "INTRO", freq: 88.1, text: "Halo, aku Rahma! Mahasiswa Teknik Telekomunikasi Polines yang ekstrovert, komunikatif, dan siap berkontribusi di jaringan & manajemen proyek IT." },
    { name: "JARINGAN", freq: 94.6, text: "Routing, switching, VLAN, CCNA, dan sertifikasi BNSP RF Engineer. Terakhir magang network monitoring di Diskominfo Salatiga." },
    { name: "SIARAN", freq: 101.3, text: "Dua tahun siaran di PLBS FM, radio kampus Polines. Tahun 2024 dapat Juara 3 Lomba Siar tingkat nasional." },
    { name: "2031", freq: 107.7, text: "Rencananya: mulai sebagai Project Staff di 2027, naik pelan-pelan, dan jadi IT Project Manager di 2031." }
  ];

  const tunerBox = document.getElementById("tuner");
  const dial = document.getElementById("dial");
  const freqEl = document.getElementById("tunerFreq");
  const stationEl = document.getElementById("tunerStation");
  const textEl = document.getElementById("tunerText");
  const stationBtns = document.querySelectorAll(".station");
  let typing = null;
  let energy = 0;
  let freqAnim = null;
  let currentFreq = stations[0].freq;

  function tune(i) {
    const s = stations[i];
    dial.value = i;
    stationEl.textContent = s.name;
    stationBtns.forEach((b, j) => b.classList.toggle("active", j === i));

    // roll the frequency number
    cancelAnimationFrame(freqAnim);
    const from = currentFreq, to = s.freq, t0 = performance.now();
    const roll = (now) => {
      const p = reduceMotion ? 1 : Math.min((now - t0) / 500, 1);
      currentFreq = from + (to - from) * (1 - Math.pow(1 - p, 3));
      freqEl.textContent = currentFreq.toFixed(1);
      if (p < 1) freqAnim = requestAnimationFrame(roll);
    };
    freqAnim = requestAnimationFrame(roll);

    // type the text
    clearInterval(typing);
    if (tunerBox) tunerBox.classList.add("is-speaking");
    if (reduceMotion) {
      textEl.textContent = s.text;
      if (tunerBox) tunerBox.classList.remove("is-speaking");
      return;
    }
    textEl.textContent = "";
    energy = 1;
    let k = 0;
    typing = setInterval(() => {
      textEl.textContent = s.text.slice(0, ++k);
      energy = 1;
      if (k >= s.text.length) {
        clearInterval(typing);
        typing = null;
        if (tunerBox) tunerBox.classList.remove("is-speaking");
      }
    }, 22);
  }

  dial.addEventListener("input", () => tune(Number(dial.value)));
  stationBtns.forEach((b) => b.addEventListener("click", () => tune(Number(b.dataset.station))));

  /* waveform */
  const canvas = document.getElementById("wave");
  const ctx = canvas.getContext("2d");
  function sizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  sizeCanvas();
  window.addEventListener("resize", sizeCanvas);

  let t = 0;
  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const css = getComputedStyle(root);
    ctx.clearRect(0, 0, w, h);
    energy += ((typing ? 0.15 : 0) - energy) * 0.04;
    const amp = 4 + energy * 22;
    const bars = Math.floor(w / 6);
    ctx.fillStyle = css.getPropertyValue("--accent").trim();
    for (let i = 0; i < bars; i++) {
      const x = i * 6;
      const edge = Math.sin((i / bars) * Math.PI);
      const v = (Math.sin(i * 0.35 + t) * 0.5 + Math.sin(i * 0.11 - t * 1.7) * 0.5) * edge;
      const bh = Math.max(2, Math.abs(v) * amp * 2 + 2);
      ctx.globalAlpha = 0.35 + edge * 0.65;
      ctx.fillRect(x, h / 2 - bh / 2, 2.5, bh);
    }
    ctx.globalAlpha = 1;
    t += 0.06 + energy * 0.12;
    if (!reduceMotion) requestAnimationFrame(draw);
  }
  draw();

  let started = false;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !started) { started = true; setTimeout(() => tune(0), 400); }
  }).observe(document.getElementById("tuner"));

  /* ---------- Roadmap ---------- */
  const roadmap = {
    2027: ["Project Staff (Telecom / Network / IT)", "Lulus D4 Teknik Telekomunikasi dan langsung masuk sebagai Project Staff, belajar eksekusi proyek infrastruktur jaringan dan IT dari lapangan."],
    2028: ["PIC Small Project", "Dipercaya pegang proyek skala kecil: atur timeline, koordinasi tim teknis, dan jadi penghubung ke klien."],
    2029: ["Junior / Assistant Project Coordinator", "Koordinasi proyek fiber optic dan network deployment lintas divisi, termasuk kontrol kualitas dan progres lapangan."],
    2030: ["Senior Project Coordinator", "Pegang proyek jaringan yang lebih besar, mengelola risiko, dan menjembatani kebutuhan bisnis dengan tim engineer."],
    2031: ["Junior IT Project Manager", "Memimpin proyek IT dan telekomunikasi dari awal sampai selesai, dengan bekal teknis dan kemampuan komunikasi."]
  };
  const years = [...document.querySelectorAll(".year")];
  const panel = document.getElementById("roadmapPanel");
  const progress = document.getElementById("roadmapProgress");

  function showYear(idx) {
    const [title, desc] = roadmap[years[idx].dataset.year];
    years.forEach((y, j) => {
      y.classList.toggle("active", j === idx);
      y.classList.toggle("done", j < idx);
      y.setAttribute("aria-selected", String(j === idx));
    });
    progress.style.width = `${(idx / (years.length - 1)) * 100}%`;
    document.getElementById("roadmapStep").textContent = `LANGKAH ${idx + 1} DARI ${years.length}`;
    document.getElementById("roadmapTitle").textContent = title;
    document.getElementById("roadmapDesc").textContent = desc;
    panel.classList.remove("swap");
    void panel.offsetWidth;
    panel.classList.add("swap");
  }
  years.forEach((y, i) => y.addEventListener("click", () => showYear(i)));

  /* ---------- Filters ---------- */
  function setupFilter(btnSel, itemSel, btnKey, itemKey) {
    const btns = document.querySelectorAll(btnSel);
    const items = document.querySelectorAll(itemSel);
    btns.forEach((b) => b.addEventListener("click", () => {
      const f = b.dataset[btnKey];
      btns.forEach((x) => x.classList.toggle("active", x === b));
      items.forEach((it) => it.classList.toggle("is-hidden", f !== "all" && it.dataset[itemKey] !== f));
    }));
  }
  setupFilter("[data-skill-filter]", ".skill", "skillFilter", "category");
  setupFilter("[data-cert-filter]", ".cert", "certFilter", "certCat");

  /* ---------- Contact ---------- */
  const form = document.getElementById("contactForm");
  const note = document.getElementById("formFeedback");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = form.senderName.value.trim();
    const msg = form.senderMessage.value.trim();
    if (!name || !msg) {
      note.textContent = "Nama dan pesan masih kosong.";
      note.className = "form-note err";
      return;
    }
    const text = `Halo Nadia, saya ${name}.\nKeperluan: ${form.senderTopic.value}\n\n${msg}`;
    try { await navigator.clipboard.writeText(text); } catch (_) { /* clipboard blocked */ }
    note.textContent = `Terima kasih, ${name}. Pesan sudah disalin, tinggal tempel di LinkedIn.`;
    note.className = "form-note ok";
    window.open("https://www.linkedin.com/in/rahmadhani-nadia-novansa", "_blank", "noopener");
    form.reset();
  });

  /* ---------- Reveal + active nav ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 60}ms`;
    io.observe(el);
  });

  const navIo = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${e.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach((s) => navIo.observe(s));

  /* ---------- Animated Stat Counters ---------- */
  const statIo = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = Number(el.dataset.count) || 0;
      const suffix = el.dataset.suffix || "";
      const start = performance.now();
      const dur = reduceMotion ? 0 : 900;
      const step = (now) => {
        const p = dur === 0 ? 1 : Math.min((now - start) / dur, 1);
        const val = Math.round(target * (1 - Math.pow(1 - p, 3)));
        el.textContent = `${val}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      statIo.unobserve(el);
    });
  }, { threshold: 0.4 });
  document.querySelectorAll(".stat-num").forEach((s) => statIo.observe(s));

  /* ---------- 3D Tilt & Optical Spotlight on Cards ---------- */
  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".tilt-card, .cert").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = ((e.clientX - r.left) / r.width) * 100;
        const py = ((e.clientY - r.top) / r.height) * 100;
        card.style.setProperty("--mx", `${px.toFixed(1)}%`);
        card.style.setProperty("--my", `${py.toFixed(1)}%`);
        if (card.classList.contains("tilt-card")) {
          const x = px / 100 - 0.5;
          const y = py / 100 - 0.5;
          card.style.transform = `perspective(700px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-4px) scale(1.02)`;
        }
      });
      card.addEventListener("mouseleave", () => {
        if (card.classList.contains("tilt-card")) card.style.transform = "";
      });
    });
  }

  /* ---------- Optical Illusion Network Constellation Canvas ---------- */
  const illusionCanvas = document.getElementById("illusionCanvas");
  if (illusionCanvas && !reduceMotion) {
    const iCtx = illusionCanvas.getContext("2d");
    let iw = 0, ih = 0;
    let pointerX = -999, pointerY = -999;
    const nodeCount = window.innerWidth < 640 ? 22 : 42;
    const nodes = [];

    function resizeIllusion() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      iw = window.innerWidth;
      ih = window.innerHeight;
      illusionCanvas.width = iw * dpr;
      illusionCanvas.height = ih * dpr;
      iCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeIllusion();
    window.addEventListener("resize", resizeIllusion);
    document.addEventListener("mousemove", (e) => { pointerX = e.clientX; pointerY = e.clientY; }, { passive: true });

    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: Math.random() * iw,
        y: Math.random() * ih,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55,
        r: 1.5 + Math.random() * 2
      });
    }

    function renderIllusion() {
      iCtx.clearRect(0, 0, iw, ih);
      const accent = getComputedStyle(root).getPropertyValue("--accent").trim() || "#d7362b";
      const lineCol = getComputedStyle(root).getPropertyValue("--ink-3").trim() || "#6b645b";

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > iw) n.vx *= -1;
        if (n.y < 0 || n.y > ih) n.vy *= -1;

        const dx = pointerX - n.x;
        const dy = pointerY - n.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 140 && dist > 1) {
          n.x -= (dx / dist) * 1.4;
          n.y -= (dy / dist) * 1.4;
        }

        iCtx.beginPath();
        iCtx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        iCtx.fillStyle = accent;
        iCtx.globalAlpha = 0.45;
        iCtx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < 130) {
            iCtx.beginPath();
            iCtx.moveTo(n.x, n.y);
            iCtx.lineTo(m.x, m.y);
            iCtx.strokeStyle = lineCol;
            iCtx.globalAlpha = (1 - d / 130) * 0.22;
            iCtx.lineWidth = 1;
            iCtx.stroke();
          }
        }
      }
      iCtx.globalAlpha = 1;
      requestAnimationFrame(renderIllusion);
    }
    requestAnimationFrame(renderIllusion);
  }

  const projectDetails = [
    {
      cat: "Web development · PKL",
      title: "Aplikasi absensi pengunjung lobby",
      role: "Web Developer · BPTIKDIKBUD Jawa Tengah (Jan–Apr 2022)",
      desc: "Merancang dan membangun sistem pencatatan tamu lobby berbasis web untuk menggantikan buku tamu manual. Memudahkan staf resepsionis merekap data kunjungan secara cepat, rapi, dan terstruktur.",
      stack: ["HTML5", "CSS3", "JavaScript", "Web Design"]
    },
    {
      cat: "Network operations · Magang",
      title: "Monitoring trafik & stabilitas jaringan",
      role: "Network Monitoring · Diskominfo Kota Salatiga (Feb–Jun 2026)",
      desc: "Melakukan pemantauan trafik bandwidth, latensi, dan kesehatan perangkat jaringan layanan publik menggunakan MRTG, WinBox, dan Colasoft Ping Tool agar konektivitas tetap stabil.",
      stack: ["MRTG", "WinBox", "Colasoft Ping Tool", "Network Monitoring"]
    },
    {
      cat: "Broadcast & event · Organisasi",
      title: "Program siaran & produksi acara PLBS FM",
      role: "Penyiar & Staf EO · Radio Kampus Polines (Okt 2023–Mar 2025)",
      desc: "Membawakan program siaran interaktif bersama pendengar, menulis skrip siaran, serta mengoordinasikan teknis dan alur acara mahasiswa di lingkungan Politeknik Negeri Semarang.",
      stack: ["Broadcasting", "Public Speaking", "MC", "Event Coordination"]
    },
    {
      cat: "Creative media · Personal",
      title: "Videografi & editing konten",
      role: "Videographer & Editor · Kegiatan Sosial & Organisasi",
      desc: "Memproduksi dan menyunting video dokumentasi kegiatan kemanusiaan, seminar, dan acara kampus dengan alur storytelling yang dinamis dan engaging.",
      stack: ["CapCut", "Canva", "Videography", "Storytelling"]
    }
  ];

  const modal = document.getElementById("projectModal");
  const modalClose = document.getElementById("modalClose");
  function openProjectModal(idx) {
    const item = projectDetails[idx];
    if (!item || !modal) return;
    document.getElementById("modalCat").textContent = item.cat;
    document.getElementById("modalTitle").textContent = item.title;
    document.getElementById("modalRole").textContent = item.role;
    document.getElementById("modalDesc").textContent = item.desc;
    document.getElementById("modalStack").innerHTML = item.stack.map((t) => `<li>${t}</li>`).join("");
    modal.hidden = false;
  }
  function closeProjectModal() {
    if (modal) modal.hidden = true;
  }
  document.querySelectorAll(".project[data-project]").forEach((card) => {
    card.addEventListener("click", () => openProjectModal(Number(card.dataset.project)));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openProjectModal(Number(card.dataset.project));
      }
    });
  });
  if (modalClose) modalClose.addEventListener("click", closeProjectModal);
  if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) closeProjectModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeProjectModal(); });
});
