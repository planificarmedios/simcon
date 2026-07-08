/* ══════════════════════════════════════════════════════════
   SIMCON — Sistema de calendario de turnos
   ══════════════════════════════════════════════════════════ */

let currentYear, currentMonth;
let selectedDate = null;
let selectedSlot = null;

const MONTHS_ES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
const DAYS_ES = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
];
const MORNING = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30"];
const AFTERNOON = [
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
];

/* ── Hash determinista para simular disponibilidad ───────── */
function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function getSlotsForDate(dateStr) {
  const h = hash(dateStr);
  if (h % 4 === 0) return null; // ~25% días sin disponibilidad
  const morning = MORNING.filter((_, i) => hash(dateStr + "m" + i) % 3 !== 0);
  const afternoon = AFTERNOON.filter(
    (_, i) => hash(dateStr + "t" + i) % 3 !== 0,
  );
  if (!morning.length && !afternoon.length) return null;
  return { morning, afternoon };
}

function toDateStr(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/* ── Render del calendario ───────────────────────────────── */
function renderCalendar() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  document.getElementById("calTitle").textContent =
    `${MONTHS_ES[currentMonth]} ${currentYear}`;

  const prevBtn = document.getElementById("prevMonth");
  const nowM = new Date();
  prevBtn.disabled =
    currentYear === nowM.getFullYear() && currentMonth === nowM.getMonth();
  prevBtn.style.opacity = prevBtn.disabled ? ".3" : "1";

  let html = "";
  for (let i = 0; i < firstDay; i++)
    html += '<button class="cal-day empty" tabindex="-1"></button>';

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(currentYear, currentMonth, d);
    date.setHours(0, 0, 0, 0);
    const dateStr = toDateStr(currentYear, currentMonth, d);
    const dow = date.getDay();
    const isPast = date < today;
    const isToday = date.getTime() === today.getTime();
    const isWknd = dow === 0 || dow === 6;
    const slots = !isPast && !isWknd ? getSlotsForDate(dateStr) : null;
    const isSel = dateStr === selectedDate;

    let cls = "cal-day";
    if (isPast || isWknd) cls += " past";
    else if (slots) cls += " available";
    if (isToday) cls += " today";
    if (isSel) cls += " selected";

    const dot = slots ? '<span class="dot"></span>' : "";
    const click = slots ? `onclick="selectDay('${dateStr}')"` : "";
    html += `<button class="${cls}" ${click} aria-label="${d} de ${MONTHS_ES[currentMonth]}">${d}${dot}</button>`;
  }

  document.getElementById("calDays").innerHTML = html;
}

/* ── Cambio de mes ───────────────────────────────────────── */
function changeMonth(dir) {
  currentMonth += dir;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }
  selectedDate = null;
  selectedSlot = null;
  renderCalendar();
  resetPanel();
}

function resetPanel() {
  document.getElementById("rightPanel").innerHTML = `
    <div class="panel-placeholder">
      <div class="panel-placeholder__icon">📅</div>
      <p>Seleccioná un día disponible<br/>para ver los horarios</p>
    </div>`;
}

/* ── Selección de día ────────────────────────────────────── */
function selectDay(dateStr) {
  selectedDate = dateStr;
  selectedSlot = null;
  renderCalendar();
  renderSlotPanel(dateStr);
}

