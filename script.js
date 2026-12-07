/* =========================================================
   Classic Diner & Spa — Ggaba Road, Kampala
   script.js
   ========================================================= */
(function () {
  "use strict";

  /* ---------------------------------------------------------
     1. Sticky header
     --------------------------------------------------------- */
  var header = document.getElementById("siteHeader");
  var toTop = document.getElementById("toTop");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-stuck", y > 40);
    if (toTop) toTop.classList.toggle("is-visible", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------------------------------------------------------
     2. Mobile navigation
     --------------------------------------------------------- */
  var navToggle = document.getElementById("navToggle");
  var nav = document.getElementById("primaryNav");

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
    document.body.style.overflow = "";
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.style.overflow = open ? "hidden" : "";
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) closeNav();
    });
  }

  /* ---------------------------------------------------------
     3. Reveal on scroll
     --------------------------------------------------------- */
  var revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------------------------------------------------------
     4. Menu tabs
     --------------------------------------------------------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var panels = Array.prototype.slice.call(document.querySelectorAll(".menu-panel"));

  function activateTab(tab) {
    var cat = tab.getAttribute("data-cat");

    tabs.forEach(function (t) {
      var active = t === tab;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
      t.setAttribute("tabindex", active ? "0" : "-1");
    });

    panels.forEach(function (p) {
      var match = p.getAttribute("data-cat") === cat;
      p.classList.toggle("is-active", match);
      if (match) {
        p.removeAttribute("hidden");
      } else {
        p.setAttribute("hidden", "");
      }
    });
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { activateTab(tab); });

    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        activateTab(next);
        next.focus();
      }
    });
  });

  /* ---------------------------------------------------------
     5. Opening hours — live open/closed state
     ---------------------------------------------------------
     The restaurant is listed as open 7:30 AM to 2:30 AM every day.
     That window crosses midnight, so "open" means:
       - after 07:30 today, OR
       - before 02:30 today (i.e. still inside last night's service)
     --------------------------------------------------------- */
  var OPEN_MIN = 7 * 60 + 30;   // 07:30
  var CLOSE_MIN = 2 * 60 + 30;  // 02:30 next day

  var openChip = document.getElementById("openChip");
  var openText = document.getElementById("openText");

  function updateOpenState() {
    if (!openChip || !openText) return;

    var now = new Date();
    var mins = now.getHours() * 60 + now.getMinutes();
    var isOpen = mins >= OPEN_MIN || mins < CLOSE_MIN;

    openChip.classList.toggle("is-closed", !isOpen);

    if (isOpen) {
      openText.textContent = mins < CLOSE_MIN
        ? "Open now \u00b7 closes 2:30 AM"
        : "Open now \u00b7 until 2:30 AM";
    } else {
      openText.textContent = "Closed now \u00b7 opens 7:30 AM";
    }
  }
  updateOpenState();
  setInterval(updateOpenState, 60000);

  /* ---------------------------------------------------------
     6. Highlight today's row in the hours table
     --------------------------------------------------------- */
  var hoursTable = document.getElementById("hoursTable");
  if (hoursTable) {
    var today = new Date().getDay(); // 0 = Sunday
    var rows = hoursTable.querySelectorAll("tr[data-day]");
    rows.forEach(function (row) {
      if (Number(row.getAttribute("data-day")) === today) {
        row.classList.add("is-today");
      }
    });
  }

  /* ---------------------------------------------------------
     7. Booking form — validation + mailto handoff
     ---------------------------------------------------------
     There is no backend here, so the form composes an email to the
     restaurant with the details filled in. Swap the mailto for a
     real endpoint (Formspree, Netlify Forms, your own API) when
     the site goes live.
     --------------------------------------------------------- */
  var form = document.getElementById("bookForm");
  var status = document.getElementById("formStatus");
  var RESTAURANT_EMAIL = "hello@classicdinerkampala.com"; // placeholder — replace with the real address

  function setError(field, message) {
    var wrap = field.closest(".field");
    var err = wrap ? wrap.querySelector(".err") : null;
    if (wrap) wrap.classList.toggle("has-error", Boolean(message));
    if (err) err.textContent = message || "";
  }

  function validate() {
    var ok = true;
    var name = document.getElementById("name");
    var date = document.getElementById("date");
    var time = document.getElementById("time");
    var guests = document.getElementById("guests");
    var phone = document.getElementById("phone");

    [name, date, time, guests, phone].forEach(function (f) { setError(f, ""); });

    if (!name.value.trim() || name.value.trim().length < 2) {
      setError(name, "Please tell us your name.");
      ok = false;
    }

    if (!date.value) {
      setError(date, "Pick a date.");
      ok = false;
    } else {
      var chosen = new Date(date.value + "T00:00:00");
      var todayMidnight = new Date();
      todayMidnight.setHours(0, 0, 0, 0);
      if (chosen < todayMidnight) {
        setError(date, "That date has already passed.");
        ok = false;
      }
    }

    if (!time.value) {
      setError(time, "Pick a time.");
      ok = false;
    }

    if (!guests.value) {
      setError(guests, "How many guests?");
      ok = false;
    }

    var digits = phone.value.replace(/[^\d]/g, "");
    if (digits.length < 9) {
      setError(phone, "Enter a phone number we can reach you on.");
      ok = false;
    }

    return ok;
  }

  if (form) {
    // Set the date input's minimum to today
    var dateInput = document.getElementById("date");
    if (dateInput) {
      var t = new Date();
      var iso = t.getFullYear() + "-" +
        String(t.getMonth() + 1).padStart(2, "0") + "-" +
        String(t.getDate()).padStart(2, "0");
      dateInput.min = iso;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      if (!validate()) {
        if (status) {
          status.textContent = "Please check the highlighted fields.";
          status.classList.add("is-error");
        }
        var firstError = form.querySelector(".field.has-error input, .field.has-error select");
        if (firstError) firstError.focus();
        return;
      }

      var name = document.getElementById("name").value.trim();
      var date = document.getElementById("date").value;
      var time = document.getElementById("time").value;
      var guests = document.getElementById("guests").value;
      var phone = document.getElementById("phone").value.trim();
      var notes = document.getElementById("notes").value.trim();

      var subject = "Table request \u2014 " + name + ", " + date + " at " + time;
      var body =
        "Name: " + name + "\n" +
        "Date: " + date + "\n" +
        "Time: " + time + "\n" +
        "Guests: " + guests + "\n" +
        "Phone: " + phone + "\n" +
        (notes ? "Notes: " + notes + "\n" : "") +
        "\nSent from the Classic Diner & Spa website.";

      var href = "mailto:" + RESTAURANT_EMAIL +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);

      window.location.href = href;

      if (status) {
        status.classList.remove("is-error");
        status.textContent =
          "Opening your email app with the request filled in. If nothing happens, call +256 709 728 794.";
      }
    });

    // Clear an error as soon as the guest fixes the field
    form.querySelectorAll("input, select, textarea").forEach(function (field) {
      field.addEventListener("input", function () {
        if (field.closest(".field").classList.contains("has-error")) {
          setError(field, "");
        }
      });
    });
  }

  /* ---------------------------------------------------------
     8. Gallery lightbox
     ---------------------------------------------------------
     Photos are the restaurant's own images from its Google Maps
     listing, stored locally in /images. The lightbox opens a
     photo full size and steps through the set with the arrow
     buttons, the keyboard, or a swipe on touch devices.
     --------------------------------------------------------- */
  var lightbox = document.getElementById("lightbox");
  var lbImage = document.getElementById("lbImage");
  var lbCaption = document.getElementById("lbCaption");
  var lbCount = document.getElementById("lbCount");
  var lbPrev = document.getElementById("lbPrev");
  var lbNext = document.getElementById("lbNext");
  var galleryGrid = document.getElementById("galleryGrid");

  if (lightbox && lbImage && galleryGrid) {
    var triggers = Array.prototype.slice.call(galleryGrid.querySelectorAll(".g-btn"));
    var current = 0;
    var lastFocused = null;

    // Build the photo list from the DOM so captions and alt text stay in one place
    var photos = triggers.map(function (btn) {
      var img = btn.querySelector("img");
      var fig = btn.closest(".g-item");
      var cap = fig ? fig.querySelector("figcaption") : null;
      return {
        src: img ? img.getAttribute("src") : "",
        alt: img ? img.getAttribute("alt") : "",
        caption: cap ? cap.textContent.trim() : ""
      };
    });

    function render(index) {
      if (!photos.length) return;
      current = (index + photos.length) % photos.length;
      var p = photos[current];

      lbImage.src = p.src;
      lbImage.alt = p.alt;
      if (lbCaption) lbCaption.textContent = p.caption;
      if (lbCount) lbCount.textContent = (current + 1) + " / " + photos.length;

      // Preload the neighbours so stepping feels instant
      [current + 1, current - 1].forEach(function (i) {
        var n = photos[(i + photos.length) % photos.length];
        if (n && n.src) {
          var pre = new Image();
          pre.src = n.src;
        }
      });
    }

    function openLightbox(index) {
      lastFocused = document.activeElement;
      render(index);
      lightbox.removeAttribute("hidden");
      document.body.classList.add("lb-open");
      // Move focus into the dialog
      if (lbNext) lbNext.focus();
    }

    function closeLightbox() {
      lightbox.setAttribute("hidden", "");
      document.body.classList.remove("lb-open");
      lbImage.src = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    function step(dir) { render(current + dir); }

    triggers.forEach(function (btn, i) {
      btn.addEventListener("click", function () { openLightbox(i); });
    });

    if (lbPrev) lbPrev.addEventListener("click", function () { step(-1); });
    if (lbNext) lbNext.addEventListener("click", function () { step(1); });

    lightbox.querySelectorAll("[data-lb-close]").forEach(function (el) {
      el.addEventListener("click", closeLightbox);
    });

    // Keyboard: arrows step, Escape closes, Tab stays inside the dialog
    document.addEventListener("keydown", function (e) {
      if (lightbox.hasAttribute("hidden")) return;

      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        step(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        step(-1);
      } else if (e.key === "Tab") {
        var focusables = lightbox.querySelectorAll("button");
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    // Swipe on touch devices
    var touchStartX = 0;
    var touchStartY = 0;

    lightbox.addEventListener("touchstart", function (e) {
      if (!e.touches.length) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    lightbox.addEventListener("touchend", function (e) {
      if (!e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      var dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
        step(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  /* ---------------------------------------------------------
     9. Footer year
     --------------------------------------------------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------------------------------------------------
     10. Smooth anchor scrolling with header offset
     --------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;

      e.preventDefault();
      var offset = header ? header.offsetHeight + 8 : 0;
      var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: top, behavior: "smooth" });
    });
  });
})();
