/* ================= AUTH ================= */
if (!localStorage.getItem("userId")) {
  window.location.href = "/login.html";
}

function logout() {
  localStorage.clear();
  window.location.href = "/login.html";
}

/* ================= CALENDAR ================= */
const calendar = document.getElementById("calendar");
const monthYear = document.getElementById("monthYear");

const today = new Date();
const year = today.getFullYear();
const month = today.getMonth();

monthYear.innerText = today.toLocaleString("default", {
  month: "long",
  year: "numeric"
});

const firstDay = new Date(year, month, 1).getDay();
const daysInMonth = new Date(year, month + 1, 0).getDate();

/* Week headers */
["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].forEach(d => {
  const div = document.createElement("div");
  div.className = "day header";
  div.innerText = d;
  calendar.appendChild(div);
});

/* Empty cells */
for (let i = 0; i < firstDay; i++) {
  calendar.appendChild(document.createElement("div"));
}

/* Fetch approved leaves */
fetch("/leave/calendar", {
  headers: {
    "x-user-id": localStorage.getItem("userId"),
    "x-user-role": localStorage.getItem("role")
  }
})
.then(res => res.json())
.then(leaves => {
  const leaveDates = new Set();

  leaves.forEach(l => {
    let d = new Date(l.start_date);
    const end = new Date(l.end_date);

    while (d <= end) {
      leaveDates.add(d.toISOString().split("T")[0]);
      d.setDate(d.getDate() + 1);
    }
  });

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = new Date(year, month, day)
      .toISOString()
      .split("T")[0];

    const div = document.createElement("div");
    div.className = "day";
    div.innerText = day;

    if (leaveDates.has(dateStr)) {
      div.classList.add("leave");
    }

    calendar.appendChild(div);
  }
});
