window.MeoUModal = (function () {
  var backdrop = document.getElementById("project-modal");
  var scrollEl = document.getElementById("modal-scroll");
  var lastTrigger = null;
  var closeTimer = null;
  var openProjectId = null;

  function renderModalContent(project) {
    var views = window.MeoUViews;
    var m = (window.MeoUI18n.getDict().modal) || {};
    var statusMeta = views.getStatusMeta(project.status);
    var legal = project.legal || {};
    var safeLink = views.sanitizeHref(project.link);
    var isPlaceholder = views.isPlaceholderLink(project.link);
    var externalAttrs =
      !isPlaceholder && views.isExternalHttp(safeLink)
        ? ' target="_blank" rel="noopener noreferrer"'
        : "";

    var highlightsHtml =
      Array.isArray(project.highlights) && project.highlights.length > 0
        ? '<div class="modal-highlights">' +
          '<div class="modal-highlights-title">' +
          views.escapeHtml(m.highlightsTitle || "Highlights") +
          "</div>" +
          "<ul>" +
          project.highlights
            .map(function (point) {
              return "<li>" + views.escapeHtml(point) + "</li>";
            })
            .join("") +
          "</ul>" +
          "</div>"
        : "";

    var tagsHtml =
      Array.isArray(project.tags) && project.tags.length > 0
        ? '<ul class="tag-list">' +
          project.tags
            .map(function (tag) {
              return '<li class="tag-chip">' + views.escapeHtml(tag) + "</li>";
            })
            .join("") +
          "</ul>"
        : "";

    var safeWebsite = project.websiteUrl
      ? views.sanitizeHref(project.websiteUrl)
      : "";
    var safeRepo = project.repoUrl ? views.sanitizeHref(project.repoUrl) : "";
    var primaryLabel = project.linkLabel || "Open";
    var appEmail = (legal && legal.contactEmail) || project.contactEmail || "";

    var descList =
      Array.isArray(project.longDescription) && project.longDescription.length > 0
        ? project.longDescription
        : [project.shortDescription];

    var descHtml = descList
      .map(function (paragraph) {
        return '<p class="modal-desc">' + views.escapeHtml(paragraph) + "</p>";
      })
      .join("");

    return (
      '<div class="modal-top">' +
      '<div class="modal-title-group">' +
      '<div class="modal-meta-row">' +
      '<span class="status-badge ' +
      statusMeta.className +
      '">' +
      views.escapeHtml(statusMeta.label) +
      "</span>" +
      (project.version
        ? '<span class="modal-version tabular">' +
          views.escapeHtml(project.version) +
          "</span>"
        : "") +
      "</div>" +
      '<h2 class="modal-title" id="modal-title">' +
      views.escapeHtml(project.name) +
      "</h2>" +
      "</div>" +
      '<button type="button" class="icon-pill-btn modal-close" data-modal-close aria-label="' +
      views.escapeHtml(m.closeAria || "Close") +
      '">' +
      window.MeoUIcons.close +
      "</button>" +
      "</div>" +
      views.renderProjectVisual(project, "modal-preview") +
      descHtml +
      highlightsHtml +
      tagsHtml +
      '<div class="modal-legal-summary">' +
      "<div>" +
      '<span class="modal-legal-label">' +
      views.escapeHtml(m.licenseLabel || "License") +
      "</span>" +
      '<span class="modal-legal-value">' +
      views.escapeHtml(project.shortLicense || legal.license || "") +
      "</span>" +
      "</div>" +
      "<div>" +
      '<span class="modal-legal-label">' +
      views.escapeHtml(appEmail ? m.supportEmailLabel : m.updatedLabel) +
      "</span>" +
      (appEmail
        ? '<a href="mailto:' +
          views.escapeHtml(appEmail) +
          '" class="modal-legal-value inline-email-link">' +
          views.escapeHtml(appEmail) +
          "</a>"
        : '<span class="modal-legal-value tabular">' +
          views.escapeHtml(views.formatDate(legal.lastUpdated)) +
          "</span>") +
      "</div>" +
      "</div>" +
      '<div class="modal-actions">' +
      '<div class="modal-actions-left">' +
      '<a href="' +
      views.escapeHtml(safeLink) +
      '" class="btn-primary"' +
      (isPlaceholder
        ? ' data-placeholder-link="' + views.escapeHtml(project.name) + '"'
        : externalAttrs) +
      ">" +
      "<span>" +
      views.escapeHtml(primaryLabel) +
      "</span>" +
      (!isPlaceholder && views.isExternalHttp(safeLink)
        ? window.MeoUIcons.arrowUpRight
        : "") +
      "</a>" +
      (safeWebsite
        ? '<a href="' +
          views.escapeHtml(safeWebsite) +
          '" class="text-link text-link-sm" target="_blank" rel="noopener noreferrer">' +
          '<span class="text-link-label">' +
          views.escapeHtml(project.websiteLabel || "Website") +
          "</span>" +
          '<span class="text-link-arrow" aria-hidden="true">›</span>' +
          "</a>"
        : "") +
      (safeRepo
        ? '<a href="' +
          views.escapeHtml(safeRepo) +
          '" class="text-link text-link-sm text-link-mono" target="_blank" rel="noopener noreferrer">' +
          '<span class="text-link-label">' +
          views.escapeHtml(m.githubLink || "GitHub") +
          "</span>" +
          '<span class="text-link-arrow" aria-hidden="true">›</span>' +
          "</a>"
        : "") +
      '<a href="' +
      views.escapeHtml(window.MeoUI18n.buildPath("legal", project.id)) +
      '" class="text-link text-link-sm" data-modal-legal="' +
      views.escapeHtml(project.id) +
      '">' +
      '<span class="text-link-label">' +
      views.escapeHtml(m.legalLink || "Legal record") +
      "</span>" +
      '<span class="text-link-arrow" aria-hidden="true">›</span>' +
      "</a>" +
      "</div>" +
      '<button type="button" class="btn-subtle" data-modal-close>' +
      views.escapeHtml(m.closeBtn || "Close") +
      "</button>" +
      "</div>"
    );
  }

  function getFocusableElements() {
    return Array.prototype.slice.call(
      scrollEl.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );
  }

  function handleKeydown(event) {
    if (backdrop.hidden) return;

    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }

    if (event.key === "Tab") {
      var focusables = getFocusableElements();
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
  }

  function open(project, triggerEl) {
    if (!project) return;
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }

    openProjectId = project.id;
    lastTrigger = triggerEl || document.activeElement;
    scrollEl.innerHTML = renderModalContent(project);
    scrollEl.scrollTop = 0;
    backdrop.hidden = false;
    document.body.classList.add("modal-open");

    requestAnimationFrame(function () {
      backdrop.classList.add("is-open");
      var closeBtn = scrollEl.querySelector(".modal-close");
      if (closeBtn) closeBtn.focus();
    });
  }

  function refresh(project) {
    if (backdrop.hidden || !project || project.id !== openProjectId) return;
    var top = scrollEl.scrollTop;
    scrollEl.innerHTML = renderModalContent(project);
    scrollEl.scrollTop = top;
  }

  function getOpenProjectId() {
    return backdrop.hidden ? null : openProjectId;
  }

  function close(skipFocusRestore) {
    if (backdrop.hidden) return;
    backdrop.classList.remove("is-open");
    document.body.classList.remove("modal-open");

    closeTimer = setTimeout(function () {
      backdrop.hidden = true;
      scrollEl.innerHTML = "";
      openProjectId = null;
      if (
        !skipFocusRestore &&
        lastTrigger &&
        typeof lastTrigger.focus === "function"
      ) {
        lastTrigger.focus();
      }
      lastTrigger = null;
      closeTimer = null;
    }, 260);
  }

  backdrop.addEventListener("click", function (event) {
    if (event.target === backdrop) {
      close();
    }
  });

  scrollEl.addEventListener("click", function (event) {
    if (event.target.closest("[data-modal-close]")) {
      close();
      return;
    }

    var placeholderTrigger = event.target.closest("[data-placeholder-link]");
    if (placeholderTrigger) {
      event.preventDefault();
      var m = window.MeoUI18n.getDict().modal || {};
      if (typeof window.MeoUShowToast === "function") {
        window.MeoUShowToast(m.placeholderToast || "");
      }
      return;
    }

    var legalLink = event.target.closest("[data-modal-legal]");
    if (legalLink) {
      event.preventDefault();
      var projectId = legalLink.getAttribute("data-modal-legal");
      close(true);
      if (typeof window.MeoUNavigate === "function") {
        window.MeoUNavigate("legal", projectId);
      }
    }
  });

  document.addEventListener("keydown", handleKeydown);

  return {
    open: open,
    refresh: refresh,
    getOpenProjectId: getOpenProjectId,
    close: close
  };
})();
