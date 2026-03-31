function loadAdminDashboard() {
  const role = localStorage.getItem("role");
  if (role !== "Admin") {
    window.location.href = "../admin-login.html";
    return;
  }

  const users = JSON.parse(localStorage.getItem("users")) || [];
  const wastes = JSON.parse(localStorage.getItem("wastePosts")) || [];
  const requests = JSON.parse(localStorage.getItem("requests")) || [];

  const farmers = users.filter(u => u.role === "Farmer");
  const buyers = users.filter(u => u.role === "Buyer");

  // Update Stats
  document.getElementById("statTotalFarmers").innerText = farmers.length;
  document.getElementById("statTotalBuyers").innerText = buyers.length;
  document.getElementById("statTotalWastes").innerText = wastes.length;
  
  // Update Stats Grid if present
  const statsGrid = document.querySelector(".stats-grid");
  if (statsGrid) {
    // Add Total Requests if not already there
    if (!document.getElementById("statTotalRequests")) {
        statsGrid.innerHTML += `
            <div class="stat-card" onclick="viewRequests()">
                <h3 id="statTotalRequests">${requests.length}</h3>
                <p>Total Requests</p>
            </div>
        `;
    } else {
        document.getElementById("statTotalRequests").innerText = requests.length;
    }
  }

  showOverview();
}

function showOverview() {
  const requests = JSON.parse(localStorage.getItem("requests")) || [];
  const accepted = requests.filter(r => r.status === "Approved").length;
  const rejected = requests.filter(r => r.status === "Rejected").length;
  const completed = requests.filter(r => r.status === "Completed").length;
  const pending = requests.filter(r => r.status === "Pending").length;

  const content = document.getElementById("adminContent");
  content.innerHTML = `
    <h2 style="margin-bottom:1.5rem; color:var(--primary-color);">System Overview</h2>
    <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:1.5rem; margin-bottom:2rem;">
        <div style="background:#e8f5e9; padding:1rem; border-radius:10px; text-align:center; border-left:5px solid #2e7d32;">
            <h4 style="color:#2e7d32;">Accepted</h4>
            <p style="font-size:1.5rem; font-weight:bold;">${accepted}</p>
        </div>
        <div style="background:#fff3e0; padding:1rem; border-radius:10px; text-align:center; border-left:5px solid #ef6c00;">
            <h4 style="color:#ef6c00;">Pending</h4>
            <p style="font-size:1.5rem; font-weight:bold;">${pending}</p>
        </div>
        <div style="background:#ffebee; padding:1rem; border-radius:10px; text-align:center; border-left:5px solid #c62828;">
            <h4 style="color:#c62828;">Rejected</h4>
            <p style="font-size:1.5rem; font-weight:bold;">${rejected}</p>
        </div>
        <div style="background:#e3f2fd; padding:1rem; border-radius:10px; text-align:center; border-left:5px solid #1976d2;">
            <h4 style="color:#1976d2;">Completed</h4>
            <p style="font-size:1.5rem; font-weight:bold;">${completed}</p>
        </div>
    </div>
    <div style="text-align:center; padding:1rem;">
        <button class="btn-primary" style="width:auto; padding:10px 20px;" onclick="viewRequests()">Manage All Requests</button>
        <button class="btn-primary" style="width:auto; padding:10px 20px; background:#37474f;" onclick="viewUsers('Farmer')">View Farmers</button>
        <button class="btn-primary" style="width:auto; padding:10px 20px; background:#37474f;" onclick="viewUsers('Buyer')">View Buyers</button>
    </div>
  `;
}

function viewUsers(role) {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const filtered = users.filter(u => u.role === role);
  
  const content = document.getElementById("adminContent");
  content.innerHTML = `
    <h2 style="margin-bottom:1.5rem; color:var(--primary-color);">${role}s List</h2>
    <div style="overflow-x:auto;">
        <table>
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                </tr>
            </thead>
            <tbody>
                ${filtered.map(u => `
                    <tr>
                        <td>${u.name}</td>
                        <td>${u.email}</td>
                        <td>${u.phone}</td>
                    </tr>
                `).join('')}
                ${filtered.length === 0 ? '<tr><td colspan="3" style="text-align:center;">No users found</td></tr>' : ''}
            </tbody>
        </table>
    </div>
  `;
}

