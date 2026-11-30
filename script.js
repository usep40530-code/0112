const $ = (id) => document.getElementById(id);
const envelope = $("open-envelope");
const beginButton = $("begin-btn");
const hint = $("hero-hint");
const particleLayer = $("particle-layer");
const dialog = $("message-dialog");
const memoryDialog = $("memory-dialog");
const pages = [...document.querySelectorAll("main > .section")];
let currentPage = 0;

function showPage(index) {
  currentPage = Math.max(0, Math.min(index, pages.length - 1));
  pages.forEach((page, i) => {
    page.hidden = i !== currentPage;
    page.setAttribute("aria-hidden", i !== currentPage ? "true" : "false");
  });
  $("prev-page").disabled = currentPage === 0;
  $("next-page").disabled = currentPage === pages.length - 1;
  $("page-indicator").textContent = `Page ${currentPage + 1} of ${pages.length}`;
  window.scrollTo({ top: 0, behavior: "smooth" });
}
$("prev-page").addEventListener("click", () => showPage(currentPage - 1));
$("next-page").addEventListener("click", () => showPage(currentPage + 1));
document.querySelector(".brand").addEventListener("click", (event) => {
  event.preventDefault(); showPage(0);
});

function makeHearts(count = 18) {
  for (let i = 0; i < count; i++) {
    const heart = document.createElement("span");
    heart.className = "float-heart";
    heart.textContent = Math.random() > .5 ? "♥" : "♡";
    heart.style.left = Math.random() * 100 + "vw";
    heart.style.fontSize = (12 + Math.random() * 22) + "px";
    heart.style.animationDuration = (5 + Math.random() * 6) + "s";
    particleLayer.appendChild(heart);
    setTimeout(() => heart.remove(), 11500);
  }
}
makeHearts(12);
setInterval(() => makeHearts(4), 2600);

function openLetter() {
  envelope.classList.add("open");
  hint.textContent = "A little love, wrapped up just for you. ♡";
  beginButton.textContent = "Read my letter →";
  beginButton.onclick = () => showPage(1);
  makeHearts(28);
}
envelope.addEventListener("click", openLetter);
beginButton.addEventListener("click", openLetter);

// Each Open When letter displays its own photo from the images folder.
// Add the matching file in VS Code; there is no photo-upload control on the website.
document.querySelectorAll(".mini-letter").forEach(card => {
  card.addEventListener("click", () => {
    $("dialog-title").textContent = card.dataset.title;
    $("dialog-copy").textContent = card.dataset.copy;
    const preview = $("letter-photo-preview");
    const empty = $("letter-photo-empty");
    preview.hidden = true;
    empty.hidden = false;
    preview.onload = () => { preview.hidden = false; empty.hidden = true; };
    preview.onerror = () => { preview.hidden = true; empty.hidden = false; };
    preview.src = "images/" + card.dataset.image;
    dialog.showModal();
    makeHearts(8);
  });
});
$("dialog-close").addEventListener("click", () => dialog.close());
$("dialog-ok").addEventListener("click", () => dialog.close());

document.querySelectorAll(".wish-card").forEach(card => {
  card.addEventListener("click", () => {
    document.querySelectorAll(".wish-card").forEach(c => c.classList.remove("active"));
    card.classList.add("active");
    $("wish-reveal").textContent = card.dataset.wish;
  });
});
document.querySelectorAll("#reason-grid button").forEach(button => {
  button.addEventListener("click", () => {
    $("reason-reveal").textContent = button.dataset.reason;
    button.style.background = "#f8dce7";
    makeHearts(5);
  });
});

$("edit-memory").addEventListener("click", () => {
  $("memory-input").value = ""; memoryDialog.showModal();
});
$("memory-close").addEventListener("click", () => memoryDialog.close());
$("save-memory").addEventListener("click", () => {
  const value = $("memory-input").value.trim();
  if (!value) { $("memory-input").focus(); return; }
  $("memory-prompt").textContent = value; memoryDialog.close();
});
$("final-hearts").addEventListener("click", () => {
  makeHearts(65); $("final-hearts").textContent = "A million hugs sent! ♥";
});

// Music: choose an audio file from your device.
const song = $("love-song");
const songFile = $("song-file");
const musicToggle = $("music-toggle");
const musicLabel = $("music-label");
let selectedSongName = "";
musicToggle.addEventListener("click", async () => {
  if (!song.src) { songFile.click(); return; }
  if (song.paused) {
    try { await song.play(); musicLabel.textContent = "Pause song"; }
    catch { musicLabel.textContent = "Tap to play"; }
  } else { song.pause(); musicLabel.textContent = selectedSongName || "Our song"; }
});
songFile.addEventListener("change", () => {
  const file = songFile.files && songFile.files[0]; if (!file) return;
  if (song.src) URL.revokeObjectURL(song.src);
  song.src = URL.createObjectURL(file);
  selectedSongName = file.name.replace(/\.[^.]+$/, "");
  musicLabel.textContent = "Play song";
  song.play().then(() => musicLabel.textContent = "Pause song").catch(() => musicLabel.textContent = "Play song");
});
song.addEventListener("ended", () => musicLabel.textContent = selectedSongName || "Our song");

showPage(0);
