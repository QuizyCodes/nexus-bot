(function (global) {
  "use strict";

  var MICRO = { response: 0.28, dampingFraction: 0.78 };
  var FLUID = { response: 0.42, dampingFraction: 0.84 };
  var SPATIAL = { response: 0.5, dampingFraction: 0.86 };
  var reducedQuery = global.matchMedia ? global.matchMedia("(prefers-reduced-motion: reduce)") : null;

  function reducedMotion() {
    return !!(reducedQuery && reducedQuery.matches);
  }

  function Spring(value, config) {
    this.value = value;
    this.target = value;
    this.velocity = 0;
    this.response = config.response;
    this.dampingFraction = config.dampingFraction;
  }

  Spring.prototype.setTarget = function (target) {
    this.target = target;
  };

  Spring.prototype.jump = function (value) {
    this.value = value;
    this.target = value;
    this.velocity = 0;
  };

  Spring.prototype.step = function (dt) {
    var omega = (2 * Math.PI) / this.response;
    var stiffness = omega * omega;
    var damping = 2 * this.dampingFraction * omega;
    var steps = Math.max(1, Math.ceil(dt / 0.008));
    var h = dt / steps;
    var i;

    for (i = 0; i < steps; i += 1) {
      var accel = -stiffness * (this.value - this.target) - damping * this.velocity;
      this.velocity += accel * h;
      this.value += this.velocity * h;
    }
  };

  Spring.prototype.settled = function () {
    return Math.abs(this.value - this.target) < 0.001 && Math.abs(this.velocity) < 0.001;
  };

  var active = [];
  var ticking = false;
  var lastTime = 0;

  function track(spring) {
    if (active.indexOf(spring) === -1) active.push(spring);
    startTicker();
  }

  function startTicker() {
    if (ticking) return;
    ticking = true;
    lastTime = 0;
    global.requestAnimationFrame(tick);
  }

  function tick(now) {
    if (!lastTime) lastTime = now;
    var dt = Math.min(0.032, (now - lastTime) / 1000);
    lastTime = now;
    var still = [];

    var settled = [];
    active.forEach(function (spring) {
      spring.step(dt);
      if (spring.onUpdate) spring.onUpdate(spring.value);
      if (!spring.settled()) {
        still.push(spring);
      } else {
        spring.value = spring.target;
        spring.velocity = 0;
        if (spring.onUpdate) spring.onUpdate(spring.value);
        settled.push(spring);
      }
    });

    active = still;
    settled.forEach(function (spring) {
      if (spring.onSettle) spring.onSettle();
    });
    if (active.length) {
      global.requestAnimationFrame(tick);
    } else {
      ticking = false;
    }
  }

  function animateSpring(spring, target, onUpdate, onSettle) {
    spring.onUpdate = onUpdate;
    spring.onSettle = onSettle || null;
    if (reducedMotion()) {
      spring.jump(target);
      if (onUpdate) onUpdate(target);
      if (onSettle) onSettle();
      return spring;
    }
    spring.setTarget(target);
    track(spring);
    return spring;
  }

  function bindPress(el) {
    if (!el || el.dataset.motionPress === "1") return;
    el.dataset.motionPress = "1";
    var scale = new Spring(1, MICRO);

    function render(value) {
      el.style.transform = "scale(" + value.toFixed(4) + ")";
    }

    function press() {
      animateSpring(scale, 0.96, render);
    }

    function release() {
      animateSpring(scale, 1, render);
    }

    el.addEventListener("pointerdown", press);
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
    el.addEventListener("pointerleave", release);
    el.addEventListener("blur", release);
  }

  function bindCardDepth(el) {
    if (!el || el.dataset.motionDepth === "1") return;
    el.dataset.motionDepth = "1";
    var y = new Spring(0, FLUID);

    function render(value) {
      el.style.transform = "translate3d(0," + value.toFixed(3) + "px,0)";
    }

    el.addEventListener("pointerenter", function (event) {
      if (event.pointerType && event.pointerType !== "mouse") return;
      animateSpring(y, -4, render);
    });
    el.addEventListener("pointerleave", function () {
      animateSpring(y, 0, render);
    });
  }

  function createMorph(container, indicator) {
    var x = new Spring(0, SPATIAL);
    var y = new Spring(0, SPATIAL);
    var sx = new Spring(1, SPATIAL);
    var sy = new Spring(1, SPATIAL);
    var layout = { x: 0, y: 0, w: 1, h: 1 };
    var ready = false;

    function render() {
      indicator.style.transform =
        "translate3d(" + x.value.toFixed(3) + "px," + y.value.toFixed(3) + "px,0) scale(" +
        sx.value.toFixed(4) + "," + sy.value.toFixed(4) + ")";
    }

    function measure(target) {
      var parentBox = container.getBoundingClientRect();
      var box = target.getBoundingClientRect();
      return {
        x: box.left - parentBox.left + container.scrollLeft,
        y: box.top - parentBox.top + container.scrollTop,
        w: Math.max(1, box.width),
        h: Math.max(1, box.height)
      };
    }

    function visual() {
      return {
        x: x.value,
        y: y.value,
        w: layout.w * sx.value,
        h: layout.h * sy.value
      };
    }

    function applyLayout(next) {
      layout = next;
      indicator.style.width = next.w + "px";
      indicator.style.height = next.h + "px";
    }

    function moveTo(target, immediate) {
      if (!target) return;
      var next = measure(target);
      var current = ready ? visual() : next;

      applyLayout(next);

      if (!ready || immediate || reducedMotion()) {
        x.jump(next.x);
        y.jump(next.y);
        sx.jump(1);
        sy.jump(1);
        render();
        ready = true;
        indicator.style.opacity = "1";
        return;
      }

      x.jump(current.x);
      y.jump(current.y);
      sx.jump(current.w / next.w);
      sy.jump(current.h / next.h);
      render();

      animateSpring(x, next.x, render);
      animateSpring(y, next.y, render);
      animateSpring(sx, 1, render);
      animateSpring(sy, 1, render);
      ready = true;
    }

    indicator.style.transformOrigin = "0 0";
    indicator.style.opacity = "0";

    global.addEventListener("resize", function () {
      var active = container.querySelector(".is-active");
      if (active) moveTo(active, true);
    });

    return { moveTo: moveTo };
  }

  function crossfade(el, update) {
    if (!el) {
      update();
      return;
    }
    var opacity = el._motionOpacity || new Spring(1, FLUID);
    el._motionOpacity = opacity;

    var swapped = false;

    function render(value) {
      el.style.opacity = String(Math.max(0, Math.min(1, value)));
    }

    function swapAndReveal() {
      if (swapped || opacity.target !== 0) return;
      swapped = true;
      update();
      animateSpring(opacity, 1, render);
    }

    if (reducedMotion()) {
      opacity.jump(0);
      render(0);
      update();
      animateSpring(opacity, 1, render);
      return;
    }

    animateSpring(opacity, 0, function (value) {
      render(value);
      if (value <= 0.04) swapAndReveal();
    }, swapAndReveal);
  }

  function staggerIn(nodes) {
    var items = Array.prototype.slice.call(nodes || []);
    items.forEach(function (node, index) {
      var delay = Math.min(index * 28, 224);
      var opacity = new Spring(reducedMotion() ? 1 : 0, FLUID);
      var y = new Spring(reducedMotion() ? 0 : 8, FLUID);

      function render() {
        node.style.opacity = String(opacity.value);
        node.style.transform = "translate3d(0," + y.value.toFixed(3) + "px,0)";
      }

      opacity.jump(reducedMotion() ? 1 : 0);
      y.jump(reducedMotion() ? 0 : 8);
      render();

      global.setTimeout(function () {
        animateSpring(opacity, 1, render);
        if (!reducedMotion()) animateSpring(y, 0, render);
      }, reducedMotion() ? 0 : delay);
    });
  }

  function setupFaq() {
    var items = document.querySelectorAll(".faq-item");
    items.forEach(function (item) {
      var trigger = item.querySelector(".faq-trigger");
      var panel = item.querySelector(".faq-panel");
      if (!trigger || !panel) return;

      var open = item.classList.contains("is-open");
      var clip = new Spring(open ? 0 : 100, FLUID);
      var opacity = new Spring(open ? 1 : 0, FLUID);

      function render() {
        panel.style.clipPath = "inset(0 0 " + clip.value.toFixed(3) + "% 0)";
        panel.style.opacity = String(opacity.value);
      }

      function setOpen(next) {
        open = next;
        item.classList.toggle("is-open", open);
        trigger.setAttribute("aria-expanded", open ? "true" : "false");
        panel.hidden = false;
        panel.style.removeProperty("display");

        animateSpring(clip, open ? 0 : 100, render);
        animateSpring(opacity, open ? 1 : 0, render, function () {
          if (!open && opacity.target === 0) {
            panel.hidden = true;
            panel.style.removeProperty("display");
          }
        });
        global.setTimeout(function () {
          if (!open) {
            panel.hidden = true;
            panel.style.removeProperty("display");
          }
        }, reducedMotion() ? 0 : 480);
      }

      if (!open) panel.hidden = true;
      render();

      trigger.addEventListener("click", function () {
        setOpen(!open);
      });
    });
  }

  function setupMobileNavMotion() {
    var mobile = document.getElementById("mobile-nav");
    var toggle = document.querySelector(".nav-toggle");
    if (!mobile || !toggle) return null;

    var opacity = new Spring(0, FLUID);
    var y = new Spring(-8, FLUID);

    function render() {
      mobile.style.opacity = String(opacity.value);
      mobile.style.transform = "translate3d(0," + y.value.toFixed(3) + "px,0)";
    }

    function sync(open) {
      if (open) {
        mobile.hidden = false;
        if (reducedMotion()) {
          opacity.jump(1);
          y.jump(0);
          render();
          return;
        }
        opacity.jump(Math.min(opacity.value, 0.2));
        y.jump(-8);
        render();
        animateSpring(opacity, 1, render);
        animateSpring(y, 0, render);
        return;
      }

      animateSpring(opacity, 0, render);
      animateSpring(y, -8, render, function () {
        if (opacity.target === 0) mobile.hidden = true;
      });
      global.setTimeout(function () {
        if (toggle.getAttribute("aria-expanded") !== "true") mobile.hidden = true;
      }, reducedMotion() ? 0 : 480);
    }

    return { sync: sync };
  }

  function boot() {
    document.querySelectorAll(".btn, .lang-pill, .filter-tab, .faq-trigger, .nav-toggle, .icon-link").forEach(bindPress);
    document.querySelectorAll(".card, .mini-card, .app-card, .feature-tile").forEach(bindCardDepth);
    setupFaq();
    mobileNav = setupMobileNavMotion();
  }

  var mobileNav = null;

  global.NexusMotion = {
    reducedMotion: reducedMotion,
    bindPress: bindPress,
    createMorph: createMorph,
    crossfade: crossfade,
    staggerIn: staggerIn,
    syncMobileNav: function (open) {
      if (mobileNav) mobileNav.sync(open);
    },
    boot: boot
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);