function viewWastes() {
  const wastes = JSON.parse(localStorage.getItem("wastePosts")) || [];
  const content = document.getElementById("adminContent");
  content.innerHTML = `
    <h2 style="margin-bottom:1.5rem; color:var(--primary-color);">Waste Listings</h2>
    <div style="overflow-x:auto;">
        <table>
            <thead>
                <tr>
                    <th>Type</th>
                    <th>Quantity</th>
                    <th>Location</th>
                    <th>Posted By</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                ${wastes.map(w => `
                    <tr>
                        <td>${w.type}</td>
                        <td>${w.quantity} kg</td>
                        <td>${w.location}</td>
                        <td>${w.farmerEmail}</td>
                        <td><span class="badge badge-${w.status.toLowerCase().replace(' ', '-')}">${w.status}</span></td>
                    </tr>
                `).join('')}
                ${wastes.length === 0 ? '<tr><td colspan="5" style="text-align:center;">No listings found</td></tr>' : ''}
            </tbody>
        </table>
    </div>
  `;
}

function viewRequests() {
  const requests = JSON.parse(localStorage.getItem("requests")) || [];
  const content = document.getElementById("adminContent");
  content.innerHTML = `
    <h2 style="margin-bottom:1.5rem; color:var(--primary-color);">Exchange Requests</h2>
    <div style="overflow-x:auto;">
        <table>
            <thead>
                <tr>
                    <th>Waste</th>
                    <th>Buyer</th>
                    <th>Offer</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${requests.map(r => `
                    <tr>
                        <td>${r.wasteType}</td>
                        <td>${r.buyerName}</td>
                        <td>₹${r.offeredPrice}</td>
                        <td><span class="badge badge-${r.status.toLowerCase()}">${r.status}</span></td>
                        <td>
                            <div style="display:flex; gap:5px;">
                                <button onclick="adminUpdateStatus(${r.id}, 'Approved')" style="background:#2e7d32; color:white; border:none; padding:4px 8px; border-radius:4px; cursor:pointer; font-size:0.8rem;">Accept</button>
                                <button onclick="adminUpdateStatus(${r.id}, 'Rejected')" style="background:#c62828; color:white; border:none; padding:4px 8px; border-radius:4px; cursor:pointer; font-size:0.8rem;">Reject</button>
                                <button onclick="adminUpdateStatus(${r.id}, 'Completed')" style="background:#1976d2; color:white; border:none; padding:4px 8px; border-radius:4px; cursor:pointer; font-size:0.8rem;">Complete</button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
                ${requests.length === 0 ? '<tr><td colspan="5" style="text-align:center;">No requests found</td></tr>' : ''}
            </tbody>
        </table>
    </div>
  `;
}

function adminUpdateStatus(id, status) {
  let requests = JSON.parse(localStorage.getItem("requests")) || [];
  const index = requests.findIndex(r => r.id === id);
  if (index !== -1) {
    requests[index].status = status;
    localStorage.setItem("requests", JSON.stringify(requests));
    
    // If completed or approved, update waste status
    if (status === 'Completed' || status === 'Approved') {
        let wastes = JSON.parse(localStorage.getItem("wastePosts")) || [];
        const wasteId = requests[index].wasteId;
        const wIndex = wastes.findIndex(w => w.id == wasteId);
        if (wIndex !== -1) {
            wastes[wIndex].status = (status === 'Completed') ? "Completed" : "In Exchange";
            localStorage.setItem("wastePosts", JSON.stringify(wastes));
        }
    }
    
    viewRequests();
    loadAdminDashboard();
  }
}

function logout() {
  localStorage.removeItem("email");
  localStorage.removeItem("role");
  localStorage.removeItem("userName");
  window.location.href = "../index.html";
}

window.onload = loadAdminDashboard;
