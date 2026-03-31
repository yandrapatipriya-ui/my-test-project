// Initialize dummy data ONLY if no wastePosts exist at all
if (!localStorage.getItem("wastePosts")) {
  const dummyWastes = [
    { id: 101, type: "Paddy Straw", quantity: 500, location: "Ludhiana, Punjab", image: "https://images.unsplash.com/photo-1530507629858-e4977d30e9e0?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", status: "Available", farmerEmail: "farmer@test.com", farmerName: "Demo Farmer", postDate: new Date().toLocaleDateString(), expiryDate: "2026-12-31" },
    { id: 102, type: "Rice Husk", quantity: 200, location: "Karnal, Haryana", image: "https://images.unsplash.com/photo-1595113316349-9fa4ee24f884?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", status: "Available", farmerEmail: "farmer@test.com", farmerName: "Demo Farmer", postDate: new Date().toLocaleDateString(), expiryDate: "2026-12-31" }
  ];
  localStorage.setItem("wastePosts", JSON.stringify(dummyWastes));
}

function showWastes() {
  const typeFilter = document.getElementById("wasteType").value;
  const locationSearch = document.getElementById("searchLocation").value.toLowerCase();
  const cards = document.getElementById("cards");

  let wastes = JSON.parse(localStorage.getItem("wastePosts")) || [];

  let filteredWastes = wastes;

  if (typeFilter !== "") {
    const filterMap = {
      'paddy': 'Paddy Straw',
      'husk': 'Rice Husk',
      'sugarcane': 'Sugarcane Bagasse',
      'leaf': 'Leaf Waste'
    };
    const targetType = filterMap[typeFilter] || typeFilter;
    filteredWastes = filteredWastes.filter(w => w.type.toLowerCase().includes(typeFilter.toLowerCase()) || w.type === targetType);
  }

  if (locationSearch !== "") {
    filteredWastes = filteredWastes.filter(w => w.location.toLowerCase().includes(locationSearch));
  }

  cards.innerHTML = "";
  if (filteredWastes.length === 0) {
    cards.innerHTML = "<p style='grid-column: 1/-1; text-align:center;'>No matching waste listings found.</p>";
    return;
  }

  const todayStr = new Date().toLocaleDateString();
  const todayDate = new Date();

  filteredWastes.forEach(w => {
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

    const isExpired = currentStatus === "Expired";
    const statusClass = isExpired ? "background:#e74c3c;" : (currentStatus === "Available" ? "background:#2ecc71;" : "");

    cards.innerHTML += `
      <div class="classic-card" style="${(isCompleted || isExpired) ? 'opacity:0.8;' : ''}">
        <img src="${w.image}" alt="${w.type}">
        <div class="card-body">
          <span class="badge" style="${statusClass}">${currentStatus}</span>
          <h4 style="margin:10px 0 5px; color:var(--primary-color);">${w.type.toUpperCase()}</h4>
          <p style="margin:5px 0;"><b>Quantity:</b> ${w.quantity} kg</p>
          <p style="margin:5px 0; color:#666; font-size:0.9rem;">📍 ${w.location}</p>
          <p style="margin:5px 0; font-size:0.85rem;"><b>Farmer:</b> ${w.farmerName || 'Unknown'}</p>
          <p style="margin:5px 0; font-size:0.85rem; color:#444;">📅 ${displayDate}</p>
          <p style="margin:5px 0; font-size:0.85rem; color:#444;">⌛ Usable Until: ${w.expiryDate}</p>
          
          <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px; margin-top:15px;">
            ${isCompleted ? `
              <div style="grid-column: 1/-1; background:#f8f9fa; padding:10px; border-radius:5px; text-align:center; color:#666; font-weight:bold;">
                Exchange Completed
              </div>
            ` : isExpired ? `
              <div style="grid-column: 1/-1; background:#f8f9fa; padding:10px; border-radius:5px; text-align:center; color:#e74c3c; font-weight:bold;">
                Not Usable
              </div>
            ` : `
              <button class="btn-primary" onclick="openContactModal('${w.farmerEmail}')" style="padding:8px; font-size:0.85rem; background:#37474f;">Contact Farmer</button>
              <button class="btn-primary" onclick="openRequestModal(${w.id}, '${w.type}', '${w.farmerEmail}')" style="padding:8px; font-size:0.85rem;">Send Request</button>
            `}
          </div>
        </div>
      </div>
    `;
  });
}

