(function (global) {
  "use strict";

  var NEXUS_HASHES = {
    "#features": true,
    "#commands": true,
    "#setup": true,
    "#faq": true,
    "#languages": true
  };

  function siteBase() {
    var path = global.location.pathname || "/";
    var prefixes = ["/useful-studios", "/nexus-bot"];
    var i;
    for (i = 0; i < prefixes.length; i += 1) {
      if (path === prefixes[i] || path.indexOf(prefixes[i] + "/") === 0) {
        return prefixes[i] + "/";
      }
    }
    return "/";
  }

  function absolutize(value) {
    if (!value) return value;
    try {
      return new URL(value, global.location.href).href;
    } catch (err) {
      return value;
    }
  }

  function upsertLink(rel, href) {
    var link = document.querySelector('link[rel="' + rel + '"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", rel);
      document.head.appendChild(link);
    }
    link.setAttribute("href", href);
  }

  function upsertMeta(property, content) {
    var meta = document.querySelector('meta[property="' + property + '"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("property", property);
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", content);
  }

  function syncPublicUrls() {
    var canonical = document.querySelector('link[rel="canonical"]');
    var canonicalHref = canonical ? canonical.getAttribute("href") : "./";
    var absoluteCanonical = absolutize(canonicalHref);
    upsertLink("canonical", absoluteCanonical);
    upsertMeta("og:url", absoluteCanonical);

    var image = document.querySelector('meta[property="og:image"]');
    if (image) {
      upsertMeta("og:image", absolutize(image.getAttribute("content")));
    }
  }

  global.UsefulStudios = {
    siteBase: siteBase
  };

  if (document.body && document.body.getAttribute("data-page") === "studio" && NEXUS_HASHES[global.location.hash]) {
    global.location.replace("nexus/" + global.location.hash);
    return;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", syncPublicUrls);
  } else {
    syncPublicUrls();
  }
})(window);
