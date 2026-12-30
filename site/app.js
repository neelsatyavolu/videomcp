// Copy buttons stay hidden without JavaScript or clipboard access.
if (navigator.clipboard) {
  for (const button of document.querySelectorAll("button[data-copy]")) {
    button.hidden = false;
    let reset;
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent = "Copied";
        button.dataset.state = "copied";
      } catch {
        button.textContent = "Copy failed";
      }
      clearTimeout(reset);
      reset = setTimeout(() => {
        button.textContent = "Copy";
        delete button.dataset.state;
      }, 1800);
    });
  }
}

/* Blocks below the first screen rise into place once, the first time they are reached.
   Only this script hides them, so without it, or with Reduce Motion, everything is visible. */
function startRise() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const easing = "cubic-bezier(.2, .8, .2, 1)";
  const show = (el) => { reach.unobserve(el); el.classList.remove("below"); };
  const reach = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting || e.boundingClientRect.top < 0).forEach((e, i) => {
      show(e.target);
      if (!e.isIntersecting) return; // already scrolled past
      e.target.animate({ opacity: [0, 1], translate: ["0 28px", "0 0"] }, { duration: 600, delay: i * 60, easing, fill: "backwards" });
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll("main .section > .wrap > *").forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add("below");
    reach.observe(el);
  });
  // Tabbing into a block shows it at once.
  document.addEventListener("focusin", (e) => {
    const el = e.target.closest(".below");
    if (el) show(el);
  });
}
startRise();
