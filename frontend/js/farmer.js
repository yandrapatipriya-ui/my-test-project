function loadDashboard() {
  const email = localStorage.getItem("email");
  const userName = localStorage.getItem("userName") || "Farmer";
  
  if (!email) {
    window.location.href = "../login.html";
    return;
  }

  document.querySelector("header p").innerText = `Welcome back, ${userName}! Manage your listings here.`;

  // Load Waste Posts
  let wastes = JSON.parse(localStorage.getItem("wastePosts")) || [];
  const farmerWastes = wastes.filter(w => w.farmerEmail === email);
  
  const postList = document.getElementById("postList");
  postList.innerHTML = "";
  
  document.getElementById("statTotalPosts").innerText = farmerWastes.length;

  if (farmerWastes.length === 0) {
    postList.innerHTML = `
      <div style="text-align:center; padding:2rem; background:white; border-radius:10px; grid-column: 1/-1;">
        <p>You haven't posted any waste listings yet.</p>
        <button class="btn-primary" style="width:auto; margin-top:1rem;" onclick="location.href='add-waste.html'">Post Your First Listing</button>
      </div>
    `;
  } else {
    const todayStr = new Date().toLocaleDateString();
    const todayDate = new Date();

    farmerWastes.forEach(w => {
      const isCompleted = w.status === "Completed";
      
      // Date Formatting
      let displayDate = "";
      if (w.postDate === todayStr) {
        displayDate = "Posted Today";
      } else {
        displayDate = `Posted on: ${w.postDate}`;
      }

      // Expiry Logic
      let currentStatus = w.status;
      if (w.status !== "Completed" && w.status !== "In Exchange") {
        const expDate = new Date(w.expiryDate);
        if (todayDate > expDate) {
          currentStatus = "Expired";
        } else {
          currentStatus = "Available";
        }
      }

      const statusClass = currentStatus === "Expired" ? "background:#e74c3c;" : (currentStatus === "Available" ? "background:#2ecc71;" : "");
      
      postList.innerHTML += `
        <div class="classic-card">
          <img src="${w.image}" alt="${w.type}">
          <div class="card-body">
            <span class="badge" style="${statusClass}">${currentStatus}</span>
            <h4 style="margin:10px 0 5px; color:var(--primary-color);">${w.type.toUpperCase()}</h4>
            <p style="margin:5px 0;"><b>Quantity:</b> ${w.quantity} kg</p>
            <p style="margin:5px 0; color:#666; font-size:0.9rem;">📍 ${w.location}</p>
            <p style="margin:5px 0; font-size:0.85rem; color:#444;">📅 ${displayDate}</p>
            <p style="margin:5px 0; font-size:0.85rem; color:#444;">⌛ Usable Until: ${w.expiryDate}</p>
            <div style="display:flex; gap:10px; margin-top: 15px;">
              <button onclick="deleteWaste(${w.id})" class="btn-primary" style="background:#e74c3c; padding:8px; font-size:0.85rem;">Delete</button>
              ${(currentStatus === "Available") ? `<button onclick="markAsCompleted(${w.id})" class="btn-primary" style="padding:8px; font-size:0.85rem;">Mark Completed</button>` : ''}
            </div>
          </div>
        </div>
      `;
    });
  }

  // Load Requests
  let requests = JSON.parse(localStorage.getItem("requests")) || [];
  const farmerRequests = requests.filter(r => r.farmerEmail === email);
  
  const requestList = document.getElementById("requestList");
  
  const pending = farmerRequests.filter(r => r.status === "Pending").length;
  const approved = farmerRequests.filter(r => r.status === "Approved").length;
  document.getElementById("statPendingRequests").innerText = pending;
  document.getElementById("statApprovedRequests").innerText = approved;

  requestList.innerHTML = "";
  if (farmerRequests.length === 0) {
    requestList.innerHTML = "<p style='grid-column: 1/-1; text-align:center;'>No buyer requests received yet.</p>";
  } else {
    farmerRequests.forEach(r => {
      requestList.innerHTML += `
        <div class="classic-card">
          <div class="card-body">
            <span class="badge badge-${r.status.toLowerCase()}">${r.status}</span>
            <h4 style="margin:10px 0 5px;">Offer for ${r.wasteType}</h4>
            <p style="margin:5px 0; font-size:0.9rem;"><b>Buyer:</b> ${r.buyerName}</p>
            <p style="margin:5px 0; font-size:0.9rem;"><b>Offer:</b> ₹${r.offeredPrice}</p>
            ${r.status === 'Pending' ? `
              <div style="display:flex; gap:10px; margin-top: 15px;">
                <button onclick="updateStatus(${r.id}, 'Approved')" class="btn-primary" style="padding:5px; font-size:0.9rem;">Approve</button>
                <button onclick="updateStatus(${r.id}, 'Rejected')" class="btn-primary" style="background:#e74c3c; padding:5px; font-size:0.9rem;">Reject</button>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    });
  }
}

function markAsCompleted(id) {
  let wastes = JSON.parse(localStorage.getItem("wastePosts")) || [];
  const index = wastes.findIndex(w => w.id === id);
  if (index !== -1) {
    wastes[index].status = "Completed";
    localStorage.setItem("wastePosts", JSON.stringify(wastes));
    loadDashboard();
  }
}

function deleteWaste(id) {
  if (confirm("Are you sure you want to delete this listing?")) {
    let wastes = JSON.parse(localStorage.getItem("wastePosts")) || [];
    wastes = wastes.filter(w => w.id !== id);
    localStorage.setItem("wastePosts", JSON.stringify(wastes));
    
    // Also remove associated requests if desired, or keep them as orphaned? 
    // Requirement says: "If deleted → removed everywhere"
    let requests = JSON.parse(localStorage.getItem("requests")) || [];
    requests = requests.filter(r => r.wasteId != id);
    localStorage.setItem("requests", JSON.stringify(requests));
    
    loadDashboard();
  }
}

function updateStatus(id, status) {
  let requests = JSON.parse(localStorage.getItem("requests")) || [];
  const index = requests.findIndex(r => r.id === id);
  if (index !== -1) {
    requests[index].status = status;
    localStorage.setItem("requests", JSON.stringify(requests));
    
    if (status === 'Approved') {
      let wastes = JSON.parse(localStorage.getItem("wastePosts")) || [];
      const wasteId = requests[index].wasteId;
      const wIndex = wastes.findIndex(w => w.id == wasteId);
      if (wIndex !== -1) {
        wastes[wIndex].status = "In Exchange";
        localStorage.setItem("wastePosts", JSON.stringify(wastes));
      }
    }
    
    loadDashboard();
  }
}

function logout() {
  localStorage.removeItem("email");
  localStorage.removeItem("role");
  localStorage.removeItem("userName");
  window.location.href = "../index.html";
}

window.onload = loadDashboard;
