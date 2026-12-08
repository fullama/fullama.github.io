(() => {
  const buttons = [...document.querySelectorAll(".pub-controls button")];
  buttons.forEach((b) =>
    b.addEventListener("click", () => {
      buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      document.body.classList.toggle("only-lead", b.dataset.show === "lead");
    })
  );
})();