/* ── Panel de horarios ───────────────────────────────────── */
function renderSlotPanel(dateStr) {
  const slots = getSlotsForDate(dateStr);
  if (!slots) return;

  const [y, m, d] = dateStr.split("-").map(Number);
  const dow = new Date(y, m - 1, d).getDay();
  const label = `${cap(DAYS_ES[dow])} ${d} de ${MONTHS_ES[m - 1]}`;

  const btnRow = (list) =>
    list
      .map(
        (s) =>
          `<button class="slot-btn" onclick="selectSlot(this,'${s}')">${s} hs</button>`,
      )
      .join("");

  document.getElementById("rightPanel").innerHTML = `
    <div class="slot-panel">
      <div class="slot-panel__header">
        <div class="slot-panel__date">📅 ${label}</div>
        <div class="slot-panel__sub">Seleccioná un horario disponible</div>
      </div>
      <div class="slot-panel__body">
        ${slots.morning.length ? `<div class="slot-section-title">Mañana</div><div class="slot-grid">${btnRow(slots.morning)}</div>` : ""}
        ${slots.afternoon.length ? `<div class="slot-section-title">Tarde</div><div class="slot-grid">${btnRow(slots.afternoon)}</div>` : ""}
      </div>
    </div>
    <div class="mini-form" id="miniForm" style="display:none">
      <div class="mini-form__title">Turno: <em id="miniFormLabel"></em></div>
      <div class="form-row">
        <div class="form-group">
          <label>Nombre *</label>
          <input type="text" id="bkNombre" placeholder="Tu nombre" />
        </div>
        <div class="form-group">
          <label>Apellido *</label>
          <input type="text" id="bkApellido" placeholder="Tu apellido" />
        </div>
      </div>
      <div class="form-group">
        <label>Email *</label>
        <input type="email" id="bkEmail" placeholder="tu@email.com" />
      </div>
      <div class="form-group">
        <label>Teléfono / WhatsApp *</label>
        <input type="tel" id="bkTel" placeholder="+54 9 ..." />
      </div>
      <div class="form-group">
        <label>Tipo de consulta *</label>
        <select id="bkTipo">
          <option value="" disabled selected>Seleccioná...</option>
          <option>Particular (ansiedad al volante)</option>
          <option>Particular (aprendizaje de manejo)</option>
          <option>Empresa / Flota</option>
          <option>Sindicato / Organización</option>
        </select>
      </div>
      <button class="btn--submit" onclick="submitBooking()">Confirmar turno →</button>
      <p class="form-note">Te confirmamos por WhatsApp en menos de 24 hs hábiles.</p>
      <div class="success-msg" id="successMsg">
        <span class="success-icon">✅</span>
        ¡Recibimos tu solicitud!<br/>
        <span style="font-weight:400;font-size:.88rem">Te contactaremos pronto para confirmar.</span>
      </div>
    </div>`;
}

/* ── Selección de horario ────────────────────────────────── */
function selectSlot(btn, slotTime) {
  selectedSlot = slotTime;
  document
    .querySelectorAll(".slot-btn")
    .forEach((b) => b.classList.remove("selected"));
  btn.classList.add("selected");

  const [y, m, d] = selectedDate.split("-").map(Number);
  const dow = new Date(y, m - 1, d).getDay();
  document.getElementById("miniFormLabel").textContent =
    `${cap(DAYS_ES[dow])} ${d}/${m} a las ${slotTime} hs`;

  const form = document.getElementById("miniForm");
  form.style.display = "block";
  form.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* ── Envío del formulario ────────────────────────────────── */
function submitBooking() {
  const get = (id) => document.getElementById(id)?.value.trim();
  if (
    !get("bkNombre") ||
    !get("bkApellido") ||
    !get("bkEmail") ||
    !get("bkTel") ||
    !get("bkTipo")
  ) {
    alert("Por favor completá todos los campos obligatorios.");
    return;
  }
  const form = document.getElementById("miniForm");
  Array.from(form.children).forEach((el) => {
    if (el.id !== "successMsg") el.style.display = "none";
  });
  document.getElementById("successMsg").style.display = "block";

  // TODO: integrar con Formspree / EmailJS
  // fetch('https://formspree.io/f/TU_ID', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({
  //     nombre: get('bkNombre'), apellido: get('bkApellido'),
  //     email: get('bkEmail'), telefono: get('bkTel'),
  //     tipo: get('bkTipo'), fecha: selectedDate, horario: selectedSlot
  //   })
  // });
}

/* ── Helpers ─────────────────────────────────────────────── */
function cap(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/* ── Inicialización ──────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {
  const now = new Date();
  currentYear = now.getFullYear();
  currentMonth = now.getMonth();
  renderCalendar();
  resetPanel();
});
