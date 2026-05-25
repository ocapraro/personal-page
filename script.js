const numberPlane = document.querySelector("#numberPlane");
const mdrScreen = document.querySelector(".mdr-screen");
const completion = document.querySelector("#completion");
const coordinates = document.querySelector("#coordinates");
const message = document.querySelector("#message");
const bins = [...document.querySelectorAll(".bin")];
const binFooter = document.querySelector(".bin-footer");
const projectPrev = document.querySelector("#projectPrev");
const projectNext = document.querySelector("#projectNext");
const projectKicker = document.querySelector("#projectKicker");
const projectTitle = document.querySelector("#projectTitle");
const projectCategory = document.querySelector("#projectCategory");
const projectStack = document.querySelector("#projectStack");
const projectSignal = document.querySelector("#projectSignal");
const projectLink = document.querySelector("#projectLink");
const projectCarousel = document.querySelector(".project-carousel");
const portraitMobile = window.matchMedia("(max-width: 720px) and (orientation: portrait)");

const rows = [
  "0 2 9 1 4 5 5 5 4 8 4 4 6 5 9 8 1 7",
  "9 1 3 9 0 0 1 2 0 6 9 0 5 2 5 8 4 4",
  "1 6 2 7 3 1 4 7 8 3 8 6 1 6 2 4 8 0",
  "9 2 9 2 9 7 7 7 5 3 2 4 9 2 2 5 1 1",
  "3 5 6 8 3 0 1 9 5 7 8 2 1 4 5 9 1 6",
  "7 3 2 7 5 8 0 7 7 4 9 8 0 2 3 9 4 9",
  "3 6 3 3 0 9 8 9 5 2 3 6 6 6 1 5 9 8",
  "5 9 7 4 4 1 8 7 0 0 6 2 9 9 5 9 6 0"
];

const projects = [
  {
    category: "Obsidian Plugin",
    title: "Obsidian Math+",
    stack: "TypeScript, Obsidian API, Excalidraw",
    signal: "A math-note workflow for Obsidian that turns quick LaTeX blocks into rendered notes with freeform Excalidraw annotations.",
    repo: "https://github.com/ocapraro/obsidian-math-plus"
  },
  {
    category: "Hardware / iOS Tooling",
    title: "Location Spoofer",
    stack: "Shell, Raspberry Pi, iPhone tethering",
    signal: "A Raspberry Pi driven utility for spoofing an iPhone's reported location through a small command-line workflow.",
    repo: "https://github.com/ocapraro/location-spoofer"
  },
  {
    category: "Obsidian Plugin",
    title: "Obsidian Bases Tasks",
    stack: "TypeScript, Obsidian API, metadata automation",
    signal: "Tracks completed and ongoing tasks by updating file metadata, making task status visible inside Obsidian Bases.",
    repo: "https://github.com/ocapraro/obsidian-bases-tasks"
  },
  {
    category: "Security Audit",
    title: "CIS Benchmark macOS Audit",
    stack: "Shell, macOS, CIS Benchmark",
    signal: "A macOS security auditing tool for checking system posture against benchmark-style controls.",
    repo: "https://github.com/ocapraro/cis-benchmark-macos-audit"
  },
  {
    category: "Open Source Contributions",
    title: "OpenSSL Issue Fixes",
    stack: "C, OpenSSL, TLS/SSL",
    signal: "Contributions in a large security-critical C codebase, focused on targeted issue fixes across the OpenSSL project.",
    repo: "https://github.com/ocapraro/openssl"
  }
];

let total = 0;
let activeBin = 0;
let binProgress = [0, 0, 0, 0, 0];
let digits = [];
let currentProject = 0;
let isAnimating = false;

function renderNumbers() {
  numberPlane.querySelectorAll(".digit").forEach((digit) => digit.remove());
  digits = [];
  const width = numberPlane.clientWidth;
  const height = numberPlane.clientHeight;
  const digitWidth = portraitMobile.matches ? 26 : 30;
  const digitHeight = portraitMobile.matches ? 24 : 28;
  const minColumnGap = portraitMobile.matches ? 44 : 0;
  const rowGap = (height - digitHeight) / 7;
  const colGap = Math.max((width - digitWidth) / 17, minColumnGap);
  const gridWidth = digitWidth + colGap * 17;
  const leftOffset = (width - gridWidth) / 2;

  rows.forEach((row, rowIndex) => {
    row.split(" ").forEach((value, columnIndex) => {
      const digit = document.createElement("button");
      digit.type = "button";
      digit.className = "digit";
      digit.textContent = value;
      digit.dataset.row = rowIndex;
      digit.dataset.column = columnIndex;
      digit.style.left = `${leftOffset + columnIndex * colGap}px`;
      digit.style.top = `${rowIndex * rowGap}px`;
      digit.addEventListener("click", () => selectDigit(digit));
      digit.addEventListener("mouseenter", () => magnifyDigits(rowIndex, columnIndex));
      digit.addEventListener("focus", () => magnifyDigits(rowIndex, columnIndex));
      numberPlane.appendChild(digit);
      digits.push(digit);
    });
  });
}

