(function () {
  if (window.__MYDGX_WIDGET_LOADED__) return;
  window.__MYDGX_WIDGET_LOADED__ = true;

  var config = window.MYDGX_CHAT_CONFIG || {};
  var portalUrl = config.portalUrl || window.location.origin;
  if (!portalUrl.startsWith("http")) portalUrl = "http://" + portalUrl;

  var position = config.position || "bottom-right";
  var primaryColor = config.primaryColor || "#00a884";

  // Create Widget Root Container
  var wrapper = document.createElement("div");
  wrapper.id = "mydgx-chat-widget-root";
  wrapper.style.position = "fixed";
  wrapper.style.zIndex = "999999";
  wrapper.style.bottom = "20px";
  if (position === "bottom-left") {
    wrapper.style.left = "20px";
  } else {
    wrapper.style.right = "20px";
  }

  // Create Iframe for chat dialog
  var iframe = document.createElement("iframe");
  iframe.src = portalUrl + "/embed-chat";
  iframe.style.width = "400px";
  iframe.style.height = "600px";
  iframe.style.maxHeight = "calc(100vh - 100px)";
  iframe.style.maxWidth = "calc(100vw - 40px)";
  iframe.style.border = "1px solid rgba(255, 255, 255, 0.1)";
  iframe.style.borderRadius = "16px";
  iframe.style.boxShadow = "0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5)";
  iframe.style.display = "none";
  iframe.style.marginBottom = "12px";
  iframe.style.backgroundColor = "#0b0c10";

  // Create Trigger Button
  var button = document.createElement("button");
  button.style.width = "56px";
  button.style.height = "56px";
  button.style.borderRadius = "50%";
  button.style.backgroundColor = primaryColor;
  button.style.color = "#ffffff";
  button.style.border = "none";
  button.style.cursor = "pointer";
  button.style.boxShadow = "0 10px 15px -3px rgba(0,0,0,0.4)";
  button.style.display = "flex";
  button.style.alignItems = "center";
  button.style.justifyContent = "center";
  button.style.transition = "transform 0.2s ease, background-color 0.2s ease";
  button.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>';

  var isOpen = false;
  button.onclick = function () {
    isOpen = !isOpen;
    if (isOpen) {
      iframe.style.display = "block";
      button.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
    } else {
      iframe.style.display = "none";
      button.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>';
    }
  };

  wrapper.appendChild(iframe);
  wrapper.appendChild(button);
  document.body.appendChild(wrapper);
})();
