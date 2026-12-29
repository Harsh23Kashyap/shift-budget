const $ = (id) => document.getElementById(id);
const names = {
  capacity_aware: "Capacity-aware exact",
  clip_after_planning: "Clip after planning",
  quota_greedy: "Quota + greedy",
};
const sessionValues = new Map();
const storage = {
  get(key) {
    if (sessionValues.has(key)) return sessionValues.get(key);
    try {
      return localStorage.getItem(key) || "";
    } catch {
      return "";
    }
  },
  set(key, value) {
    sessionValues.set(key, value);
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },
};
function available(ready) {
  document
    .querySelectorAll("#app button,#app select,#app input,#app textarea")
    .forEach((node) => (node.disabled = !ready));
}
let data,
  current,
  caseIndex = 0,
  calendar = 0,
  day = 0,
  state = 0,
  budget = 4,
  timer = null,
  saved = "";
function stop() {
  clearInterval(timer);
  timer = null;
  $("play").textContent = "Walk through four days";
  $("play").setAttribute("aria-pressed", "false");
  $("play").hidden = matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function actionOf(method) {
  return current.methods[method].policy.find(
    (x) => x[0] === day && x[1] === state && x[2] === budget,
  )[3];
}
function render() {
  if (!data) return;
  const focused = document.activeElement,
    dayFocus = focused?.dataset.day,
    machineFocus = focused?.dataset.machine;
  current = data.rows.find(
    (r) => r.case_id === data.cases[caseIndex].id && r.calendar === calendar,
  );
  $("days").innerHTML = current.capacity
    .map(
      (capacity, t) =>
        `<button type="button" class="day" data-day="${t}" aria-pressed="${day === t}"><span>Day ${t + 1}</span><span class="slots" aria-hidden="true">${capacity ? '<i class="slot"></i>'.repeat(capacity) : "×"}</span><strong>${capacity ? capacity + " slots" : "Closed"}</strong><small>Quota reference: ${current.quota[t]}</small></button>`,
    )
    .join("");
  $("days")
    .querySelectorAll("button")
    .forEach(
      (b) =>
        (b.onclick = () => {
          stop();
          day = +b.dataset.day;
          render();
        }),
    );
  document
    .querySelectorAll("#calendars button")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(+b.dataset.calendar === calendar)),
    );
  $("machines").innerHTML = ["A", "B", "C"]
    .map(
      (name, i) =>
        `<div class="machine"><span>Machine ${name}</span><button type="button" data-machine="${i}" aria-pressed="${Boolean((state >> i) & 1)}" aria-label="Machine ${name}, ${(state >> i) & 1 ? "good" : "degraded"}, toggle state">${(state >> i) & 1 ? "Good" : "Degraded"}</button></div>`,
    )
    .join("");
  $("machines")
    .querySelectorAll("button")
    .forEach(
      (b) =>
        (b.onclick = () => {
          stop();
          state ^= 1 << +b.dataset.machine;
          render();
        }),
    );
  $("budget").value = budget;
  $("budget-value").textContent = budget;
  $("state-label").textContent =
    current.case_id +
    " · Before day " +
    (day + 1) +
    " · " +
    budget +
    " activations left";
  $("actions").innerHTML = Object.entries(names)
    .map(([method, name]) => {
      const action = actionOf(method),
        machines = ["A", "B", "C"].filter((_, i) => (action >> i) & 1);
      return `<div class="policy"><span>${name}<small>${action.toString(2).padStart(3, "0")} action mask (CBA)</small></span><strong>${machines.length ? "Activate " + machines.join(", ") : "No activation"}</strong></div>`;
    })
    .join("");
  const cap = current.capacity[day];
  $("capacity-note").textContent =
    "Daily limit: " +
    cap +
    ". All three actions also respect the remaining total budget.";
  const occupancy = current.methods.capacity_aware.occupancy[day].states.find(
    (x) => x.state === state && x.budget === budget,
  );
  $("reachability").textContent = occupancy
    ? "This state has " +
      (100 * occupancy.probability).toFixed(3) +
      "% probability before this day under the exact policy from the recorded start."
    : "This test state is unreachable under the exact policy from the recorded start. Its table entry is still defined.";
  $("reward-chart").innerHTML = Object.entries(names)
    .map(([method, name]) => {
      const value = current.methods[method].expected_reward;
      return `<div class="bar-row"><div class="bar-label"><span>${name}</span><strong>${value.toFixed(6)}</strong></div><div class="bar"><span style="width:${(value / 12) * 100}%"></span></div></div>`;
    })
    .join("");
  $("reward-chart").setAttribute(
    "aria-label",
    "Expected total rewards from recorded start: " +
      Object.entries(names)
        .map(
          ([k, n]) => n + " " + current.methods[k].expected_reward.toFixed(6),
        )
        .join("; ") +
      ". Axis zero to 12 good-state steps.",
  );
  $("transitions").innerHTML = data.cases[caseIndex].passive
    .map(
      (q, i) =>
        `<tr><td>${["A", "B", "C"][i]}</td><td>${q[0] / 20}</td><td>${q[1] / 20}</td><td>1</td></tr>`,
    )
    .join("");
  $("export-status").textContent = "";
  if (dayFocus !== undefined)
    $("days")
      .querySelector(`[data-day="${dayFocus}"]`)
      ?.focus({ preventScroll: true });
  if (machineFocus !== undefined)
    $("machines")
      .querySelector(`[data-machine="${machineFocus}"]`)
      ?.focus({ preventScroll: true });
}
function reset() {
  if (!data) return;
  stop();
  day = 0;
  state = data.cases[caseIndex].initial;
  budget = 4;
  render();
}
async function load() {
  stop();
  data = null;
  current = null;
  available(false);
  $("loading").hidden = false;
  $("error").hidden = true;
  $("app").hidden = true;
  try {
    const response = await fetch("data.json");
    if (!response.ok) throw Error(response.status);
    const next = await response.json();
    if (
      !Array.isArray(next.cases) ||
      !Array.isArray(next.rows) ||
      next.cases.length !== 24 ||
      next.rows.length !== 72 ||
      !next.rows.every((r) =>
        Object.values(r.methods).every(
          (m) =>
            Number.isFinite(m.expected_reward) &&
            Array.isArray(m.policy) &&
            m.policy.length === 160 &&
            Array.isArray(m.occupancy),
        ),
      )
    )
      throw Error("Invalid evidence");
    data = next;
    $("case").innerHTML = data.cases
      .map((c, i) => `<option value="${i}">${c.id} · seed ${c.seed}</option>`)
      .join("");
    $("all-results").innerHTML = data.rows
      .map(
        (r) =>
          `<tr><td>${r.case_id}</td><td>${r.calendar + 1}</td>${Object.keys(
            names,
          )
            .map(
              (k) => "<td>" + r.methods[k].expected_reward.toFixed(6) + "</td>",
            )
            .join("")}</tr>`,
      )
      .join("");
    $("app").hidden = false;
    available(true);
    reset();
  } catch (error) {
    data = null;
    current = null;
    available(false);
    $("app").hidden = true;
    $("error-message").textContent =
      "Saved policy data could not load (" +
      error.message +
      "). The policy desk and export are unavailable; study notes remain readable.";
    $("error").hidden = false;
  } finally {
    $("loading").hidden = true;
  }
}
["Every day open", "Day 1 closed", "Day 2 closed"].forEach((name, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = name;
  b.dataset.calendar = i;
  b.onclick = () => {
    calendar = i;
    reset();
  };
  $("calendars").append(b);
});
$("case").onchange = () => {
  caseIndex = +$("case").value;
  reset();
};
$("budget").oninput = () => {
  stop();
  budget = +$("budget").value;
  render();
};
$("initial").onclick = reset;
$("next").onclick = () => {
  stop();
  day = (day + 1) % 4;
  render();
};
$("play").onclick = () => {
  if (!data) return;
  if (timer) {
    stop();
    return;
  }
  day = 0;
  render();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  $("play").textContent = "Stop walkthrough";
  $("play").setAttribute("aria-pressed", "true");
  timer = setInterval(() => {
    day++;
    render();
    if (day === 3) stop();
  }, 800);
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
new IntersectionObserver((e) => {
  if (!e[0].isIntersecting) stop();
}).observe($("desk"));
saved = storage.get("shift-budget-note");
$("note").value = saved;
$("note-form").onsubmit = (e) => {
  e.preventDefault();
  stop();
  saved = $("note").value;
  const ok = storage.set("shift-budget-note", saved);
  $("note-status").textContent = ok
    ? "Saved in this browser."
    : "Note kept in this tab. Export the receipt before closing or reloading; browser storage is unavailable.";
};
$("cancel").onclick = () => {
  stop();
  $("note").value = saved;
  $("note-status").textContent = "Unsaved changes discarded.";
};
$("export").onclick = () => {
  if (!data || !current) return;
  stop();
  const receipt = {
    schema: "shift-budget-v1",
    source:
      "https://storage.googleapis.com/gweb-research2023-media/pubtools/6926.pdf",
    scope: "Authored tiny maintenance model, not clinical or workplace advice",
    case: data.cases[caseIndex],
    calendar: current.capacity,
    inspection: {
      day: day + 1,
      state,
      budget,
      actions: Object.fromEntries(
        Object.keys(names).map((k) => [k, actionOf(k)]),
      ),
    },
    recorded_start_rewards: Object.fromEntries(
      Object.keys(names).map((k) => [k, current.methods[k].expected_reward]),
    ),
    saved_note: saved,
  };
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(receipt, null, 2) + "\n"], {
      type: "application/json",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download =
    "shift-budget-" + current.case_id + "-" + (calendar + 1) + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $("export-status").textContent =
    "Receipt download requested with the selected policy state and saved note.";
};
function preference(id, cls, key) {
  const enabled = storage.get(key) === "true";
  document.body.classList.toggle(cls, enabled);
  $(id).setAttribute("aria-pressed", String(enabled));
  $(id).onclick = () => {
    const value = document.body.classList.toggle(cls);
    storage.set(key, String(value));
    $(id).setAttribute("aria-pressed", String(value));
  };
}
preference("theme", "dark", "shift-budget-dark");
preference("font", "larger", "shift-budget-larger");
matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", stop);
$("retry").onclick = load;
load();
