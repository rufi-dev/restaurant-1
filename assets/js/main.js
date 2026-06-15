/* =====================================================================
   HIMALAYA — interactions
   ===================================================================== */
(function () {
  "use strict";

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const smooth = prefersReduced ? "auto" : "smooth";

  /* ---------- Footer year ---------- */
  const yearEl = $("[data-year]");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Nav: scrolled state ---------- */
  const nav = $("[data-nav]");
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Expose real header heights for sticky offsets ---------- */
  // The fixed header height varies with viewport; measure it so the sticky
  // category bar sits flush under it and anchor jumps clear both bars.
  const setNavVars = () => {
    const root = document.documentElement;
    if (nav) root.style.setProperty("--nav-h", nav.offsetHeight + "px");
    const menuNav = $(".menu-nav");
    root.style.setProperty("--menu-nav-h", menuNav ? menuNav.offsetHeight + "px" : "0px");
  };
  setNavVars();
  window.addEventListener("resize", setNavVars);
  window.addEventListener("load", setNavVars);

  /* ---------- Nav: mobile menu ---------- */
  const toggle = $("[data-nav-toggle]");
  const mobileMenu = $("[data-mobile-menu]");
  if (toggle && mobileMenu) {
    const inertEls = [$("main"), $(".footer")].filter(Boolean);
    let savedScrollY = 0;
    let lastFocused = null;

    const setMenu = (open) => {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      mobileMenu.hidden = !open;
      document.body.classList.toggle("nav-locked", open);
      inertEls.forEach((el) => { el.inert = open; });

      if (open) {
        lastFocused = document.activeElement;
        // Position-based body lock (works on iOS Safari, preserves scroll position).
        savedScrollY = window.scrollY;
        document.body.style.position = "fixed";
        document.body.style.top = `${-savedScrollY}px`;
        document.body.style.left = "0";
        document.body.style.right = "0";
        document.body.style.width = "100%";
        const firstLink = mobileMenu.querySelector("a");
        if (firstLink) firstLink.focus();
      } else {
        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.left = "";
        document.body.style.right = "";
        document.body.style.width = "";
        window.scrollTo(0, savedScrollY);
        if (lastFocused && lastFocused.focus) lastFocused.focus();
      }
    };
    toggle.addEventListener("click", () => setMenu(mobileMenu.hidden));
    mobileMenu.addEventListener("click", (e) => {
      if (e.target.closest("a")) setMenu(false);
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !mobileMenu.hidden) setMenu(false);
    });
    // Close (and unlock) if the viewport grows past the mobile breakpoint.
    window.addEventListener("resize", () => {
      if (window.innerWidth > 960 && !mobileMenu.hidden) setMenu(false);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Scroll-spy: mark the current in-page nav link ---------- */
  const spyLinks = $$('.nav__links a[href^="#"], .menu-nav a[href^="#"]');
  if (spyLinks.length && "IntersectionObserver" in window) {
    const map = new Map();
    spyLinks.forEach((a) => {
      const href = a.getAttribute("href");
      const sec = href && href.length > 1 ? document.querySelector(href) : null;
      if (sec) map.set(sec, a);
    });
    if (map.size) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              spyLinks.forEach((a) => a.removeAttribute("aria-current"));
              const link = map.get(entry.target);
              if (link) link.setAttribute("aria-current", "true");
            }
          });
        },
        { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
      );
      map.forEach((_a, sec) => spy.observe(sec));
    }
  }

  /* ---------- Opening hours indicator ---------- */
  // Times in minutes since midnight. 0 = Sunday … 6 = Saturday.
  const HOURS = {
    0: [13 * 60, 21.5 * 60],
    1: [11 * 60, 21.5 * 60],
    2: [11 * 60, 21.5 * 60],
    3: [11 * 60, 21.5 * 60],
    4: [11 * 60, 21.5 * 60],
    5: [11 * 60, 21.5 * 60],
    6: [13 * 60, 21.5 * 60],
  };
  const fmtClock = (mins) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  };
  const now = new Date();
  const today = HOURS[now.getDay()];
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const hoursTodayEl = $("[data-hours-today]");
  const indicatorEl = $("[data-open-indicator]");
  if (today) {
    if (hoursTodayEl) hoursTodayEl.textContent = `${fmtClock(today[0])} – ${fmtClock(today[1])}`;
    if (indicatorEl) {
      if (nowMins >= today[0] && nowMins < today[1]) indicatorEl.textContent = "Open now";
      else if (nowMins < today[0]) indicatorEl.textContent = `Opens ${fmtClock(today[0])}`;
      else indicatorEl.textContent = "Open tomorrow";
    }
  }

  /* ===================================================================
     BOOKING FLOW
     =================================================================== */
  const form = $("#booking");
  if (!form) return;

  const steps = $$(".booking__step", form);
  const dots = $$("[data-step-dot]");
  const successEl = $("[data-success]");
  const dateInput = $("#bk-date");

  // Set min date = today (local), and default to today.
  const toISO = (d) => {
    const tz = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    return tz.toISOString().slice(0, 10);
  };
  if (dateInput) {
    const iso = toISO(new Date());
    dateInput.min = iso;
    if (!dateInput.value) dateInput.value = iso;
  }

  // Locale-clear read-back of the chosen date (native date UI format varies by browser).
  const dateReadback = $("[data-date-readback]");
  const updateReadback = () => {
    if (!dateReadback || !dateInput) return;
    if (!dateInput.value) { dateReadback.textContent = ""; return; }
    const d = new Date(dateInput.value + "T00:00:00");
    dateReadback.textContent = new Intl.DateTimeFormat("en-GB", {
      weekday: "long", day: "numeric", month: "long", year: "numeric",
    }).format(d);
  };
  if (dateInput) { dateInput.addEventListener("change", updateReadback); updateReadback(); }

  const showStep = (n) => {
    steps.forEach((s) => {
      const isActive = Number(s.dataset.step) === n;
      s.hidden = !isActive;
      s.classList.toggle("is-active", isActive);
    });
    dots.forEach((d) => {
      const dn = Number(d.dataset.stepDot);
      d.classList.toggle("is-active", dn === n);
      d.classList.toggle("is-done", dn < n);
    });
  };

  /* ---------- Validation helpers ---------- */
  const setError = (name, on) => {
    const err = $(`[data-error-for="${name}"]`, form);
    if (err) err.hidden = !on;
    const ctrl = form.elements[name];
    if (!ctrl) return;
    // RadioNodeList (chips) has no .closest; resolve to its first radio element.
    const node = ctrl.closest ? ctrl : ctrl[0];
    const field = node && node.closest ? node.closest(".field") : null;
    if (field) field.classList.toggle("field--invalid", on);
    if (ctrl.setAttribute) ctrl.setAttribute("aria-invalid", on ? "true" : "false");
  };

  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const val = (name) => {
    const el = form.elements[name];
    if (!el) return "";
    return (el.value || "").trim();
  };

  const validateStep1 = () => {
    let ok = true;
    if (!val("date")) { setError("date", true); ok = false; } else setError("date", false);
    if (!val("time")) { setError("time", true); ok = false; } else setError("time", false);
    return ok;
  };

  const validateStep2 = () => {
    let ok = true;
    if (!val("name")) { setError("name", true); ok = false; } else setError("name", false);
    if (!emailOk(val("email"))) { setError("email", true); ok = false; } else setError("email", false);
    // Phone is optional; only validate format when something was entered.
    const phone = val("phone");
    if (phone && phone.length < 6) { setError("phone", true); ok = false; } else setError("phone", false);
    return ok;
  };

  // Clear an error as soon as the user fixes the field.
  form.addEventListener("input", (e) => {
    const name = e.target.name;
    if (name) setError(name, false);
  });
  form.addEventListener("change", (e) => {
    const name = e.target.name;
    if (name) setError(name, false);
  });

  /* ---------- Step navigation ---------- */
  const goNext = () => {
    if (!validateStep1()) {
      const invalid = $(".field--invalid", form);
      const target = invalid && invalid.querySelector(".input, input, select, textarea");
      if (target && target.focus) target.focus();
      return;
    }
    showStep(2);
    const nameField = $("#bk-name");
    if (nameField) nameField.focus();
  };

  const nextBtn = $("[data-next]", form);
  if (nextBtn) nextBtn.addEventListener("click", goNext);

  const backBtn = $("[data-back]", form);
  if (backBtn) backBtn.addEventListener("click", () => showStep(1));

  /* ---------- Submit ---------- */
  const partyLabel = (v) => (v === "1" ? "1 guest" : `${v} guests`);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    // If somehow submitted from step 1 (e.g. Enter key), advance instead.
    const activeStep = steps.find((s) => !s.hidden);
    if (activeStep && Number(activeStep.dataset.step) === 1) {
      goNext();
      return;
    }
    if (!validateStep2()) {
      const firstErr = $(".field--invalid .input", form);
      if (firstErr) firstErr.focus();
      return;
    }

    // Build a human-readable summary.
    const dateVal = val("date");
    let dateText = dateVal;
    if (dateVal) {
      const d = new Date(dateVal + "T00:00:00");
      dateText = new Intl.DateTimeFormat("en-GB", {
        weekday: "long", day: "numeric", month: "long",
      }).format(d);
    }
    const data = {
      Guests: partyLabel(val("party") || "2"),
      Date: dateText,
      Time: val("time"),
      Name: val("name"),
    };
    if (val("occasion")) data.Occasion = val("occasion");

    /* --- Front-end only: no network request is made. ---
       To go live, POST `new FormData(form)` to your booking endpoint here,
       then show the success panel on a 2xx response. */

    const summary = $("[data-summary]");
    if (summary) {
      summary.innerHTML = "";
      Object.entries(data).forEach(([k, v]) => {
        const row = document.createElement("div");
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = k;
        dd.textContent = v;
        row.append(dt, dd);
        summary.append(row);
      });
    }
    const lede = $("[data-success-lede]");
    if (lede) lede.textContent = `Thank you, ${val("name").split(" ")[0]}. A confirmation is on its way to ${val("email")}.`;

    // Pending state: prevents double-submit and makes "instant confirmation" believable.
    const submitBtn = $("[data-submit]", form);
    const submitLabel = $("[data-submit-label]", form);
    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = "Confirming…";

    const reveal = () => {
      form.hidden = true;
      if (successEl) {
        successEl.hidden = false;
        if (successEl.focus) successEl.focus();
        successEl.scrollIntoView({ behavior: smooth, block: "center" });
      }
      if (submitBtn) submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = "Confirm reservation";
    };
    if (prefersReduced) reveal();
    else setTimeout(reveal, 650);
  });

  /* ---------- Modify (from success back to form) ---------- */
  const modifyBtn = $("[data-modify]");
  if (modifyBtn) {
    modifyBtn.addEventListener("click", () => {
      if (successEl) successEl.hidden = true;
      form.hidden = false;
      showStep(1);
      form.scrollIntoView({ behavior: smooth, block: "center" });
    });
  }
})();
