const DAILY_LIMIT = 2 * 60 * 60; // 2 hours

chrome.storage.local.get("totalUsage", (data) => {
  const total = data.totalUsage || 0;
  const minutes = Math.floor(total / 60);
  const hours = Math.floor(minutes / 60);
  const formatted = `${hours}:${(minutes % 60).toString().padStart(2, '0')} / 2:00`;
  document.getElementById("time").textContent = formatted;

  const percent = (total / DAILY_LIMIT) * 100;
  document.getElementById("fill").style.width = `${Math.min(100, percent)}%`;
});

