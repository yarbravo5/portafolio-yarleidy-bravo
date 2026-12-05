// Only the embedded application uses the compact cover styles.
if (window.self !== window.top && new URLSearchParams(location.search).get("vista") === "portatil") {
  document.documentElement.dataset.vista = "portatil";
}
const filters = document.querySelector(".filters");
const cards = [...document.querySelectorAll(".profiles article")];
const status = document.querySelector("#resultados");
const buttons = [...filters.querySelectorAll("button")];
filters.hidden = false;
for (const button of buttons) button.addEventListener("click", () => {
  const selected = button.dataset.filter;
  for (const other of buttons) other.setAttribute("aria-pressed", String(other === button));
  for (const card of cards) card.hidden = selected !== "todos" && card.dataset.area !== selected;
  const count = cards.filter(card => !card.hidden).length;
  status.textContent = count + " perfiles visibles.";
});