function magnifyDigits(activeRow, activeColumn) {
  digits.forEach((digit) => {
    const rowDistance = Number(digit.dataset.row) - activeRow;
    const columnDistance = Number(digit.dataset.column) - activeColumn;
    const distance = Math.sqrt(rowDistance * rowDistance + columnDistance * columnDistance);
    const scale = Math.max(1, 2.25 - distance * 0.46);

    digit.style.setProperty("--scale", scale.toFixed(2));
    digit.classList.toggle("is-near", scale > 1.05);
  });
}

function resetMagnification() {
  digits.forEach((digit) => {
    digit.style.removeProperty("--scale");
    digit.classList.remove("is-near");
  });
}

function syncBinFooterPosition() {
  if (portraitMobile.matches) {
    binFooter.style.removeProperty("bottom");
    return;
  }

  const screenRect = mdrScreen.getBoundingClientRect();
  const numberRect = numberPlane.getBoundingClientRect();
  const firstBinRect = bins[0].getBoundingClientRect();
  const flap = bins[0].querySelector(".flap");
  const flapHeight = Number.parseFloat(getComputedStyle(flap).height);
  const hingeOffset = 3;
  const openAngle = 150 * (Math.PI / 180);
  const openedFlapReach = flapHeight * Math.abs(Math.cos(openAngle));
  const targetBinTop = numberRect.bottom + hingeOffset + openedFlapReach - 4;
  const footerBottom = screenRect.bottom - targetBinTop - firstBinRect.height;

  binFooter.style.bottom = `${Math.max(0, footerBottom).toFixed(2)}px`;
}

function selectDigit(digit) {
  digit.classList.toggle("selected");
  const selected = document.querySelectorAll(".digit.selected").length;
  coordinates.textContent = `0x0${String(18775 + selected * 9).slice(-5)}`;
  message.textContent = selected ? `0x00DC${String(selected).padStart(2, "0")}` : "0x00DC11";
}

function updateBins() {
  bins.forEach((bin, index) => {
    const percent = binProgress[index];
    bin.querySelector("i").style.width = `${percent}%`;
    bin.querySelector("small").textContent = `${percent}%`;
    bin.classList.toggle("is-active", index === activeBin);
  });
  completion.textContent = Math.min(100, total);
}

function updateTotal() {
  total = Math.min(100, Math.round(binProgress.reduce((sum, item) => sum + item, 0) / projects.length));
}

function showProject(index) {
  currentProject = Math.max(0, Math.min(projects.length - 1, index));
  const project = projects[currentProject];

  activeBin = currentProject;
  updateTotal();

  projectKicker.textContent = `Project File 0${currentProject + 1}`;
  projectTitle.textContent = project.title;
  projectCategory.textContent = project.category;
  projectStack.textContent = project.stack;
  projectSignal.textContent = project.signal;
  projectLink.href = project.repo;
  projectLink.setAttribute("aria-label", `Open ${project.title} on GitHub`);
  coordinates.textContent = `0x0${String(18775 + currentProject * 113).slice(-5)}`;
  message.textContent = project.category;
  projectPrev.disabled = currentProject === 0;
  projectNext.disabled = currentProject === projects.length - 1;

  updateBins();
}

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function getCardDigits() {
  const cardRect = projectCarousel.getBoundingClientRect();
  return digits.filter((digit) => {
    if (digit.classList.contains("is-harvested")) return false;
    const digitRect = digit.getBoundingClientRect();
    const digitX = digitRect.left + digitRect.width / 2;
    const digitY = digitRect.top + digitRect.height / 2;

    return (
      digitX >= cardRect.left &&
      digitX <= cardRect.right &&
      digitY >= cardRect.top &&
      digitY <= cardRect.bottom
    );
  });
}

function createProjectParticles(targetBin) {
  const screenRect = mdrScreen.getBoundingClientRect();
  const binRect = targetBin.getBoundingClientRect();
  const targetX = binRect.left + binRect.width / 2 - screenRect.left;
  const targetY = binRect.top + binRect.height / 2 - screenRect.top;
  const cardDigits = getCardDigits();
  return cardDigits.map((digit) => {
    const particle = document.createElement("span");
    const digitRect = digit.getBoundingClientRect();
    const x = digitRect.left + digitRect.width / 2 - screenRect.left;
    const y = digitRect.top + digitRect.height / 2 - screenRect.top;

    particle.className = "number-particle";
    particle.textContent = digit.textContent;
    particle.style.left = `${x}px`;
    particle.style.top = `${y}px`;
    particle.style.setProperty("--dx", `${targetX - x}px`);
    particle.style.setProperty("--dy", `${targetY - y}px`);
    mdrScreen.appendChild(particle);
    digit.classList.add("is-harvested");

    return particle;
  });
}

