"use strict";

const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primaryNav");
const filterButtons = document.querySelectorAll(".filter-button");
const projectCards = document.querySelectorAll(".project-card");

themeToggle.setAttribute(
  "aria-label",
  root.dataset.theme === "dark" ? "Aktifkan mode terang" : "Aktifkan mode gelap"
);

function setTheme(theme) {
  const nextTheme = theme === "dark" ? "dark" : "light";
  root.dataset.theme = nextTheme;
  document.querySelector('meta[name="theme-color"]').content =
    nextTheme === "dark" ? "#1a1d23" : "#e9edf3";
  themeToggle.setAttribute(
    "aria-label",
    nextTheme === "dark" ? "Aktifkan mode terang" : "Aktifkan mode gelap"
  );
  try {
    localStorage.setItem("theme", nextTheme);
  } catch (error) {
    console.warn("Preferensi tema tidak dapat disimpan di browser ini.", error);
  }
}

themeToggle.addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
});

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Buka navigasi" : "Tutup navigasi");
  primaryNav.classList.toggle("is-open", !isOpen);
});

primaryNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Buka navigasi");
    primaryNav.classList.remove("is-open");
  });
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });

    projectCards.forEach((card) => {
      const matches = filter === "all" || card.dataset.category.split(" ").includes(filter);
      card.hidden = !matches;
    });

  });
});

document.querySelector("#currentYear").textContent = String(new Date().getFullYear());

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  root.classList.add("has-observer");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });

  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
}

const finePointer = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
if (finePointer.matches) {
  const ring = document.querySelector(".cursor-ring");
  const dot = document.querySelector(".cursor-dot");
  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let ringX = pointerX;
  let ringY = pointerY;
  let animationFrame = 0;

  document.body.classList.add("has-custom-cursor");

  document.addEventListener("pointermove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    dot.style.transform = `translate(${pointerX}px, ${pointerY}px) translate(-50%, -50%)`;
    if (!animationFrame) animationFrame = requestAnimationFrame(moveRing);
  }, { passive: true });

  function moveRing() {
    ringX += (pointerX - ringX) * 0.22;
    ringY += (pointerY - ringY) * 0.22;
    ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    if (Math.abs(pointerX - ringX) + Math.abs(pointerY - ringY) > 0.4) {
      animationFrame = requestAnimationFrame(moveRing);
    } else {
      animationFrame = 0;
    }
  }

  document.querySelectorAll("a, button, [role='button']").forEach((element) => {
    element.addEventListener("pointerenter", () => ring.classList.add("is-hovering"));
    element.addEventListener("pointerleave", () => ring.classList.remove("is-hovering"));
  });

  document.addEventListener("pointerleave", () => {
    ring.style.opacity = "0";
    dot.style.opacity = "0";
  });
  document.addEventListener("pointerenter", () => {
    ring.style.opacity = "";
    dot.style.opacity = "";
  });
}
