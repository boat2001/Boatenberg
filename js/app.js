(function () {
  "use strict";

  var THEME_KEY = "kwabena-portfolio-theme";
  var header = document.querySelector(".site-header");
  var headerH = function () {
    return header ? header.offsetHeight : 72;
  };

  function getStoredTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch (e) {
      return null;
    }
  }

  function setStoredTheme(value) {
    try {
      if (value === null) localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, value);
    } catch (e) {
      /* ignore */
    }
  }

  function systemPrefersDark() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function effectiveTheme() {
    var s = getStoredTheme();
    if (s === "light" || s === "dark") return s;
    return systemPrefersDark() ? "dark" : "light";
  }

  function applyHtmlTheme() {
    var s = getStoredTheme();
    var root = document.documentElement;
    if (s === "light" || s === "dark") root.setAttribute("data-theme", s);
    else root.removeAttribute("data-theme");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", effectiveTheme() === "dark" ? "#12101c" : "#f6f4fc");
  }

  function toggleTheme() {
    var next = effectiveTheme() === "dark" ? "light" : "dark";
    setStoredTheme(next);
    applyHtmlTheme();
  }

  applyHtmlTheme();

  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () {
      if (!getStoredTheme()) applyHtmlTheme();
    });
  }

  var themeBtn = document.getElementById("themeToggle");
  if (themeBtn) themeBtn.addEventListener("click", toggleTheme);

  /* Stacking: write each panel's actual height to --panel-height
     so the sticky `top: max(header-h, 100dvh - panel-height)` rule
     allows tall panels to be scrolled through before they stick. */
  var stackPanels = document.querySelectorAll(".stack-panel");

  function updatePanelHeights() {
    stackPanels.forEach(function (panel) {
      panel.style.setProperty("--panel-height", panel.offsetHeight + "px");
    });
  }

  updatePanelHeights();
  window.addEventListener("load", updatePanelHeights);
  window.addEventListener("resize", updatePanelHeights);
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () {
      updatePanelHeights();
    });
    stackPanels.forEach(function (p) {
      ro.observe(p);
    });
  }
  document.querySelectorAll("img").forEach(function (img) {
    if (!img.complete) img.addEventListener("load", updatePanelHeights);
  });

  /* Resume: one accordion panel open at a time */
  document.querySelectorAll(".resume-fold").forEach(function (el) {
    el.addEventListener("toggle", function () {
      if (el.open) {
        document.querySelectorAll(".resume-fold").forEach(function (other) {
          if (other !== el) other.removeAttribute("open");
        });
      }
      updatePanelHeights();
    });
  });

  /* Nav active + mobile */
  var navLinks = document.querySelectorAll(".nav-link");
  var mobileNav = document.getElementById("mobileNav");
  var burger = document.getElementById("navBurger");
  var navOverlay = document.getElementById("navOverlay");

  function setActiveNav(which) {
    navLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("data-nav") === which);
    });
  }

  function closeMobileNav() {
    if (!burger || !mobileNav) return;
    burger.setAttribute("aria-expanded", "false");
    mobileNav.hidden = true;
    burger.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("nav-open");
    if (navOverlay) {
      navOverlay.hidden = true;
      navOverlay.setAttribute("aria-hidden", "true");
    }
  }

  function openMobileNav() {
    if (!burger || !mobileNav) return;
    burger.setAttribute("aria-expanded", "true");
    mobileNav.hidden = false;
    burger.setAttribute("aria-label", "Close menu");
    document.body.classList.add("nav-open");
    if (navOverlay) {
      navOverlay.hidden = false;
      navOverlay.setAttribute("aria-hidden", "false");
    }
  }

  if (burger && mobileNav) {
    burger.addEventListener("click", function () {
      var open = burger.getAttribute("aria-expanded") === "true";
      if (open) closeMobileNav();
      else openMobileNav();
    });
    mobileNav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMobileNav);
    });
  }

  if (navOverlay) {
    navOverlay.addEventListener("click", closeMobileNav);
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.body.classList.contains("nav-open")) closeMobileNav();
  });

  function currentSectionFromScroll() {
    var y = window.scrollY + headerH() + 32;
    var resumeEl = document.getElementById("resume");
    var portEl = document.getElementById("portfolio");
    if (resumeEl && y >= resumeEl.offsetTop) return "resume";
    if (portEl && y >= portEl.offsetTop - 24) return "portfolio";
    return "home";
  }

  function onScrollNav() {
    setActiveNav(currentSectionFromScroll());
  }

  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  /* Footer year */
  var yEl = document.getElementById("year");
  if (yEl) yEl.textContent = String(new Date().getFullYear());
})();
