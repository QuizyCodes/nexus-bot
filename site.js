(function () {
  "use strict";

  var NEXUS_HASHES = {
    "#features": true,
    "#commands": true,
    "#setup": true,
    "#faq": true,
    "#languages": true
  };

  if (document.body && document.body.getAttribute("data-page") === "studio" && NEXUS_HASHES[location.hash]) {
    location.replace("nexus/" + location.hash);
  }
})();
