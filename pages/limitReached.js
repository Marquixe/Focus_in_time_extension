document.getElementById("extend").addEventListener("click", () => {
    chrome.runtime.sendMessage({ type: "EXTEND_TIME", domain: "youtube.com" });
});

chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === "TIME_EXTENDED") {
        document.getElementById("msg").textContent = "Extended by 10 minutes.";
        setTimeout(() => window.close(), 2000);
    } else if (msg.type === "EXTEND_DENIED") {
        document.getElementById("msg").textContent = "Extension already used today.";
    }
});
