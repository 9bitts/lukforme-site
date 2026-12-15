import { FaceLandmarker, FilesetResolver } from "/assets/provador/mediapipe/vision_bundle.mjs";

const WA = "5531996930611";
const frames = Array.isArray(window.PROVADOR) ? window.PROVADOR : [];

const canvas = document.querySelector("[data-canvas]");
const ctx = canvas.getContext("2d");
const statusNode = document.querySelector("[data-status]");
const titleNode = document.querySelector("[data-title]");
const metaNode = document.querySelector("[data-meta]");
const priceNode = document.querySelector("[data-price]");
const colorsNode = document.querySelector("[data-colors]");
const railNode = document.querySelector("[data-rail]");
const waNode = document.querySelector("[data-wa]");
const scaleNode = document.querySelector("[data-scale]");

const state = {
  photo: null,
  fit: null,
  dx: 0,
  dy: 0,
  userScale: 1,
  frameIndex: 0,
  colorIndex: 0,
  images: new Map()
};

let landmarkerPromise = null;
let drag = null;

function setStatus(text) {
  statusNode.textContent = text;
}

function brl(value) {
  return Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function currentFrame() {
  return frames[state.frameIndex] || null;
}

function currentColor() {
  const frame = currentFrame();
  if (!frame) return null;
  return frame.colors[state.colorIndex] || frame.colors[0];
}

function loadLandmarker() {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const fileset = await FilesetResolver.forVisionTasks("/assets/provador/mediapipe");
      const options = (delegate) => ({
        baseOptions: {
          modelAssetPath: "/assets/provador/mediapipe/face_landmarker.task",
          delegate
        },
        runningMode: "IMAGE",
        numFaces: 1
      });
      try {
        return await FaceLandmarker.createFromOptions(fileset, options("GPU"));
      } catch {
        return await FaceLandmarker.createFromOptions(fileset, options("CPU"));
      }
    })();
  }
  return landmarkerPromise;
}

function loadImage(src) {
  if (state.images.has(src)) return state.images.get(src);
  const pending = new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("imagem"));
    image.src = src;
  });
  state.images.set(src, pending);
  return pending;
}

function metrics(image, frame, color) {
  if (color && color.centerDist > 0.3 && color.centerDist < 0.65) {
    return {
      anchorX: color.anchorX * image.naturalWidth,
      anchorY: color.anchorY * image.naturalHeight,
      centerDist: color.centerDist * image.naturalWidth
    };
  }
  const total = 2 * frame.horizontal + frame.bridge;
  const span = (frame.horizontal + frame.bridge) / total;
  return {
    anchorX: image.naturalWidth / 2,
    anchorY: image.naturalHeight * 0.46,
    centerDist: span * image.naturalWidth
  };
}

function point(marks, index, width, height) {
  const mark = marks[index];
  return { x: mark.x * width, y: mark.y * height };
}

function measureFace(result, width, height) {
  const marks = result && result.faceLandmarks && result.faceLandmarks[0];
  if (!marks || marks.length < 300) return null;
  const mid = (a, b) => ({
    x: (point(marks, a, width, height).x + point(marks, b, width, height).x) / 2,
    y: (point(marks, a, width, height).y + point(marks, b, width, height).y) / 2
  });
  const left = mid(33, 133);
  const right = mid(263, 362);
  const dx = right.x - left.x;
  const dy = right.y - left.y;
  const pupilDist = Math.hypot(dx, dy);
  if (pupilDist < width * 0.08 || pupilDist > width * 0.75) return null;
  return {
    x: (left.x + right.x) / 2,
    y: (left.y + right.y) / 2,
    angle: Math.atan2(dy, dx),
    pupilDist
  };
}

function drawImage(image, x, y, angle, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
  ctx.restore();
}

