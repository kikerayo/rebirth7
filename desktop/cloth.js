const classicLink = document.querySelector(".classic-link");
window.addEventListener("pagehide", () => document.querySelector(".cloth-transition")?.remove());

classicLink.addEventListener("click", event => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;
  event.preventDefault();
  if (document.querySelector(".cloth-transition")) return;
  const destination = classicLink.href;
  canvas.className = "cloth-transition";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const width = innerWidth;
  const height = innerHeight;
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  context.scale(scale, scale);

  const weave = document.createElement("canvas");
  weave.width = weave.height = 8;
  const thread = weave.getContext("2d");
  thread.fillStyle = "#3e2b64";
  thread.fillRect(0, 0, 8, 8);
  for (let offset = 0; offset < 8; offset += 2) {
    thread.fillStyle = "#584379";
    thread.fillRect(offset, 0, 1, 8);
    thread.fillStyle = "#715d8c66";
    thread.fillRect(0, offset, 8, 1);
  }
  const cloth = context.createPattern(weave, "repeat");
  const folds = context.createLinearGradient(0, 0, width, 0);
  for (let index = 0; index <= 12; index++) {
    folds.addColorStop(index / 12, index % 2 ? "#140c28aa" : "#e5cbff36");
  }
  const seam = Array.from({length: 64}, (_, index) => ({
    x: width * 0.51 + Math.sin(index * 0.27) * width * 0.055
      + Math.sin(index * 2.91) * 11 + Math.cos(index * 1.97) * 5,
    y: index * height / 63,
  }));
  const started = performance.now();
  const duration = 870;

  function piece(side, progress, fall) {
    const edge = side < 0 ? 0 : width;
    const pivot = side < 0 ? width * 0.19 : width * 0.81;
    const points = seam.map((point, index) => {
      const spread = Math.max(0, progress - index / 63);
      return {x: point.x + side * spread * width * 0.16, y: point.y};
    });
    context.save();
    context.translate(side * width * fall * 0.52 + pivot, height * fall * fall * 0.42);
    context.rotate(side * fall * 0.37);
    context.translate(-pivot, 0);
    context.beginPath();
    context.moveTo(edge, 0);
    for (const point of points) context.lineTo(point.x, point.y);
    context.lineTo(edge, height);
    context.closePath();
    context.fillStyle = cloth;
    context.fill();
    context.fillStyle = folds;
    context.fill();
    context.beginPath();
    context.strokeStyle = "#c7acc8bf";
    context.lineWidth = 1.3;
    for (let i = 1; i < points.length && i / 63 < progress; i++) {
      const point = points[i];
      const previous = points[i - 1];
      context.moveTo(previous.x, previous.y);
      context.lineTo(point.x, point.y);
      context.lineTo(point.x - side * (3 + i % 7), point.y + i % 4);
    }
    context.stroke();
    context.restore();
  }

  function frame(now) {
    if (!canvas.isConnected) return;
    const progress = Math.min(1, (now - started) / duration);
    context.clearRect(0, 0, width, height);
    const tear = Math.min(1, progress / 0.58);
    const fall = Math.max(0, (progress - 0.48) / 0.52);
    piece(-1, tear, fall);
    piece(1, tear, fall);
    if (progress < 1) requestAnimationFrame(frame);
    else location.assign(destination);
  }
  requestAnimationFrame(frame);
});
