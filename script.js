// PASTE YOUR GOOGLE APPS SCRIPT WEB APP URL HERE
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyt1TdlRz38uy41JoMPtaL2Hm4iTUXOOBZqZW8ld_IyFFX1812DeVxzR15Mf4pmvzHb/exec";

let activityCount = 0;
const maxActivities = 3;

document.addEventListener("DOMContentLoaded", () => {
  // 1. Set default date picker to Today's Date
  document.getElementById("activityDate").value = new Date().toISOString().split('T')[0];

  // 2. Add Activity 1 by default on load
  addActivityCard();

  // 3. Event listener for adding additional activity cards
  document.getElementById("addActivityBtn").addEventListener("click", () => {
    if (activityCount < maxActivities) {
      addActivityCard();
    } else {
      alert("Maximum 3 activities allowed per entry.");
    }
  });

  // 4. Form submission handler
  document.getElementById("activityForm").addEventListener("submit", handleSubmit);
});

// Function to dynamically generate Activity Cards
function addActivityCard() {
  activityCount++;
  const container = document.getElementById("activitiesContainer");

  const card = document.createElement("div");
  card.className = "card activity-card";
  card.id = `activity-${activityCount}`;

  card.innerHTML = `
    <div class="card-header">
      <span class="dot orange-dot"></span>
      <span class="card-title">ACTIVITY ${activityCount}</span>
    </div>

    <div class="form-group">
      <label>ACTIVITY TYPE *</label>
      <select class="act-type" required>
        <option value="">— select activity —</option>
        <option value="Running">Running</option>
        <option value="Walking">Walking</option>
        <option value="Cycling">Cycling</option>
        <option value="Swimming">Swimming</option>
        <option value="Yoga">Yoga</option>
      </select>
    </div>

    <div class="form-group">
      <label>DISTANCE (KM) *</label>
      <input type="number" step="0.1" class="act-distance" placeholder="0.0" required>
    </div>

    <div class="form-group">
      <label>DURATION *</label>
      <div class="time-row">
        <div class="time-input">
          <input type="number" class="act-hours" value="0" min="0" required>
          <span class="unit-label">HR</span>
        </div>
        <div class="time-input">
          <input type="number" class="act-minutes" value="0" min="0" max="59" required>
          <span class="unit-label">MIN</span>
        </div>
      </div>
    </div>

    <div class="form-group">
      <label>NOTES (OPTIONAL)</label>
      <input type="text" class="act-notes" placeholder="e.g. Morning trail run">
    </div>
  `;

  container.appendChild(card);

  // Hide button if 3 activities reached
  if (activityCount >= maxActivities) {
    document.getElementById("addActivityBtn").style.display = "none";
  }
}

// Function to handle sending form data to Google Apps Script
async function handleSubmit(e) {
  e.preventDefault();
  
  const submitBtn = document.getElementById("submitBtn");
  submitBtn.innerText = "SUBMITTING...";
  submitBtn.disabled = true;

  // Extract common user data
  const team = document.getElementById("teamSelect").value;
  const name = document.getElementById("nameSelect").value;
  const date = document.getElementById("activityDate").value;

  // Extract dynamic activity entries
  const activityCards = document.querySelectorAll(".activity-card");
  const activities = [];

  activityCards.forEach(card => {
    activities.push({
      type: card.querySelector(".act-type").value,
      distance: card.querySelector(".act-distance").value,
      hours: card.querySelector(".act-hours").value,
      minutes: card.querySelector(".act-minutes").value,
      notes: card.querySelector(".act-notes").value
    });
  });

  const payload = { team, name, date, activities };

  try {
    // Send data to Google Apps Script
    await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors", // Essential to bypass CORS errors when communicating with Apps Script
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    alert("Activity logged successfully!");
    
    // Reset form and reload first card
    document.getElementById("activityForm").reset();
    document.getElementById("activityDate").value = new Date().toISOString().split('T')[0];
    
  } catch (error) {
    console.error("Submission Error:", error);
    alert("Error logging activity. Check developer console.");
  } finally {
    submitBtn.innerText = "LOG ACTIVITY & EARN POINTS →";
    submitBtn.disabled = false;
  }
}
