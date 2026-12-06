const tripForm = document.querySelector("#trip-form");
const destinationInput = document.querySelector("#destination");
const dateInput = document.querySelector("#start-date");
const durationInput = document.querySelector("#duration");
const itinerary = document.querySelector("#itinerary");
const itineraryTitle = document.querySelector("#itinerary-title");
const itineraryMeta = document.querySelector("#itinerary-meta");
const dayList = document.querySelector("#day-list");
const ideaList = document.querySelector("#idea-list");
const customIdeaForm = document.querySelector("#custom-idea-form");
const customIdeaInput = document.querySelector("#custom-idea");
const saveButton = document.querySelector("#save-trip");

const ideas = [
  { icon: "☕", name: "Find a lovely local café", time: "09:00" },
  { icon: "⌖", name: "Wander a neighborhood", time: "10:30" },
  { icon: "♧", name: "Visit a garden or park", time: "12:00" },
  { icon: "✳", name: "Explore a local market", time: "14:00" },
  { icon: "▧", name: "See a museum or gallery", time: "15:30" },
  { icon: "☼", name: "Catch the golden hour", time: "18:00" },
  { icon: "♡", name: "Try a local favorite for dinner", time: "19:30" },
];

const trip = { destination: "", startDate: "", days: [], activeDay: 0 };

function formatDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function renderIdeas() {
  ideaList.replaceChildren();
  ideas.forEach((idea) => {
    const button = document.createElement("button");
    button.className = "idea-button";
    button.type = "button";
    button.innerHTML = `<span aria-hidden="true">${idea.icon}</span><span>${idea.name}</span><span aria-hidden="true">+</span>`;
    button.addEventListener("click", () => addActivity(idea.name, idea.icon, idea.time));
    ideaList.append(button);
  });
}

function renderDays() {
  dayList.replaceChildren();
  trip.days.forEach((day, index) => {
    const card = document.createElement("section");
    card.className = `day-card${index === trip.activeDay ? " is-active" : ""}`;

    const heading = document.createElement("button");
    heading.className = "day-heading";
    heading.type = "button";
    heading.setAttribute("aria-pressed", String(index === trip.activeDay));
    heading.innerHTML = `<span><strong>Day ${index + 1}</strong><small>${formatDate(day.date)}</small></span><span class="day-toggle" aria-hidden="true">${index === trip.activeDay ? "✳" : "+"}</span>`;
    heading.addEventListener("click", () => {
      trip.activeDay = index;
      renderDays();
    });

    const activityList = document.createElement("div");
    activityList.className = "activity-list";
    if (day.activities.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-day";
      empty.textContent = "A blank page. Add a little something from the ideas list.";
      activityList.append(empty);
    }

    day.activities.forEach((activity, activityIndex) => {
      const row = document.createElement("div");
      row.className = "activity-row";
      const time = document.createElement("span");
      time.className = "activity-time";
      time.textContent = activity.time;
      const icon = document.createElement("span");
      icon.className = "activity-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = activity.icon;
      const name = document.createElement("span");
      name.className = "activity-name";
      name.textContent = activity.name;
      const remove = document.createElement("button");
      remove.className = "remove-activity";
      remove.type = "button";
      remove.setAttribute("aria-label", `Remove ${activity.name}`);
      remove.textContent = "×";
      remove.addEventListener("click", () => {
        day.activities.splice(activityIndex, 1);
        renderDays();
      });
      row.append(time, icon, name, remove);
      activityList.append(row);
    });

    card.append(heading, activityList);
    dayList.append(card);
  });
}

function addActivity(name, icon, time) {
  if (!trip.days.length) return;
  const activities = trip.days[trip.activeDay].activities;
  const nextTime = time || `${String(9 + activities.length).padStart(2, "0")}:00`;
  activities.push({ name, icon, time: nextTime });
  renderDays();
}

function resetSavedState() {
  saveButton.classList.remove("is-saved");
  saveButton.innerHTML = '<span aria-hidden="true">♡</span> Save this trip';
}

tripForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const destination = destinationInput.value.trim();
  if (!destination) {
    destinationInput.focus();
    return;
  }

  const today = new Date();
  const startDate = dateInput.value || [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
  const dayCount = Number(durationInput.value);
  trip.destination = destination;
  trip.startDate = startDate;
  trip.activeDay = 0;
  trip.days = Array.from({ length: dayCount }, (_, index) => {
    const [year, month, day] = startDate.split("-").map(Number);
    const date = new Date(year, month - 1, day + index);
    const localDate = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
    return { date: localDate, activities: [] };
  });

  itineraryTitle.textContent = destination;
  const leavingDate = formatDate(startDate);
  itineraryMeta.textContent = `${leavingDate} · ${dayCount} ${dayCount === 1 ? "day" : "days"} · your pace, your way`;
  renderIdeas();
  renderDays();
  resetSavedState();
  itinerary.hidden = false;
  itinerary.scrollIntoView({ behavior: "smooth", block: "start" });
});

customIdeaForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = customIdeaInput.value.trim();
  if (!name) return;
  addActivity(name, "✳");
  customIdeaInput.value = "";
  customIdeaInput.focus();
});

saveButton.addEventListener("click", () => {
  try {
    localStorage.setItem("roamly-saved-trip", JSON.stringify(trip));
    saveButton.classList.add("is-saved");
    saveButton.innerHTML = '<span aria-hidden="true">♥</span> Trip saved';
  } catch (error) {
    alert("This trip could not be saved in this browser. Please check your browser storage settings and try again.");
  }
});

document.querySelectorAll(".destination-card").forEach((card) => {
  card.addEventListener("click", () => {
    destinationInput.value = card.dataset.destination;
    document.querySelector("#planner").scrollIntoView({ behavior: "smooth" });
    destinationInput.focus({ preventScroll: true });
  });
});

const today = new Date();
dateInput.min = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0"),
].join("-");
