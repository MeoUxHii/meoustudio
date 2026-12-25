(function () {
  var i18n = window.MeoUI18n;
  var views = window.MeoUViews;
  var icons = window.MeoUIcons;

  var header = document.getElementById("site-header");
  var skipLink = document.getElementById("skip-link");
  var metaRobots = document.getElementById("meta-robots");
  var metaDescription = document.getElementById("meta-description");
  var linkCanonical = document.getElementById("link-canonical");
  var ogTitle = document.getElementById("og-title");
  var ogDescription = document.getElementById("og-description");
  var ogUrl = document.getElementById("og-url");
  var ogImage = document.getElementById("og-image");
  var ogLocale = document.getElementById("og-locale");
  var twitterTitle = document.getElementById("twitter-title");
  var twitterDescription = document.getElementById("twitter-description");
  var twitterImage = document.getElementById("twitter-image");
  var main = document.getElementById("main-content");
  var footer = document.getElementById("site-footer");
  var brandMark = document.getElementById("brand-mark");
  var brandName = document.getElementById("brand-name");
  var primaryNav = document.getElementById("primary-nav");
  var mobileNavList = document.getElementById("mobile-nav-list");
  var navTrack = document.getElementById("nav-track");
  var navIndicator = document.getElementById("nav-indicator");
  var langTrigger = document.getElementById("lang-trigger");
  var langMenu = document.getElementById("lang-menu");
  var mobileLangLabel = document.getElementById("mobile-lang-label");
  var mobileLangGrid = document.getElementById("mobile-lang-grid");
  var themeToggle = document.getElementById("theme-toggle");
  var mobileMenuBtn = document.getElementById("mobile-menu-btn");
  var mobileNavSheet = document.getElementById("mobile-nav-sheet");
  var toastEl = document.getElementById("toast");

  var VALID_ROUTES = [
    "home",
    "products",
    "product",
    "support",
    "privacy",
    "legal",
    "terms",
    "about",
    "uninstall",
    "notFound"
  ];

  var activeThemeTransition = null;

  var state = {
    route: "home",
    filter: "all",
    activeProductId: null,
    activeUninstallId: null,
    legalHasUrlParam: false,
    selectedLegalId:
      (window.MEOU_PROJECTS && window.MEOU_PROJECTS[0] && window.MEOU_PROJECTS[0].id) ||
      null
  };

  var toastTimer = null;
  var termsObserver = null;
  var termsScrollHandler = null;

  function getStudio() {
    return i18n.getStudio();
  }

  function getProjects() {
    return i18n.getProjects();
  }

  function getProjectById(id) {
    if (!id) return null;
    var norm = String(id).toLowerCase();
    return (
      getProjects().find(function (item) {
        return item.id.toLowerCase() === norm;
      }) || null
    );
  }

  function getRouteTitle(route, param) {
    var nav = i18n.getDict().nav || {};
    var u = i18n.getDict().uninstall || {};
    if (route === "products") return nav.products || "Products";
    if (route === "product") {
      var prod = getProjectById(param);
      return prod ? prod.name : nav.products || "Products";
    }
    if (route === "support") return nav.supportFull || "Support & Licensing";
    if (route === "privacy") return nav.privacyFull || "Privacy Policy";
    if (route === "legal") {
      if (param) {
        var legalProd = getProjectById(param);
        if (legalProd) {
          return legalProd.name + " — " + (nav.legalFull || "Product Legal");
        }
      }
      return nav.legalFull || "Product Legal";
    }
    if (route === "terms") return nav.termsFull || "Terms & Conditions";
    if (route === "about") return nav.aboutFull || "About & Contact";
    if (route === "uninstall") {
      var p = getProjectById(param);
      return i18n.formatTemplate(u.pageTitle || "Thank you", {
        name: p ? p.name : getStudio().name
      });
    }
    if (route === "notFound") {
      var nf = i18n.getDict().notFound || {};
      return nf.pageTitle || "404 — Page not found";
    }
    return nav.home || "Home";
  }

  function showToast(message) {
    if (!message) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  window.MeoUShowToast = showToast;

  function copyToClipboard(text, message) {
    var aboutDict = i18n.getDict().about || {};

    function onSuccess() {
      showToast(message);
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(onSuccess).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    function fallbackCopy() {
      var area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.focus();
      area.select();
      try {
        document.execCommand("copy");
        onSuccess();
      } catch (err) {
        showToast(aboutDict.copyFallbackError || "");
      }
      document.body.removeChild(area);
    }
  }

  function getTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark"
      ? "dark"
      : "light";
  }

  function syncThemeButton() {
    var nav = i18n.getDict().nav || {};
    var dark = getTheme() === "dark";
    themeToggle.innerHTML = dark ? icons.sun : icons.moon;
    themeToggle.setAttribute("aria-pressed", dark ? "true" : "false");
    themeToggle.setAttribute(
      "aria-label",
      dark ? nav.themeToLight || "Light mode" : nav.themeToDark || "Dark mode"
    );
  }

  function toggleTheme() {
    var next = getTheme() === "dark" ? "light" : "dark";
    var reducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function applyTheme() {
      document.documentElement.setAttribute("data-theme", next);
      syncThemeButton();
    }

    function persistTheme() {
      try {
        localStorage.setItem("meou-theme", next);
      } catch (err) {}
    }

    if (typeof document.startViewTransition !== "function" || reducedMotion) {
      applyTheme();
      persistTheme();
      return;
    }

    if (activeThemeTransition) {
      try {
        activeThemeTransition.skipTransition();
      } catch (err) {}
    }

    var rect = themeToggle.getBoundingClientRect();
    var x = rect.left + rect.width / 2;
    var y = rect.top + rect.height / 2;
    var feather = 280;
    var endRadius =
      Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      ) + feather;

    var rootStyle = document.documentElement.style;
    rootStyle.setProperty("--ripple-x", x + "px");
    rootStyle.setProperty("--ripple-y", y + "px");
    rootStyle.setProperty("--ripple-end", Math.ceil(endRadius) + "px");

    var transition = document.startViewTransition(function () {
      document.documentElement.classList.add("theme-switching");
      applyTheme();
    });
    activeThemeTransition = transition;

    transition.finished
      .then(function () {}, function () {})
      .then(function () {
        if (activeThemeTransition === transition) {
          activeThemeTransition = null;
          document.documentElement.classList.remove("theme-switching");
        }
        persistTheme();
      });
  }

  function setLangMenuOpen(open) {
    langTrigger.setAttribute("aria-expanded", open ? "true" : "false");
    langMenu.hidden = !open;
  }

  function renderLanguageControls() {
    var dict = i18n.getDict();
    var nav = dict.nav || {};
    var currentCode = i18n.getLocale();
    var locales = i18n.getAvailableLocales();
    var currentMeta =
      locales.find(function (m) {
        return m.code === currentCode;
      }) || locales[0];

    langTrigger.setAttribute("aria-label", nav.langAria || "Language");
    langTrigger.innerHTML =
      icons.globe +
      "<span>" +
      views.escapeHtml((currentMeta && currentMeta.short) || "EN") +
      "</span>" +
      icons.chevronDown;

    langMenu.innerHTML = locales
      .map(function (meta) {
        var active = meta.code === currentCode;
        return (
          '<button type="button" role="option" aria-selected="' +
          (active ? "true" : "false") +
          '" class="lang-option' +
          (active ? " active" : "") +
          '" data-set-lang="' +
          views.escapeHtml(meta.code) +
          '">' +
          "<span>" +
          views.escapeHtml(meta.label) +
          "</span>" +
          (active
            ? '<span class="lang-option-check" aria-hidden="true">' +
              icons.check +
              "</span>"
            : "") +
          "</button>"
        );
      })
      .join("");

    mobileLangLabel.textContent = nav.langTitle || "Language";
    mobileLangGrid.innerHTML = locales
      .map(function (meta) {
        var active = meta.code === currentCode;
        return (
          '<button type="button" class="mobile-lang-btn' +
          (active ? " active" : "") +
          '" aria-pressed="' +
          (active ? "true" : "false") +
          '" data-set-lang="' +
          views.escapeHtml(meta.code) +
          '">' +
          views.escapeHtml(meta.label) +
          "</button>"
        );
      })
      .join("");
  }

  function syncStaticChrome() {
    var dict = i18n.getDict();
    var nav = dict.nav || {};
    var studio = getStudio();

    skipLink.textContent = nav.skipToMain || "Skip to main content";
    primaryNav.setAttribute("aria-label", nav.mainAria || "Primary navigation");
    mobileNavList.setAttribute("aria-label", nav.mobileAria || "Mobile navigation");
    brandMark.innerHTML = views.renderBrandLogo(studio, "brand-logo-img");
    brandName.textContent = studio.name;

    var brandLink = document.querySelector(".brand-link");
    if (brandLink) {
      brandLink.setAttribute("href", i18n.buildPath("home"));
    }

    document.querySelectorAll(".nav-item").forEach(function (el) {
      var r = el.getAttribute("data-route");
      if (nav[r]) el.textContent = nav[r];
      el.setAttribute("href", i18n.buildPath(r));
    });

    document.querySelectorAll(".mobile-nav-item").forEach(function (el) {
      var r = el.getAttribute("data-route");
      if (r === "home") el.textContent = nav.home;
      else if (r === "products") el.textContent = nav.products;
      else if (r === "support") el.textContent = nav.supportFull;
      else if (r === "about") el.textContent = nav.aboutFull;
      el.setAttribute("href", i18n.buildPath(r));
    });

    syncThemeButton();
    renderLanguageControls();
    footer.innerHTML = views.renderFooter(studio, getProjects());
  }

  function setMobileMenuOpen(open) {
    var nav = i18n.getDict().nav || {};
    mobileMenuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    mobileMenuBtn.setAttribute(
      "aria-label",
      open ? nav.menuClose || "Close menu" : nav.menuOpen || "Open menu"
    );
    mobileMenuBtn.innerHTML = open ? icons.close : icons.menu;
    if (open) {
      mobileNavSheet.hidden = false;
      mobileNavSheet.classList.add("open");
    } else {
      mobileNavSheet.classList.remove("open");
      mobileNavSheet.hidden = true;
    }
  }

  function positionIndicator(container, indicator, activeSelector) {
    if (!container || !indicator) return;
    var active = container.querySelector(activeSelector);
    if (!active) {
      indicator.style.opacity = "0";
      return;
    }
    var containerRect = container.getBoundingClientRect();
    if (containerRect.width === 0) return;

    var offsetLeft = active.offsetLeft;
    var width = active.offsetWidth;
    indicator.style.width = width + "px";
    indicator.style.transform =
      "translateX(" + (offsetLeft - (indicator.offsetLeft || 0)) + "px)";
    indicator.style.opacity = "1";
  }

  function syncNavIndicators() {
    positionIndicator(navTrack, navIndicator, ".nav-item.active");
    var filterBar = document.getElementById("status-filter");
    var filterIndicator = document.getElementById("filter-indicator");
    positionIndicator(filterBar, filterIndicator, ".segment-btn.active");
  }

  function updateNavActiveState() {
    var navHighlight = null;
    if (state.route === "home" || state.route === "products" || state.route === "support" || state.route === "about") {
      navHighlight = state.route;
    } else if (state.route === "product") {
      navHighlight = "products";
    }

    document.querySelectorAll(".nav-item").forEach(function (item) {
      var active = Boolean(navHighlight) && item.getAttribute("data-route") === navHighlight;
      item.classList.toggle("active", active);
      if (active) {
        item.setAttribute("aria-current", "page");
      } else {
        item.removeAttribute("aria-current");
      }
    });

    document.querySelectorAll(".mobile-nav-item").forEach(function (item) {
      var active = Boolean(navHighlight) && item.getAttribute("data-route") === navHighlight;
      item.classList.toggle("active", active);
      if (active) {
        item.setAttribute("aria-current", "page");
      } else {
        item.removeAttribute("aria-current");
      }
    });

    requestAnimationFrame(syncNavIndicators);
  }

  function resolveSegments(segments, fromHash) {
    if (segments.length === 0) {
      return { route: "home", param: null, fromHash: fromHash };
    }
    if (segments.length > 2) {
      return { route: "notFound", param: null, fromHash: fromHash };
    }
    var first = segments[0].toLowerCase();
    var second = null;
    try {
      second = segments[1] ? decodeURIComponent(segments[1]) : null;
    } catch (err) {
      return { route: "notFound", param: null, fromHash: fromHash };
    }
    if (segments.length === 1) {
      if (
        first === "home" ||
        first === "products" ||
        first === "support" ||
        first === "privacy" ||
        first === "legal" ||
        first === "terms" ||
        first === "about"
      ) {
        return { route: first, param: null, fromHash: fromHash };
      }
      return { route: "notFound", param: null, fromHash: fromHash };
    }
    if (first === "products") {
      return getProjectById(second)
        ? { route: "product", param: second, fromHash: fromHash }
        : { route: "notFound", param: null, fromHash: fromHash };
    }
    if (first === "legal") {
      return getProjectById(second)
        ? { route: "legal", param: second, fromHash: fromHash }
        : { route: "notFound", param: null, fromHash: fromHash };
    }
    if (first === "uninstall") {
      return { route: "uninstall", param: second, fromHash: fromHash };
    }
    return { route: "notFound", param: null, fromHash: fromHash };
  }

  function parseLocation() {
    var path = window.location.pathname || "/";
    var stripped = path.replace(
      /^\/(?:en-us|vi-vn|zh-cn|ru-ru|th-th|fr-fr)(?=\/|$)/i,
      ""
    );
    var segments = stripped.split("/").filter(Boolean);

    if (segments.length > 0) {
      return resolveSegments(segments, false);
    }

    var rawHash = window.location.hash.replace(/^#/, "").trim();
    if (rawHash) {
      return resolveSegments(rawHash.split("/").filter(Boolean), true);
    }

    return { route: "home", param: null, fromHash: false };
  }

  function pushRouteUrl(route, param, replace) {
    if (window.location.protocol === "file:") return;
    if (!window.history || !window.history.pushState) return;
    var target = i18n.buildPath(route, param);
    if (window.location.pathname === target && !window.location.hash) return;
    if (replace) {
      window.history.replaceState(
        { route: route, param: param || null },
        "",
        target
      );
    } else {
      window.history.pushState(
        { route: route, param: param || null },
        "",
        target
      );
    }
  }

  function disconnectTermsObserver() {
    if (termsObserver) {
      termsObserver.disconnect();
      termsObserver = null;
    }
    if (termsScrollHandler) {
      window.removeEventListener("scroll", termsScrollHandler);
      termsScrollHandler = null;
    }
  }

  function setActiveTocLink(tocLinks, sectionId) {
    tocLinks.forEach(function (link) {
      link.classList.toggle(
        "active",
        link.getAttribute("data-scroll-section") === sectionId
      );
    });
  }

  function setupTermsObserver() {
    disconnectTermsObserver();
    var sections = Array.prototype.slice.call(
      document.querySelectorAll(".terms-section")
    );
    var tocLinks = document.querySelectorAll(".terms-toc-link");
    if (sections.length === 0 || !("IntersectionObserver" in window)) return;

    termsObserver = new IntersectionObserver(
      function (entries) {
        var nearBottom =
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 24;
        if (nearBottom) {
          setActiveTocLink(tocLinks, sections[sections.length - 1].id);
          return;
        }
        var visible = entries.filter(function (entry) {
          return entry.isIntersecting;
        });
        if (visible.length === 0) return;
        visible.sort(function (a, b) {
          return a.boundingClientRect.top - b.boundingClientRect.top;
        });
        setActiveTocLink(tocLinks, visible[0].target.id);
      },
      {
        rootMargin: "-84px 0px -65% 0px",
        threshold: [0, 0.25, 0.5]
      }
    );

    sections.forEach(function (section) {
      termsObserver.observe(section);
    });

    termsScrollHandler = function () {
      var nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24;
      if (nearBottom) {
        setActiveTocLink(tocLinks, sections[sections.length - 1].id);
      }
    };
    window.addEventListener("scroll", termsScrollHandler, { passive: true });
  }

  function updateSeoMeta(studio, pageTitle, titleParam) {
    var dict = i18n.getDict();
    var siteOrigin = (studio.siteUrl || "https://meoustudio.onrender.com").replace(/\/+$/, "");
    var seoRoute = state.route;
    var isNoIndexRoute = seoRoute === "uninstall" || seoRoute === "notFound";
    var seoParam =
      seoRoute === "product" ||
      seoRoute === "uninstall" ||
      (seoRoute === "legal" && state.legalHasUrlParam)
        ? titleParam
        : null;
    var canonicalUrl = isNoIndexRoute
      ? ""
      : siteOrigin + i18n.buildPath(seoRoute, seoParam);

    var description =
      (studio.heroTagline || "") +
      (dict.footer && dict.footer.tagline ? " " + dict.footer.tagline : "");
    var imagePath = studio.logo || "/assets/icons/meou-studio.webp";

    if (seoRoute === "products" && dict.products && dict.products.lead) {
      description = dict.products.lead;
    } else if (seoRoute === "product") {
      var prod = getProjectById(titleParam);
      if (prod) {
        if (prod.shortDescription) description = prod.shortDescription;
        if (Array.isArray(prod.screens) && prod.screens.length > 0 && prod.screens[0].src) {
          imagePath = prod.screens[0].src;
        } else if (prod.icon) {
          imagePath = prod.icon;
        }
      }
    } else if (seoRoute === "support" && dict.support && dict.support.lead) {
      description = dict.support.lead;
    } else if (seoRoute === "privacy" && dict.privacy && dict.privacy.lead) {
      description = dict.privacy.lead;
    } else if (seoRoute === "legal" && dict.legal && dict.legal.lead) {
      description = dict.legal.lead;
    } else if (seoRoute === "terms" && dict.terms && dict.terms.lead) {
      description = dict.terms.lead;
    } else if (seoRoute === "about" && dict.about && dict.about.lead) {
      description = dict.about.lead;
    } else if (seoRoute === "uninstall" && dict.uninstall && dict.uninstall.lead) {
      description = dict.uninstall.lead;
    } else if (seoRoute === "notFound" && dict.notFound && dict.notFound.message) {
      description = dict.notFound.message;
    }

    description = String(description || "").trim();
    var imageUrl = /^https?:\/\//i.test(imagePath) ? imagePath : siteOrigin + imagePath;
    var ogLocaleMap = {
      en: "en_US",
      vi: "vi_VN",
      "zh-CN": "zh_CN",
      ru: "ru_RU",
      th: "th_TH",
      fr: "fr_FR"
    };

    if (metaDescription && description) {
      metaDescription.setAttribute("content", description);
    }
    if (linkCanonical) {
      if (canonicalUrl) {
        linkCanonical.setAttribute("href", canonicalUrl);
      } else {
        linkCanonical.removeAttribute("href");
      }
    }
    if (ogTitle) ogTitle.setAttribute("content", pageTitle);
    if (ogDescription && description) ogDescription.setAttribute("content", description);
    if (ogUrl) {
      ogUrl.setAttribute(
        "content",
        canonicalUrl || siteOrigin + (window.location.pathname || "/")
      );
    }
    if (ogImage) ogImage.setAttribute("content", imageUrl);
    if (ogLocale) ogLocale.setAttribute("content", ogLocaleMap[i18n.getLocale()] || "en_US");
    if (twitterTitle) twitterTitle.setAttribute("content", pageTitle);
    if (twitterDescription && description) {
      twitterDescription.setAttribute("content", description);
    }
    if (twitterImage) twitterImage.setAttribute("content", imageUrl);

    var oldLinks = document.head.querySelectorAll("link[data-seo-hreflang]");
    oldLinks.forEach(function (node) {
      node.parentNode.removeChild(node);
    });

    if (!isNoIndexRoute) {
      var locales = i18n.getAvailableLocales();
      var hreflangMap = {
        en: "en-US",
        vi: "vi-VN",
        "zh-CN": "zh-CN",
        ru: "ru-RU",
        th: "th-TH",
        fr: "fr-FR"
      };
      locales.forEach(function (meta) {
        var link = document.createElement("link");
        link.setAttribute("rel", "alternate");
        link.setAttribute("hreflang", hreflangMap[meta.code] || meta.htmlLang || meta.code);
        link.setAttribute("href", siteOrigin + i18n.buildPath(seoRoute, seoParam, meta.code));
        link.setAttribute("data-seo-hreflang", "true");
        document.head.appendChild(link);
      });
      var xDefault = document.createElement("link");
      xDefault.setAttribute("rel", "alternate");
      xDefault.setAttribute("hreflang", "x-default");
      xDefault.setAttribute("href", siteOrigin + i18n.buildPath(seoRoute, seoParam, "en"));
      xDefault.setAttribute("data-seo-hreflang", "true");
      document.head.appendChild(xDefault);
    }
  }

  function renderCurrentRoute(scrollTop, animate) {
    var studio = getStudio();
    var projects = getProjects();
    var dict = i18n.getDict();

    disconnectTermsObserver();
    if (metaRobots) {
      metaRobots.setAttribute(
        "content",
        state.route === "uninstall" || state.route === "notFound"
          ? "noindex, nofollow"
          : "index, follow"
      );
    }

    var titleParam = null;

    if (state.route === "home") {
      main.innerHTML = views.renderHome(studio, projects);
    } else if (state.route === "products") {
      main.innerHTML = views.renderProducts(projects, state.filter);
    } else if (state.route === "product") {
      titleParam = state.activeProductId;
      main.innerHTML = views.renderProductDetail(
        getProjectById(state.activeProductId),
        projects
      );
    } else if (state.route === "support") {
      main.innerHTML = views.renderSupport(studio);
    } else if (state.route === "privacy") {
      main.innerHTML = views.renderPrivacy(studio);
      setupTermsObserver();
    } else if (state.route === "legal") {
      titleParam = state.legalHasUrlParam ? state.selectedLegalId : null;
      main.innerHTML = views.renderLegal(projects, state.selectedLegalId, studio);
    } else if (state.route === "terms") {
      main.innerHTML = views.renderTerms(studio);
      setupTermsObserver();
    } else if (state.route === "about") {
      main.innerHTML = views.renderAbout(studio, projects);
    } else if (state.route === "uninstall") {
      titleParam = state.activeUninstallId;
      main.innerHTML = views.renderUninstall(
        getProjectById(state.activeUninstallId),
        studio,
        state.activeUninstallId
      );
    } else if (state.route === "notFound") {
      main.innerHTML = views.renderNotFound();
    }

    if (animate !== false) {
      main.classList.remove("view-enter");
      void main.offsetWidth;
      main.classList.add("view-enter");
    }

    document.title =
      state.route === "home"
        ? studio.name + " — " + (dict.titleSuffix || "Studio")
        : getRouteTitle(state.route, titleParam) + " — " + studio.name;

    updateSeoMeta(studio, document.title, titleParam);

    updateNavActiveState();
    if (scrollTop) {
      try {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      } catch (err) {
        window.scrollTo(0, 0);
      }
    }
  }

  function navigateTo(route, param, options) {
    var validRoute = VALID_ROUTES.indexOf(route) !== -1 ? route : "home";
    var projects = getProjects();
    state.route = validRoute;

    if (validRoute === "product") {
      state.activeProductId = param || null;
    } else if (validRoute === "uninstall") {
      state.activeUninstallId = param || null;
    } else if (validRoute === "legal") {
      if (param) {
        var exists = projects.some(function (item) {
          return item.id === param;
        });
        if (exists) {
          state.selectedLegalId = param;
          state.legalHasUrlParam = true;
        }
      } else {
        state.legalHasUrlParam = false;
      }
    }

    if (!options || options.updateUrl !== false) {
      var urlParam =
        validRoute === "legal" || validRoute === "product" || validRoute === "uninstall"
          ? param
          : null;
      pushRouteUrl(validRoute, urlParam, Boolean(options && options.replace));
    }

    setMobileMenuOpen(false);
    setLangMenuOpen(false);
    renderCurrentRoute(!options || options.scrollTop !== false, true);
  }

  window.MeoUNavigate = function (route, param) {
    navigateTo(route, param, { updateUrl: true, scrollTop: true });
  };

  function navigateFromLocation(scrollTop) {
    var parsed = parseLocation();
    if (parsed.route === "notFound") {
      navigateTo("notFound", null, {
        updateUrl: false,
        scrollTop: scrollTop
      });
      return;
    }
    if (parsed.fromHash && window.location.protocol !== "file:") {
      pushRouteUrl(parsed.route, parsed.param, true);
    }
    navigateTo(parsed.route, parsed.param, {
      updateUrl: parsed.fromHash ? false : true,
      replace: true,
      scrollTop: scrollTop
    });
  }

  function handleLanguageChange(nextCode) {
    if (nextCode === i18n.getLocale()) {
      setLangMenuOpen(false);
      setMobileMenuOpen(false);
      return;
    }
    setLangMenuOpen(false);
    setMobileMenuOpen(false);
    i18n.ensureLocale(nextCode).then(function (loadedCode) {
      if (!i18n.setLocale(loadedCode)) return;
      syncStaticChrome();
      renderCurrentRoute(false, false);
      requestAnimationFrame(syncNavIndicators);
    });
  }

  function handleFilterChange(nextFilter) {
    if (state.filter === nextFilter) return;
    state.filter = nextFilter;

    var projects = getProjects();
    var p = i18n.getDict().products || {};
    var filterBar = document.getElementById("status-filter");
    if (filterBar) {
      filterBar.querySelectorAll(".segment-btn").forEach(function (btn) {
        var active = btn.getAttribute("data-filter") === nextFilter;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
    }

    var filteredCount =
      nextFilter === "all"
        ? projects.length
        : projects.filter(function (item) {
            return item.group === nextFilter;
          }).length;

    var countEl = document.getElementById("products-count");
    if (countEl) {
      countEl.textContent = i18n.formatTemplate(p.showingCount, {
        count: filteredCount,
        total: projects.length
      });
    }

    var listEl = document.getElementById("products-list");
    if (listEl) {
      listEl.innerHTML = views.renderProductsGrid(projects, nextFilter);
      listEl.classList.remove("view-enter");
      void listEl.offsetWidth;
      listEl.classList.add("view-enter");
    }

    syncNavIndicators();
  }

  function handleLegalSelect(projectId) {
    var project = getProjectById(projectId);
    if (!project) return;
    var studio = getStudio();
    state.selectedLegalId = project.id;
    state.legalHasUrlParam = true;

    document.querySelectorAll(".legal-nav-btn").forEach(function (btn) {
      var active = btn.getAttribute("data-select-legal") === project.id;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    var dossierWrap = document.getElementById("legal-dossier-wrap");
    if (dossierWrap) {
      dossierWrap.innerHTML = views.renderLegalDossier(project, studio);
    }

    if (
      window.history &&
      window.history.replaceState &&
      window.location.protocol !== "file:"
    ) {
      window.history.replaceState(
        null,
        "",
        i18n.buildPath("legal", project.id)
      );
    }

    document.title = getRouteTitle("legal", project.id) + " — " + studio.name;
    updateSeoMeta(studio, document.title, project.id);
  }

  function handleCopyLegal(projectId) {
    var studio = getStudio();
    var project = getProjectById(projectId);
    if (!project) return;

    var l = i18n.getDict().legal || {};
    var cl = l.copyLabels || {};
    var legal = project.legal || {};
    var termsText = Array.isArray(legal.terms)
      ? legal.terms.join("\n- ")
      : legal.terms || "";
    var privacyText = Array.isArray(legal.privacyNote)
      ? legal.privacyNote.join("\n- ")
      : legal.privacyNote || "";

    var lines = [
      project.name + (project.version ? " (" + project.version + ")" : ""),
      (cl.license || "License") + ": " + (legal.license || ""),
      (cl.scope || "Scope") + ": " + (legal.usageScope || ""),
      (cl.owner || "Owner") + ": " + (legal.copyrightOwner || ""),
      (cl.supportEmail || "Support") +
        ": " +
        (legal.contactEmail || project.contactEmail || ""),
      (cl.legalEmail || "Legal") + ": " + (studio.legalEmail || ""),
      (cl.terms || "Terms") + ":\n- " + termsText,
      (cl.privacy || "Privacy") + ":\n- " + privacyText
    ];

    if (legal.commercialNote) {
      lines.push((cl.commercial || "Commercial") + ": " + legal.commercialNote);
    }
    if (legal.warrantyNote) {
      lines.push((cl.warranty || "Warranty") + ": " + legal.warrantyNote);
    }
    if (legal.thirdPartyNotice) {
      lines.push(
        (cl.thirdParty || "Third-party") + ": " + legal.thirdPartyNotice
      );
    }
    lines.push(
      (cl.updated || "Updated") + ": " + views.formatDate(legal.lastUpdated)
    );

    copyToClipboard(
      lines.join("\n\n"),
      i18n.formatTemplate(l.copiedToast, { name: project.name })
    );
  }

  function handleDocumentClick(event) {
    if (!langMenu.hidden && !event.target.closest("#lang-picker")) {
      setLangMenuOpen(false);
    }

    var langBtn = event.target.closest("[data-set-lang]");
    if (langBtn) {
      handleLanguageChange(langBtn.getAttribute("data-set-lang"));
      return;
    }

    var lightboxBtn = event.target.closest("[data-open-lightbox]");
    if (lightboxBtn) {
      var showcase = lightboxBtn.closest(".pd-showcase-band");
      if (showcase && typeof window.MeoUModal.openGallery === "function") {
        var btns = Array.prototype.slice.call(
          showcase.querySelectorAll("[data-open-lightbox]")
        );
        var items = btns.map(function (b) {
          return {
            src: b.getAttribute("data-open-lightbox"),
            caption: b.getAttribute("data-lightbox-caption") || ""
          };
        });
        var idx = Math.max(0, btns.indexOf(lightboxBtn));
        window.MeoUModal.openGallery(items, idx, lightboxBtn);
      } else {
        window.MeoUModal.open(
          lightboxBtn.getAttribute("data-open-lightbox"),
          lightboxBtn.getAttribute("data-lightbox-caption"),
          lightboxBtn
        );
      }
      return;
    }

    var routeLink = event.target.closest("a[data-route]");
    if (routeLink) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      event.preventDefault();
      var route = routeLink.getAttribute("data-route");
      var projectId = routeLink.getAttribute("data-project-id");
      if (
        route === state.route &&
        ((route !== "product" && !projectId) ||
          (route === "product" && projectId === state.activeProductId))
      ) {
        setMobileMenuOpen(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        navigateTo(route, projectId || null, {
          updateUrl: true,
          scrollTop: true
        });
      }
      return;
    }

    var cardEl = event.target.closest("[data-open-project-card]");
    if (cardEl) {
      if (event.target.closest("a, button")) return;
      var sel = window.getSelection && String(window.getSelection()).trim();
      if (sel) return;
      navigateTo("product", cardEl.getAttribute("data-open-project-card"), {
        updateUrl: true,
        scrollTop: true
      });
      return;
    }

    var filterBtn = event.target.closest("[data-filter]");
    if (filterBtn) {
      handleFilterChange(filterBtn.getAttribute("data-filter"));
      return;
    }

    var legalBtn = event.target.closest("[data-select-legal]");
    if (legalBtn) {
      handleLegalSelect(legalBtn.getAttribute("data-select-legal"));
      return;
    }

    var copyLegalBtn = event.target.closest("[data-copy-legal]");
    if (copyLegalBtn) {
      handleCopyLegal(copyLegalBtn.getAttribute("data-copy-legal"));
      return;
    }

    var copyTextBtn = event.target.closest("[data-copy-text]");
    if (copyTextBtn) {
      var text = copyTextBtn.getAttribute("data-copy-text");
      var label = copyTextBtn.getAttribute("data-copy-label") || "";
      var aboutDict = i18n.getDict().about || {};
      copyToClipboard(
        text,
        i18n.formatTemplate(aboutDict.copiedToast, { label: label })
      );
      return;
    }

    var tocBtn = event.target.closest("[data-scroll-section]");
    if (tocBtn) {
      var targetId = tocBtn.getAttribute("data-scroll-section");
      var target = document.getElementById(targetId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        document.querySelectorAll(".terms-toc-link").forEach(function (link) {
          link.classList.toggle("active", link === tocBtn);
        });
      }
    }
  }

  function boot() {
    mobileMenuBtn.innerHTML = icons.menu;
    syncStaticChrome();

    themeToggle.addEventListener("click", toggleTheme);
    langTrigger.addEventListener("click", function (event) {
      event.stopPropagation();
      setLangMenuOpen(langMenu.hidden);
    });
    mobileMenuBtn.addEventListener("click", function () {
      var isOpen = mobileMenuBtn.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!isOpen);
    });

    document.addEventListener("click", handleDocumentClick);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !langMenu.hidden) {
        setLangMenuOpen(false);
        langTrigger.focus();
      }
    });

    window.addEventListener("popstate", function () {
      var pathLocale = i18n.getLocaleFromPath();
      if (pathLocale && pathLocale !== i18n.getLocale()) {
        i18n.ensureLocale(pathLocale).then(function (loadedCode) {
          i18n.setLocale(loadedCode, { updateUrl: false });
          syncStaticChrome();
          navigateFromLocation(false);
        });
      } else {
        navigateFromLocation(false);
      }
    });

    skipLink.addEventListener("click", function (event) {
      event.preventDefault();
      main.focus();
      main.scrollIntoView({ behavior: "smooth" });
    });

    window.addEventListener(
      "scroll",
      function () {
        header.classList.toggle("scrolled", window.scrollY > 8);
      },
      { passive: true }
    );

    window.addEventListener("resize", syncNavIndicators);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncNavIndicators);
    }

    navigateFromLocation(false);
  }

  i18n.ensureLocale(i18n.getLocale()).then(function (loadedCode) {
    i18n.setLocale(loadedCode, { updateUrl: false });
    boot();
  });
})();
