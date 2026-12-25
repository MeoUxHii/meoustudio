window.MeoUViews = (function () {
  function getI18n() {
    return window.MeoUI18n;
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeHref(url) {
    if (typeof url !== "string") return "#";
    var trimmed = url.trim();
    if (
      trimmed.startsWith("https://") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("mailto:") ||
      trimmed.startsWith("#") ||
      trimmed.startsWith("./") ||
      (trimmed.startsWith("/") && !trimmed.startsWith("//"))
    ) {
      return trimmed;
    }
    return "#";
  }

  function routeHref(route, param) {
    return getI18n().buildPath(route, param);
  }

  function isExternalHttp(url) {
    return (
      typeof url === "string" &&
      (url.trim().startsWith("https://") || url.trim().startsWith("http://"))
    );
  }

  function formatDate(isoDate) {
    return getI18n().formatDate(isoDate);
  }

  function getCategoryMeta(category) {
    var p = getI18n().getDict().products || {};
    var cats = p.categories || {};
    if (category === "office") {
      return {
        label: cats.office || "Office",
        className: "category-office"
      };
    }
    if (category === "entertainment") {
      return {
        label: cats.entertainment || "Media",
        className: "category-media"
      };
    }
    return {
      label: cats.utilities || "Utility",
      className: "category-utility"
    };
  }

  function getMonogram(name) {
    var words = String(name || "MS")
      .trim()
      .split(/[\s.-]+/)
      .filter(Boolean);
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return String(words[0] || "MS").slice(0, 2).toUpperCase();
  }

  function renderBrandLogo(studio, className) {
    if (studio && studio.logo) {
      return (
        '<img src="' +
        escapeHtml(sanitizeHref(studio.logo)) +
        '" alt="" class="' +
        className +
        '" />'
      );
    }
    return window.MeoUIcons.brandMark;
  }

  function renderProjectVisual(project, className) {
    var versionLabel = project.version ? escapeHtml(project.version) : "";

    if (project.icon) {
      return (
        '<div class="' +
        className +
        ' project-visual-icon" aria-hidden="true">' +
        (versionLabel
          ? '<span class="visual-version tabular">' + versionLabel + "</span>"
          : "") +
        '<div class="app-icon-tile">' +
        '<img src="' +
        escapeHtml(sanitizeHref(project.icon)) +
        '" alt="" class="app-icon-img" loading="lazy" />' +
        "</div>" +
        "</div>"
      );
    }

    var monogram = escapeHtml(getMonogram(project.name));
    return (
      '<div class="' +
      className +
      '" aria-hidden="true">' +
      '<div class="app-icon-tile">' +
      '<span class="hero-dock-fallback">' +
      monogram +
      "</span>" +
      "</div>" +
      "</div>"
    );
  }

  function renderTags(tags) {
    if (!Array.isArray(tags) || tags.length === 0) return "";
    return (
      '<ul class="tag-list project-card-tags">' +
      tags
        .map(function (tag) {
          return '<li class="tag-chip">' + escapeHtml(tag) + "</li>";
        })
        .join("") +
      "</ul>"
    );
  }

  function renderParagraphs(value, className) {
    var list = Array.isArray(value) ? value : value ? [value] : [];
    return list
      .map(function (paragraph) {
        return '<p class="' + className + '">' + escapeHtml(paragraph) + "</p>";
      })
      .join("");
  }

  function renderProjectCard(project, options) {
    var alt = options && options.alt;
    var p = getI18n().getDict().products || {};
    var catMeta = getCategoryMeta(project.category);
    var productUrl = routeHref("product", project.id);

    return (
      '<article class="project-card' +
      (alt ? " project-card-alt" : "") +
      '" data-open-project-card="' +
      escapeHtml(project.id) +
      '">' +
      renderProjectVisual(project, "project-card-visual") +
      '<div class="project-card-head">' +
      '<h3 class="project-card-title">' +
      escapeHtml(project.name) +
      "</h3>" +
      '<span class="category-badge ' +
      catMeta.className +
      '">' +
      escapeHtml(catMeta.label) +
      "</span>" +
      "</div>" +
      '<p class="project-card-desc">' +
      escapeHtml(project.shortDescription) +
      "</p>" +
      renderTags(project.tags) +
      '<div class="project-card-footer">' +
      '<a href="' +
      escapeHtml(productUrl) +
      '" class="text-link text-link-sm" data-route="product" data-project-id="' +
      escapeHtml(project.id) +
      '">' +
      '<span class="text-link-label">' +
      escapeHtml(p.viewDetails || "Learn more") +
      "</span>" +
      '<span class="text-link-arrow" aria-hidden="true">›</span>' +
      "</a>" +
      (project.platform
        ? '<span class="project-card-meta">' +
          escapeHtml(project.platform) +
          "</span>"
        : "") +
      "</div>" +
      "</article>"
    );
  }

  function renderHome(studio, projects) {
    var h = getI18n().getDict().home || {};
    var featured = projects.filter(function (item) {
      return item.featured;
    });
    if (featured.length === 0) {
      featured = projects.slice(0, 4);
    } else {
      featured = featured.slice(0, 4);
    }

    var gridClass =
      featured.length === 4
        ? "project-grid project-grid-four"
        : featured.length === 2
          ? "project-grid project-grid-two"
          : "project-grid";

    return (
      '<section class="hero-band">' +
      '<div class="container">' +
      '<div class="hero-inner">' +
      '<h1 class="hero-title">' +
      escapeHtml(studio.name) +
      "</h1>" +
      '<p class="hero-tagline">' +
      escapeHtml(studio.heroTagline || studio.tagline) +
      "</p>" +
      '<div class="hero-actions">' +
      '<a href="' +
      escapeHtml(routeHref("products")) +
      '" class="btn-primary" data-route="products">' +
      escapeHtml(h.ctaProducts || "Explore products") +
      "</a>" +
      '<a href="' +
      escapeHtml(routeHref("about")) +
      '" class="text-link" data-route="about">' +
      '<span class="text-link-label">' +
      escapeHtml(h.ctaAbout || "About") +
      "</span>" +
      '<span class="text-link-arrow" aria-hidden="true">›</span>' +
      "</a>" +
      "</div>" +
      '<div class="hero-dock" aria-label="' +
      escapeHtml(h.dockAria || "Products") +
      '">' +
      projects
        .map(function (project) {
          return (
            '<a href="' +
            escapeHtml(routeHref("product", project.id)) +
            '" class="hero-dock-item" data-route="product" data-project-id="' +
            escapeHtml(project.id) +
            '" aria-label="' +
            escapeHtml((h.dockViewPrefix || "") + project.name) +
            '">' +
            '<span class="hero-dock-tile">' +
            (project.icon
              ? '<img src="' +
                escapeHtml(sanitizeHref(project.icon)) +
                '" alt="" class="hero-dock-icon" />'
              : '<span class="hero-dock-fallback">' +
                escapeHtml(getMonogram(project.name)) +
                "</span>") +
            "</span>" +
            '<span class="hero-dock-name">' +
            escapeHtml(project.name) +
            "</span>" +
            "</a>"
          );
        })
        .join("") +
      "</div>" +
      "</div>" +
      "</div>" +
      "</section>" +
      '<section class="section-band section-band-subtle">' +
      '<div class="container">' +
      '<div class="section-header-row">' +
      '<h2 class="section-title">' +
      escapeHtml(h.featuredTitle || "Featured products") +
      "</h2>" +
      '<a href="' +
      escapeHtml(routeHref("products")) +
      '" class="text-link" data-route="products">' +
      '<span class="text-link-label">' +
      escapeHtml(h.seeAll || "View all") +
      "</span>" +
      '<span class="text-link-arrow" aria-hidden="true">›</span>' +
      "</a>" +
      "</div>" +
      '<div class="' +
      gridClass +
      '">' +
      featured
        .map(function (project) {
          return renderProjectCard(project, { alt: false });
        })
        .join("") +
      "</div>" +
      "</div>" +
      "</section>" +
      '<section class="section-band">' +
      '<div class="container">' +
      '<div class="section-header-row">' +
      '<h2 class="section-title">' +
      escapeHtml(h.approachTitle || "Approach") +
      "</h2>" +
      '<a href="' +
      escapeHtml(routeHref("support")) +
      '" class="text-link" data-route="support">' +
      '<span class="text-link-label">' +
      escapeHtml(h.approachCta || "Support & licensing") +
      "</span>" +
      '<span class="text-link-arrow" aria-hidden="true">›</span>' +
      "</a>" +
      "</div>" +
      '<div class="principles-grid">' +
      studio.principles
        .map(function (item) {
          return (
            '<div class="principle-item">' +
            '<span class="principle-index tabular">' +
            escapeHtml(item.index) +
            "</span>" +
            '<h3 class="principle-title">' +
            escapeHtml(item.title) +
            "</h3>" +
            '<p class="principle-desc">' +
            escapeHtml(item.description) +
            "</p>" +
            "</div>"
          );
        })
        .join("") +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderProductsGrid(projects, filter) {
    var p = getI18n().getDict().products || {};

    if (filter === "all") {
      var officeItems = projects.filter(function (item) {
        return item.group === "office";
      });
      var toolItems = projects.filter(function (item) {
        return item.group !== "office";
      });

      if (officeItems.length > 0 && toolItems.length > 0) {
        var officeGridClass =
          officeItems.length === 4
            ? "project-grid project-grid-four"
            : officeItems.length === 2
              ? "project-grid project-grid-two"
              : "project-grid";
        var toolsGridClass =
          toolItems.length === 4
            ? "project-grid project-grid-four"
            : toolItems.length === 2
              ? "project-grid project-grid-two"
              : "project-grid";

        return (
          '<div class="product-group-block">' +
          '<div class="product-group-head">' +
          '<h2 class="product-group-title">' +
          escapeHtml(p.groupOfficeTitle || "Office suite") +
          "</h2>" +
          (p.groupOfficeLead
            ? '<p class="product-group-lead">' +
              escapeHtml(p.groupOfficeLead) +
              "</p>"
            : "") +
          "</div>" +
          '<div class="' +
          officeGridClass +
          '">' +
          officeItems
            .map(function (project) {
              return renderProjectCard(project, { alt: true });
            })
            .join("") +
          "</div>" +
          "</div>" +
          '<div class="product-group-block">' +
          '<div class="product-group-head">' +
          '<h2 class="product-group-title">' +
          escapeHtml(p.groupToolsTitle || "Utilities & daily apps") +
          "</h2>" +
          (p.groupToolsLead
            ? '<p class="product-group-lead">' +
              escapeHtml(p.groupToolsLead) +
              "</p>"
            : "") +
          "</div>" +
          '<div class="' +
          toolsGridClass +
          '">' +
          toolItems
            .map(function (project) {
              return renderProjectCard(project, { alt: true });
            })
            .join("") +
          "</div>" +
          "</div>"
        );
      }
    }

    var filtered =
      filter === "all"
        ? projects
        : projects.filter(function (item) {
            return item.group === filter;
          });

    if (filtered.length === 0) {
      return (
        '<div class="empty-state">' +
        "<p>" +
        escapeHtml(p.emptyState || "No products found.") +
        "</p>" +
        "</div>"
      );
    }

    var gridClass =
      filtered.length === 4
        ? "project-grid project-grid-four"
        : filtered.length === 2
          ? "project-grid project-grid-two"
          : "project-grid";

    return (
      '<div class="' +
      gridClass +
      '">' +
      filtered
        .map(function (project) {
          return renderProjectCard(project, { alt: true });
        })
        .join("") +
      "</div>"
    );
  }

  function renderProducts(projects, activeFilter) {
    var i18n = getI18n();
    var p = i18n.getDict().products || {};
    var officeCount = projects.filter(function (item) {
      return item.group === "office";
    }).length;
    var toolsCount = projects.length - officeCount;

    var filters = [
      { id: "all", label: p.filterAll || "All", count: projects.length },
      { id: "office", label: p.filterOffice || "Office suite", count: officeCount },
      { id: "tools", label: p.filterTools || "Utilities & media", count: toolsCount }
    ];

    var currentCount =
      activeFilter === "all"
        ? projects.length
        : activeFilter === "office"
          ? officeCount
          : toolsCount;

    return (
      '<section class="page-header">' +
      '<div class="container">' +
      '<h1 class="page-title">' +
      escapeHtml(p.title || "Products") +
      "</h1>" +
      '<p class="page-lead">' +
      escapeHtml(p.lead || "") +
      "</p>" +
      "</div>" +
      "</section>" +
      '<section class="products-grid-wrap">' +
      '<div class="container">' +
      '<div class="products-toolbar">' +
      '<div class="segmented-control" id="status-filter" role="tablist" aria-label="' +
      escapeHtml(p.filterAria || "Filter") +
      '">' +
      '<span class="segment-indicator" id="filter-indicator" aria-hidden="true"></span>' +
      filters
        .map(function (filter) {
          var isActive = filter.id === activeFilter;
          return (
            '<button type="button" role="tab" aria-selected="' +
            (isActive ? "true" : "false") +
            '" class="segment-btn' +
            (isActive ? " active" : "") +
            '" data-filter="' +
            escapeHtml(filter.id) +
            '">' +
            "<span>" +
            escapeHtml(filter.label) +
            "</span>" +
            '<span class="segment-count tabular">' +
            escapeHtml(filter.count) +
            "</span>" +
            "</button>"
          );
        })
        .join("") +
      "</div>" +
      '<p class="products-count tabular" id="products-count">' +
      escapeHtml(
        i18n.formatTemplate(p.showingCount, {
          count: currentCount,
          total: projects.length
        })
      ) +
      "</p>" +
      "</div>" +
      '<div id="products-list">' +
      renderProductsGrid(projects, activeFilter) +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderProductDetail(project, allProjects) {
    var i18n = getI18n();
    var dict = i18n.getDict();
    var pDict = dict.products || {};
    var pd = dict.productPage || {};

    if (!project) {
      return (
        '<section class="pd-hero"><div class="container"><div class="empty-state">' +
        "<p>" +
        escapeHtml(pd.notFound || "Product not found.") +
        "</p>" +
        '<a href="' +
        escapeHtml(routeHref("products")) +
        '" class="text-link" data-route="products">' +
        '<span class="text-link-label">' +
        escapeHtml(pd.backToProducts || "All products") +
        "</span>" +
        "</a></div></div></section>"
      );
    }

    var safeLink = sanitizeHref(project.link);
    var isExternal = isExternalHttp(safeLink);
    var linkAttrs = isExternal
      ? ' target="_blank" rel="noopener noreferrer"'
      : "";
    var safeWebsite = project.websiteUrl ? sanitizeHref(project.websiteUrl) : "";
    var catMeta = getCategoryMeta(project.category);
    var siblings = allProjects
      .filter(function (item) {
        return item.id !== project.id;
      })
      .slice(0, 3);

    var showcaseHtml = "";
    if (Array.isArray(project.screens) && project.screens.length > 0) {
      var mainScreen = project.screens[0];
      var subScreens = project.screens.slice(1);
      showcaseHtml =
        '<section class="section-band section-band-subtle pd-showcase-band">' +
        '<div class="container">' +
        '<figure class="pd-screen-hero">' +
        '<button type="button" class="pd-screen-btn" data-open-lightbox="' +
        escapeHtml(sanitizeHref(mainScreen.src)) +
        '" data-lightbox-caption="' +
        escapeHtml(mainScreen.caption || project.name) +
        '" data-lightbox-index="0">' +
        '<img src="' +
        escapeHtml(sanitizeHref(mainScreen.src)) +
        '" alt="' +
        escapeHtml(mainScreen.caption || project.name) +
        '" />' +
        "</button>" +
        (mainScreen.caption
          ? '<figcaption class="pd-screen-caption">' +
            escapeHtml(mainScreen.caption) +
            "</figcaption>"
          : "") +
        "</figure>" +
        (subScreens.length > 0
          ? '<div class="pd-screen-grid">' +
            subScreens
              .map(function (screen, idx) {
                return (
                  '<figure class="pd-screen-card">' +
                  '<button type="button" class="pd-screen-btn" data-open-lightbox="' +
                  escapeHtml(sanitizeHref(screen.src)) +
                  '" data-lightbox-caption="' +
                  escapeHtml(screen.caption || project.name) +
                  '" data-lightbox-index="' +
                  escapeHtml(idx + 1) +
                  '">' +
                  '<img src="' +
                  escapeHtml(sanitizeHref(screen.src)) +
                  '" alt="' +
                  escapeHtml(screen.caption || project.name) +
                  '" loading="lazy" />' +
                  "</button>" +
                  (screen.caption
                    ? '<figcaption class="pd-screen-caption">' +
                      escapeHtml(screen.caption) +
                      "</figcaption>"
                    : "") +
                  "</figure>"
                );
              })
              .join("") +
            "</div>"
          : "") +
        "</div>" +
        "</section>";
    } else if (Array.isArray(project.highlights) && project.highlights.length > 0) {
      showcaseHtml =
        '<section class="section-band section-band-subtle">' +
        '<div class="container">' +
        '<div class="pd-pillars-grid">' +
        project.highlights
          .map(function (text, index) {
            return (
              '<div class="pd-pillar-card">' +
              '<span class="principle-index tabular">' +
              escapeHtml(String(index + 1).padStart(2, "0")) +
              "</span>" +
              '<p class="pd-pillar-text">' +
              escapeHtml(text) +
              "</p>" +
              "</div>"
            );
          })
          .join("") +
        "</div>" +
        "</div>" +
        "</section>";
    }

    var features = Array.isArray(project.features) ? project.features : [];
    var specs = Array.isArray(project.specs) ? project.specs : [];
    var releaseNotes = Array.isArray(project.releaseNotes)
      ? project.releaseNotes
      : [];
    var installGuide =
      pd.installGuides && pd.installGuides[project.installType]
        ? pd.installGuides[project.installType]
        : null;
    var legalNote =
      project.legal && project.legal.usageScope
        ? i18n.formatTemplate(pd.legalFootnote, {
            scope: project.legal.usageScope
          })
        : pd.legalFootnoteDefault || "";

    return (
      '<section class="pd-hero">' +
      '<div class="container">' +
      '<div class="pd-breadcrumb">' +
      '<a href="' +
      escapeHtml(routeHref("products")) +
      '" class="text-link text-link-sm text-link-mono" data-route="products">' +
      '<span aria-hidden="true">‹</span>' +
      '<span class="text-link-label">' +
      escapeHtml(pd.backToProducts || "All products") +
      "</span>" +
      "</a>" +
      "</div>" +
      '<div class="pd-hero-inner">' +
      '<div class="pd-icon-tile">' +
      (project.icon
        ? '<img src="' +
          escapeHtml(sanitizeHref(project.icon)) +
          '" alt="" class="app-icon-img" />'
        : '<span class="hero-dock-fallback">' +
          escapeHtml(getMonogram(project.name)) +
          "</span>") +
      "</div>" +
      '<div class="pd-meta-line">' +
      '<span class="category-badge ' +
      catMeta.className +
      '">' +
      escapeHtml(catMeta.label) +
      "</span>" +
      (project.version
        ? '<span class="pd-version tabular">' +
          escapeHtml(project.version) +
          "</span>"
        : "") +
      (project.platform
        ? '<span class="pd-version">' + escapeHtml(project.platform) + "</span>"
        : "") +
      (pDict.freePersonal
        ? '<span class="pd-version pd-version-free">' +
          escapeHtml(pDict.freePersonal) +
          "</span>"
        : "") +
      "</div>" +
      '<h1 class="pd-title">' +
      escapeHtml(project.name) +
      "</h1>" +
      '<p class="pd-lead">' +
      escapeHtml(project.shortDescription) +
      "</p>" +
      '<div class="pd-actions">' +
      '<a href="' +
      escapeHtml(safeLink) +
      '" class="btn-primary"' +
      linkAttrs +
      ">" +
      "<span>" +
      escapeHtml(project.linkLabel) +
      "</span>" +
      (isExternal ? window.MeoUIcons.arrowUpRight : "") +
      "</a>" +
      (safeWebsite
        ? '<a href="' +
          escapeHtml(safeWebsite) +
          '" class="text-link" target="_blank" rel="noopener noreferrer">' +
          '<span class="text-link-label">' +
          escapeHtml(project.websiteLabel || "Website") +
          "</span>" +
          '<span class="text-link-arrow" aria-hidden="true">›</span>' +
          "</a>"
        : "") +
      "</div>" +
      "</div>" +
      "</div>" +
      "</section>" +
      showcaseHtml +
      '<section class="section-band">' +
      '<div class="container">' +
      '<div class="pd-overview">' +
      '<h2 class="pd-section-heading">' +
      escapeHtml(pd.overviewTitle || "Overview") +
      "</h2>" +
      '<div class="pd-overview-body">' +
      renderParagraphs(
        project.longDescription && project.longDescription.length
          ? project.longDescription
          : [project.shortDescription],
        "pd-paragraph"
      ) +
      "</div>" +
      "</div>" +
      (features.length > 0
        ? '<div class="pd-features">' +
          '<h2 class="pd-subsection-heading">' +
          escapeHtml(pd.featuresTitle || "What it helps you do") +
          "</h2>" +
          '<div class="pd-features-grid">' +
          features
            .map(function (feat) {
              return (
                '<div class="pd-feature-card">' +
                '<h3 class="pd-feature-title">' +
                escapeHtml(feat.title) +
                "</h3>" +
                '<p class="pd-feature-desc">' +
                escapeHtml(feat.description) +
                "</p>" +
                "</div>"
              );
            })
            .join("") +
          "</div>" +
          "</div>"
        : "") +
      (installGuide || releaseNotes.length > 0
        ? '<div class="pd-guidance-grid">' +
          (installGuide
            ? '<div class="pd-info-panel">' +
              '<div class="pd-panel-eyebrow">' +
              escapeHtml(pd.installTitle || "Installation") +
              "</div>" +
              '<h3 class="pd-panel-title">' +
              escapeHtml(installGuide.title) +
              "</h3>" +
              (installGuide.note
                ? '<p class="pd-panel-note">' +
                  escapeHtml(installGuide.note) +
                  "</p>"
                : "") +
              '<ol class="pd-step-list">' +
              (installGuide.steps || [])
                .map(function (step, idx) {
                  return (
                    '<li class="pd-step-item">' +
                    '<span class="pd-step-num tabular">' +
                    escapeHtml(idx + 1) +
                    "</span>" +
                    "<span>" +
                    escapeHtml(step) +
                    "</span>" +
                    "</li>"
                  );
                })
                .join("") +
              "</ol>" +
              "</div>"
            : "") +
          (releaseNotes.length > 0
            ? '<div class="pd-info-panel">' +
              '<div class="pd-panel-eyebrow">' +
              escapeHtml(pd.releaseTitle || "Latest release") +
              "</div>" +
              '<div class="pd-release-head">' +
              '<h3 class="pd-panel-title tabular">' +
              escapeHtml(project.version || "") +
              "</h3>" +
              (project.releaseDate
                ? '<span class="pd-release-date tabular">' +
                  escapeHtml(
                    i18n.formatTemplate(pd.releasedOn || "{date}", {
                      date: formatDate(project.releaseDate)
                    })
                  ) +
                  "</span>"
                : "") +
              "</div>" +
              '<ul class="pd-bullet-list">' +
              releaseNotes
                .map(function (note) {
                  return '<li class="pd-bullet-item">' + escapeHtml(note) + "</li>";
                })
                .join("") +
              "</ul>" +
              "</div>"
            : "") +
          "</div>"
        : "") +
      (specs.length > 0
        ? '<div class="pd-specs-wrap">' +
          '<h2 class="pd-subsection-heading">' +
          escapeHtml(pd.detailsTitle || "Details") +
          "</h2>" +
          '<dl class="pd-specs">' +
          specs
            .map(function (row) {
              return (
                '<div class="pd-spec-row">' +
                "<dt>" +
                escapeHtml(row.label) +
                "</dt>" +
                "<dd>" +
                escapeHtml(row.value) +
                "</dd>" +
                "</div>"
              );
            })
            .join("") +
          '<div class="pd-spec-row">' +
          "<dt>" +
          escapeHtml(pd.licenseLabel || "License & pricing") +
          "</dt>" +
          '<dd class="pd-spec-inline">' +
          "<span>" +
          escapeHtml(pd.licenseValue || "") +
          "</span> " +
          '<a href="' +
          escapeHtml(routeHref("support")) +
          '" class="inline-email-link" data-route="support">' +
          escapeHtml(pd.licensingLink || "Commercial licensing") +
          " ›</a>" +
          "</dd>" +
          "</div>" +
          (project.contactEmail
            ? '<div class="pd-spec-row">' +
              "<dt>" +
              escapeHtml(pd.supportLabel || "Support") +
              "</dt>" +
              '<dd class="pd-spec-email-row">' +
              '<a href="mailto:' +
              escapeHtml(project.contactEmail) +
              '" class="inline-email-link">' +
              escapeHtml(project.contactEmail) +
              "</a>" +
              '<button type="button" class="btn-subtle btn-copy-xs" data-copy-text="' +
              escapeHtml(project.contactEmail) +
              '" data-copy-label="' +
              escapeHtml(project.contactEmail) +
              '">' +
              window.MeoUIcons.copy +
              "<span>" +
              escapeHtml(pd.copyEmailBtn || "Copy") +
              "</span>" +
              "</button>" +
              "</dd>" +
              "</div>"
            : "") +
          "</dl>" +
          "</div>"
        : "") +
      "</div>" +
      "</section>" +
      '<section class="section-band section-band-subtle">' +
      '<div class="container">' +
      '<div class="section-header-row">' +
      '<h2 class="pd-more-heading">' +
      escapeHtml(pd.moreTitle || "More from MeoU Studio") +
      "</h2>" +
      '<a href="' +
      escapeHtml(routeHref("products")) +
      '" class="text-link text-link-sm" data-route="products">' +
      '<span class="text-link-label">' +
      escapeHtml(pd.backToProducts || "All products") +
      "</span>" +
      '<span class="text-link-arrow" aria-hidden="true">›</span>' +
      "</a>" +
      "</div>" +
      '<div class="project-grid">' +
      siblings
        .map(function (item) {
          return renderProjectCard(item, { alt: false });
        })
        .join("") +
      "</div>" +
      '<div class="pd-legal-footer">' +
      '<p class="pd-legal-note">' +
      escapeHtml(legalNote) +
      " " +
      '<a href="' +
      escapeHtml(routeHref("legal", project.id)) +
      '" class="pd-legal-link" data-route="legal" data-project-id="' +
      escapeHtml(project.id) +
      '">' +
      escapeHtml(pd.legalLink || "License & privacy details") +
      " ›</a>" +
      "</p>" +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderSupport(studio) {
    var s = getI18n().getDict().support || {};
    var plans = Array.isArray(s.plans) ? s.plans : [];
    var guides = Array.isArray(s.guides) ? s.guides : [];
    var faqs = Array.isArray(s.faqs) ? s.faqs : [];
    var legalEmail = studio.legalEmail || "legal@meou.com";
    var generalEmail = studio.generalEmail || "meoustudio@meou.com";

    return (
      '<section class="page-header">' +
      '<div class="container">' +
      '<h1 class="page-title">' +
      escapeHtml(s.title || "Support & Licensing") +
      "</h1>" +
      '<p class="page-lead">' +
      escapeHtml(s.lead || "") +
      "</p>" +
      "</div>" +
      "</section>" +
      '<section class="section-band section-band-subtle">' +
      '<div class="container">' +
      '<div class="support-block-head">' +
      '<h2 class="pd-subsection-heading">' +
      escapeHtml(s.licensingTitle || "Licensing") +
      "</h2>" +
      '<p class="support-block-sub">' +
      escapeHtml(s.licensingSub || "") +
      "</p>" +
      "</div>" +
      '<div class="license-plans-grid">' +
      plans
        .map(function (plan) {
          var isCommercial = plan.ctaType === "commercial-email";
          return (
            '<article class="license-plan-card' +
            (isCommercial ? " license-plan-card-accent" : "") +
            '">' +
            '<div class="license-plan-top">' +
            '<span class="category-badge ' +
            (isCommercial ? "category-office" : "category-utility") +
            '">' +
            escapeHtml(plan.badge || "") +
            "</span>" +
            '<h3 class="license-plan-title">' +
            escapeHtml(plan.title || "") +
            "</h3>" +
            '<div class="license-plan-price">' +
            escapeHtml(plan.price || "") +
            "</div>" +
            '<p class="license-plan-price-note">' +
            escapeHtml(plan.priceNote || "") +
            "</p>" +
            "</div>" +
            '<p class="license-plan-desc">' +
            escapeHtml(plan.description || "") +
            "</p>" +
            '<ul class="license-plan-features">' +
            (plan.features || [])
              .map(function (feat) {
                return (
                  '<li class="license-plan-feature">' +
                  '<span class="license-check-icon" aria-hidden="true">' +
                  window.MeoUIcons.check +
                  "</span>" +
                  "<span>" +
                  escapeHtml(feat) +
                  "</span>" +
                  "</li>"
                );
              })
              .join("") +
            "</ul>" +
            '<div class="license-plan-actions">' +
            (isCommercial
              ? '<a href="mailto:' +
                escapeHtml(legalEmail) +
                '" class="btn-primary">' +
                escapeHtml(plan.ctaLabel || "Contact") +
                "</a>" +
                '<button type="button" class="btn-subtle" data-copy-text="' +
                escapeHtml(legalEmail) +
                '" data-copy-label="' +
                escapeHtml(legalEmail) +
                '">' +
                window.MeoUIcons.copy +
                "<span>" +
                escapeHtml(s.copyLegalBtn || legalEmail) +
                "</span>" +
                "</button>"
              : '<a href="' +
                escapeHtml(routeHref(plan.ctaRoute || "products")) +
                '" class="btn-outline" data-route="' +
                escapeHtml(plan.ctaRoute || "products") +
                '">' +
                escapeHtml(plan.ctaLabel || "Browse products") +
                "</a>") +
            "</div>" +
            "</article>"
          );
        })
        .join("") +
      "</div>" +
      "</div>" +
      "</section>" +
      '<section class="section-band">' +
      '<div class="container">' +
      '<div class="support-block-head">' +
      '<h2 class="pd-subsection-heading">' +
      escapeHtml(s.installTitle || "Installation guides") +
      "</h2>" +
      '<p class="support-block-sub">' +
      escapeHtml(s.installSub || "") +
      "</p>" +
      "</div>" +
      '<div class="pd-guidance-grid pd-guidance-grid-flush">' +
      guides
        .map(function (guide) {
          return (
            '<div class="pd-info-panel">' +
            '<div class="pd-panel-eyebrow">' +
            escapeHtml(guide.badge || "") +
            "</div>" +
            '<h3 class="pd-panel-title">' +
            escapeHtml(guide.title || "") +
            "</h3>" +
            (guide.summary
              ? '<p class="pd-panel-note">' + escapeHtml(guide.summary) + "</p>"
              : "") +
            '<ol class="pd-step-list">' +
            (guide.steps || [])
              .map(function (step, idx) {
                return (
                  '<li class="pd-step-item">' +
                  '<span class="pd-step-num tabular">' +
                  escapeHtml(idx + 1) +
                  "</span>" +
                  "<span>" +
                  escapeHtml(step) +
                  "</span>" +
                  "</li>"
                );
              })
              .join("") +
            "</ol>" +
            "</div>"
          );
        })
        .join("") +
      "</div>" +
      "</div>" +
      "</section>" +
      '<section class="section-band section-band-subtle">' +
      '<div class="container">' +
      '<div class="faq-wrap">' +
      '<h2 class="pd-subsection-heading">' +
      escapeHtml(s.faqTitle || "FAQ") +
      "</h2>" +
      '<div class="faq-list">' +
      faqs
        .map(function (item, index) {
          return (
            '<details class="faq-item"' +
            (index === 0 ? " open" : "") +
            ">" +
            '<summary class="faq-summary">' +
            '<span class="faq-question">' +
            escapeHtml(item.q) +
            "</span>" +
            '<span class="faq-chevron" aria-hidden="true">' +
            window.MeoUIcons.chevronDown +
            "</span>" +
            "</summary>" +
            '<p class="faq-answer">' +
            escapeHtml(item.a) +
            "</p>" +
            "</details>"
          );
        })
        .join("") +
      "</div>" +
      "</div>" +
      '<div class="support-contact-bar">' +
      "<div>" +
      '<h3 class="support-contact-title">' +
      escapeHtml(s.contactTitle || "Need help?") +
      "</h3>" +
      '<p class="support-contact-sub">' +
      escapeHtml(s.contactSub || "") +
      "</p>" +
      "</div>" +
      '<div class="support-contact-actions">' +
      '<a href="mailto:' +
      escapeHtml(generalEmail) +
      '" class="btn-primary">' +
      escapeHtml(s.generalEmailCta || generalEmail) +
      "</a>" +
      '<button type="button" class="btn-subtle" data-copy-text="' +
      escapeHtml(generalEmail) +
      '" data-copy-label="' +
      escapeHtml(generalEmail) +
      '">' +
      window.MeoUIcons.copy +
      "<span>" +
      escapeHtml(generalEmail) +
      "</span>" +
      "</button>" +
      '<a href="' +
      escapeHtml(routeHref("about")) +
      '" class="text-link text-link-sm" data-route="about">' +
      '<span class="text-link-label">' +
      escapeHtml(s.allEmailsLink || "All emails") +
      "</span>" +
      '<span class="text-link-arrow" aria-hidden="true">›</span>' +
      "</a>" +
      "</div>" +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderUninstall(project, studio, fallbackId) {
    var i18n = getI18n();
    var u = i18n.getDict().uninstall || {};
    var displayName = project
      ? project.name
      : fallbackId
        ? String(fallbackId).replace(/[-_]+/g, " ")
        : studio.name;
    var supportEmail =
      (project && project.contactEmail) || studio.generalEmail || "";
    var subject = encodeURIComponent(
      i18n.formatTemplate(u.emailSubject || "{name} feedback", {
        name: displayName
      })
    );

    return (
      '<section class="uninstall-band">' +
      '<div class="container">' +
      '<div class="uninstall-inner">' +
      '<div class="uninstall-icon-tile">' +
      (project && project.icon
        ? '<img src="' +
          escapeHtml(sanitizeHref(project.icon)) +
          '" alt="" class="app-icon-img" />'
        : renderBrandLogo(studio, "uninstall-brand-img")) +
      "</div>" +
      '<h1 class="uninstall-title">' +
      escapeHtml(
        i18n.formatTemplate(u.heading || "Thank you for using {name}.", {
          name: displayName
        })
      ) +
      "</h1>" +
      renderParagraphs(
        [
          i18n.formatTemplate(u.message1 || "", { name: displayName }),
          u.message2 || ""
        ].filter(Boolean),
        "uninstall-desc"
      ) +
      '<div class="uninstall-actions">' +
      (supportEmail
        ? '<a href="mailto:' +
          escapeHtml(supportEmail) +
          "?subject=" +
          subject +
          '" class="btn-outline">' +
          escapeHtml(u.feedbackBtn || "Send feedback") +
          "</a>"
        : "") +
      '<a href="' +
      escapeHtml(routeHref("home")) +
      '" class="text-link" data-route="home">' +
      '<span class="text-link-label">' +
      escapeHtml(u.homeLink || "Back to MeoU Studio") +
      "</span>" +
      '<span class="text-link-arrow" aria-hidden="true">›</span>' +
      "</a>" +
      (project
        ? '<a href="' +
          escapeHtml(routeHref("product", project.id)) +
          '" class="text-link text-link-sm text-link-mono" data-route="product" data-project-id="' +
          escapeHtml(project.id) +
          '">' +
          '<span class="text-link-label">' +
          escapeHtml(u.reinstallLink || "Reinstall anytime") +
          "</span>" +
          '<span class="text-link-arrow" aria-hidden="true">›</span>' +
          "</a>"
        : "") +
      "</div>" +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderNotFound() {
    var nf = getI18n().getDict().notFound || {};
    return (
      '<section class="not-found-band">' +
      '<div class="container">' +
      '<div class="not-found-inner">' +
      '<div class="not-found-code tabular" aria-hidden="true">404</div>' +
      '<h1 class="not-found-title">' +
      escapeHtml(nf.heading || "Page not found.") +
      "</h1>" +
      '<p class="not-found-desc">' +
      escapeHtml(
        nf.message ||
          "The page you're looking for doesn't exist or may have moved."
      ) +
      "</p>" +
      '<div class="not-found-actions">' +
      '<a href="' +
      escapeHtml(routeHref("home")) +
      '" class="btn-primary" data-route="home">' +
      escapeHtml(nf.homeBtn || "Back to home") +
      "</a>" +
      '<a href="' +
      escapeHtml(routeHref("products")) +
      '" class="text-link" data-route="products">' +
      '<span class="text-link-label">' +
      escapeHtml(nf.productsLink || "Explore products") +
      "</span>" +
      '<span class="text-link-arrow" aria-hidden="true">›</span>' +
      "</a>" +
      "</div>" +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderLegalDossier(project, studio) {
    var i18n = getI18n();
    var l = i18n.getDict().legal || {};
    var legalEmail = (studio && studio.legalEmail) || "legal@meou.com";

    if (!project) {
      return (
        '<div class="empty-state">' +
        "<p>" +
        escapeHtml(l.emptyState || "") +
        "</p>" +
        "</div>"
      );
    }

    var legal = project.legal || {};
    var catMeta = getCategoryMeta(project.category);
    var appEmail = legal.contactEmail || project.contactEmail || "";
    var legalSections = [
      {
        num: "01",
        title: l.secTerms,
        body: renderParagraphs(
          legal.terms || l.missingData,
          "legal-section-body"
        )
      },
      {
        num: "02",
        title: l.secPrivacy,
        body: renderParagraphs(
          legal.privacyNote || l.missingData,
          "legal-section-body"
        )
      }
    ];

    if (legal.commercialNote) {
      legalSections.push({
        num: "03",
        title: l.secCommercial,
        body: renderParagraphs(legal.commercialNote, "legal-section-body")
      });
    }

    if (legal.warrantyNote) {
      legalSections.push({
        num: String(legalSections.length + 1).padStart(2, "0"),
        title: l.secWarranty,
        body: renderParagraphs(legal.warrantyNote, "legal-section-body")
      });
    }

    if (legal.thirdPartyNotice) {
      legalSections.push({
        num: String(legalSections.length + 1).padStart(2, "0"),
        title: l.secThirdParty,
        body: renderParagraphs(legal.thirdPartyNotice, "legal-section-body")
      });
    }

    return (
      '<article class="legal-dossier" id="legal-dossier">' +
      '<div class="legal-dossier-head">' +
      "<div>" +
      '<div class="modal-meta-row">' +
      '<span class="category-badge ' +
      catMeta.className +
      '">' +
      escapeHtml(catMeta.label) +
      "</span>" +
      (project.version
        ? '<span class="modal-version tabular">' +
          escapeHtml(project.version) +
          "</span>"
        : "") +
      "</div>" +
      '<h2 class="legal-dossier-title">' +
      escapeHtml(project.name) +
      "</h2>" +
      '<p class="legal-updated tabular">' +
      escapeHtml(
        i18n.formatTemplate(l.updatedAt, {
          date: formatDate(legal.lastUpdated)
        })
      ) +
      "</p>" +
      "</div>" +
      '<a href="' +
      escapeHtml(routeHref("product", project.id)) +
      '" class="btn-outline" data-route="product" data-project-id="' +
      escapeHtml(project.id) +
      '">' +
      escapeHtml(l.viewProduct || "View product") +
      "</a>" +
      "</div>" +
      '<div class="legal-grid">' +
      "<div>" +
      '<div class="legal-field-label">' +
      escapeHtml(l.licenseLabel) +
      "</div>" +
      '<div class="legal-field-value">' +
      escapeHtml(legal.license || l.missingData) +
      "</div>" +
      "</div>" +
      "<div>" +
      '<div class="legal-field-label">' +
      escapeHtml(l.copyrightLabel) +
      "</div>" +
      '<div class="legal-field-value">' +
      escapeHtml(legal.copyrightOwner || "MeoU Studio") +
      "</div>" +
      "</div>" +
      (legal.usageScope
        ? "<div>" +
          '<div class="legal-field-label">' +
          escapeHtml(l.scopeLabel) +
          "</div>" +
          '<div class="legal-field-value">' +
          escapeHtml(legal.usageScope) +
          "</div>" +
          "</div>"
        : "") +
      (appEmail
        ? "<div>" +
          '<div class="legal-field-label">' +
          escapeHtml(l.emailLabel) +
          "</div>" +
          '<div class="legal-field-value"><a class="inline-email-link" href="mailto:' +
          escapeHtml(appEmail) +
          '">' +
          escapeHtml(appEmail) +
          "</a></div>" +
          "</div>"
        : "") +
      "</div>" +
      legalSections
        .map(function (section) {
          return (
            '<div class="legal-section">' +
            '<div class="legal-section-head">' +
            '<span class="legal-section-num tabular">' +
            escapeHtml(section.num) +
            "</span>" +
            '<h3 class="legal-section-title">' +
            escapeHtml(section.title) +
            "</h3>" +
            "</div>" +
            section.body +
            "</div>"
          );
        })
        .join("") +
      '<div class="legal-dossier-actions">' +
      '<button type="button" class="btn-subtle" data-copy-legal="' +
      escapeHtml(project.id) +
      '">' +
      window.MeoUIcons.copy +
      "<span>" +
      escapeHtml(l.copyBtn || "Copy") +
      "</span>" +
      "</button>" +
      '<div class="legal-action-links">' +
      '<a href="mailto:' +
      escapeHtml(legalEmail) +
      '" class="text-link text-link-sm text-link-mono">' +
      '<span class="text-link-label">' +
      escapeHtml(legalEmail) +
      "</span>" +
      "</a>" +
      '<a href="' +
      escapeHtml(routeHref("terms")) +
      '" class="text-link text-link-sm" data-route="terms">' +
      '<span class="text-link-label">' +
      escapeHtml(l.generalTermsLink || "Terms") +
      "</span>" +
      '<span class="text-link-arrow" aria-hidden="true">›</span>' +
      "</a>" +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  function renderLegal(projects, selectedId, studio) {
    var dict = getI18n().getDict();
    var l = dict.legal || {};
    var pDict = dict.products || {};
    var selectedProject =
      projects.find(function (item) {
        return item.id === selectedId;
      }) || projects[0];

    return (
      '<section class="page-header">' +
      '<div class="container">' +
      '<h1 class="page-title">' +
      escapeHtml(l.title || "Product Legal") +
      "</h1>" +
      '<p class="page-lead">' +
      escapeHtml(l.lead || "") +
      "</p>" +
      "</div>" +
      "</section>" +
      '<section class="container legal-page-wrap">' +
      '<div class="legal-layout">' +
      '<aside class="legal-sidebar" aria-label="' +
      escapeHtml(l.selectProjectAria || "Select product") +
      '">' +
      projects
        .map(function (project) {
          var active = selectedProject && project.id === selectedProject.id;
          var license =
            project.shortLicense ||
            (project.legal && project.legal.license
              ? project.legal.license
              : l.missingData);
          var updated =
            project.legal && project.legal.lastUpdated
              ? formatDate(project.legal.lastUpdated)
              : "";

          return (
            '<button type="button" class="legal-nav-btn' +
            (active ? " active" : "") +
            '" aria-pressed="' +
            (active ? "true" : "false") +
            '" data-select-legal="' +
            escapeHtml(project.id) +
            '">' +
            '<span class="legal-nav-head">' +
            (project.icon
              ? '<img src="' +
                escapeHtml(sanitizeHref(project.icon)) +
                '" alt="" class="legal-nav-icon" />'
              : "") +
            '<span class="legal-nav-name">' +
            escapeHtml(project.name) +
            "</span>" +
            "</span>" +
            '<span class="legal-nav-meta">' +
            "<span>" +
            escapeHtml(license) +
            "</span>" +
            '<span class="tabular">' +
            escapeHtml(updated) +
            "</span>" +
            "</span>" +
            "</button>"
          );
        })
        .join("") +
      "</aside>" +
      '<div id="legal-dossier-wrap">' +
      renderLegalDossier(selectedProject, studio) +
      "</div>" +
      "</div>" +
      (pDict.gridFootnote
        ? '<p class="grid-footnote">' + escapeHtml(pDict.gridFootnote) + "</p>"
        : "") +
      "</section>"
    );
  }

  function renderArticleWithToc(docData, labels, idPrefix) {
    var i18n = getI18n();
    var sections = Array.isArray(docData.sections) ? docData.sections : [];

    return (
      '<section class="page-header">' +
      '<div class="container">' +
      '<h1 class="page-title">' +
      escapeHtml(docData.title) +
      "</h1>" +
      '<p class="page-lead">' +
      escapeHtml(docData.lead) +
      "</p>" +
      "</div>" +
      "</section>" +
      '<section class="container">' +
      '<div class="terms-layout">' +
      '<aside class="terms-toc" aria-label="' +
      escapeHtml(labels.tocAria || "Contents") +
      '">' +
      '<div class="terms-toc-title">' +
      escapeHtml(labels.tocTitle || "Contents") +
      "</div>" +
      '<ul class="terms-toc-list">' +
      sections
        .map(function (section, index) {
          return (
            '<li><button type="button" class="terms-toc-link' +
            (index === 0 ? " active" : "") +
            '" data-scroll-section="' +
            escapeHtml(idPrefix + "-" + section.id) +
            '">' +
            escapeHtml(index + 1) +
            ". " +
            escapeHtml(section.title) +
            "</button></li>"
          );
        })
        .join("") +
      "</ul>" +
      "</aside>" +
      '<div class="terms-article">' +
      '<div class="terms-updated-bar tabular">' +
      escapeHtml(
        i18n.formatTemplate(labels.lastUpdated, {
          date: formatDate(docData.lastUpdated)
        })
      ) +
      "</div>" +
      sections
        .map(function (section, index) {
          return (
            '<section class="terms-section" id="' +
            escapeHtml(idPrefix + "-" + section.id) +
            '">' +
            '<div class="terms-section-head">' +
            '<span class="terms-section-num tabular">' +
            escapeHtml(String(index + 1).padStart(2, "0")) +
            "</span>" +
            '<h2 class="terms-section-title">' +
            escapeHtml(section.title) +
            "</h2>" +
            "</div>" +
            renderParagraphs(section.content, "terms-paragraph") +
            "</section>"
          );
        })
        .join("") +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderTerms(studio) {
    var tDict = getI18n().getDict().terms || {};
    return renderArticleWithToc(studio.terms, tDict, "terms");
  }

  function renderPrivacy(studio) {
    var pDict = getI18n().getDict().privacy || {};
    return renderArticleWithToc(studio.privacy, pDict, "privacy");
  }

  function renderAbout(studio, projects) {
    var aDict = getI18n().getDict().about || {};
    var about = studio.about;
    var chapters = Array.isArray(about.chapters) ? about.chapters : [];
    var appContacts = (projects || []).filter(function (project) {
      return Boolean(project.contactEmail);
    });

    return (
      '<section class="page-header">' +
      '<div class="container">' +
      '<h1 class="page-title">' +
      escapeHtml(about.heading) +
      "</h1>" +
      (about.lead
        ? '<p class="page-lead about-lead">' + escapeHtml(about.lead) + "</p>"
        : "") +
      "</div>" +
      "</section>" +
      '<section class="container">' +
      '<div class="about-chapters">' +
      chapters
        .map(function (chapter) {
          return (
            '<div class="about-chapter">' +
            '<div class="about-chapter-meta">' +
            '<span class="about-chapter-label">' +
            escapeHtml(chapter.label) +
            "</span>" +
            "</div>" +
            '<div class="about-chapter-content">' +
            '<h2 class="about-chapter-title">' +
            escapeHtml(chapter.title) +
            "</h2>" +
            renderParagraphs(chapter.paragraphs, "about-paragraph") +
            "</div>" +
            "</div>"
          );
        })
        .join("") +
      (about.closing
        ? '<div class="about-closing"><p class="about-closing-text">' +
          escapeHtml(about.closing) +
          "</p></div>"
        : "") +
      "</div>" +
      '<div class="about-facts">' +
      about.facts
        .map(function (fact) {
          return (
            "<div>" +
            '<div class="about-fact-label">' +
            escapeHtml(fact.label) +
            "</div>" +
            '<div class="about-fact-value tabular">' +
            escapeHtml(fact.value) +
            "</div>" +
            "</div>"
          );
        })
        .join("") +
      "</div>" +
      '<div class="contact-section">' +
      '<h2 class="contact-heading">' +
      escapeHtml(aDict.contactHeading || "Contact") +
      "</h2>" +
      '<p class="contact-sub">' +
      escapeHtml(aDict.contactSub || "") +
      "</p>" +
      '<div class="contact-grid">' +
      studio.contacts
        .map(function (contact) {
          var safeHref = sanitizeHref(contact.href);
          var externalAttrs = isExternalHttp(safeHref)
            ? ' target="_blank" rel="noopener noreferrer"'
            : "";

          return (
            '<div class="contact-card">' +
            '<div class="contact-card-top">' +
            '<span class="contact-label">' +
            escapeHtml(contact.label) +
            "</span>" +
            "</div>" +
            '<div class="contact-value">' +
            escapeHtml(contact.value) +
            "</div>" +
            (contact.note
              ? '<div class="contact-note">' + escapeHtml(contact.note) + "</div>"
              : "") +
            '<div class="contact-actions">' +
            '<a href="' +
            escapeHtml(safeHref) +
            '" class="text-link text-link-sm"' +
            externalAttrs +
            ">" +
            '<span class="text-link-label">' +
            escapeHtml(aDict.openLink || "Open link") +
            "</span>" +
            '<span class="text-link-arrow" aria-hidden="true">›</span>' +
            "</a>" +
            (contact.copyable
              ? '<button type="button" class="btn-subtle" data-copy-text="' +
                escapeHtml(contact.value) +
                '" data-copy-label="' +
                escapeHtml(contact.label) +
                '">' +
                window.MeoUIcons.copy +
                "<span>" +
                escapeHtml(aDict.copyBtn || "Copy") +
                "</span>" +
                "</button>"
              : "") +
            "</div>" +
            "</div>"
          );
        })
        .join("") +
      "</div>" +
      (appContacts.length > 0
        ? '<div class="app-email-directory">' +
          '<h3 class="app-email-heading">' +
          escapeHtml(aDict.appEmailHeading || "Product emails") +
          "</h3>" +
          '<div class="app-email-list">' +
          appContacts
            .map(function (project) {
              return (
                '<div class="app-email-row">' +
                '<div class="app-email-app">' +
                (project.icon
                  ? '<img src="' +
                    escapeHtml(sanitizeHref(project.icon)) +
                    '" alt="" class="app-email-icon" />'
                  : "") +
                '<span class="app-email-name">' +
                escapeHtml(project.name) +
                "</span>" +
                "</div>" +
                '<a href="mailto:' +
                escapeHtml(project.contactEmail) +
                '" class="app-email-addr">' +
                escapeHtml(project.contactEmail) +
                "</a>" +
                '<button type="button" class="btn-subtle app-email-copy" data-copy-text="' +
                escapeHtml(project.contactEmail) +
                '" data-copy-label="' +
                escapeHtml(project.name) +
                '">' +
                window.MeoUIcons.copy +
                "<span>" +
                escapeHtml(aDict.copyBtn || "Copy") +
                "</span>" +
                "</button>" +
                "</div>"
              );
            })
            .join("") +
          "</div>" +
          "</div>"
        : "") +
      "</div>" +
      "</section>"
    );
  }

  function renderFooter(studio, projects) {
    var i18n = getI18n();
    var dict = i18n.getDict();
    var n = dict.nav || {};
    var f = dict.footer || {};
    var primaryContacts = studio.contacts;

    return (
      '<div class="container">' +
      '<div class="footer-grid">' +
      "<div>" +
      '<a href="' +
      escapeHtml(routeHref("home")) +
      '" class="footer-brand" data-route="home">' +
      renderBrandLogo(studio, "footer-logo-img") +
      "<span>" +
      escapeHtml(studio.name) +
      "</span>" +
      "</a>" +
      '<p class="footer-brand-desc">' +
      escapeHtml(f.tagline || studio.tagline) +
      "</p>" +
      "</div>" +
      "<div>" +
      '<div class="footer-col-title">' +
      escapeHtml(f.productsTitle || "Products") +
      "</div>" +
      '<ul class="footer-links">' +
      projects
        .map(function (project) {
          return (
            '<li><a href="' +
            escapeHtml(routeHref("product", project.id)) +
            '" data-route="product" data-project-id="' +
            escapeHtml(project.id) +
            '">' +
            escapeHtml(project.name) +
            "</a></li>"
          );
        })
        .join("") +
      "</ul>" +
      "</div>" +
      "<div>" +
      '<div class="footer-col-title">' +
      escapeHtml(f.resourcesTitle || "Resources & legal") +
      "</div>" +
      '<ul class="footer-links">' +
      '<li><a href="' +
      escapeHtml(routeHref("products")) +
      '" data-route="products">' +
      escapeHtml(n.products || "Products") +
      "</a></li>" +
      '<li><a href="' +
      escapeHtml(routeHref("support")) +
      '" data-route="support">' +
      escapeHtml(n.supportFull || "Support & Licensing") +
      "</a></li>" +
      '<li><a href="' +
      escapeHtml(routeHref("about")) +
      '" data-route="about">' +
      escapeHtml(n.aboutFull || "About & Contact") +
      "</a></li>" +
      '<li><a href="' +
      escapeHtml(routeHref("privacy")) +
      '" data-route="privacy">' +
      escapeHtml(n.privacyFull || "Privacy Policy") +
      "</a></li>" +
      '<li><a href="' +
      escapeHtml(routeHref("terms")) +
      '" data-route="terms">' +
      escapeHtml(n.termsFull || "Terms & Conditions") +
      "</a></li>" +
      '<li><a href="' +
      escapeHtml(routeHref("legal")) +
      '" data-route="legal">' +
      escapeHtml(n.legalFull || "Product Legal") +
      "</a></li>" +
      "</ul>" +
      "</div>" +
      "<div>" +
      '<div class="footer-col-title">' +
      escapeHtml(f.contactTitle || "Contact") +
      "</div>" +
      '<ul class="footer-links">' +
      primaryContacts
        .map(function (contact) {
          var safeHref = sanitizeHref(contact.href);
          var attrs = isExternalHttp(safeHref)
            ? ' target="_blank" rel="noopener noreferrer"'
            : "";
          return (
            '<li><a href="' +
            escapeHtml(safeHref) +
            '"' +
            attrs +
            ">" +
            escapeHtml(contact.label) +
            "</a></li>"
          );
        })
        .join("") +
      "</ul>" +
      "</div>" +
      "</div>" +
      '<div class="footer-bottom">' +
      '<span class="tabular">' +
      escapeHtml(
        i18n.formatTemplate(f.copyright, {
          range: studio.copyrightRange,
          name: studio.name
        })
      ) +
      "</span>" +
      '<span class="footer-bottom-links">' +
      '<a href="' +
      escapeHtml(routeHref("privacy")) +
      '" data-route="privacy">' +
      escapeHtml(f.privacyLink || "Privacy Policy") +
      "</a>" +
      '<span aria-hidden="true">·</span>' +
      '<a href="' +
      escapeHtml(routeHref("terms")) +
      '" data-route="terms">' +
      escapeHtml(f.termsLink || "Terms & Conditions") +
      "</a>" +
      '<span aria-hidden="true">·</span>' +
      '<a href="' +
      escapeHtml(routeHref("legal")) +
      '" data-route="legal">' +
      escapeHtml(f.legalLink || "Product Legal") +
      "</a>" +
      "</span>" +
      "</div>" +
      "</div>"
    );
  }

  return {
    escapeHtml: escapeHtml,
    sanitizeHref: sanitizeHref,
    routeHref: routeHref,
    isExternalHttp: isExternalHttp,
    formatDate: formatDate,
    getCategoryMeta: getCategoryMeta,
    renderBrandLogo: renderBrandLogo,
    renderProjectVisual: renderProjectVisual,
    renderHome: renderHome,
    renderProducts: renderProducts,
    renderProductsGrid: renderProductsGrid,
    renderProductDetail: renderProductDetail,
    renderSupport: renderSupport,
    renderUninstall: renderUninstall,
    renderNotFound: renderNotFound,
    renderLegal: renderLegal,
    renderLegalDossier: renderLegalDossier,
    renderTerms: renderTerms,
    renderPrivacy: renderPrivacy,
    renderAbout: renderAbout,
    renderFooter: renderFooter
  };
})();
