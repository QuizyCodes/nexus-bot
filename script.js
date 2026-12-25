(function () {
  "use strict";

  var WELCOME = {
    en: { lang: "en", dir: "ltr", cmd: "!lang en", text: "Welcome to the community! I'm Nexus Bot — ready to help." },
    tr: { lang: "tr", dir: "ltr", cmd: "!dil tr", text: "Topluluğa hoş geldin! Ben Nexus Bot — yardıma hazırım." },
    de: { lang: "de", dir: "ltr", cmd: "!lang de", text: "Willkommen in der Community! Ich bin Nexus Bot — bereit zu helfen." },
    es: { lang: "es", dir: "ltr", cmd: "!lang es", text: "¡Bienvenido a la comunidad! Soy Nexus Bot — listo para ayudar." },
    fr: { lang: "fr", dir: "ltr", cmd: "!lang fr", text: "Bienvenue dans la communauté ! Je suis Nexus Bot — prêt à aider." },
    pt: { lang: "pt", dir: "ltr", cmd: "!lang pt", text: "Bem-vindo à comunidade! Eu sou o Nexus Bot — pronto para ajudar." },
    it: { lang: "it", dir: "ltr", cmd: "!lang it", text: "Benvenuto nella community! Sono Nexus Bot — pronto ad aiutarti." },
    az: { lang: "az", dir: "ltr", cmd: "!lang az", text: "İcmaya xoş gəldin! Mən Nexus Bot — kömək etməyə hazıram." },
    ru: { lang: "ru", dir: "ltr", cmd: "!lang ru", text: "Добро пожаловать в сообщество! Я Nexus Bot — готов помочь." },
    ar: { lang: "ar", dir: "rtl", cmd: "!lang ar", text: "مرحباً بك في المجتمع! أنا Nexus Bot — جاهز للمساعدة." },
    ja: { lang: "ja", dir: "ltr", cmd: "!lang ja", text: "コミュニティへようこそ！Nexus Botです。サポートの準備ができています。" },
    ko: { lang: "ko", dir: "ltr", cmd: "!lang ko", text: "커뮤니티에 오신 것을 환영합니다! Nexus Bot입니다. 도와드릴 준비가 되어 있습니다." }
  };

  var COMMANDS = [
    { syntax: "!lang [code]", category: "setup", label: "Language & Setup", description: "Set the community language. Example: !lang en" },
    { syntax: "!dil [code]", category: "setup", label: "Language & Setup", description: "Turkish alias for changing the community language. Example: !dil tr" },
    { syntax: "!setup [code]", category: "setup", label: "Language & Setup", description: "Run first-time setup and apply a language code for the server." },
    { syntax: "!wordle", category: "games", label: "Games", description: "Start the Wordle mini-game in chat and compete on the leaderboard." },
    { syntax: "!pazar", category: "market", label: "Market & Economy", description: "Open the skin market to browse and trade community items." },
    { syntax: "!kasalar", category: "market", label: "Market & Economy", description: "View and open cases using virtual RC currency." },
    { syntax: "!cash", category: "market", label: "Market & Economy", description: "Check a user balance and current RC holdings." },
    { syntax: "!daily", category: "market", label: "Market & Economy", description: "Claim the daily reward and keep the economy moving." },
    { syntax: "!ticket", category: "support", label: "Support", description: "Open a community support ticket for staff follow-up." }
  ];

  var WORD = "NEXUS";
  var wordleState = {
    preview: true,
    row: 0,
    done: false
  };

  function $(id) {
    return document.getElementById(id);
  }

  function showToast(message) {
    var toast = $("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(function () {
      toast.hidden = true;
    }, 1600);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        resolve();
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(area);
      }
    });
  }

  function setupNav() {
    var toggle = document.querySelector(".nav-toggle");
    var mobile = $("mobile-nav");
    if (!toggle || !mobile) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      if (open) {
        mobile.hidden = false;
      } else if (!window.NexusMotion || window.NexusMotion.reducedMotion()) {
        mobile.hidden = true;
      }
      if (window.NexusMotion && window.NexusMotion.syncMobileNav) {
        window.NexusMotion.syncMobileNav(open);
      }
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    mobile.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function (event) {
        var href = link.getAttribute("href") || "";
        setOpen(false);
        mobile.hidden = true;
        if (href.charAt(0) === "#") {
          var target = document.querySelector(href);
          if (!target) return;
          event.preventDefault();
          target.scrollIntoView({
            behavior: window.NexusMotion && window.NexusMotion.reducedMotion() ? "auto" : "smooth",
            block: "start"
          });
          if (history.replaceState) history.replaceState(null, "", href);
        }
      });
    });
  }

  function setupLanguages() {
    var pills = document.querySelectorAll(".lang-pill");
    var text = $("welcome-text");
    var cmd = $("welcome-cmd");
    var cardCmd = $("lang-card-cmd");
    var preview = $("welcome-preview");
    var switcher = $("lang-switcher");
    var indicator = $("lang-indicator");
    var morph = switcher && indicator && window.NexusMotion
      ? window.NexusMotion.createMorph(switcher, indicator)
      : null;
    if (!pills.length || !text || !cmd || !preview) return;

    function syncIndicator(immediate) {
      var active = switcher ? switcher.querySelector(".lang-pill.is-active") : null;
      if (morph && active) morph.moveTo(active, immediate);
    }

    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        var code = pill.getAttribute("data-lang");
        var entry = WELCOME[code];
        if (!entry) return;

        pills.forEach(function (other) {
          var active = other === pill;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-pressed", active ? "true" : "false");
        });

        syncIndicator(false);

        var apply = function () {
          text.textContent = entry.text;
          text.setAttribute("lang", entry.lang);
          preview.setAttribute("dir", entry.dir);
          cmd.textContent = entry.cmd;
          if (cardCmd) cardCmd.textContent = entry.cmd;
        };

        if (window.NexusMotion) {
          window.NexusMotion.crossfade(preview, apply);
        } else {
          apply();
        }
      });
    });

    window.requestAnimationFrame(function () {
      syncIndicator(true);
    });
  }

  function renderCommands(filter, query) {
    var list = $("command-list");
    var empty = $("command-empty");
    if (!list || !empty) return;

    var needle = (query || "").trim().toLowerCase();
    var items = COMMANDS.filter(function (command) {
      var matchesFilter = filter === "all" || command.category === filter;
      var haystack = (command.syntax + " " + command.description + " " + command.label).toLowerCase();
      return matchesFilter && (!needle || haystack.indexOf(needle) !== -1);
    });

    list.innerHTML = "";
    items.forEach(function (command) {
      var item = document.createElement("li");
      item.className = "command-item";

      var body = document.createElement("div");
      var syntax = document.createElement("div");
      syntax.className = "command-syntax";

      var code = document.createElement("code");
      code.textContent = command.syntax;

      var cat = document.createElement("span");
      cat.className = "command-cat";
      cat.textContent = command.label;

      var desc = document.createElement("p");
      desc.textContent = command.description;

      syntax.appendChild(code);
      syntax.appendChild(cat);
      body.appendChild(syntax);
      body.appendChild(desc);

      var button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-ghost btn-sm copy-btn";
      button.textContent = "Copy";
      button.setAttribute("aria-label", "Copy " + command.syntax);
      button.addEventListener("click", function () {
        copyText(command.syntax).then(function () {
          button.textContent = "Copied!";
          button.classList.add("is-copied");
          showToast("Copied " + command.syntax);
          window.setTimeout(function () {
            button.textContent = "Copy";
            button.classList.remove("is-copied");
          }, 1400);
        }).catch(function () {
          showToast("Copy failed. Select the command and copy it manually.");
        });
      });

      if (window.NexusMotion) window.NexusMotion.bindPress(button);

      item.appendChild(body);
      item.appendChild(button);
      list.appendChild(item);
    });

    empty.hidden = items.length !== 0;
    if (window.NexusMotion) {
      window.NexusMotion.staggerIn(list.querySelectorAll(".command-item"));
    }
  }

  function setupCommands() {
    var search = $("command-search");
    var tabs = document.querySelectorAll(".filter-tab");
    if (!search || !tabs.length) return;

    var currentFilter = "all";
    var tabBar = $("filter-tabs");
    var indicator = $("filter-indicator");
    var morph = tabBar && indicator && window.NexusMotion
      ? window.NexusMotion.createMorph(tabBar, indicator)
      : null;

    function syncIndicator(immediate) {
      var active = tabBar ? tabBar.querySelector(".filter-tab.is-active") : null;
      if (morph && active) morph.moveTo(active, immediate);
    }

    function refresh() {
      renderCommands(currentFilter, search.value);
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        currentFilter = tab.getAttribute("data-filter") || "all";
        tabs.forEach(function (other) {
          var active = other === tab;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-selected", active ? "true" : "false");
        });
        syncIndicator(false);
        refresh();
      });
    });

    search.addEventListener("input", refresh);
    refresh();
    window.requestAnimationFrame(function () {
      syncIndicator(true);
    });
  }

  function wordleTiles() {
    return Array.prototype.slice.call(document.querySelectorAll("#wordle .tile"));
  }

  function paintPreview() {
    var tiles = wordleTiles();
    tiles.forEach(function (tile, index) {
      tile.className = "tile";
      tile.textContent = "";
      if (index < 5) {
        tile.textContent = WORD.charAt(index);
        tile.classList.add("is-correct");
      }
    });
  }

  function scoreGuess(guess) {
    var result = ["absent", "absent", "absent", "absent", "absent"];
    var remaining = WORD.split("");
    var i;

    for (i = 0; i < 5; i += 1) {
      if (guess.charAt(i) === WORD.charAt(i)) {
        result[i] = "correct";
        remaining[i] = "";
      }
    }

    for (i = 0; i < 5; i += 1) {
      if (result[i] === "correct") continue;
      var found = remaining.indexOf(guess.charAt(i));
      if (found !== -1) {
        result[i] = "present";
        remaining[found] = "";
      }
    }

    return result;
  }

  function setupWordle() {
    var input = $("wordle-input");
    var submit = $("wordle-submit");
    var reset = $("wordle-reset");
    var status = $("wordle-status");
    if (!input || !submit || !reset || !status) return;

    function setStatus(message) {
      status.textContent = message;
    }

    function startRound() {
      wordleState.preview = false;
      wordleState.row = 0;
      wordleState.done = false;
      wordleTiles().forEach(function (tile) {
        tile.className = "tile";
        tile.textContent = "";
      });
      input.value = "";
      input.disabled = false;
      setStatus("Guess the 5-letter word. You have 4 tries.");
      input.focus();
    }

    function applyGuess() {
      if (wordleState.preview) {
        var pending = input.value;
        startRound();
        input.value = pending;
      }
      if (wordleState.done) return;

      var guess = input.value.trim().toUpperCase();
      if (!/^[A-Z]{5}$/.test(guess)) {
        setStatus("Enter a 5-letter word using A–Z.");
        return;
      }

      var tiles = wordleTiles().slice(wordleState.row * 5, wordleState.row * 5 + 5);
      var score = scoreGuess(guess);
      tiles.forEach(function (tile, index) {
        tile.textContent = guess.charAt(index);
        tile.className = "tile is-" + score[index];
      });

      input.value = "";
      wordleState.row += 1;

      if (guess === WORD) {
        wordleState.done = true;
        input.disabled = true;
        setStatus("Solved. In Root chat, start a live round with !wordle.");
        return;
      }

      if (wordleState.row >= 4) {
        wordleState.done = true;
        input.disabled = true;
        setStatus("Out of guesses. The word was NEXUS. Reset to try again.");
        return;
      }

      setStatus("Guess " + (wordleState.row + 1) + " of 4.");
    }

    submit.addEventListener("click", applyGuess);
    reset.addEventListener("click", function () {
      wordleState.preview = true;
      wordleState.row = 0;
      wordleState.done = false;
      input.disabled = false;
      input.value = "";
      paintPreview();
      setStatus("Preview solved with NEXUS. Try a 4-guess round.");
    });
    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        applyGuess();
      }
    });
  }

  setupNav();
  setupLanguages();
  setupCommands();
  setupWordle();
})();
