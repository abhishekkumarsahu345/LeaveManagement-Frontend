async function login() {
  const res = await fetch("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: email.value,
      password: password.value
    })
  });

  const data = await res.json();

  if (!res.ok) {
    msg.innerText = data.message;
    return;
  }

  localStorage.setItem("userId", data.userId);
  localStorage.setItem("role", data.role);

  if (data.role === "employee") {
    location.href = "employee.html";
  } else {
    location.href = "manager.html";
  }
}
