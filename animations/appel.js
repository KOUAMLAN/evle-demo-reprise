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
    return /[?&](utm_source|appel|gclid|gbraid|wbraid)=/.test(query) ||
      /google\.|bing\.|qwant\.|yahoo\.|duckduckgo\.|facebook\.|instagram\.|linkedin\.|tiktok\.|twitter\.|x\.com|whatsapp\.|googleads\./.test(ref);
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
      document.querySelectorAll("section, article, .carte, .card, .formation-carte, .innovation, .fiche, header, footer, form")
    ).filter(function (item) {
      if (item.classList.contains("appel-sticky") || item.closest(".appel-sticky")) return false;
      if (item.closest(".SliderContainer, .carousel, .SlideCard, #banner, .appel-marquee, .appel-bandeau, .appel-voile")) return false;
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

  function bindClicks() {
    document.addEventListener("click", function (event) {
      var target = event.target.closest("button, .btn, .appel-hero, .appel-sticky, .fiche, .carte, .plat");
      if (!target || reduceMotion || !window.gsap) return;
      gsap.fromTo(target, { scale: 0.96 }, { scale: 1, duration: 0.32, ease: "power3.out" });
      var result = document.querySelector(".resultat, #selection, #finder-resultat, #resultat-besoin, #compare-resultat");
      if (result) {
        result.classList.remove("is-live");
        void result.offsetWidth;
        result.classList.add("is-live");
      }
    });
  }

  function bindTilt() {
    if (reduceMotion || !window.gsap) return;
    document.querySelectorAll(".carte, .fiche, .formation-carte, .card, article.carte").forEach(function (card) {
      if (card.dataset.tilt === "1") return;
      card.dataset.tilt = "1";
      card.addEventListener("mousemove", function (event) {
        var box = card.getBoundingClientRect();
        var x = (event.clientX - box.left) / box.width - 0.5;
        var y = (event.clientY - box.top) / box.height - 0.5;
        gsap.to(card, {
          rotateY: x * 10,
          rotateX: -y * 10,
          transformPerspective: 900,
          duration: 0.28,
          ease: "power2.out"
        });
      });
      card.addEventListener("mouseleave", function () {
        gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.45, ease: "power3.out" });
      });
    });
  }

  function bindMagnetic() {
    if (reduceMotion || !window.gsap) return;
    document.querySelectorAll(".appel-sticky, .appel-hero, .btn-plein, .tel-lien").forEach(function (btn) {
      if (btn.dataset.magnet === "1") return;
      btn.dataset.magnet = "1";
      btn.addEventListener("mousemove", function (event) {
        var box = btn.getBoundingClientRect();
        gsap.to(btn, {
          x: (event.clientX - box.left - box.width / 2) * 0.22,
          y: (event.clientY - box.top - box.height / 2) * 0.22,
          duration: 0.2,
          ease: "power2.out"
        });
      });
      btn.addEventListener("mouseleave", function () {
        gsap.to(btn, { x: 0, y: 0, duration: 0.35, ease: "power3.out" });
      });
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

  function startLenis() {
    if (!window.Lenis || reduceMotion) return;
    document.documentElement.style.scrollBehavior = "auto";
    var lenis = new Lenis({ autoRaf: false, lerp: 0.08 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  function playEnter() {
    if (reduceMotion) return;
    var voile = document.createElement("div");
    voile.className = "appel-voile";
    document.body.appendChild(voile);
    gsap.to(voile, {
      clipPath: "inset(0 0 100% 0)",
      duration: 0.85,
      ease: "power4.inOut",
      onComplete: function () {
        voile.remove();
      }
    });
  }

  function revealWithGsap() {
    var items = collectItems();
    document.documentElement.classList.add("reveal-ready");
    items.forEach(function (item) {
      item.classList.add("reveal-item");
    });

    gsap.registerPlugin(ScrollTrigger);
    startLenis();
    playEnter();
    bindTilt();
    bindMagnetic();

    var heroTitle = document.querySelector(".hero h1, h1");
    if (heroTitle) {
      gsap.from(heroTitle, { y: 36, duration: 0.7, ease: "power4.out" });
    }

    var kicker = document.querySelector(".hero .kicker, .kicker");
    if (kicker) {
      gsap.from(kicker, { y: 16, duration: 0.5, ease: "power3.out" });
    }

    var photo = document.querySelector(".hero-photo img");
    if (photo) {
      gsap.fromTo(photo, {
        scale: 1.22,
        clipPath: "inset(18% 18% 18% 18% round 28px)"
      }, {
        scale: 1,
        clipPath: "inset(0% 0% 0% 0% round 18px)",
        duration: 1.25,
        ease: "power3.out"
      });
      gsap.to(photo, {
        yPercent: 10,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero-photo",
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      });
    }

    var heroCall = document.querySelector(".appel-hero");
    if (heroCall) {
      gsap.from(heroCall, { y: 22, opacity: 0, duration: 0.55, delay: 0.18, ease: "power3.out" });
    }

    items.forEach(function (item, index) {
      gsap.to(item, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        delay: Math.min(index * 0.04, 0.2),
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

    var gallery = document.querySelectorAll(".galerie img, .grille .carte img, .hero-photo img");
    if (gallery.length) {
      gsap.from(gallery, {
        y: 28,
        scale: 1.06,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: gallery[0],
          start: "top 92%"
        }
      });
    }

    var button = document.querySelector(".appel-sticky");
    if (button) {
      gsap.from(button, { y: 36, opacity: 0, duration: 0.55, delay: 0.2, ease: "power3.out" });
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
    bindClicks();
    var items = collectItems();
    if (reduceMotion || items.length === 0) {
      showAll(items);
      return;
    }

    loadScript("https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js")
      .then(function () {
        return Promise.all([
          loadScript("https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"),
          loadScript("https://cdn.jsdelivr.net/npm/lenis@1.3.31/dist/lenis.min.js")
        ]);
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
