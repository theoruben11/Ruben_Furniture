/* ===== RUBEN FURNITURE - shared JavaScript (all pages) ===== */

/* 1. BUSINESS SETTINGS - edit ONLY this block to change contact details everywhere.
      These are PLACEHOLDERS until the real details are supplied. */
const RUBEN_CONFIG = {
  whatsappNumber: "256769749495",   // international format, digits only (no + or spaces)
  email: "theoruben11@gmail.com",        // placeholder
  phoneDisplay: "+256 769 749 495", // placeholder
  location: "The Ruben Furniture Store", // placeholder
  hours: "24/7 (call or WhatsApp for appointments)",
};

document.addEventListener("DOMContentLoaded", () => {
  fillContactDetails();
  setupMobileMenu();
  setupHeroSlider();
  setupGallery();
  setupScrollReveal();
  setupFaq();
  setupContactForm();
  setupImageFallback();
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
});

/* 2. Fill contact details from RUBEN_CONFIG (elements marked data-config="...") */
function fillContactDetails() {
  const waText = encodeURIComponent("Hello Ruben Furniture, I would like to ask about your furniture.");
  document.querySelectorAll("[data-config]").forEach((el) => {
    const key = el.dataset.config;
    if (key === "whatsapp") {
      el.href = `https://wa.me/${RUBEN_CONFIG.whatsappNumber}?text=${waText}`;
    } else if (key === "emailLink") {
      el.href = `mailto:${RUBEN_CONFIG.email}`;
      el.textContent = RUBEN_CONFIG.email;
    } else if (RUBEN_CONFIG[key]) {
      el.textContent = RUBEN_CONFIG[key];
    }
  });
}

/* 3. Mobile menu: opens/closes the navigation on small screens */
function setupMobileMenu() {
  const button = document.querySelector(".nav-toggle");
  const nav = document.getElementById("main-nav");
  if (!button || !nav) return;

  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  button.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
}

/* 5. Hero slider: the section background and page accent follow the active photo. */
function setupHeroSlider() {
  const slider = document.querySelector(".hero-slider");
  if (!slider) return;

  const slides = Array.from(slider.querySelectorAll(".hero-slide"));
  const dots = Array.from(slider.querySelectorAll(".hero-dot"));
  const colours = slides.map((s) => s.dataset.bg || "#C3A580");
  let current = 0;

  const applySlideStyle = () => {
    document.documentElement.style.setProperty("--accent-bg", colours[current]);
    document.documentElement.style.setProperty("--hero-image", slides[current].style.backgroundImage);
  };

  const showSlide = (index) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle("is-active", i === current));
    dots.forEach((dot, i) => dot.classList.toggle("is-active", i === current));
    applySlideStyle();
  };

  dots.forEach((dot, index) => dot.addEventListener("click", () => showSlide(index)));
  applySlideStyle();

  slides.forEach((slide, i) => {
    const match = /url\(["']?(.*?)["']?\)/.exec(slide.style.backgroundImage);
    if (!match) return;
    dominantColour(match[1]).then((colour) => {
      if (!colour) return;
      colours[i] = colour;
      if (i === current) applySlideStyle();
    });
  });

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setInterval(() => showSlide(current + 1), 6000);
  }
}

/* Picks the dominant COLOUR of the photo (ignores grey, black and white pixels) and returns a
   clear, light version of it so the dark text stays readable. Returns null if the browser
   is not allowed to read the image: the data-bg colour from index.html is used instead. */