function createReverseParticles(sourceBin, targetDigits = getCardDigits()) {
  const screenRect = mdrScreen.getBoundingClientRect();
  const binRect = sourceBin.getBoundingClientRect();
  const startX = binRect.left + binRect.width / 2 - screenRect.left;
  const startY = binRect.top + binRect.height / 2 - screenRect.top;

  return targetDigits.map((digit) => {
    const particle = document.createElement("span");
    const digitRect = digit.getBoundingClientRect();
    const targetX = digitRect.left + digitRect.width / 2 - screenRect.left;
    const targetY = digitRect.top + digitRect.height / 2 - screenRect.top;

    particle.className = "number-particle is-restoring";
    particle.textContent = digit.textContent;
    particle.style.left = `${startX}px`;
    particle.style.top = `${startY}px`;
    particle.style.setProperty("--dx", `${targetX - startX}px`);
    particle.style.setProperty("--dy", `${targetY - startY}px`);
    mdrScreen.appendChild(particle);
    return particle;
  });
}

function restoreHarvestedDigits() {
  digits.forEach((digit) => {
    digit.classList.remove("is-harvested");
  });
}

async function advanceProject() {
  if (isAnimating || currentProject >= projects.length - 1) return;

  isAnimating = true;
  projectPrev.disabled = true;
  projectNext.disabled = true;

  const departingProject = currentProject;
  const targetBin = bins[departingProject];
  const particles = createProjectParticles(targetBin);

  projectCarousel.classList.add("is-disintegrating");
  message.textContent = "Refining project file...";
  await delay(220);

  targetBin.classList.add("is-opening");
  await delay(180);

  binProgress[departingProject] = 0;
  updateTotal();
  updateBins();

  particles.forEach((particle, index) => {
    setTimeout(() => {
      particle.classList.add("is-flying");
      const progress = particles.length
        ? Math.round(((index + 1) / particles.length) * 100)
        : 100;
      binProgress[departingProject] = progress;
      updateTotal();
      updateBins();
    }, index * 12);
  });

  await delay(980);
  particles.forEach((particle) => particle.remove());
  targetBin.classList.remove("is-opening");

  binProgress[departingProject] = 100;
  updateTotal();
  showProject(departingProject + 1);
  restoreHarvestedDigits();
  projectCarousel.classList.remove("is-disintegrating");
  isAnimating = false;
}

async function retreatProject() {
  if (isAnimating || currentProject <= 0) return;

  isAnimating = true;
  projectPrev.disabled = true;
  projectNext.disabled = true;

  const previousProject = currentProject - 1;
  const sourceBin = bins[previousProject];
  const hiddenDigits = getCardDigits();

  message.textContent = "Restoring project file...";
  hiddenDigits.forEach((digit) => {
    digit.classList.add("is-harvested");
  });
  await delay(220);

  projectCarousel.classList.add("is-disintegrating");
  await delay(220);

  const particles = createReverseParticles(sourceBin, hiddenDigits);
  sourceBin.classList.add("is-opening");
  await delay(180);

  particles.forEach((particle, index) => {
    setTimeout(() => {
      particle.classList.add("is-flying");
      const progress = particles.length
        ? Math.max(0, 100 - Math.round(((index + 1) / particles.length) * 100))
        : 0;
      binProgress[previousProject] = progress;
      updateTotal();
      updateBins();
    }, index * 12);
  });

  await delay(980);
  sourceBin.classList.remove("is-opening");
  binProgress[previousProject] = 0;
  updateTotal();
  particles.forEach((particle) => particle.remove());
  restoreHarvestedDigits();
  showProject(previousProject);
  projectCarousel.classList.remove("is-disintegrating");
  isAnimating = false;
}

async function jumpToProject(index) {
  if (isAnimating) return;

  isAnimating = true;
  projectPrev.disabled = true;
  projectNext.disabled = true;

  const targetBin = bins[index];
  targetBin.classList.add("is-opening");
  message.textContent = `Opening project file 0${index + 1}...`;
  await delay(260);

  binProgress = binProgress.map((_, binIndex) => (binIndex < index ? 100 : 0));
  updateTotal();
  targetBin.classList.remove("is-opening");
  showProject(index);
  isAnimating = false;
}

bins.forEach((bin, index) => {
  bin.addEventListener("click", () => {
    jumpToProject(index);
  });
});

renderNumbers();
syncBinFooterPosition();
showProject(0);
projectPrev.addEventListener("click", () => {
  retreatProject();
});
projectNext.addEventListener("click", () => {
  advanceProject();
});
numberPlane.addEventListener("mouseleave", resetMagnification);
numberPlane.addEventListener("focusout", (event) => {
  if (!numberPlane.contains(event.relatedTarget)) {
    resetMagnification();
  }
});
window.addEventListener("resize", () => {
  renderNumbers();
  syncBinFooterPosition();
});

portraitMobile.addEventListener("change", () => {
  renderNumbers();
  syncBinFooterPosition();
});
