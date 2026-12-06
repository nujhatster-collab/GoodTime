const schedule = document.querySelector("#schedule");
const modal = document.querySelector("#taskModal");
const taskForm = document.querySelector("#taskForm");
const completedCount = document.querySelector("#completedCount");
const toast = document.querySelector("#toast");
let toastTimer;
let editingCard = null;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  taskForm.reset();
  document.querySelector("#taskTime").value = "16:30";
  editingCard = null;
  document.querySelector("#deleteTask").hidden = true;
  document.querySelector(".submit-button").textContent = "Add task";
}

document.querySelector("#openTaskModal").addEventListener("click", () => {
  editingCard = null;
  document.querySelector("#deleteTask").hidden = true;
  document.querySelector(".submit-button").textContent = "Add task";
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  setTimeout(() => document.querySelector("#taskName").focus(), 100);
});
document.querySelector("#closeTaskModal").addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModal();
});

schedule.addEventListener("click", (event) => {
  const card = event.target.closest(".task-card");
  if (!card) return;
  card.classList.toggle("completed");
  const name = card.querySelector("strong").textContent;
  completedCount.textContent = document.querySelectorAll(".task-card.completed").length;
  showToast(card.classList.contains("completed") ? `Completed: ${name}` : `Reopened: ${name}`);
});

schedule.addEventListener("dblclick", (event) => {
  const card = event.target.closest(".task-card");
  if (!card) return;
  editingCard = card;
  const row = card.closest(".time-row");
  const timeText = row.querySelector("time").textContent.trim();
  const match = timeText.match(/(\d+):(\d+)\s*(AM|PM)/);
  if (match) {
    let hour = Number(match[1]) % 12;
    if (match[3] === "PM") hour += 12;
    document.querySelector("#taskTime").value =
      `${String(hour).padStart(2, "0")}:${String(match[2]).padStart(2, "0")}`;
  }
  document.querySelector("#taskName").value = card.querySelector("strong").textContent;
  document.querySelector("#taskDuration").value = card.querySelector(".task-duration").textContent;
  if (card.classList.contains("meeting")) document.querySelector("#taskCategory").value = "meeting";
  else if (card.classList.contains("break")) document.querySelector("#taskCategory").value = "break";
  else if (card.classList.contains("social")) document.querySelector("#taskCategory").value = "social";
  else document.querySelector("#taskCategory").value = "work";
  document.querySelector("#deleteTask").hidden = false;
  document.querySelector(".submit-button").textContent = "Save changes";
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.querySelector("#taskName").value.trim();
  const time = document.querySelector("#taskTime").value;
  const category = document.querySelector("#taskCategory").value;
  const duration = document.querySelector("#taskDuration").value;
  if (!name) return;

  const [hourValue, minuteValue] = time.split(":").map(Number);
  const period = hourValue >= 12 ? "PM" : "AM";
  const displayHour = hourValue % 12 || 12;
  const categoryLabel = category === "break" ? "Personal" : category[0].toUpperCase() + category.slice(1);

  if (editingCard) {
    editingCard.className = `task-card ${category}`;
    editingCard.querySelector("strong").textContent = name;
    editingCard.querySelector("small").innerHTML = `<i class="dot ${category}-dot"></i>${categoryLabel} · ${displayHour}:${String(minuteValue).padStart(2, "0")} ${period}`;
    editingCard.querySelector(".task-duration").textContent = duration;
    editingCard.closest(".time-row").querySelector("time").innerHTML =
      `${displayHour}:${String(minuteValue).padStart(2, "0")} <span>${period}</span>`;
    closeModal();
    showToast(`Updated: ${name}`);
    return;
  }

  const row = document.createElement("article");
  row.className = "time-row";
  row.innerHTML = `
    <time>${displayHour}:${String(minuteValue).padStart(2, "0")} <span>${period}</span></time>
    <button class="task-card ${category}">
      <span class="task-status"></span>
      <span class="task-copy"><strong></strong><small><i class="dot ${category}-dot"></i>${categoryLabel} · ${displayHour}:${String(minuteValue).padStart(2, "0")} ${period}</small></span>
      <span class="task-duration">${duration}</span>
    </button>`;
  row.querySelector("strong").textContent = name;

  const minutes = hourValue * 60 + minuteValue;
  const nextRow = [...schedule.children].find((item) => {
    const match = item.querySelector("time").textContent.trim().match(/(\d+):(\d+)\s*(AM|PM)/);
    if (!match) return false;
    let existingHour = Number(match[1]) % 12;
    if (match[3] === "PM") existingHour += 12;
    return existingHour * 60 + Number(match[2]) > minutes;
  });
  schedule.insertBefore(row, nextRow || null);
  closeModal();
  showToast(`Added: ${name}`);
});

