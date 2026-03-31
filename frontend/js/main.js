// Initialize users if not exists
if (!localStorage.getItem("users")) {
  const defaultUsers = [
    { name: "Demo Farmer", email: "farmer@test.com", password: "password123", role: "Farmer", phone: "+91 98765 43210" },
    { name: "Demo Buyer", email: "buyer@test.com", password: "password123", role: "Buyer", phone: "+91 88888 88888" }
  ];
  localStorage.setItem("users", JSON.stringify(defaultUsers));
}

function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const role = document.getElementById("userType").value;

  if (!email || !password) {
    alert("Please fill in all fields.");
    return;
  }

  const users = JSON.parse(localStorage.getItem("users")) || [];
  const user = users.find(u => u.email === email && u.password === password && u.role === role);

  if (user) {
    localStorage.setItem("email", email);
    localStorage.setItem("role", role);
    localStorage.setItem("userName", user.name);

    if (role === "Farmer") {
      window.location.href = "farmer/farmer-dashboard.html";
    } else if (role === "Buyer") {
      window.location.href = "buyer/buyer-dashboard.html";
    } else if (role === "Admin") {
      window.location.href = "admin/admin-dashboard.html";
    }
  } else {
    alert("Invalid credentials. Try farmer@test.com or buyer@test.com with password123");
  }
}

function register() {
  const name = document.getElementById("name").value;
  const phone = document.getElementById("phone").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const role = document.getElementById("userType").value;

  if (!name || !email || !password || !phone) {
    alert("Please fill in all fields.");
    return;
  }

  const users = JSON.parse(localStorage.getItem("users")) || [];
  
  if (users.some(u => u.email === email)) {
    alert("Email already registered.");
    return;
  }

  users.push({ name, phone, email, password, role });
  localStorage.setItem("users", JSON.stringify(users));

  alert("Registration successful! Please login.");
  location.reload();
}

function forgotPassword() {
  alert("Password reset link sent to email (Demo)");
}
