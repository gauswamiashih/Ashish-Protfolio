const micButton = document.getElementById("micButton");
const modal = document.getElementById("listeningModal");
const moodBox = document.querySelector(".mood-box");
const moodResult = document.getElementById("moodResult");
const liveText = document.getElementById("liveText");

const API_BASE = ""; // same origin, so blank

async function fetchMoodResult() {
  try {
    const res = await fetch(`${API_BASE}/mood_result`);
    const data = await res.json();

    if (data.mood && data.mood !== "waiting") {
      if (modal) modal.style.display = "none";
      if (micButton) micButton.classList.remove("active");

      let emojiIcon = "😐";
      if (data.mood === "happy") emojiIcon = "😊";
      else if (data.mood === "sad") emojiIcon = "😢";
      else if (data.mood === "neutral") emojiIcon = "😐";

      moodResult.innerHTML = `
        <span style="font-size:1.5rem;margin-right:8px;">${emojiIcon}</span>
        <span style="font-weight:bold;text-transform:capitalize;">${data.mood}</span>
        ${data.text ? `<div style="font-size:0.9rem;color:#ccc;margin-top:4px;">"${data.text}"</div>` : ""}
      `;

      moodBox.style.display = "block";
      moodBox.style.animation = "slideInUp 0.6s ease forwards";

      setTimeout(() => {
        moodBox.style.animation = "fadeOutDown 0.8s ease forwards";
        setTimeout(() => {
          moodBox.style.display = "none";
          moodResult.textContent = "--";
        }, 800);
      }, 10000);

      clearInterval(window.moodPoller);
    }
  } catch (err) {
    console.error("Error fetching mood result", err);
  }
}

async function startMoodDetection() {
  if (micButton) micButton.classList.add("active");
  if (modal) modal.style.display = "flex";
  if (liveText) liveText.textContent = "Speak now...";

  try {
    await fetch(`${API_BASE}/start_mood`);
    window.moodPoller = setInterval(fetchMoodResult, 2000);

  } catch (err) {
    console.error("Connection error:", err);
    if (modal) modal.style.display = "none";
    if (micButton) micButton.classList.remove("active");
    alert("Could not connect to mood server.");
  }
}

micButton?.addEventListener("click", startMoodDetection);
