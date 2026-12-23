// Progressive enhancement only: the site is fully usable without JavaScript.
(function () {
  "use strict";

  var navHeader = document.querySelector("[data-nav]");
  var navToggle = navHeader ? navHeader.querySelector("[data-nav-toggle]") : null;
  var primaryNav = navHeader ? navHeader.querySelector("nav") : null;

  if (navHeader && navToggle && primaryNav) {
    navHeader.classList.add("has-menu");
    navToggle.hidden = false;

    function setMenuOpen(open) {
      navHeader.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    navToggle.addEventListener("click", function () {
      setMenuOpen(!navHeader.classList.contains("is-open"));
    });

    primaryNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navHeader.classList.contains("is-open")) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    document.addEventListener("click", function (e) {
      if (navHeader.classList.contains("is-open") && !navHeader.contains(e.target)) {
        setMenuOpen(false);
      }
    });

    if (window.matchMedia) {
      var desktopQuery = window.matchMedia("(min-width: 961px)");
      var onMediaChange = function (e) {
        if (e.matches) setMenuOpen(false);
      };
      if (desktopQuery.addEventListener) {
        desktopQuery.addEventListener("change", onMediaChange);
      }
    }
  }

  document.querySelectorAll("[data-slider]").forEach(function (slider) {
    var track = slider.querySelector("[data-slider-track]");
    var slides = slider.querySelectorAll("[data-slide]");
    var dots = slider.querySelectorAll("[data-slider-dot]");
    var caption = slider.querySelector("[data-slider-caption]");
    var prevBtn = slider.querySelector("[data-slider-prev]");
    var nextBtn = slider.querySelector("[data-slider-next]");
    if (!track || slides.length < 2) return;

    var current = 0;
    var scrollTarget = null;
    var scrollSettleTimer = null;
    var captionItems = [];

    if (caption) {
      var frag = document.createDocumentFragment();
      var hasCaptions = false;
      slides.forEach(function (slide, idx) {
        var figcap = slide.querySelector("figcaption");
        var text = figcap ? figcap.textContent : "";
        if (text) hasCaptions = true;
        var span = document.createElement("span");
        span.className = "slider-caption-item" + (idx === 0 ? " is-active" : "");
        if (idx !== 0) {
          span.setAttribute("aria-hidden", "true");
        }
        span.textContent = text;
        captionItems.push(span);
        frag.appendChild(span);
      });
      if (hasCaptions) {
        caption.textContent = "";
        caption.classList.add("is-stacked");
        caption.appendChild(frag);
      } else {
        captionItems = [];
      }
    }

    function prefersReducedMotion() {
      return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }

    function slideOffset(index) {
      return slides[index].offsetLeft - slides[0].offsetLeft;
    }

    function nearestSlideIndex() {
      var width = track.clientWidth;
      if (!width) return current;
      var idx = Math.round(track.scrollLeft / width);
      return Math.max(0, Math.min(slides.length - 1, idx));
    }

    function clearScrollTarget() {
      scrollTarget = null;
      if (scrollSettleTimer !== null) {
        clearTimeout(scrollSettleTimer);
        scrollSettleTimer = null;
      }
    }

    function finishProgrammaticScroll() {
      if (scrollTarget === null) return;
      clearScrollTarget();
      var idx = nearestSlideIndex();
      if (idx !== current) {
        setActive(idx);
      }
    }

    function setActive(index) {
      current = (index + slides.length) % slides.length;
      dots.forEach(function (dot, i) {
        var active = i === current;
        dot.classList.toggle("is-active", active);
        if (active) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }
      });
      if (captionItems.length) {
        captionItems.forEach(function (item, i) {
          var active = i === current;
          item.classList.toggle("is-active", active);
          if (active) {
            item.removeAttribute("aria-hidden");
          } else {
            item.setAttribute("aria-hidden", "true");
          }
        });
      } else if (caption && slides[current]) {
        var figcap = slides[current].querySelector("figcaption");
        if (figcap) {
          caption.textContent = figcap.textContent;
        }
      }
    }

    function goTo(index, instant) {
      var targetIndex = (index + slides.length) % slides.length;
      var targetLeft = slideOffset(targetIndex);
      setActive(targetIndex);
      clearScrollTarget();

      if (Math.abs(track.scrollLeft - targetLeft) <= 1) {
        return;
      }

      scrollTarget = targetIndex;
      if (instant || prefersReducedMotion()) {
        track.scrollLeft = targetLeft;
        scrollSettleTimer = setTimeout(finishProgrammaticScroll, 100);
      } else {
        track.scrollTo({
          left: targetLeft,
          behavior: "smooth"
        });
        scrollSettleTimer = setTimeout(finishProgrammaticScroll, 900);
      }
    }

    if (window.location.hash) {
      slides.forEach(function (slide, idx) {
        if ("#" + slide.id === window.location.hash) {
          goTo(idx, true);
        }
      });
    }

    if (prevBtn) {
      prevBtn.hidden = false;
      prevBtn.addEventListener("click", function () { goTo(current - 1); });
    }
    if (nextBtn) {
      nextBtn.hidden = false;
      nextBtn.addEventListener("click", function () { goTo(current + 1); });
    }

    dots.forEach(function (dot, idx) {
      dot.addEventListener("click", function (e) {
        e.preventDefault();
        goTo(idx);
      });
    });

    track.addEventListener("wheel", clearScrollTarget, { passive: true });
    track.addEventListener("touchstart", clearScrollTarget, { passive: true });
    track.addEventListener("pointerdown", clearScrollTarget, { passive: true });

    track.addEventListener("scroll", function () {
      if (!track.clientWidth) return;
      if (scrollTarget !== null) {
        if (Math.abs(track.scrollLeft - slideOffset(scrollTarget)) <= 2) {
          clearScrollTarget();
        } else {
          if (scrollSettleTimer !== null) {
            clearTimeout(scrollSettleTimer);
          }
          scrollSettleTimer = setTimeout(finishProgrammaticScroll, 150);
        }
        return;
      }
      var idx = nearestSlideIndex();
      if (idx !== current) {
        setActive(idx);
      }
    }, { passive: true });

    if ("onscrollend" in window) {
      track.addEventListener("scrollend", finishProgrammaticScroll, { passive: true });
    }

    slider.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goTo(current - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goTo(current + 1);
      }
    });
  });

  if (!navigator.clipboard) return;

  document.querySelectorAll("button.copy[data-copy]").forEach(function (button) {
    var target = document.getElementById(button.dataset.copy);
    if (!target) return;
    button.hidden = false;

    button.addEventListener("click", function () {
      navigator.clipboard.writeText(target.textContent.trim()).then(function () {
        button.textContent = "Copied";
        setTimeout(function () { button.textContent = "Copy"; }, 1800);
      });
    });
  });
})();