function openContactModal(farmerEmail) {
  document.getElementById("contactModal").style.display = 'flex';
}

function openRequestModal(wasteId, type, farmerEmail) {
  const email = localStorage.getItem("email");
  if (!email) {
    alert("Please login as a buyer to send requests.");
    window.location.href = "../login.html";
    return;
  }
  document.getElementById("reqWasteId").value = wasteId;
  document.getElementById("reqWasteType").innerText = type;
  document.getElementById("requestModal").dataset.farmerEmail = farmerEmail;
  document.getElementById("requestModal").style.display = 'flex';
}

function submitRequest() {
  const wasteId = document.getElementById("reqWasteId").value;
  const wasteType = document.getElementById("reqWasteType").innerText;
  const offeredPrice = document.getElementById("offeredPrice").value;
  const farmerEmail = document.getElementById("requestModal").dataset.farmerEmail;
  const buyerEmail = localStorage.getItem("email");
  const buyerName = localStorage.getItem("userName") || buyerEmail;

  if (!offeredPrice) {
    alert("Please enter a price offer.");
    return;
  }

  const newRequest = {
    id: Date.now(),
    wasteId: wasteId,
    wasteType,
    offeredPrice,
    farmerEmail,
    buyerEmail,
    buyerName,
    status: "Pending"
  };

  let requests = JSON.parse(localStorage.getItem("requests")) || [];
  requests.push(newRequest);
  localStorage.setItem("requests", JSON.stringify(requests));

  alert("Request sent successfully!");
  document.getElementById("requestModal").style.display = 'none';
  document.getElementById("offeredPrice").value = "";
  loadRequests();
}

function loadRequests() {
  const buyerEmail = localStorage.getItem("email");
  if (!buyerEmail) return;

  let requests = JSON.parse(localStorage.getItem("requests")) || [];
  const myRequests = requests.filter(r => r.buyerEmail === buyerEmail);

  const requestList = document.getElementById("requestList");
  requestList.innerHTML = "";

  if (myRequests.length === 0) {
    requestList.innerHTML = "<p style='grid-column: 1/-1; text-align:center;'>You haven't sent any requests yet.</p>";
    return;
  }

  myRequests.forEach(r => {
    const isCancelled = r.status === "Cancelled";
    requestList.innerHTML += `
      <div class="classic-card">
        <div class="card-body">
          <span class="badge badge-${r.status.toLowerCase()}">${r.status}</span>
          <h4 style="margin:10px 0 5px;">${r.wasteType}</h4>
          <p style="margin:5px 0; font-size:0.9rem;"><b>Offered Price:</b> ₹${r.offeredPrice}</p>
          <p style="margin:5px 0; font-size:0.9rem; color:#666;"><b>Farmer:</b> ${r.farmerEmail}</p>
          ${!isCancelled && r.status === "Pending" ? `
            <button onclick="cancelRequest(${r.id})" class="btn-primary" style="background:#7f8c8d; padding:8px; font-size:0.85rem; margin-top:10px; width:auto;">Cancel Request</button>
          ` : ''}
        </div>
      </div>
    `;
  });
}

function cancelRequest(id) {
  if (confirm("Are you sure you want to cancel this request?")) {
    let requests = JSON.parse(localStorage.getItem("requests")) || [];
    const index = requests.findIndex(r => r.id === id);
    if (index !== -1) {
      requests[index].status = "Cancelled";
      localStorage.setItem("requests", JSON.stringify(requests));
      loadRequests();
    }
  }
}

function logout() {
  localStorage.removeItem("email");
  localStorage.removeItem("role");
  localStorage.removeItem("userName");
  window.location.href = "../index.html";
}

window.onload = () => {
  showWastes();
  loadRequests();
};