function dominantColour(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const size = 40;
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;
        const buckets = Array.from({ length: 12 }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
        for (let i = 0; i < data.length; i += 4) {
          const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
          if (s < 0.2 || l < 0.12 || l > 0.9) continue; // ignore grey, black, white
          const k = Math.floor(h / 30) % 12, b = buckets[k];
          b.w += s; b.r += data[i] * s; b.g += data[i + 1] * s; b.b += data[i + 2] * s;
        }
        const best = buckets.reduce((a, b) => (b.w > a.w ? b : a));
        if (best.w === 0) return resolve(null);
        const [h, s] = rgbToHsl(best.r / best.w, best.g / best.w, best.b / best.w);
        resolve(`hsl(${Math.round(h)} ${Math.round(Math.min(Math.max(s, 0.4), 0.65) * 100)}% 66%)`);
      } catch (err) {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return [h, s, l];
}

/* 6. Reveal sections and cards as they enter the viewport */
function setupScrollReveal() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  const revealItems = document.querySelectorAll(
    ".page-hero h1, .page-hero p, .section-head, .filters, .gallery-count, .cat-card, .product-card, " +
    ".benefit, .mv-card, .faq-item, .info-card, .contact-grid > div, .cta-card, .split > div, .split > img"
  );
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -32px 0px" });

  document.body.classList.add("has-scroll-reveal");
  revealItems.forEach((item, index) => {
    item.classList.add("scroll-reveal");
    item.style.setProperty("--reveal-delay", `${(index % 4) * 90}ms`);
    observer.observe(item);
  });

  const gallery = document.getElementById("gallery-grid");
  if (gallery) {
    const galleryObserver = new MutationObserver(() => {
      gallery.querySelectorAll(".product-card:not(.scroll-reveal)").forEach((item, index) => {
        item.classList.add("scroll-reveal");
        item.style.setProperty("--reveal-delay", `${(index % 4) * 90}ms`);
        observer.observe(item);
      });
    });
    galleryObserver.observe(gallery, { childList: true });
  }
}

