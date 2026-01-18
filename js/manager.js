// 🔐 Protect page
if (
  !localStorage.getItem("userId") ||
  localStorage.getItem("role") !== "manager"
) {
  window.location.href = "/login.html";
}

/* ================= LOGOUT ================= */
function logout() {
  localStorage.clear();
  window.location.href = "/login.html";
}

/* ================= LOAD MANAGER PROFILE ================= */
async function loadProfile() {
  const res = await fetch("/manager/profile", {
    headers: {
      "x-user-id": localStorage.getItem("userId"),
      "x-user-role": localStorage.getItem("role")
    }
  });

  const data = await res.json();

  document.getElementById("profile").innerHTML = `
    <strong>Name:</strong> ${data.name}<br>
    <strong>Manager ID:</strong> ${data.id}<br>
    <strong>Role:</strong> ${data.role}
  `;
}

/* ================= LOAD REQUESTS ================= */
async function loadRequests() {
  const res = await fetch("/manager/requests", {
    headers: {
      "x-user-id": localStorage.getItem("userId"),
      "x-user-role": localStorage.getItem("role")
    }
  });

  const data = await res.json();
  const body = document.getElementById("requestBody");
  body.innerHTML = "";

  if (!data.length) {
    body.innerHTML = `<tr><td colspan="9">No pending requests</td></tr>`;
    return;
  }

  data.forEach(r => {
    const days =
      (new Date(r.end_date) - new Date(r.start_date)) /
        (1000 * 60 * 60 * 24) +
      1;

    body.innerHTML += `
      <tr>
        <td>${r.employee_name}</td>
        <td>${r.leave_type}</td>
        <td>${r.start_date.split("T")[0]}</td>
        <td>${r.end_date.split("T")[0]}</td>
        <td>${days}</td>
        <td>${r.reason}</td>
        <td>
          <span class="badge pending">PENDING</span>
        </td>
        <td>
          <input id="c${r.id}" placeholder="Manager comment">
        </td>
        <td>
          <button onclick="approve(${r.id})">Approve</button>
          <button onclick="reject(${r.id})">Reject</button>
        </td>
      </tr>
    `;
  });
}

/* ================= APPROVE ================= */
async function approve(id) {
  const comment = document.getElementById("c" + id).value || "";

  const res = await fetch("/manager/approve", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-user-id": localStorage.getItem("userId"),
      "x-user-role": localStorage.getItem("role")
    },
    body: JSON.stringify({ requestId: id, comment })
  });

  const data = await res.json();

  if (!res.ok) {
    alert(data.message || "Approve failed");
    return;
  }

  alert("✅ Leave approved successfully");
  loadRequests(); // approved request disappears (correct)
}

/* ================= REJECT ================= */
async function reject(id) {
  const comment = document.getElementById("c" + id).value || "";

  const res = await fetch("/manager/reject", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-user-id": localStorage.getItem("userId"),
      "x-user-role": localStorage.getItem("role")
    },
    body: JSON.stringify({ requestId: id, comment })
  });

  const data = await res.json();

  if (!res.ok) {
    alert(data.message || "Reject failed");
    return;
  }

  alert("❌ Leave rejected");
  loadRequests();
}

/* ================= INIT ================= */
loadProfile();
loadRequests();