document.querySelectorAll(".idea-card").forEach((idea) => {
  idea.addEventListener("click", () => {
    const name = idea.dataset.idea;
    openActivityGuide(name);
  });
});

const guideModal = document.querySelector("#guideModal");
let guidedActivity = "";

function openActivityGuide(name) {
  guidedActivity = name;
  document.querySelector("#guideTitle").textContent = name;
  const recipeDetails = document.querySelector("#recipeDetails");
  recipeDetails.hidden = true;
  recipeDetails.innerHTML = "";
  const normalized = name.toLowerCase();
  let steps;
  if (normalized.includes("snack") || normalized.includes("recipe")) {
    steps = ["Wash your hands and clear a small prep area.", "Gather the ingredients below.", "Mix and assemble the snack.", "Serve and enjoy it slowly."];
    recipeDetails.hidden = false;
    recipeDetails.innerHTML = `
      <div><strong>Ingredients</strong><ul><li>1 apple or banana</li><li>2 tbsp peanut butter</li><li>1 tbsp oats</li><li>Cinnamon, optional</li></ul></div>
      <div><strong>How to make it</strong><p>Slice the fruit, spread with peanut butter, sprinkle with oats and cinnamon, then serve immediately.</p></div>`;
  } else if (normalized.includes("scenic") || normalized.includes("view nearby")) {
    steps = ["Choose a safe scenic spot within walking distance or a short drive.", "Check the weather and the best time for light.", "Bring water and leave enough time to enjoy the view.", "Take a quiet moment, capture a photo if you want, and reset."];
  } else if (normalized.includes("walk") || normalized.includes("stretch")) {
    steps = ["Put on comfortable shoes or clear a little space.", "Choose a 5–10 minute route or stretch area.", "Move at an easy pace and notice how you feel.", "Drink water and return to your next task refreshed."];
  } else if (normalized.includes("friend") || normalized.includes("song")) {
    steps = ["Pick a person or moment you want to connect with.", "Send a message or start the call with no pressure.", "Be present and enjoy the conversation or music.", "Save the good feeling and return to your day."];
  } else if (normalized.includes("read")) {
    steps = ["Choose the book or article you want to enjoy.", "Put distractions away and set a 15-minute timer.", "Read one chapter or a few comfortable pages.", "Stop, stretch, and note the idea you enjoyed."];
  } else if (normalized.includes("snack")) {
    steps = ["Choose one simple snack you would enjoy.", "Gather the ingredients and set out a clean plate.", "Prepare it slowly, without multitasking.", "Sit down and enjoy it for a few quiet minutes."];
  } else if (normalized.includes("desk") || normalized.includes("tidy") || normalized.includes("plant")) {
    steps = ["Choose one small area to reset.", "Gather a trash bag or only the supplies you need.", "Spend 10–15 minutes clearing and tidying.", "Stop when the area feels noticeably calmer."];
  } else {
    steps = ["Choose a 30-minute free-time window.", "Gather what you need before you begin.", "Set a timer and give the activity your attention.", "Finish at a comfortable stopping point."];
  }
  document.querySelector("#guideSteps").innerHTML =
    steps.map((step) => `<li>${step}</li>`).join("");
  guideModal.classList.add("open");
  guideModal.setAttribute("aria-hidden", "false");
}

function closeActivityGuide() {
  guideModal.classList.remove("open");
  guideModal.setAttribute("aria-hidden", "true");
}

document.querySelector("#closeGuideModal").addEventListener("click", closeActivityGuide);
guideModal.addEventListener("click", (event) => {
  if (event.target === guideModal) closeActivityGuide();
});
document.querySelector("#scheduleGuide").addEventListener("click", () => {
  const name = guidedActivity;
  const social = /friend|song|call/i.test(name);
  const category = social ? "social" : "break";
  const dotClass = social ? "social-dot" : "break-dot";
  const label = social ? "Social" : "Personal";
  const row = document.createElement("article");
  row.className = "time-row";
  row.innerHTML = `
    <time>4:30 <span>PM</span></time>
    <button class="task-card ${category}">
      <span class="task-status"></span>
      <span class="task-copy"><strong></strong><small><i class="dot ${dotClass}"></i>${label} · 4:30 – 5:00 PM</small></span>
      <span class="task-duration">30m</span>
    </button>`;
  row.querySelector("strong").textContent = name;
  schedule.appendChild(row);
  const sourceIdea = [...document.querySelectorAll(".idea-card")]
    .find((idea) => idea.dataset.idea === name);
  if (sourceIdea) {
    sourceIdea.style.opacity = ".45";
    sourceIdea.disabled = true;
  }
  closeActivityGuide();
  showToast(`Scheduled: ${name}`);
});

