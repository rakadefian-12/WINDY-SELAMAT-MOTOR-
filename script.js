/* =========================================================
   YUSUF RAMDANY MOTOR — Script
   Membutuhkan honda-data.js (HONDA_DATA) dimuat lebih dulu
========================================================= */
(function(){
  "use strict";

  const WA_NUMBER = "6282122605065";

  const rupiah = (n) => {
    if (n === null || n === undefined || isNaN(n)) return "Rp -";
    return "Rp " + Math.round(n).toLocaleString("id-ID");
  };

  const waLink = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

  const CATEGORY_LABEL = { matic: "Matic", bebek: "Bebek", sport: "Sport" };

  /* ---------- Loader ---------- */
  window.addEventListener("load", () => {
    const loader = document.getElementById("loader");
    setTimeout(() => loader.classList.add("hide"), 700);
  });

  /* ---------- Navbar scroll shadow ---------- */
  const navbar = document.getElementById("navbar");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 30) navbar.style.boxShadow = "0 6px 24px -10px rgba(0,0,0,.25)";
    else navbar.style.boxShadow = "none";
  });

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById("burger");
  const navLinks = document.getElementById("navLinks");
  burger.addEventListener("click", () => navLinks.classList.toggle("open"));
  navLinks.querySelectorAll("a").forEach(a => a.addEventListener("click", () => navLinks.classList.remove("open")));

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => io.observe(el));

  /* ---------- Populate product cards from real data ---------- */
  const productCards = document.querySelectorAll(".product-card");
  productCards.forEach(card => {
    const key = card.getAttribute("data-key");
    const data = HONDA_DATA[key];
    if (!data) return;
    const priceEl = card.querySelector("[data-price]");
    if (priceEl) priceEl.textContent = rupiah(data.price);

    const waBtn = card.querySelector('[data-action="wa"]');
    if (waBtn) waBtn.href = waLink(`Halo Yusuf, saya tertarik dengan Honda ${data.name}, harga cash ${rupiah(data.price)}. Bisa dibantu info lebih lanjut?`);

    const buyBtn = card.querySelector('[data-action="beli"]');
    if (buyBtn) buyBtn.addEventListener("click", () => {
      window.open(waLink(`Halo Yusuf, saya mau beli Honda ${data.name} (harga cash ${rupiah(data.price)}). Bagaimana prosesnya?`), "_blank");
    });

    const angsuranBtn = card.querySelector('[data-action="angsuran"]');
    if (angsuranBtn) angsuranBtn.addEventListener("click", () => {
      document.getElementById("angsuran").scrollIntoView({ behavior: "smooth" });
      setTimeout(() => selectMotorInSimulator(key), 500);
    });

    const visual = card.querySelector(".product-visual");
    if (visual) visual.addEventListener("click", () => openModal(key, card));
  });

  /* ---------- Filter bar ---------- */
  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.getAttribute("data-filter");
      productCards.forEach(card => {
        const cat = card.getAttribute("data-category");
        card.classList.toggle("hidden", !(filter === "all" || cat === filter));
      });
    });
  });

  /* ---------- Modal detail produk ---------- */
  const modalOverlay = document.getElementById("modalOverlay");
  const modalClose = document.getElementById("modalClose");
  const modalTitle = document.getElementById("modalTitle");
  const modalPrice = document.getElementById("modalPrice");
  const modalDesc = document.getElementById("modalDesc");
  const modalSpecs = document.getElementById("modalSpecs");
  const modalBadge = document.getElementById("modalBadge");
  const modalVisual = document.getElementById("modalVisual");
  const modalWa = document.getElementById("modalWa");
  const modalSimulate = document.getElementById("modalSimulate");
  let currentModalKey = null;

  function openModal(key, card) {
    const data = HONDA_DATA[key];
    if (!data) return;
    currentModalKey = key;
    modalTitle.textContent = data.name;
    modalPrice.textContent = rupiah(data.price) + " (Cash)";
    const dps = data.table.map(r => r.dp);
    const minDp = Math.min(...dps);
    modalDesc.textContent = card ? (card.querySelector(".product-tag")?.textContent || "") : "";
    modalSpecs.innerHTML = `
      <li><span>Kategori</span><strong>${CATEGORY_LABEL[data.category] || "-"}</strong></li>
      <li><span>DP Mulai Dari</span><strong>${rupiah(minDp)}</strong></li>
      <li><span>Tenor Tersedia</span><strong>${data.tenors.join(", ")} Bulan</strong></li>
    `;
    const badgeText = card ? card.querySelector(".badge")?.textContent : "";
    modalBadge.textContent = badgeText || "";
    modalBadge.className = "badge " + (card?.querySelector(".badge")?.className.replace("badge","").trim() || "");
    // Tampilkan gambar motor di modal
    modalVisual.innerHTML = `
    <img src="${data.image}"
         alt="${data.name}"
         style="width:100%; height:100%; object-fit:contain;">
`;
    modalVisual.className = "modal-visual " + (data.category === "sport" ? "" : "");
    modalWa.href = waLink(`Halo Yusuf, saya mau tanya tentang Honda ${data.name}. Harga cash ${rupiah(data.price)}, DP mulai ${rupiah(minDp)}.`);
    modalOverlay.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modalOverlay.classList.remove("open");
    document.body.style.overflow = "";
  }
  modalClose.addEventListener("click", closeModal);
  modalOverlay.addEventListener("click", (e) => { if (e.target === modalOverlay) closeModal(); });
  modalSimulate.addEventListener("click", () => {
    closeModal();
    document.getElementById("angsuran").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => selectMotorInSimulator(currentModalKey), 500);
  });

  /* ---------- Simulator ---------- */
  const selMotor = document.getElementById("selMotor");
  const selDp = document.getElementById("selDp");
  const tenorGroup = document.getElementById("tenorGroup");
  const resultCicilan = document.getElementById("resultCicilan");
  const resultHarga = document.getElementById("resultHarga");
  const resultDp = document.getElementById("resultDp");
  const resultTenor = document.getElementById("resultTenor");
  const btnSimWa = document.getElementById("btnSimWa");

  let activeTenorIndex = 0;

  // group by category for optgroups, preserve a friendly order
  const CATEGORY_ORDER = ["matic", "bebek", "sport"];
  function buildMotorOptions() {
    CATEGORY_ORDER.forEach(cat => {
      const keys = Object.keys(HONDA_DATA).filter(k => HONDA_DATA[k].category === cat);
      if (!keys.length) return;
      const group = document.createElement("optgroup");
      group.label = CATEGORY_LABEL[cat];
      keys.forEach(k => {
        const opt = document.createElement("option");
        opt.value = k;
        opt.textContent = `${HONDA_DATA[k].name} — ${rupiah(HONDA_DATA[k].price)}`;
        group.appendChild(opt);
      });
      selMotor.appendChild(group);
    });
  }
  buildMotorOptions();

  function buildDpOptions(key) {
    selDp.innerHTML = "";
    const data = HONDA_DATA[key];
    data.table.forEach((row, idx) => {
      const opt = document.createElement("option");
      opt.value = idx;
      opt.textContent = rupiah(row.dp);
      selDp.appendChild(opt);
    });
  }

  function buildTenorButtons(key) {
    tenorGroup.innerHTML = "";
    const data = HONDA_DATA[key];
    activeTenorIndex = 0;
    data.tenors.forEach((t, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tenor-btn" + (idx === 0 ? " active" : "");
      btn.textContent = `${t} Bln`;
      btn.addEventListener("click", () => {
        tenorGroup.querySelectorAll(".tenor-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        activeTenorIndex = idx;
        updateResult();
      });
      tenorGroup.appendChild(btn);
    });
  }

  function updateResult() {
    const key = selMotor.value;
    const data = HONDA_DATA[key];
    if (!data) return;
    const rowIdx = parseInt(selDp.value, 10);
    const row = data.table[rowIdx];
    if (!row) return;
    const cicilan = row.installments[activeTenorIndex];
    const tenor = data.tenors[activeTenorIndex];

    resultHarga.textContent = rupiah(data.price);
    resultDp.textContent = rupiah(row.dp);
    resultTenor.textContent = `${tenor} Bulan`;
    resultCicilan.textContent = cicilan ? rupiah(cicilan) + " / bulan" : "Data tidak tersedia";

    btnSimWa.href = waLink(
      `Halo windy, saya mau simulasi kredit Honda ${data.name}.\n` +
      `Harga cash: ${rupiah(data.price)}\nDP: ${rupiah(row.dp)}\nTenor: ${tenor} bulan\n` +
      `Estimasi cicilan: ${cicilan ? rupiah(cicilan) + "/bulan" : "-"}\n` +
      `Mohon info lebih lanjut ya.`
    );
  }

  function selectMotorInSimulator(key) {
    if (!key || !HONDA_DATA[key]) return;
    selMotor.value = key;
    buildDpOptions(key);
    buildTenorButtons(key);
    updateResult();
  }

  selMotor.addEventListener("change", () => {
    buildDpOptions(selMotor.value);
    buildTenorButtons(selMotor.value);
    updateResult();
  });
  selDp.addEventListener("change", updateResult);

  // init with first motor (BeAT if present)
  const initialKey = HONDA_DATA["BEAT SPORTY CBS"] ? "BEAT SPORTY CBS" : Object.keys(HONDA_DATA)[0];
  selectMotorInSimulator(initialKey);

})();
