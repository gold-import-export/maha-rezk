/* ==========================================================================
   أكاديمية د. مها رزق — السكربت
   بيقرا «ملف الكلام» من فوق ويحطه في مكانه. مفيش أي حاجة تانية.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- 1. قراءة ملف الكلام ---------- */
  var C = {};
  var src = document.getElementById("siteContent");
  if (src) {
    src.textContent.split(/\r?\n/).forEach(function (line) {
      var t = line.trim();
      if (!t || t.charAt(0) === "#") return;
      var i = t.indexOf(":");
      if (i < 1) return;
      var k = t.slice(0, i).trim();
      var v = t.slice(i + 1).trim();
      if (k) C[k] = v;
    });
  }
  function t(key, fallback) {
    return Object.prototype.hasOwnProperty.call(C, key) && C[key] !== "" ? C[key] : fallback;
  }
  function raw(key) {
    return Object.prototype.hasOwnProperty.call(C, key) ? C[key] : "";
  }

  /* ---------- 2. الكلام ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-t]"), function (el) {
    var key = el.getAttribute("data-t");
    var fb = el.textContent;
    var v = t(key, fb);
    if (v !== fb) el.textContent = v;
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-t-alt]"), function (el) {
    var key = el.getAttribute("data-t-alt");
    var fb = el.getAttribute("alt") || "";
    var v = t(key, fb);
    if (v !== fb) el.setAttribute("alt", v);
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-t-meta]"), function (el) {
    var key = el.getAttribute("data-t-meta");
    var fb = el.getAttribute("content") || "";
    var v = t(key, fb);
    if (v !== fb) el.setAttribute("content", v);
  });
  document.title = t("meta.title", document.title);

  /* ---------- 3. أرقام التليفون والواتساب ---------- */
  function digits(s) { return (s || "").replace(/[^\d+]/g, ""); }
  var phone = digits(raw("contact.phone"));
  var wa = digits(raw("contact.whatsapp")).replace(/^\+/, "");
  var fb = raw("contact.facebook");
  var ig = raw("contact.instagram");
  var msg = t("whatsapp.message", "");

  function setRow(name, href, label) {
    var row = document.querySelector('[data-row="' + name + '"]');
    var link = document.querySelector('[data-field="' + name + '"]');
    if (!row || !link) return;
    if (!href) { row.hidden = true; return; }
    row.hidden = false;
    link.href = href;
    link.textContent = label;
  }
  setRow("phone", phone ? "tel:" + phone : "", raw("contact.phone"));
  setRow("whatsapp", wa ? "https://wa.me/" + wa + (msg ? "?text=" + encodeURIComponent(msg) : "") : "", wa ? "+" + wa : "");

  /* ---------- 4. العنوان والمواعيد ---------- */
  [["address", "contact.address"], ["hours", "contact.hours"]].forEach(function (pair) {
    var box = document.querySelector('[data-field="' + pair[0] + '"]');
    if (!box) return;
    var v = raw(pair[1]);
    if (v) {
      box.textContent = v;
    } else {
      var s = document.createElement("span");
      s.className = "slot";
      s.textContent = "يُضاف قريبًا";
      box.textContent = "";
      box.appendChild(s);
    }
  });

  /* ---------- 5. زراير الحجز ---------- */
  var primary = document.querySelector('[data-cta="primary"]');
  var telBtn = document.querySelector('[data-cta="tel"]');
  if (primary) {
    if (wa) {
      primary.href = "https://wa.me/" + wa + (msg ? "?text=" + encodeURIComponent(msg) : "");
      primary.textContent = t("booking.btnWa", primary.textContent);
      primary.target = "_blank";
      primary.rel = "noopener";
    } else if (fb) {
      primary.href = fb;
      primary.textContent = t("booking.btnFb", "كلميني على فيسبوك");
      primary.target = "_blank";
      primary.rel = "noopener";
    } else {
      primary.hidden = true;
    }
  }
  if (telBtn) {
    if (phone) {
      telBtn.href = "tel:" + phone;
      telBtn.hidden = false;
    } else {
      telBtn.hidden = true;
    }
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-fb]"), function (a) {
    if (fb) a.href = fb;
  });
  var igLink = document.querySelector("[data-ig]");
  if (igLink) {
    if (ig) { igLink.href = ig; igLink.hidden = false; } else { igLink.hidden = true; }
  }

  /* ---------- 6. السنة ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- 7. الهيدر ---------- */
  var header = document.getElementById("siteHeader");
  var cta = document.getElementById("mobileCta");
  var contact = document.getElementById("contact");
  function onScroll() {
    var sy = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle("is-stuck", sy > 12);
    if (cta) {
      var past = sy > 520;
      if (contact && past) {
        var r = contact.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.85) past = false;
      }
      cta.classList.toggle("is-visible", past);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 8. قائمة الموبايل ---------- */
  var toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelectorAll(".nav a").forEach(function (a) {
      a.addEventListener("click", function () {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- 9. الظهور التدريجي ---------- */
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- 10. فيديوهات الخلفية ---------- */
  document.querySelectorAll(".arch video").forEach(function (v) {
    v.muted = true;
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  });

  /* ---------- 11. فيديوهات الآراء ---------- */
  var reels = Array.prototype.slice.call(document.querySelectorAll("[data-reel]"));
  reels.forEach(function (fig) {
    var v = fig.querySelector("video");
    if (!v) return;
    fig.addEventListener("click", function () {
      if (!v.paused) {
        v.pause();
        fig.classList.remove("playing");
        return;
      }
      reels.forEach(function (other) {
        if (other === fig) return;
        var ov = other.querySelector("video");
        if (ov && !ov.paused) { ov.pause(); other.classList.remove("playing"); }
      });
      v.muted = false;
      var p = v.play();
      if (p && p.catch) {
        p.catch(function () {
          v.muted = true;
          var p2 = v.play();
          if (p2 && p2.catch) p2.catch(function () {});
        });
      }
      fig.classList.add("playing");
    });
    v.addEventListener("pause", function () { fig.classList.remove("playing"); });
    v.addEventListener("play", function () { fig.classList.add("playing"); });
  });

  /* ---------- 10. صورة ناقصة ---------- */
  document.querySelectorAll("img").forEach(function (img) {
    img.addEventListener("error", function () {
      img.style.opacity = "0";
    });
  });
})();
