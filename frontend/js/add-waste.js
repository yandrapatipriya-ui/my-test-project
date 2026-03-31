function submitWaste() {
  const wasteType = document.getElementById("wasteType").value;
  const quantity = document.getElementById("quantity").value;
  const location = document.getElementById("location").value;
  const expiryDate = document.getElementById("expiryDate").value;
  const imageFile = document.getElementById("image").files[0];
  const confirmMsg = document.getElementById("confirmMsg");

  if (!wasteType || !quantity || !location || !expiryDate) {
    alert("Please fill in all required fields.");
    return;
  }

  const email = localStorage.getItem("email") || "Demo Farmer";
  const userName = localStorage.getItem("userName") || "Farmer";

  const saveWaste = (imageData) => {
    const today = new Date().toLocaleDateString();
    const wasteData = {
      id: Date.now(),
      type: wasteType,
      quantity,
      location,
      image: imageData || "https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
      status: "Available",
      farmerEmail: email,
      farmerName: userName,
      postDate: today,
      expiryDate: expiryDate
    };

    // Get existing wastes
    let wastes = JSON.parse(localStorage.getItem("wastePosts")) || [];
    wastes.push(wasteData);
    localStorage.setItem("wastePosts", JSON.stringify(wastes));

    // Optional: Call API if backend exists
    fetch("http://localhost:5000/api/waste/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(wasteData)
    }).catch(err => console.log("Backend not reachable, saved to local storage only"));

    confirmMsg.style.display = "block";

    setTimeout(() => {
      window.location.href = "farmer-dashboard.html";
    }, 1500);
  };

  if (imageFile) {
    const reader = new FileReader();
    reader.onload = function(e) {
      saveWaste(e.target.result);
    };
    reader.readAsDataURL(imageFile);
  } else {
    saveWaste(null);
  }
}

function goBack() {
  window.location.href = "farmer-dashboard.html";
}
