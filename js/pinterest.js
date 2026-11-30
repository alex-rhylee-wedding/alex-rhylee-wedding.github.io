// =========================================================
// Pinterest boards on the Dress Code page.
// Each <div class="pin-board"> holds an <a data-pin-do="embedBoard">
// pointing at a board (or board section). Pinterest's own script
// (pinit.js) turns it into a grid of that board's pins, so new pins
// show up on the site automatically.
// The widget needs a fixed pixel width, so size it to its box first.
// =========================================================
(function () {
  const boards = document.querySelectorAll('.pin-board a[data-pin-do="embedBoard"]');
  if (!boards.length) return;
  boards.forEach((a) => {
    const width = Math.max(240, Math.min(a.parentElement.clientWidth, 720));
    const narrow = width < 500;
    a.dataset.pinBoardWidth = String(width);
    a.dataset.pinScaleWidth = narrow ? "100" : "150";   // column width of the pin images
    a.dataset.pinScaleHeight = narrow ? "420" : "520";  // visible height before scrolling
  });
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://assets.pinterest.com/js/pinit.js";
  document.body.appendChild(s);
})();
