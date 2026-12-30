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

const still = matchMedia("(prefers-reduced-motion: reduce)");
const spring = getComputedStyle(document.documentElement).getPropertyValue("--spring");
const move = (el, frames, options) => { if (!still.matches) return el.animate(frames, { duration: 420, easing: spring, ...options }); };

/* One highlight glides between the buttons of a segment. Returns a way to pick from outside. */
function segment(seg, onPick) {
  const mark = document.createElement("span");
  mark.className = "glide";
  seg.prepend(mark);
  seg.hidden = false;
  const place = () => {
    const b = seg.querySelector('[aria-pressed="true"]');
    mark.style.width = `${b.offsetWidth}px`;
    mark.style.transform = `translateX(${b.offsetLeft}px)`;
  };
  const pick = (b) => {
    const buttons = [...seg.querySelectorAll("button")];
    const from = buttons.findIndex((x) => x.getAttribute("aria-pressed") === "true");
    if (buttons[from] === b) return;
    buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    place();
    onPick(b.dataset.v, Math.sign(buttons.indexOf(b) - from));
  };
  seg.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) pick(b); });
  place();
  document.fonts.ready.then(place);
  addEventListener("resize", place);
  return (v) => pick(seg.querySelector(`[data-v="${v}"]`));
}

/* The shoot: every clip travels between the folder and the place it was filed. */
function startDesk() {
  const desk = document.querySelector("[data-desk]");
  const raw = desk.querySelector("[data-raw]");
  const bins = desk.querySelector("[data-bins]");
  const clips = [...desk.querySelectorAll(".clip")].sort((a, b) => a.dataset.i - b.dataset.i);
  const show = segment(desk.querySelector(".seg"), (v) => {
    const sorted = v === "sorted";
    const before = clips.map((c) => c.getBoundingClientRect());
    const height = desk.offsetHeight;
    desk.getAnimations({ subtree: true }).filter((a) => !(a instanceof CSSTransition)).forEach((a) => a.cancel());
    clips.forEach((c) => desk.querySelector(`[data-bin="${sorted ? c.dataset.to : "raw"}"]`).append(c));
    raw.hidden = sorted;
    bins.hidden = !sorted;
    clips.forEach((c, i) => {
      const now = c.getBoundingClientRect();
      move(c, { translate: [`${before[i].left - now.left}px ${before[i].top - now.top}px`, "0 0"] }, { duration: 560, delay: i * 24, fill: "backwards" });
    });
    if (desk.offsetHeight !== height) move(desk, { height: [`${height}px`, `${desk.offsetHeight}px`] });
  });
  desk.querySelector("[data-run]").addEventListener("click", () => {
    show("sorted");
    desk.querySelector('.seg [data-v="sorted"]').focus({ preventScroll: true });
  });
}

function startTerminal() {
  const term = document.querySelector("[data-term]");
  const box = term.querySelector(".screens");
  segment(term.querySelector(".seg"), (v, way) => {
    const height = box.offsetHeight;
    box.querySelectorAll("pre").forEach((p) => { p.hidden = p.dataset.screen !== v; });
    const now = box.querySelector("pre:not([hidden])");
    move(now, { translate: [`${28 * way}px 0`, "0 0"], opacity: [0, 1] });
    move(box, { height: [`${height}px`, `${box.offsetHeight}px`] });
  });
}

/* Answers unfold; what is below them slides. */
function startAnswers() {
  document.querySelectorAll(".faq details").forEach((d) => {
    const body = d.querySelector(".ans");
    let run;
    d.querySelector("summary").addEventListener("click", (e) => {
      if (still.matches) return;
      e.preventDefault();
      const opening = !d.open || d.classList.contains("closing");
      const from = d.open ? body.offsetHeight : 0;
      run?.cancel();
      d.open = true;
      d.classList.toggle("closing", !opening);
      run = body.animate({ height: [`${from}px`, opening ? `${body.scrollHeight}px` : "0px"] }, opening ? { duration: 420, easing: spring } : { duration: 220, easing: "ease-out", fill: "forwards" });
      run.onfinish = () => { if (!opening) { d.open = false; d.classList.remove("closing"); run.cancel(); } };
    });
  });
}

const nav = document.querySelector(".nav");
const edge = () => nav.classList.toggle("on", scrollY > 4);
addEventListener("scroll", edge, { passive: true });
edge();
startDesk();
startTerminal();
startAnswers();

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
  document.querySelectorAll(".sec > *").forEach((el) => {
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
