console.log("employee.js loaded");


if (!localStorage.getItem("userId")) {
  window.location.href = "/login.html";
}


function logout() {
  localStorage.clear();
  window.location.href = "/login.html";
}


async function applyLeave() {
  msg.innerText = "";

  if (!type.value || !start.value || !end.value || !reason.value) {
    msg.innerText = "All fields are required";
    return;
  }

  const res = await fetch("/leave/apply", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-user-id": localStorage.getItem("userId"),
      "x-user-role": localStorage.getItem("role")
    },
    body: JSON.stringify({
      leaveType: type.value,
      startDate: start.value,
      endDate: end.value,
      reason: reason.value
    })
  });

  const data = await res.json();
  msg.innerText = data.message;

  if (res.ok) {
    type.value = "";
    start.value = "";
    end.value = "";
    reason.value = "";
    loadBalance();
  }
}


async function loadProfile() {
  const res = await fetch("/employee/profile", {
    headers: {
      "x-user-id": localStorage.getItem("userId"),
      "x-user-role": localStorage.getItem("role")
    }
  });

  const data = await res.json();

  document.getElementById("profile").innerHTML = `
    <strong>Name:</strong> ${data.name}<br>
    <strong>Employee ID:</strong> ${data.id}
  `;
}


async function loadBalance() {
  const res = await fetch("/leave/balance", {
    headers: {
      "x-user-id": localStorage.getItem("userId"),
      "x-user-role": localStorage.getItem("role")
    }
  });

  const data = await res.json();

  document.getElementById("balance").innerHTML = `
    <strong>Total Leaves:</strong> ${data.total_leaves}<br>
    <strong>Remaining Leaves:</strong> ${data.remaining_leaves}
  `;
}


let historyVisible = false;

async function toggleHistory() {
  const section = document.getElementById("historySection");
  const body = document.getElementById("historyBody");

  if (historyVisible) {
    section.style.display = "none";
    historyVisible = false;
    return;
  }

  const res = await fetch("/leave/history", {
    headers: {
      "x-user-id": localStorage.getItem("userId"),
      "x-user-role": localStorage.getItem("role")
    }
  });

  const data = await res.json();
  body.innerHTML = "";

  if (!data.length) {
    body.innerHTML = `<tr><td colspan="6">No history found</td></tr>`;
  } else {
    data.forEach(l => {
      body.innerHTML += `
        <tr>
          <td>${l.leave_type}</td>
          <td>${l.start_date}</td>
          <td>${l.end_date}</td>
          <td>${l.reason}</td>
          <td>
            <span class="badge ${l.status}">
              ${l.status.toUpperCase()}
            </span>
          </td>
          <td>${l.manager_comment || "-"}</td>
        </tr>
      `;
    });
  }

  section.style.display = "block";
  historyVisible = true;
}


loadProfile();
loadBalance();
