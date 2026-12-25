window.MeoUModal = (function () {
  var backdrop = document.getElementById("image-lightbox");
  var img = document.getElementById("lightbox-img");
  var caption = document.getElementById("lightbox-caption");
  var counter = document.getElementById("lightbox-counter");
  var closeBtn = document.getElementById("lightbox-close");
  var prevBtn = document.getElementById("lightbox-prev");
  var nextBtn = document.getElementById("lightbox-next");
  var lastTrigger = null;
  var galleryItems = [];
  var currentIndex = 0;

  function getModalDict() {
    if (window.MeoUI18n && typeof window.MeoUI18n.getDict === "function") {
      return window.MeoUI18n.getDict().modal || {};
    }
    return {};
  }

  function initIconsAndLabels() {
    var m = getModalDict();
    if (backdrop) {
      backdrop.setAttribute("aria-label", m.lightboxAria || "Screenshot preview");
    }
    if (closeBtn) {
      if (window.MeoUIcons) closeBtn.innerHTML = window.MeoUIcons.close;
      closeBtn.setAttribute("aria-label", m.lightboxClose || "Close preview");
    }
    if (prevBtn) {
      if (window.MeoUIcons) prevBtn.innerHTML = window.MeoUIcons.chevronLeft;
      prevBtn.setAttribute("aria-label", m.lightboxPrev || "Previous screenshot");
    }
    if (nextBtn) {
      if (window.MeoUIcons) nextBtn.innerHTML = window.MeoUIcons.chevronRight;
      nextBtn.setAttribute("aria-label", m.lightboxNext || "Next screenshot");
    }
  }

  function renderCurrentSlide() {
    var item = galleryItems[currentIndex];
    if (!item) return;
    var m = getModalDict();
    img.src = item.src;
    img.alt = item.caption || "";
    caption.textContent = item.caption || "";

    var multi = galleryItems.length > 1;
    if (prevBtn) prevBtn.hidden = !multi;
    if (nextBtn) nextBtn.hidden = !multi;
    if (counter) {
      counter.hidden = !multi;
      if (multi) {
        var tmpl = m.lightboxCounter || "{current} / {total}";
        counter.textContent = tmpl
          .replace("{current}", String(currentIndex + 1))
          .replace("{total}", String(galleryItems.length));
      } else {
        counter.textContent = "";
      }
    }
  }

  function step(delta) {
    if (galleryItems.length <= 1) return;
    currentIndex = (currentIndex + delta + galleryItems.length) % galleryItems.length;
    renderCurrentSlide();
  }

  function openGallery(items, startIndex, triggerEl) {
    if (!backdrop || !Array.isArray(items) || items.length === 0) return;
    initIconsAndLabels();
    galleryItems = items.filter(function (it) {
      return it && it.src;
    });
    if (galleryItems.length === 0) return;
    currentIndex = Math.max(0, Math.min(Number(startIndex) || 0, galleryItems.length - 1));
    lastTrigger = triggerEl || document.activeElement;
    renderCurrentSlide();
    backdrop.hidden = false;
    document.body.classList.add("modal-open");
    requestAnimationFrame(function () {
      backdrop.classList.add("is-open");
      if (closeBtn) closeBtn.focus();
    });
  }

  function open(src, text, triggerEl) {
    if (!src) return;
    openGallery([{ src: src, caption: text || "" }], 0, triggerEl);
  }

  function close() {
    if (!backdrop || backdrop.hidden) return;
    backdrop.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    setTimeout(function () {
      backdrop.hidden = true;
      img.src = "";
      caption.textContent = "";
      if (counter) counter.textContent = "";
      galleryItems = [];
      currentIndex = 0;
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
  if (prevBtn) {
    prevBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      step(-1);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      step(1);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (!backdrop || backdrop.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "Tab") {
      var focusables = [closeBtn, prevBtn, nextBtn].filter(function (el) {
        return el && !el.hidden;
      });
      if (focusables.length === 0) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  return {
    open: open,
    openGallery: openGallery,
    close: close
  };
})();