/* 7. If an online image cannot load, show a drawn placeholder with the product name */
function placeholderImage(label) {
  const safe = label.replace(/[&<>"']/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#C3A580"/><g fill="none" stroke="#4A3425" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity=".55"><path d="M250 380v-90a50 50 0 0 1 50-50h200a50 50 0 0 1 50 50v90"/><rect x="215" y="360" width="370" height="70" rx="22"/><path d="M250 430v35M550 430v35"/></g><text x="400" y="535" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#4A3425">${safe}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function setupImageFallback() {
  document.querySelectorAll("img:not([data-fb])").forEach((img) => {
    img.dataset.fb = "1";
    const fail = () => {
      if (img.dataset.failed) return;
      img.dataset.failed = "1";
      img.src = placeholderImage((img.alt || "Ruben Furniture").split(",")[0]);
      img.style.visibility = "visible";
      const box = img.closest("[data-label]");
      if (box) box.classList.remove("img-failed");
    };
    img.addEventListener("error", fail);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) fail();
  });
}

/* 8. GALLERY - products are listed here: edit names, prices, photos and options in this one place.
      Prices and options are SAMPLES until the real ones are supplied.
      imgs = list of local photos (the first one is the card photo). Store product photos in images/. */
const U = (id, w = 700) => (id.includes("/") || id.includes(".") ? id : `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`);
const I = {
  sofa1: "images/sofa1.jpg", sofa2: "images/sofa2.jpg", living1: "images/living1.jpg", living2: "images/living2.jpg",
  bed1: "images/bed1.jpg", bed2: "images/bed2.jpg", bed3: "images/bed3.jpg",
  ward1: "images/ward1.jpg", ward2: "images/ward2.jpg", ward3: "images/ward3.jpg",
  dine1: "images/dine1.jpg", dine2: "images/dine2.jpg", dine3: "images/dine3.jpg",
  chair1: "images/chair1.jpg", chair2: "images/chair2.jpg", chair3: "images/chair3.jpg",
  desk1: "images/desk1.jpg", officeSet: "images/office-set.jpg", officeChair: "images/office-chair.jpg",
  decor1: "images/decor1.jpg", decor2: "images/decor2.jpg", lamp3: "images/lamp3.jpg",
  table1: "images/table1.jpg", sideTable: "images/side-table.jpg",
  shelf1: "images/shelf1.jpg", chestDrawers: "images/chest-drawers.jpg", shoeRack: "images/shoe-rack.jpg",
  tv1: "images/tv1.jpg", outdoor1: "images/outdoor1.jpg", bench2: "images/bench2.jpg"
};
const P = (name, category, price, imgs, options = {}) => ({ name, category, price, imgs, options });
const BED_SIZES = ["4.5 x 6 ft", "5 x 6 ft", "6 x 6 ft"];
const PRODUCTS = [
  P("Three-Seater Sofa", "Sofas", 2450000, [I.sofa1, I.sofa2], { Colour: ["Grey", "Beige", "Charcoal"], Material: ["Fabric"] }),
  P("Lounge Sofa Set", "Sofas", 3200000, [I.sofa2, I.sofa1], { Colour: ["Cream", "Brown"], Size: ["3 + 2 seats", "3 + 2 + 1 seats"] }),
  P("Corner Sofa", "Sofas", 3600000, [I.living2, I.living1], { Colour: ["Grey", "Beige"], Layout: ["Left corner", "Right corner"] }),
  P("Two-Seater Loveseat", "Sofas", 1650000, [I.living1, I.living2], { Colour: ["Grey", "Mustard", "Green"] }),
  P("Upholstered Queen Bed", "Beds", 1850000, [I.bed1, I.bed2], { Size: BED_SIZES, Colour: ["Grey", "Cream"] }),
  P("Timber Double Bed", "Beds", 1450000, [I.bed2, I.bed3], { Size: BED_SIZES, Finish: ["Walnut", "Natural oak"] }),
  P("Single Bed", "Beds", 750000, [I.bed3, I.bed1], { Size: ["3 x 6 ft"], Finish: ["Walnut", "White"] }),
  P("Two-Door Wardrobe", "Wardrobes", 1350000, [I.ward1, I.ward2], { Finish: ["Walnut", "White"] }),
  P("Sliding Wardrobe", "Wardrobes", 2100000, [I.ward2, I.ward3], { Width: ["1.8 m", "2.2 m"], Finish: ["Walnut", "Grey"] }),
  P("Three-Door Wardrobe", "Wardrobes", 1900000, [I.ward3, I.ward1], { Finish: ["Walnut", "Light oak"] }),
  P("Six-Seat Dining Set", "Dining Tables", 2200000, [I.dine1, I.dine2], { Finish: ["Walnut", "Light oak"], Seats: ["6"] }),
  P("Four-Seat Dining Table", "Dining Tables", 1250000, [I.dine2, I.dine3], { Finish: ["Walnut", "White"], Seats: ["4"] }),
  P("Round Dining Table", "Dining Tables", 1100000, [I.dine3, I.dine1], { Size: ["Seats 4", "Seats 6"], Finish: ["Light oak"] }),
  P("Accent Armchair", "Chairs", 780000, [I.chair1, I.chair2], { Colour: ["Olive", "Beige", "Rust"] }),
  P("Lounge Chair", "Chairs", 650000, [I.chair2, I.chair3], { Colour: ["Mustard", "Grey"] }),
  P("Dining Chair Set", "Chairs", 520000, [I.chair3, I.chair1], { Set: ["Set of 4", "Set of 6"], Colour: ["Natural", "Black"] }),
  P("Writing Desk", "Office", 890000, [I.desk1], { Finish: ["Walnut", "White"], Width: ["1.2 m", "1.4 m"] }),
  P("Executive Office Set", "Office", 2800000, [I.officeSet], { Includes: ["Desk", "Chair", "Side cabinet"] }),
  P("Ergonomic Office Chair", "Office", 480000, [I.officeChair], { Colour: ["Black", "Grey"] }),
  P("Coffee Table", "Living Room", 560000, [I.table1, I.tv1], { Finish: ["Walnut", "Oak"], Shape: ["Round", "Rectangular"] }),
  P("TV Unit", "Living Room", 980000, [I.tv1, I.sideTable], { Width: ["1.4 m", "1.8 m"], Finish: ["Walnut", "White"] }),
  P("Side Table", "Living Room", 240000, [I.sideTable, I.table1], { Finish: ["Walnut", "Black"] }),
  P("Bookshelf", "Storage", 720000, [I.shelf1, I.chestDrawers], { Height: ["1.6 m", "1.9 m"], Finish: ["Walnut", "White"] }),
  P("Chest of Drawers", "Storage", 850000, [I.chestDrawers, I.shoeRack], { Drawers: ["4", "5"], Finish: ["Walnut", "Light oak"] }),
  P("Shoe Rack", "Storage", 220000, [I.shoeRack, I.shelf1], { Finish: ["Walnut", "White"] }),
  P("Patio Seating Set", "Outdoor", 1750000, [I.outdoor1, I.bench2], { Colour: ["Grey", "Brown"], Includes: ["2 chairs", "Table"] }),
  P("Garden Bench", "Outdoor", 480000, [I.bench2, I.outdoor1], { Finish: ["Natural", "Dark brown"] }),
  P("Decorative Plant Stand", "Decoration", 180000, [I.decor1, I.decor2], { Finish: ["Black", "Walnut"] }),
  P("Wall Mirror", "Decoration", 320000, [I.decor2, I.lamp3], { Shape: ["Round", "Arched"] }),
  P("Table Lamp", "Decoration", 150000, [I.lamp3, I.decor1], { Colour: ["Cream", "Black"] })
];

function formatUGX(n) {
  return "UGX " + n.toLocaleString("en-US");
}

function setupGallery() {
  const grid = document.getElementById("gallery-grid");
  const filters = document.getElementById("filters");
  const count = document.getElementById("gallery-count");
  if (!grid || !filters) return;

  const categories = ["All", ...new Set(PRODUCTS.map((p) => p.category))];
  // Links like gallery.html?category=Sofas open the gallery already filtered
  const wanted = new URLSearchParams(window.location.search).get("category");
  const start = categories.includes(wanted) ? wanted : "All";
  let list = PRODUCTS;
  const lightbox = createLightbox(() => list);

  filters.innerHTML = categories
    .map((c) => `<button type="button" class="filter-btn" data-filter="${c}" aria-pressed="${c === start}">${c}</button>`)
    .join("");

  function render(category) {
    list = category === "All" ? PRODUCTS : PRODUCTS.filter((p) => p.category === category);
    grid.innerHTML = list.map((p, i) => `
      <article class="product-card">
        <div class="product-media" data-label="${p.name}">
          <button type="button" class="product-open" data-index="${i}" aria-label="View ${p.name} larger">
            <img src="${U(p.imgs[0])}" alt="${p.name}, ${p.category}" loading="lazy">
            <span class="zoom-badge" aria-hidden="true">View</span>
          </button>
        </div>
        <div class="product-info">
          <h3>${p.name}</h3>
          <p class="product-cat">${p.category}</p>
          <p class="price">${formatUGX(p.price)} <small>(sample price)</small></p>
        </div>
      </article>`).join("");
    count.textContent = `Showing ${list.length} ${list.length === 1 ? "item" : "items"}${category === "All" ? "" : " in " + category}`;
    setupImageFallback();
  }

  filters.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    filters.querySelectorAll(".filter-btn").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    render(btn.dataset.filter);
  });
  grid.addEventListener("click", (e) => {
    const btn = e.target.closest(".product-open");
    if (btn) lightbox.open(Number(btn.dataset.index));
  });
  render(start);
}