const resetModal = document.querySelector("#resetModal");
function closeResetModal() {
  resetModal.classList.remove("open");
  resetModal.setAttribute("aria-hidden", "true");
}
document.querySelector("#resetNav").addEventListener("click", () => {
  resetModal.classList.add("open");
  resetModal.setAttribute("aria-hidden", "false");
});
document.querySelector("#closeResetModal").addEventListener("click", closeResetModal);
resetModal.addEventListener("click", (event) => {
  if (event.target === resetModal) closeResetModal();
});
document.querySelectorAll(".reset-option").forEach((option) => {
  option.addEventListener("click", () => {
    closeResetModal();
    openActivityGuide(option.dataset.reset);
  });
});

const refreshPool = [
  ["Water the plants", "Give your space a little care", "tidy", "⌂"],
  ["Call a friend", "Make space for connection", "social", "◎"],
  ["Stretch for five minutes", "Reset your shoulders and breath", "walk", "↗"],
  ["Make a 5-minute fruit snack", "Enjoy a simple fresh recipe", "read", "◒"],
  ["Organize your desk", "Create a calmer place to work", "tidy", "⌂"],
  ["Listen to one good song", "Take a quick music break", "social", "♪"]
];
let refreshIndex = 0;
document.querySelector("#refreshIdeas").addEventListener("click", () => {
  const ideas = [...document.querySelectorAll(".idea-card")];
  refreshIndex = (refreshIndex + 3) % refreshPool.length;
  ideas.forEach((idea, index) => {
    const item = refreshPool[(refreshIndex + index) % refreshPool.length];
    idea.dataset.idea = item[0];
    idea.querySelector(".idea-icon").className = `idea-icon ${item[2]}`;
    idea.querySelector(".idea-icon").textContent = item[3];
    idea.querySelector(".idea-copy strong").textContent = item[0];
    idea.querySelector(".idea-copy span").textContent = item[1];
    idea.disabled = false;
    idea.style.opacity = "1";
  });
  showToast("Fresh reset ideas generated");
});
const customizeModal = document.querySelector("#customizeModal");
function openCustomize() {
  customizeModal.classList.add("open");
  customizeModal.setAttribute("aria-hidden", "false");
}
function closeCustomize() {
  customizeModal.classList.remove("open");
  customizeModal.setAttribute("aria-hidden", "true");
}
document.querySelector("#themeButton").addEventListener("click", openCustomize);
document.querySelector("#companionButton").addEventListener("click", openCustomize);
document.querySelector("#closeCustomizeModal").addEventListener("click", closeCustomize);
customizeModal.addEventListener("click", (event) => {
  if (event.target === customizeModal) closeCustomize();
});
document.querySelectorAll(".theme-option").forEach((button) => {
  button.addEventListener("click", () => {
    document.body.classList.remove("dark", "sage");
    if (button.dataset.theme !== "light") document.body.classList.add(button.dataset.theme);
    showToast(`${button.textContent} theme selected`);
  });
});
document.querySelectorAll(".companion-option").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".companion-option").forEach((option) => option.classList.remove("selected"));
    button.classList.add("selected");
    document.querySelector("#companionName").textContent = button.dataset.name;
    document.querySelector("#companionFace").textContent = button.dataset.face;
    showToast(`${button.dataset.name} is now your companion`);
  });
});
document.querySelector("#deleteTask").addEventListener("click", () => {
  if (!editingCard) return;
  const name = editingCard.querySelector("strong").textContent;
  editingCard.closest(".time-row").remove();
  completedCount.textContent = document.querySelectorAll(".task-card.completed").length;
  closeModal();
  showToast(`Deleted: ${name}`);
});
document.querySelectorAll(".sidebar-bottom .nav-item").forEach((button) => {
  button.addEventListener("click", openCustomize);
});
document.querySelectorAll(".nav-item[data-view]").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item[data-view]").forEach((nav) => nav.classList.remove("active"));
    item.classList.add("active");
    const todayView = document.querySelector("#todayView");
    const calendarView = document.querySelector("#calendarView");
    if (item.dataset.view === "calendar") {
      todayView.hidden = true;
      calendarView.hidden = false;
    } else {
      todayView.hidden = false;
      calendarView.hidden = true;
      if (item.dataset.view === "ideas") {
        document.querySelector(".ideas-section").scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  });
});

