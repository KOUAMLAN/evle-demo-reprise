(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var started = false;

  function addCallButton() {
    if (document.querySelector(".appel-sticky")) return;
    var link = document.createElement("a");
    link.className = "appel-sticky";
    link.href = "tel:+33746196409";
    link.textContent = "Appeler 07 46 19 64 09";
    document.body.appendChild(link);
  }

  function collectItems() {
    return Array.prototype.slice.call(
      document.querySelectorAll("section, article, .carte, .card, .formation-carte, header, footer, form")
    ).filter(function (item) {
      if (item.classList.contains("appel-sticky") || item.closest(".appel-sticky")) return false;
      if (item.closest(".SliderContainer, .carousel, .SlideCard, #banner")) return false;
      if (item.classList.contains("SlideCard") || item.classList.contains("carousel-item")) return false;
      return true;
    });
  }

  function showAll(items) {
    items.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  function revealWithObserver(items) {
    document.documentElement.classList.add("reveal-ready");
    items.forEach(function (item) {
      item.classList.add("reveal-item");
    });
    if (!("IntersectionObserver" in window)) {
      showAll(items);
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach(function (item) {
      observer.observe(item);
    });
  }

  function revealWithGsap(items) {
    document.documentElement.classList.add("reveal-ready");
    items.forEach(function (item) {
      item.classList.add("reveal-item");
    });
    gsap.registerPlugin(ScrollTrigger);
    items.forEach(function (item, index) {
      gsap.to(item, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        delay: Math.min(index * 0.04, 0.24),
        ease: "power2.out",
        scrollTrigger: {
          trigger: item,
          start: "top 88%",
          toggleActions: "play none none none",
        },
        onStart: function () {
          item.classList.add("is-visible");
        },
      });
    });
    var button = document.querySelector(".appel-sticky");
    if (button) {
      gsap.from(button, { y: 24, opacity: 0, duration: 0.6, delay: 0.3, ease: "power2.out" });
    }
    ScrollTrigger.refresh();
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  function runAnimations() {
    if (started) return;
    started = true;
    addCallButton();
    var items = collectItems();
    if (reduceMotion || items.length === 0) {
      showAll(items);
      return;
    }

    loadScript("https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js")
      .then(function () {
        return loadScript("https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js");
      })
      .then(function () {
        revealWithGsap(collectItems());
      })
      .catch(function () {
        revealWithObserver(collectItems());
      });
  }

  function waitForContent(done) {
    var root = document.getElementById("root");
    if (!root) {
      done();
      return;
    }
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      if (root.children.length > 0 || tries > 40) {
        clearInterval(timer);
        done();
      }
    }, 50);
  }

  function start() {
    waitForContent(runAnimations);
  }

  if (document.readyState === "complete") {
    start();
  } else {
    window.addEventListener("load", start);
  }
})();