function draw() {
  const frame = currentFrame();
  const color = currentColor();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (state.photo) {
    ctx.drawImage(state.photo, 0, 0, canvas.width, canvas.height);
  } else {
    ctx.fillStyle = "#ebe4da";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (!frame || !color || !color.ready) return;
  const image = color.ready;
  const placed = metrics(image, frame, color);
  if (!state.photo) {
    const scale = (canvas.width * 0.82) / image.naturalWidth * state.userScale;
    drawImage(image, canvas.width / 2, canvas.height / 2, 0, scale);
    return;
  }
  const fit = state.fit || {
    x: canvas.width / 2,
    y: canvas.height * 0.42,
    angle: 0,
    pupilDist: canvas.width * 0.32
  };
  const scale = (fit.pupilDist / placed.centerDist) * state.userScale * 1.12;
  ctx.save();
  ctx.translate(fit.x + state.dx, fit.y + state.dy);
  ctx.rotate(fit.angle);
  ctx.scale(scale, scale);
  ctx.drawImage(image, -placed.anchorX, -placed.anchorY);
  ctx.restore();
}

function waHref(frame, color) {
  const title = frame.name ? `${frame.name} (${frame.code})` : frame.code;
  const text = `Olá, Luk for Me. Provei a armação ${title}, cor ${color.name}, no provador virtual e quero saber mais. Preço da armação no site: ${brl(frame.price)}.`;
  return `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
}

function renderChoice() {
  const frame = currentFrame();
  const color = currentColor();
  if (!frame || !color) return;
  titleNode.textContent = frame.name || frame.code;
  const bits = [];
  if (frame.name) bits.push(frame.code);
  bits.push(frame.line, frame.category, `${frame.horizontal}-${frame.bridge}`, `cor ${color.name}`);
  metaNode.textContent = bits.join(" · ");
  priceNode.textContent = brl(frame.price);
  waNode.href = waHref(frame, color);

  colorsNode.replaceChildren();
  frame.colors.forEach((item, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "swatch";
    button.style.background = item.color;
    button.setAttribute("aria-label", `Cor ${item.name}`);
    button.setAttribute("aria-pressed", String(index === state.colorIndex));
    button.addEventListener("click", () => {
      state.colorIndex = index;
      renderChoice();
      draw();
    });
    colorsNode.append(button);
  });

  railNode.querySelectorAll("button").forEach((button, index) => {
    button.setAttribute("aria-pressed", String(index === state.frameIndex));
  });
}

async function renderRail() {
  railNode.replaceChildren();
  const buttons = await Promise.all(frames.map(async (frame, index) => {
    const color = frame.colors[0];
    const image = await loadImage(color.image);
    color.ready = image;
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("role", "listitem");
    button.setAttribute("aria-pressed", String(index === state.frameIndex));
    const thumb = document.createElement("img");
    thumb.src = color.image;
    thumb.alt = "";
    const name = document.createElement("b");
    name.textContent = frame.name || frame.code;
    const code = document.createElement("small");
    code.textContent = frame.name ? frame.code : frame.line;
    button.append(thumb, name, code);
    button.addEventListener("click", () => {
      state.frameIndex = index;
      state.colorIndex = 0;
      renderChoice();
      draw();
    });
    return button;
  }));
  buttons.forEach((button) => railNode.append(button));
  frames.forEach((frame) => {
    frame.colors.slice(1).forEach((color) => {
      loadImage(color.image).then((image) => {
        color.ready = image;
        if (currentColor() === color) draw();
      }).catch(() => {});
    });
  });
  renderChoice();
  draw();
}

async function rasterize(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    bitmap = await createImageBitmap(file);
  }
  const maxSide = 1280;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const photo = document.createElement("canvas");
  photo.width = Math.max(1, Math.round(bitmap.width * scale));
  photo.height = Math.max(1, Math.round(bitmap.height * scale));
  photo.getContext("2d").drawImage(bitmap, 0, 0, photo.width, photo.height);
  bitmap.close();
  return photo;
}

async function usePhoto(file) {
  setStatus("Abrindo a foto…");
  let photo;
  try {
    photo = await rasterize(file);
  } catch {
    setStatus("Não consegui abrir essa foto. Use uma imagem JPG ou PNG, de frente.");
    return;
  }
  state.photo = photo;
  state.fit = null;
  state.dx = 0;
  state.dy = 0;
  state.userScale = 1;
  scaleNode.value = "100";
  canvas.width = photo.width;
  canvas.height = photo.height;
  fitCanvas();
  draw();
  setStatus("Procurando o rosto…");
  try {
    const marker = await loadLandmarker();
    state.fit = measureFace(marker.detect(photo), photo.width, photo.height);
  } catch {
    setStatus("O reconhecimento não respondeu. Arraste a armação e use o tamanho.");
    draw();
    return;
  }
  setStatus(state.fit
    ? "Arraste a armação se quiser ajustar a posição."
    : "Não encontrei um rosto de frente. A armação ficou no centro para você posicionar.");
  draw();
}

function watchFile(input) {
  input.addEventListener("change", () => {
    const file = input.files && input.files[0];
    input.value = "";
    if (file) usePhoto(file);
  });
}

function fitCanvas() {
  const maxWidth = canvas.parentElement.clientWidth;
  if (!maxWidth || !canvas.width || !canvas.height) return;
  const phone = window.matchMedia("(max-width: 760px)").matches;
  const maxHeight = phone
    ? Math.max(240, Math.round(window.innerHeight * 0.46))
    : Math.min(640, Math.round(window.innerHeight * 0.7));
  const ratio = canvas.width / canvas.height;
  let displayWidth = maxWidth;
  let displayHeight = displayWidth / ratio;
  if (displayHeight > maxHeight) {
    displayHeight = maxHeight;
    displayWidth = displayHeight * ratio;
  }
  canvas.style.width = `${Math.round(displayWidth)}px`;
  canvas.style.height = `${Math.round(displayHeight)}px`;
}

function pointerScale() {
  const rect = canvas.getBoundingClientRect();
  return {
    x: canvas.width / rect.width,
    y: canvas.height / rect.height
  };
}

canvas.addEventListener("pointerdown", (event) => {
  if (!state.photo) return;
  canvas.setPointerCapture(event.pointerId);
  drag = {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    dx: state.dx,
    dy: state.dy
  };
});

canvas.addEventListener("pointermove", (event) => {
  if (!drag || drag.id !== event.pointerId) return;
  const scale = pointerScale();
  state.dx = drag.dx + (event.clientX - drag.x) * scale.x;
  state.dy = drag.dy + (event.clientY - drag.y) * scale.y;
  draw();
});

function endDrag(event) {
  if (drag && drag.id === event.pointerId) drag = null;
}

canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointercancel", endDrag);

scaleNode.addEventListener("input", () => {
  state.userScale = Number(scaleNode.value) / 100;
  draw();
});

document.querySelector("[data-reset]").addEventListener("click", () => {
  state.dx = 0;
  state.dy = 0;
  state.userScale = 1;
  scaleNode.value = "100";
  draw();
});

watchFile(document.querySelector("[data-camera]"));
watchFile(document.querySelector("[data-file]"));

const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("site-nav");
if (toggle && nav) {
  const label = toggle.querySelector(".sr-only");
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    if (label) label.textContent = open ? "Fechar menu" : "Abrir menu";
  });
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
      document.body.classList.remove("nav-open");
      if (label) label.textContent = "Abrir menu";
    });
  });
}

const year = document.getElementById("ano");
if (year) year.textContent = String(new Date().getFullYear());

renderRail().then(() => {
  const params = new URLSearchParams(location.search);
  const code = params.get("code");
  if (code) {
    const index = frames.findIndex((frame) => String(frame.code || "").toLowerCase() === code.toLowerCase());
    if (index >= 0) {
      state.frameIndex = index;
      const cor = params.get("cor");
      if (cor) {
        const colorIndex = (frames[index].colors || []).findIndex((item) => String(item.name || "").toLowerCase() === cor.toLowerCase());
        if (colorIndex >= 0) state.colorIndex = colorIndex;
      }
      renderChoice();
    }
  }
  fitCanvas();
}).catch(() => {
  setStatus("Não consegui abrir as armações.");
});

window.addEventListener("resize", fitCanvas);

loadLandmarker()
  .then(() => {
    if (!state.photo) setStatus("Pronto. A foto fica neste celular.");
  })
  .catch(() => {
    setStatus("O reconhecimento de rosto não carregou. Dá para posicionar a armação com o dedo.");
  });