let xp = 1240;
let breakTimer;

schedule.addEventListener("click", (event) => {
  const card = event.target.closest(".task-card");
  if (!card) return;
  if (card.classList.contains("completed")) xp += 20;
  else xp = Math.max(0, xp - 20);
  document.querySelector("#xpCount").textContent = `${xp.toLocaleString()} XP`;
  const levelProgress = xp % 1500;
  document.querySelector("#xpProgress").style.width = `${Math.min(100, levelProgress / 1500 * 100)}%`;
  document.querySelector("#xpRemaining").textContent = `${1500 - levelProgress} XP to Level 4`;
});

document.querySelector("#notificationButton").addEventListener("click", async () => {
  if (!("Notification" in window)) {
    showToast("Screen-break reminders are enabled for this session");
  } else if (Notification.permission === "default") {
    await Notification.requestPermission();
  }
  clearInterval(breakTimer);
  breakTimer = setInterval(() => {
    showToast("Pip says: Time for a screen break!");
    if (Notification.permission === "granted") {
      new Notification("GoodTime", { body: "Pip says: Stand up, stretch, and take a quick break." });
    }
  }, 45 * 60 * 1000);
  showToast("Pip's 45-minute break reminders are on");
});

const calendarGrid = document.querySelector("#calendarGrid");
const selectedDate = document.querySelector("#selectedDate");
const dayEvents = document.querySelector("#dayEvents");
const loadBar = document.querySelector("#loadBar");
const loadLabel = document.querySelector("#loadLabel");
const busyDays = new Set([3, 5, 9, 12, 16, 18, 23, 27, 29]);
const freeDays = new Set([1, 7, 14, 21, 24, 25, 30]);
let customCalendarEvents = [];
try {
  customCalendarEvents = JSON.parse(localStorage.getItem("goodtime-calendar-events") || "[]");
} catch {
  customCalendarEvents = [];
}

function renderCalendar(year = 2026, month = 10) {
  calendarGrid.innerHTML = "";
  const firstDay = new Date(year, month, 1);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const previousMonthDays = new Date(year, month, 0).getDate();

  for (let i = 0; i < 42; i++) {
    let day;
    let muted = false;
    if (i < mondayOffset) {
      day = previousMonthDays - mondayOffset + i + 1;
      muted = true;
    } else if (i >= mondayOffset + daysInMonth) {
      day = i - mondayOffset - daysInMonth + 1;
      muted = true;
    } else {
      day = i - mondayOffset + 1;
    }

    const button = document.createElement("button");
    button.className = "calendar-day";
    button.textContent = day;
    if (muted) button.classList.add("muted");
    const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const hasCustomEvent = !muted && customCalendarEvents.some((event) => event.date === dateKey);
    if (!muted && (busyDays.has(day) || hasCustomEvent)) button.classList.add("busy");
    if (!muted && freeDays.has(day)) button.classList.add("free");
    if (!muted && year === 2026 && month === 10 && day === 29) button.classList.add("selected");
    button.addEventListener("click", () => selectCalendarDay(button, day, muted, year, month));
    calendarGrid.appendChild(button);
  }
}

