/* ============================================================
   ControlCash — landing page
   >>> TROQUE AQUI a URL do app quando publicar <<<
   Todos os botões "Criar conta grátis" apontam para APP_URL.
   ============================================================ */
const APP_URL = "http://localhost:5173/login?mode=cadastro"; // em produção: "https://app.seudominio.com.br/login?mode=cadastro"

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --- CTA principal: um único destino configurável --- */
  document.querySelectorAll("[data-app-link]").forEach(function (link) {
    link.setAttribute("href", APP_URL);
  });

  /* --- Ano do rodapé --- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* --- Navbar ganha fundo ao rolar --- */
  var nav = document.querySelector(".nav");
  if (nav) {
    var navTicking = false;
    window.addEventListener("scroll", function () {
      if (navTicking) return;
      navTicking = true;
      requestAnimationFrame(function () {
        nav.classList.toggle("is-scrolled", window.scrollY > 24);
        navTicking = false;
      });
    }, { passive: true });
  }

  /* --- Reveal on scroll com stagger (delay via --d no HTML) --- */
  var revealEls = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* --- Mockup do hero: barra de comprometido + contadores --- */
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(target)) return;
    if (reduceMotion) {
      el.textContent = target.toLocaleString("pt-BR");
      return;
    }
    var duration = 1300;
    var start = null;
    function frame(now) {
      if (!start) start = now;
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 4); /* easeOutQuart */
      el.textContent = Math.round(target * eased).toLocaleString("pt-BR");
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  var phone = document.getElementById("phone-hero");
  if (phone) {
    var phoneObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        phone.querySelectorAll("[data-count]").forEach(animateCount);
        phone.querySelectorAll("[data-bar]").forEach(function (bar) {
          bar.style.width = bar.getAttribute("data-bar") + "%";
        });
        phoneObserver.disconnect();
      });
    }, { threshold: 0.3 });
    phoneObserver.observe(phone);
  }

  /* --- Parallax + inclinação leve no celular (mouse, rAF, transform) --- */
  if (phone && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    phone.style.animation = "none"; /* parallax assume o transform */
    var ticking = false;
    var targetX = 0, targetY = 0, currentX = 0, currentY = 0;

    function render() {
      currentX += (targetX - currentX) * 0.07;
      currentY += (targetY - currentY) * 0.07;
      phone.style.transform =
        "rotate(" + (-2 + currentX * 0.06).toFixed(2) + "deg)" +
        " translate3d(" + currentX.toFixed(2) + "px," + currentY.toFixed(2) + "px,0)";
      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        requestAnimationFrame(render);
      } else {
        ticking = false;
      }
    }
    function schedule() {
      if (!ticking) { ticking = true; requestAnimationFrame(render); }
    }

    var hero = phone.closest(".hero");
    if (hero) {
      hero.addEventListener("pointermove", function (event) {
        var rect = hero.getBoundingClientRect();
        targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 18;
        targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 12;
        schedule();
      }, { passive: true });
      hero.addEventListener("pointerleave", function () {
        targetX = 0; targetY = 0; schedule();
      }, { passive: true });
    }
  }
})();
