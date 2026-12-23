window.MeoUModal = (function () {
  var backdrop = document.getElementById("image-lightbox");
  var img = document.getElementById("lightbox-img");
  var caption = document.getElementById("lightbox-caption");
  var closeBtn = document.getElementById("lightbox-close");
  var lastTrigger = null;

  function initIcons() {
    if (closeBtn && window.MeoUIcons) {
      closeBtn.innerHTML = window.MeoUIcons.close;
    }
  }

  function open(src, text, triggerEl) {
    if (!backdrop || !src) return;
    initIcons();
    lastTrigger = triggerEl || document.activeElement;
    img.src = src;
    img.alt = text || "";
    caption.textContent = text || "";
    backdrop.hidden = false;
    document.body.classList.add("modal-open");
    requestAnimationFrame(function () {
      backdrop.classList.add("is-open");
      if (closeBtn) closeBtn.focus();
    });
  }

  function close() {
    if (!backdrop || backdrop.hidden) return;
    backdrop.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    setTimeout(function () {
      backdrop.hidden = true;
      img.src = "";
      caption.textContent = "";
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
      lastTrigger = null;
    }, 220);
  }

  if (backdrop) {
    backdrop.addEventListener("click", function (event) {
      if (event.target === backdrop) close();
    });
  }
  if (closeBtn) {
    closeBtn.addEventListener("click", close);
  }
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && backdrop && !backdrop.hidden) {
      event.preventDefault();
      close();
    }
  });

  return {
    open: open,
    close: close
  };
})();