function selectCalendarDay(button, day, muted, year, month) {
  if (muted) return;
  calendarGrid.querySelectorAll(".calendar-day").forEach((item) => item.classList.remove("selected"));
  button.classList.add("selected");
  selectedDate.textContent = `${new Date(year, month, 1).toLocaleString("en", { month: "long" })} ${day}, ${year}`;
  const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const customEvents = customCalendarEvents.filter((event) => event.date === dateKey);
  const busy = busyDays.has(day) || customEvents.length > 0;
  const free = freeDays.has(day);
  loadLabel.textContent = busy ? "Busy" : free ? "Free" : "Balanced";
  loadBar.style.width = busy ? "88%" : free ? "24%" : "62%";
  if (customEvents.length) {
    dayEvents.innerHTML = customEvents.map((event) => {
      const [hour, minute] = event.time.split(":").map(Number);
      const period = hour >= 12 ? "PM" : "AM";
      const displayHour = hour % 12 || 12;
      return `<div><span class="event-dot ${event.category}-dot"></span><p><strong>${event.name}</strong><small>${displayHour}:${String(minute).padStart(2, "0")} ${period}</small></p></div>`;
    }).join("");
  } else {
    dayEvents.innerHTML = busy
      ? '<div><span class="event-dot work-dot"></span><p><strong>Deep work</strong><small>8:00 – 10:00 AM</small></p></div><div><span class="event-dot meeting-dot"></span><p><strong>Team standup</strong><small>10:30 – 11:00 AM</small></p></div><div><span class="event-dot break-dot"></span><p><strong>Evening reset</strong><small>5:30 – 6:00 PM</small></p></div>'
      : free
        ? '<div><span class="event-dot break-dot"></span><p><strong>Open free time</strong><small>All day</small></p></div>'
        : '<div><span class="event-dot meeting-dot"></span><p><strong>Planning session</strong><small>2:00 – 3:00 PM</small></p></div>';
  }
}

renderCalendar();

let calendarYear = 2026;
let calendarMonth = 10;
document.querySelector("#previousMonth").addEventListener("click", () => {
  calendarMonth--;
  if (calendarMonth < 0) {
    calendarMonth = 11;
    calendarYear--;
  }
  document.querySelector("#calendarMonthLabel").textContent =
    `${new Date(calendarYear, calendarMonth, 1).toLocaleString("en", { month: "long" }).toUpperCase()} ${calendarYear}`;
  renderCalendar(calendarYear, calendarMonth);
});
document.querySelector("#nextMonth").addEventListener("click", () => {
  calendarMonth++;
  if (calendarMonth > 11) {
    calendarMonth = 0;
    calendarYear++;
  }
  document.querySelector("#calendarMonthLabel").textContent =
    `${new Date(calendarYear, calendarMonth, 1).toLocaleString("en", { month: "long" }).toUpperCase()} ${calendarYear}`;
  renderCalendar(calendarYear, calendarMonth);
});

const calendarEventModal = document.querySelector("#calendarEventModal");
const calendarEventForm = document.querySelector("#calendarEventForm");

function closeCalendarEventModal() {
  calendarEventModal.classList.remove("open");
  calendarEventModal.setAttribute("aria-hidden", "true");
  calendarEventForm.reset();
  document.querySelector("#calendarEventDate").value = "2026-11-29";
  document.querySelector("#calendarEventTime").value = "16:30";
}

document.querySelector("#calendarAddEvent").addEventListener("click", () => {
  calendarEventModal.classList.add("open");
  calendarEventModal.setAttribute("aria-hidden", "false");
  setTimeout(() => document.querySelector("#calendarEventName").focus(), 100);
});
document.querySelector("#closeCalendarEventModal").addEventListener("click", closeCalendarEventModal);
calendarEventModal.addEventListener("click", (event) => {
  if (event.target === calendarEventModal) closeCalendarEventModal();
});

calendarEventForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.querySelector("#calendarEventName").value.trim();
  const date = document.querySelector("#calendarEventDate").value;
  const time = document.querySelector("#calendarEventTime").value;
  const category = document.querySelector("#calendarEventCategory").value;
  if (!name || !date || !time) return;

  customCalendarEvents.push({ name, date, time, category });
  localStorage.setItem("goodtime-calendar-events", JSON.stringify(customCalendarEvents));
  const eventDate = new Date(`${date}T12:00:00`);
  calendarYear = eventDate.getFullYear();
  calendarMonth = eventDate.getMonth();
  document.querySelector("#calendarMonthLabel").textContent =
    `${eventDate.toLocaleString("en", { month: "long" }).toUpperCase()} ${calendarYear}`;
  renderCalendar(calendarYear, calendarMonth);

  selectedDate.textContent = eventDate.toLocaleString("en", {
    month: "long",
    day: "numeric",
    year: "numeric"
  });
  loadLabel.textContent = "Scheduled";
  loadBar.style.width = "72%";
  const [hour, minute] = time.split(":").map(Number);
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  const dotClass = `${category}-dot`;
  dayEvents.insertAdjacentHTML("beforeend",
    `<div><span class="event-dot ${dotClass}"></span><p><strong>${name}</strong><small>${displayHour}:${String(minute).padStart(2, "0")} ${period}</small></p></div>`);

  closeCalendarEventModal();
  showToast(`Added to calendar: ${name}`);
});