/* Lightbox: click a product photo to see it larger, with details. Works with mouse, touch and keyboard
   (Esc closes, left/right arrows change product). */
function createLightbox(getList) {
  const box = document.createElement("div");
  box.className = "lightbox";
  box.hidden = true;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-labelledby", "lb-title");
  box.innerHTML = `
    <div class="lb-backdrop" data-close></div>
    <div class="lb-dialog">
      <button type="button" class="lb-close" data-close aria-label="Close">&times;</button>
      <div class="lb-media" id="lb-media">
        <img id="lb-img" alt="">
        <button type="button" class="lb-nav lb-prev" aria-label="Previous product">&#8249;</button>
        <button type="button" class="lb-nav lb-next" aria-label="Next product">&#8250;</button>
      </div>
      <div class="lb-info">
        <p class="lb-cat" id="lb-cat"></p>
        <h2 id="lb-title"></h2>
        <p class="price" id="lb-price"></p>
        <div class="lb-thumbs" id="lb-thumbs"></div>
        <dl class="lb-options" id="lb-options"></dl>
        <p class="lb-note">Options and prices are samples. Contact us to confirm availability.</p>
        <a class="btn btn--whatsapp" id="lb-wa" target="_blank" rel="noopener">Ask about this item on WhatsApp</a>
        <p class="lb-count" id="lb-count"></p>
      </div>
    </div>`;
  document.body.appendChild(box);

  const $ = (id) => box.querySelector("#" + id);
  const img = $("lb-img"), media = $("lb-media");
  let index = 0, photo = 0, lastFocus = null;

  function show() {
    const list = getList();
    const p = list[index];
    $("lb-cat").textContent = p.category;
    $("lb-title").textContent = p.name;
    $("lb-price").innerHTML = `${formatUGX(p.price)} <small>(sample price)</small>`;
    $("lb-count").textContent = `Product ${index + 1} of ${list.length}`;
    $("lb-options").innerHTML = Object.entries(p.options)
      .map(([label, values]) => `<dt>${label}</dt><dd>${values.map((v) => `<span class="chip">${v}</span>`).join("")}</dd>`)
      .join("");
    const msg = `Hello Ruben Furniture, I am interested in: ${p.name} (${formatUGX(p.price)}). Is it available?`;
    $("lb-wa").href = `https://wa.me/${RUBEN_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
    $("lb-thumbs").innerHTML = p.imgs.length > 1
      ? p.imgs.map((id, k) => `<button type="button" data-photo="${k}" aria-label="Show photo ${k + 1}" aria-pressed="${k === photo}"><img src="${U(id, 200)}" alt=""></button>`).join("")
      : "";
    media.dataset.label = p.name;
    media.classList.remove("img-failed");
    img.style.visibility = "visible";
    img.onerror = () => { img.style.visibility = "hidden"; media.classList.add("img-failed"); };
    img.src = U(p.imgs[photo], 1400);
    img.alt = `${p.name}, photo ${photo + 1}`;
    const many = list.length > 1;
    box.querySelector(".lb-prev").hidden = !many;
    box.querySelector(".lb-next").hidden = !many;
  }
  function step(d) {
    const n = getList().length;
    index = (index + d + n) % n;
    photo = 0;
    show();
  }
  function close() {
    box.hidden = true;
    document.body.classList.remove("lb-open");
    document.removeEventListener("keydown", onKey);
    if (lastFocus) lastFocus.focus();
  }
  function onKey(e) {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "Tab") {
      const items = Array.from(box.querySelectorAll("button, a[href]")).filter((el) => !el.hidden && el.offsetParent !== null);
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  box.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) close();
    else if (e.target.closest(".lb-prev")) step(-1);
    else if (e.target.closest(".lb-next")) step(1);
    else {
      const t = e.target.closest("[data-photo]");
      if (t) { photo = Number(t.dataset.photo); show(); }
    }
  });

  return {
    open(i) {
      index = i; photo = 0;
      lastFocus = document.activeElement;
      show();
      box.hidden = false;
      document.body.classList.add("lb-open");
      document.addEventListener("keydown", onKey);
      box.querySelector(".lb-close").focus();
    }
  };
}

/* 9. FAQ accordion: one answer open at a time */
function setupFaq() {
  const list = document.getElementById("faq-list");
  if (!list) return;
  const animations = new WeakMap();
  const setAnswerOpen = (answer, open) => {
    const previousAnimation = animations.get(answer);
    if (previousAnimation) previousAnimation.cancel();
    animations.delete(answer);

    if (!open && answer.hidden) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof answer.animate !== "function") {
      answer.hidden = !open;
      return;
    }

    if (open) answer.hidden = false;
    const height = answer.getBoundingClientRect().height;
    const animation = answer.animate(
      open
        ? [{ height: "0px", opacity: 0 }, { height: `${answer.scrollHeight}px`, opacity: 1 }]
        : [{ height: `${height}px`, opacity: 1 }, { height: "0px", opacity: 0 }],
      { duration: 260, easing: "ease-out" }
    );
    animations.set(answer, animation);
    animation.onfinish = () => {
      if (animations.get(answer) !== animation) return;
      animations.delete(answer);
      if (!open) answer.hidden = true;
    };
  };

  list.addEventListener("click", (e) => {
    const btn = e.target.closest(".faq-q");
    if (!btn) return;
    const willOpen = btn.getAttribute("aria-expanded") !== "true";
    list.querySelectorAll(".faq-q").forEach((b) => {
      b.setAttribute("aria-expanded", "false");
      setAnswerOpen(document.getElementById(b.getAttribute("aria-controls")), false);
    });
    if (willOpen) {
      btn.setAttribute("aria-expanded", "true");
      setAnswerOpen(document.getElementById(btn.getAttribute("aria-controls")), true);
    }
  });
}

/* 10. CONTACT FORM - validation only.
      There is NO server, so the form cannot send anything by itself. After the checks pass,
      we give the visitor real ways to send it: their email app, or WhatsApp. */
function setupContactForm() {
  const form = document.getElementById("contact-form");
  const result = document.getElementById("form-result");
  if (!form) return;

  const rules = {
    name:    (v) => (v.length < 2 ? "Please enter your full name (at least 2 characters)." : ""),
    email:   (v) => (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "Please enter a valid email address, for example name@example.com." : ""),
    subject: (v) => (v.length < 3 ? "Please enter a subject (at least 3 characters)." : ""),
    message: (v) => (v.length < 10 ? "Please write a message of at least 10 characters." : "")
  };

  function check(field) {
    const input = form.elements[field];
    const error = rules[field](input.value.trim());
    document.getElementById(field + "-error").textContent = error;
    input.closest(".form-field").classList.toggle("has-error", Boolean(error));
    input.setAttribute("aria-invalid", String(Boolean(error)));
    return !error;
  }

  Object.keys(rules).forEach((f) => form.elements[f].addEventListener("blur", () => check(f)));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const results = Object.keys(rules).map(check);
    result.hidden = false;

    if (results.includes(false)) {
      result.className = "form-result is-error";
      result.textContent = "Your message has not been sent. Please correct the highlighted fields and try again.";
      form.querySelector("[aria-invalid='true']").focus();
      return;
    }

    const v = (n) => form.elements[n].value.trim();
    const body = `Name: ${v("name")}\nEmail: ${v("email")}\n\n${v("message")}`;
    const mailto = `mailto:${RUBEN_CONFIG.email}?subject=${encodeURIComponent(v("subject"))}&body=${encodeURIComponent(body)}`;
    const wa = `https://wa.me/${RUBEN_CONFIG.whatsappNumber}?text=${encodeURIComponent(v("subject") + "\n\n" + body)}`;

    result.className = "form-result";
    result.innerHTML = `<p><strong>Your details look good, but your message has not been sent yet.</strong> This website has no mail server, so please choose how to send it:</p>
      <a class="btn" href="${mailto}">Open my email app</a>
      <a class="btn btn--whatsapp" href="${wa}" target="_blank" rel="noopener">Send on WhatsApp</a>`;
    result.focus();
  });
}