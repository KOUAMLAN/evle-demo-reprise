(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var started = false;
  var phone = "07 46 19 64 09";
  var tel = "tel:+33746196409";

  function addCallButton() {
    if (document.querySelector(".appel-sticky")) return;
    var link = document.createElement("a");
    link.className = "appel-sticky";
    link.href = tel;
    link.textContent = "Appel direct " + phone;
    document.body.appendChild(link);
  }

  function addHeroCall() {
    var hero = document.querySelector(".hero > div");
    if (!hero || hero.querySelector(".appel-hero")) return;
    var link = document.createElement("a");
    link.className = "appel-hero";
    link.href = tel;
    link.textContent = "Appeler maintenant " + phone;
    hero.appendChild(link);
  }

  function addMarquee() {
    if (document.querySelector(".appel-marquee")) return;
    var band = document.createElement("div");
    band.className = "appel-marquee";
    band.setAttribute("aria-hidden", "true");
    var piste = document.createElement("div");
    piste.className = "appel-marquee-piste";
    var texte = "Appel direct · " + phone + " · Devis · Réservation · Inscription · ";
    piste.textContent = texte + texte + texte + texte;
    band.appendChild(piste);
    var header = document.querySelector(".site-header, header");
    if (header && header.parentNode) header.parentNode.insertBefore(band, header.nextSibling);
    else document.body.insertBefore(band, document.body.firstChild);
  }

  function fromSearchOrSocial() {
    var ref = (document.referrer || "").toLowerCase();
    var query = (location.search || "").toLowerCase();
    return /[?&](utm_source|appel)=/.test(query) ||
      /google\.|bing\.|qwant\.|yahoo\.|duckduckgo\.|facebook\.|instagram\.|linkedin\.|tiktok\.|twitter\.|x\.com|whatsapp\./.test(ref);
  }

  function addSourceBanner() {
    if (!fromSearchOrSocial() || document.querySelector(".appel-bandeau")) return;
    var band = document.createElement("div");
    band.className = "appel-bandeau";
    band.innerHTML = "<p>Vous arrivez de Google ou d’un réseau. Appelez directement.</p><a href=\"" + tel + "\">Appeler " + phone + "</a>";
    var header = document.querySelector(".site-header, header");
    if (header && header.parentNode) header.parentNode.insertBefore(band, header.nextSibling);
    else document.body.insertBefore(band, document.body.firstChild);
  }

  function addJsonLd() {
    if (document.querySelector('script[type="application/ld+json"]')) return;
    var data = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: document.title,
      telephone: "+33746196409",
      description: (document.querySelector('meta[name="description"]') || {}).content || document.title
    };
    var script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);
  }

  function collectItems() {
    return Array.prototype.slice.call(
      document.querySelectorAll("section, article, .carte, .card, .formation-carte, .innovation, header, footer, form")
    ).filter(function (item) {
      if (item.classList.contains("appel-sticky") || item.closest(".appel-sticky")) return false;
      if (item.closest(".SliderContainer, .carousel, .SlideCard, #banner, .appel-marquee, .appel-bandeau")) return false;
      if (item.classList.contains("SlideCard") || item.classList.contains("carousel-item")) return false;
      if (item.tagName === "HEADER" || item.classList.contains("hero") || item.classList.contains("site-header")) return false;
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

  function revealWithGsap() {
    var items = collectItems();
    document.documentElement.classList.add("reveal-ready");
    items.forEach(function (item) {
      item.classList.add("reveal-item");
    });

    gsap.registerPlugin(ScrollTrigger);
    var heroTitle = document.querySelector(".hero h1, h1");
    if (heroTitle) {
      gsap.from(heroTitle, { y: 16, duration: 0.45, ease: "power3.out" });
    }

    var photo = document.querySelector(".hero-photo img");
    if (photo) {
      gsap.from(photo, { scale: 1.16, duration: 1.1, ease: "power2.out" });
    }

    var heroCall = document.querySelector(".appel-hero");
    if (heroCall) {
      gsap.from(heroCall, { y: 18, opacity: 0, duration: 0.55, delay: 0.25, ease: "power2.out" });
    }

    items.forEach(function (item, index) {
      gsap.to(item, {
        opacity: 1,
        y: 0,
        duration: 0.55,
        delay: Math.min(index * 0.03, 0.18),
        ease: "power3.out",
        scrollTrigger: {
          trigger: item,
          start: "top 90%",
          toggleActions: "play none none none"
        },
        onStart: function () {
          item.classList.add("is-visible");
        }
      });
    });

    var button = document.querySelector(".appel-sticky");
    if (button) {
      gsap.from(button, { y: 28, opacity: 0, duration: 0.55, delay: 0.2, ease: "power2.out" });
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
    addHeroCall();
    addMarquee();
    addSourceBanner();
    addJsonLd();
    var items = collectItems();
    if (reduceMotion || items.length === 0) {
      showAll(items);
      return;
    }

    loadScript("https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js")
      .then(function () {
        return loadScript("https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js");
      })
      .then(function () {
        revealWithGsap();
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
