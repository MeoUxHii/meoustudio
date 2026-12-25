window.MeoUI18n = (function () {
  var ORDER = ["en", "vi", "zh-CN", "ru", "th", "fr"];
  var DEFAULT_LOCALE = "en";
  var STORAGE_KEY = "meou-lang";
  var LOCALE_SLUGS = {
    en: "en-us",
    vi: "vi-vn",
    "zh-CN": "zh-cn",
    ru: "ru-ru",
    th: "th-th",
    fr: "fr-fr"
  };
  var SLUG_TO_LOCALE = {
    "en-us": "en",
    "vi-vn": "vi",
    "zh-cn": "zh-CN",
    "ru-ru": "ru",
    "th-th": "th",
    "fr-fr": "fr"
  };
  var currentCode = DEFAULT_LOCALE;

  function getCatalog() {
    return window.MEOU_LOCALES || {};
  }

  function getSlugFromPath() {
    var path = window.location.pathname || "";
    var match = path.match(/^\/(en-us|vi-vn|zh-cn|ru-ru|th-th|fr-fr)(?:\/|$)/i);
    if (!match) return null;
    return match[1].toLowerCase();
  }

  function getLocaleFromPath() {
    var slug = getSlugFromPath();
    return slug ? SLUG_TO_LOCALE[slug] || null : null;
  }

  function getSlug(code) {
    return LOCALE_SLUGS[code || currentCode] || "en-us";
  }

  function buildPath(route, param, code) {
    var slug = getSlug(code);
    if (!route || route === "home") {
      return "/" + slug;
    }
    if ((route === "legal" || route === "uninstall") && param) {
      return "/" + slug + "/" + route + "/" + encodeURIComponent(param);
    }
    if (route === "product" && param) {
      return "/" + slug + "/products/" + encodeURIComponent(param);
    }
    return "/" + slug + "/" + route;
  }

  function hasProjectId(id) {
    if (!id) return false;
    var norm = String(id).toLowerCase();
    return (window.MEOU_PROJECTS || []).some(function (p) {
      return p && String(p.id).toLowerCase() === norm;
    });
  }

  function isValidAppPath(rest) {
    var segs = String(rest || "").split("/").filter(Boolean);
    if (segs.length === 0) return true;
    if (segs.length > 2) return false;
    var first = segs[0].toLowerCase();
    var second = null;
    try {
      second = segs[1] ? decodeURIComponent(segs[1]) : null;
    } catch (err) {
      return false;
    }
    if (segs.length === 1) {
      return (
        first === "home" ||
        first === "products" ||
        first === "legal" ||
        first === "terms" ||
        first === "about"
      );
    }
    if (first === "products" || first === "legal") {
      return hasProjectId(second);
    }
    if (first === "uninstall") {
      return Boolean(second);
    }
    return false;
  }

  function syncUrlWithLocale(code, replace) {
    if (window.location.protocol === "file:") return;
    if (!window.history || !window.history.replaceState) return;
    var path = window.location.pathname || "/";
    var hasLocaleSlug = Boolean(getSlugFromPath());
    var rest = path.replace(/^\/(?:en-us|vi-vn|zh-cn|ru-ru|th-th|fr-fr)(?=\/|$)/i, "");
    if (!hasLocaleSlug && !isValidAppPath(rest)) return;
    if (rest === "/") rest = "";
    var targetPath = "/" + getSlug(code) + rest;
    var targetUrl = targetPath + (window.location.search || "") + (window.location.hash || "");
    if (window.location.pathname + window.location.search + window.location.hash === targetUrl) {
      return;
    }
    if (replace === false && window.history.pushState) {
      window.history.pushState({ locale: code }, "", targetUrl);
    } else {
      window.history.replaceState({ locale: code }, "", targetUrl);
    }
  }

  function resolveInitialLocale() {
    var catalog = getCatalog();
    var fromUrl = getLocaleFromPath();
    if (fromUrl && catalog[fromUrl]) return fromUrl;
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved && catalog[saved]) return saved;
    } catch (err) {}
    return catalog[DEFAULT_LOCALE] ? DEFAULT_LOCALE : Object.keys(catalog)[0] || DEFAULT_LOCALE;
  }

  function init() {
    currentCode = resolveInitialLocale();
    var dict = getDict();
    if (dict && dict.meta && dict.meta.htmlLang) {
      document.documentElement.setAttribute("lang", dict.meta.htmlLang);
    }
    try {
      if (getLocaleFromPath()) {
        localStorage.setItem(STORAGE_KEY, currentCode);
      }
    } catch (err) {}
    syncUrlWithLocale(currentCode, true);
  }

  function getLocale() {
    return currentCode;
  }

  function getDict() {
    var catalog = getCatalog();
    return catalog[currentCode] || catalog[DEFAULT_LOCALE] || {};
  }

  function getFallbackDict() {
    var catalog = getCatalog();
    return catalog[DEFAULT_LOCALE] || {};
  }

  function getAvailableLocales() {
    var catalog = getCatalog();
    return ORDER.filter(function (code) {
      return Boolean(catalog[code]);
    }).map(function (code) {
      return catalog[code].meta;
    });
  }

  function setLocale(code, options) {
    var catalog = getCatalog();
    if (!catalog[code]) return false;
    currentCode = code;
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch (err) {}
    if (catalog[code].meta && catalog[code].meta.htmlLang) {
      document.documentElement.setAttribute("lang", catalog[code].meta.htmlLang);
    }
    if (!options || options.updateUrl !== false) {
      syncUrlWithLocale(code, true);
    }
    return true;
  }

  function formatTemplate(template, vars) {
    if (!template) return "";
    if (!vars) return String(template);
    return String(template).replace(/\{(\w+)\}/g, function (match, key) {
      return Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : match;
    });
  }

  function formatDate(isoDate) {
    if (!isoDate) {
      var dict = getDict();
      return (dict.legal && dict.legal.missingData) || "";
    }
    var parts = String(isoDate).split("-");
    if (parts.length !== 3) return String(isoDate);
    var year = Number(parts[0]);
    var month = Number(parts[1]);
    var day = Number(parts[2]);
    if (!year || !month || !day) return String(isoDate);

    if (currentCode === "vi" || currentCode === "fr" || currentCode === "ru") {
      return (
        String(day).padStart(2, "0") +
        "/" +
        String(month).padStart(2, "0") +
        "/" +
        String(year)
      );
    }
    if (currentCode === "zh-CN") {
      return (
        String(year) +
        "-" +
        String(month).padStart(2, "0") +
        "-" +
        String(day).padStart(2, "0")
      );
    }
    try {
      var dict = getDict();
      var dateLocale = (dict.meta && dict.meta.dateLocale) || "en-US";
      var dt = new Date(Date.UTC(year, month - 1, day));
      return new Intl.DateTimeFormat(dateLocale, {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC"
      }).format(dt);
    } catch (err) {
      return String(isoDate);
    }
  }

  function getProject(rawProject) {
    if (!rawProject) return null;
    var dict = getDict();
    var fallback = getFallbackDict();
    var loc = (dict.projects && dict.projects[rawProject.id]) || {};
    var fb = (fallback.projects && fallback.projects[rawProject.id]) || {};
    var rawLegal = rawProject.legal || {};
    var locLegal = loc.legal || {};
    var fbLegal = fb.legal || {};
    var modalLabels = (dict.modal && dict.modal.linkLabels) || {};
    var screenCaptions = loc.screenCaptions || fb.screenCaptions || {};

    var linkLabel =
      (rawProject.linkLabelKey && modalLabels[rawProject.linkLabelKey]) ||
      rawProject.linkLabel ||
      modalLabels.default ||
      "Open";
    var websiteLabel =
      (rawProject.websiteLabelKey && modalLabels[rawProject.websiteLabelKey]) ||
      rawProject.websiteLabel ||
      modalLabels.website ||
      "Website";

    var screens = (rawProject.screens || []).map(function (s) {
      return {
        src: s.src,
        caption: screenCaptions[s.key] || ""
      };
    });

    return {
      id: rawProject.id,
      name: rawProject.name,
      status: rawProject.status,
      featured: rawProject.featured,
      version: rawProject.version,
      icon: rawProject.icon,
      previewImage: rawProject.previewImage,
      tags: loc.tags || fb.tags || rawProject.tags || [],
      link: rawProject.link,
      linkLabel: linkLabel,
      repoUrl: rawProject.repoUrl,
      websiteUrl: rawProject.websiteUrl,
      websiteLabel: websiteLabel,
      contactEmail: rawProject.contactEmail,
      screens: screens,
      platform: loc.platform || fb.platform || "",
      delivery: loc.delivery || fb.delivery || "",
      shortDescription:
        loc.shortDescription || fb.shortDescription || rawProject.shortDescription || "",
      longDescription:
        loc.longDescription || fb.longDescription || rawProject.longDescription || [],
      shortLicense:
        loc.shortLicense || fb.shortLicense || rawProject.shortLicense || "",
      highlights: loc.highlights || fb.highlights || rawProject.highlights || [],
      features: loc.features || fb.features || [],
      specs: loc.specs || fb.specs || [],
      uninstallNote: loc.uninstallNote || fb.uninstallNote || "",
      legal: {
        license: locLegal.license || fbLegal.license || rawLegal.license || "",
        usageScope:
          locLegal.usageScope || fbLegal.usageScope || rawLegal.usageScope || "",
        copyrightOwner:
          locLegal.copyrightOwner ||
          fbLegal.copyrightOwner ||
          rawLegal.copyrightOwner ||
          "",
        contactEmail: rawLegal.contactEmail || rawProject.contactEmail || "",
        terms: locLegal.terms || fbLegal.terms || rawLegal.terms || [],
        privacyNote:
          locLegal.privacyNote || fbLegal.privacyNote || rawLegal.privacyNote || [],
        commercialNote:
          locLegal.commercialNote ||
          fbLegal.commercialNote ||
          rawLegal.commercialNote ||
          "",
        warrantyNote:
          locLegal.warrantyNote || fbLegal.warrantyNote || rawLegal.warrantyNote || "",
        thirdPartyNotice:
          locLegal.thirdPartyNotice ||
          fbLegal.thirdPartyNotice ||
          rawLegal.thirdPartyNotice ||
          "",
        lastUpdated: rawLegal.lastUpdated || ""
      }
    };
  }

  function getProjects() {
    var list = window.MEOU_PROJECTS || [];
    return list.map(getProject);
  }

  function getStudio() {
    var base = window.MEOU_STUDIO || {};
    var dict = getDict();
    var aboutDict = dict.about || {};
    var contactDict = aboutDict.contacts || {};
    var rawContacts = base.contacts || [];

    return {
      name: base.name || "MeoU Studio",
      siteUrl: base.siteUrl || "",
      logo: base.logo,
      foundedYear: base.foundedYear || 2025,
      copyrightRange: base.copyrightRange || "2025–2026",
      generalEmail: base.generalEmail || "",
      legalEmail: base.legalEmail || "",
      tagline: (dict.footer && dict.footer.tagline) || base.tagline || "",
      heroTagline: (dict.home && dict.home.heroTagline) || "",
      principles: (dict.home && dict.home.principles) || [],
      about: {
        heading: aboutDict.heading || base.name || "MeoU Studio",
        lead: aboutDict.lead || "",
        chapters: aboutDict.chapters || [],
        closing: aboutDict.closing || "",
        facts: aboutDict.facts || []
      },
      contacts: rawContacts.map(function (item) {
        var localized = contactDict[item.id] || {};
        return {
          id: item.id,
          value: item.value,
          href: item.href,
          copyable: item.copyable,
          label: localized.label || item.label || item.id,
          note: localized.note || item.note || ""
        };
      }),
      terms: {
        title: (dict.terms && dict.terms.title) || "",
        lead: (dict.terms && dict.terms.lead) || "",
        lastUpdated: (base.terms && base.terms.lastUpdated) || "",
        sections: (dict.terms && dict.terms.sections) || []
      }
    };
  }

  init();

  return {
    init: init,
    getLocale: getLocale,
    getLocaleFromPath: getLocaleFromPath,
    getSlug: getSlug,
    buildPath: buildPath,
    setLocale: setLocale,
    syncUrlWithLocale: syncUrlWithLocale,
    getDict: getDict,
    getAvailableLocales: getAvailableLocales,
    formatTemplate: formatTemplate,
    formatDate: formatDate,
    getProject: getProject,
    getProjects: getProjects,
    getStudio: getStudio
  };
})();
