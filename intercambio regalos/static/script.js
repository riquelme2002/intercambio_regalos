const verBtn = document.getElementById("verBtn");
const loading = document.getElementById("loading");
const rascarMsg = document.getElementById("rascarMsg");
const container = document.getElementById("scratchContainer");
const textDiv = document.getElementById("hiddenText");

verBtn.addEventListener("click", async () => {
  const nombre = document.getElementById("nameInput").value.trim();
  if (!nombre) return alert("Por favor escribe tu nombre.");

  loading.style.display = "block";
  container.style.display = "none";
  rascarMsg.style.display = "none";

  setTimeout(async () => {
    const res = await fetch("/revelar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre })
    });
    const data = await res.json();
    loading.style.display = "none";

    if (data.error) {
      alert(data.error);
      return;
    }

    textDiv.textContent = `🎁 ${data.destino} 🎁`;
    rascarMsg.style.display = "block";
    container.style.display = "flex";
    iniciarRaspado();
  }, 5000);
});

function iniciarRaspado() {
  const canvas = document.getElementById("scratchCanvas");
  const ctx = canvas.getContext("2d");
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;

  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, "#000");
  grad.addColorStop(0.5, "#111");
  grad.addColorStop(1, "#000");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 120; i++) {
    ctx.beginPath();
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.3})`;
    ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, Math.random() * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalCompositeOperation = "destination-out";
  let rascando = false;

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    if (e.touches) e = e.touches[0];
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function rascar(e) {
    if (!rascando) return;
    e.preventDefault();
    const pos = getPos(e);
    const size = 25;
    const grad = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, size);
    grad.addColorStop(0, "rgba(0,0,0,1)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  canvas.addEventListener("mousedown", () => (rascando = true));
  canvas.addEventListener("mouseup", () => (rascando = false));
  canvas.addEventListener("mouseleave", () => (rascando = false));
  canvas.addEventListener("mousemove", rascar);
  canvas.addEventListener("touchstart", () => (rascando = true));
  canvas.addEventListener("touchend", () => (rascando = false));
  canvas.addEventListener("touchcancel", () => (rascando = false));
  canvas.addEventListener("touchmove", rascar);
}
