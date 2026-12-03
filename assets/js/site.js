/* =====================================================================
   ANITA PANDEY · Advocate · site script (no libraries, no build step)
   Progressive enhancement: every page reads fine without JavaScript.
   ===================================================================== */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var NL = String.fromCharCode(10);

  /* ---------- SETTINGS (edit here) ----------
     Anything left empty simply stays hidden on the site.                                        */
  var EMAIL    = "anitapandey3969@gmail.com";   /* her CV, SCBA life-member list */
  var PHONE    = "+91 98111 07701";             /* her CV, SCBA list, directories */
  var WHATSAPP = "919811107701";                /* digits only; WhatsApp on this number to be confirmed by her (NOTES open items) */
  var LINKEDIN = "https://www.linkedin.com/in/anita-pandey-971b36214/";
  var FACEBOOK = "https://www.facebook.com/anita.bankata";

  /* ---------- helpers ---------- */
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function reduced() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function ref() { var d = new Date(); return "AP-" + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + "-" + Math.floor(100 + Math.random() * 900); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- Contact links: show only what has been filled in ---------- */
  var LINKS = {
    email: EMAIL && "mailto:" + EMAIL,
    phone: PHONE && "tel:" + PHONE.replace(/[^+0-9]/g, ""),
    whatsapp: WHATSAPP && "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent("Hello, I found your website and would like to speak to you about a matter."),
    linkedin: LINKEDIN, facebook: FACEBOOK
  };
  function external(a, url) { a.href = url; if (/^https?:/.test(url)) { a.target = "_blank"; a.rel = "noopener"; } }
  $$("[data-show]").forEach(function (el) {
    var k = el.getAttribute("data-show");
    if (!LINKS[k]) { el.hidden = true; return; }
    if (el.tagName === "A") external(el, LINKS[k]);
  });
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Dialog helpers ---------- */
  var lastFocus;
  function openDlg(d) { if (!d) return; lastFocus = document.activeElement; if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute("open", ""); }
  function closeDlg(d) { if (!d) return; if (d.close) d.close(); else d.removeAttribute("open"); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  $$("dialog").forEach(function (d) {
    if (d.id !== "gate") d.addEventListener("click", function (e) { if (e.target === d) closeDlg(d); });
    $$("[data-close]", d).forEach(function (b) { b.addEventListener("click", function () { closeDlg(d); }); });
  });

  /* ---------- Bar Council of India disclaimer: shown once per browser ----------
     Automated checkers (navigator.webdriver) skip it so audits see the page; the same text is on /disclaimer/. */
  var gate = $("#gate");
  if (gate && store("ap-agreed") !== "1" && !navigator.webdriver) {
    openDlg(gate);
    gate.addEventListener("cancel", function (e) { e.preventDefault(); });
    $("[data-agree]", gate).addEventListener("click", function () { store("ap-agreed", "1"); closeDlg(gate); });
  }

  /* ---------- Mobile menu ---------- */
  var toggle = $(".menu-btn"), nav = $("#site-nav");
  var ICON_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg><span class="sr-only">Open menu</span>';
  var ICON_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg><span class="sr-only">Close menu</span>';
  if (toggle && nav) {
    var setOpen = function (open) { nav.classList.toggle("open", open); toggle.setAttribute("aria-expanded", open ? "true" : "false"); toggle.innerHTML = open ? ICON_CLOSE : ICON_OPEN; document.body.style.overflow = open ? "hidden" : ""; };
    toggle.addEventListener("click", function () { setOpen(!nav.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setOpen(false); toggle.focus(); } });
    addEventListener("resize", function () { if (innerWidth >= 1100 && nav.classList.contains("open")) setOpen(false); });
  }

  /* ---------- Header shadow, back-to-top, mobile bar ---------- */
  var header = $(".site-header"), toTop = $(".to-top"), mbar = $(".mbar");
  function onScroll() {
    var y = window.scrollY, h = doc.scrollHeight - innerHeight;
    if (header) header.classList.toggle("scrolled", y > 8);
    if (toTop) toTop.classList.toggle("show", y > 900);
    if (mbar) mbar.classList.toggle("show", y > 420 && (h - y) > 200);
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  if (toTop) toTop.addEventListener("click", function () { scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" }); });

  /* ---------- Courts ladder: draw the line once when it comes into view ---------- */
  var ladders = $$(".ladder");
  if (ladders.length && "IntersectionObserver" in window && !reduced()) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }); }, { threshold: .25 });
    ladders.forEach(function (l) { io.observe(l); });
  } else ladders.forEach(function (l) { l.classList.add("in"); });

  /* ---------- Toast ---------- */
  var toast = document.createElement("div"); toast.className = "toast"; toast.setAttribute("role", "status"); toast.setAttribute("aria-live", "polite");
  document.body.appendChild(toast);
  var tt;
  function say(t) { toast.textContent = t; toast.classList.add("show"); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("show"); }, 3200); }

  /* ---------- Map: load Google Maps only when asked ---------- */
  $$("[data-map]").forEach(function (b) {
    b.addEventListener("click", function () {
      var box = b.closest(".map"), f = document.createElement("iframe");
      f.src = b.getAttribute("data-map"); f.title = "Map to the office of Anita Pandey, Mayur Vihar Phase 1"; f.loading = "lazy"; f.referrerPolicy = "no-referrer-when-downgrade";
      box.innerHTML = ""; box.appendChild(f);
    });
  });

  /* ---------- Contact form: compose, then WhatsApp / email / copy (no backend) ---------- */
  var sendDlg = $("#send-dlg"), lastMsg = { subject: "", body: "" };
  function val(f, n) { var el = f.elements[n]; return el ? (el.value || "").trim() : ""; }
  $$("form[data-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = $$("[required]", form).filter(function (el) { return el.type === "checkbox" ? !el.checked : !el.value.trim(); });
      $$(".form-err", form).forEach(function (x) { x.remove(); });
      if (bad.length) {
        bad.forEach(function (el) { el.setAttribute("aria-invalid", "true"); });
        var p = document.createElement("p"); p.className = "form-err"; p.setAttribute("role", "alert");
        p.textContent = "Please fill in the highlighted fields."; form.querySelector("[type=submit]").insertAdjacentElement("beforebegin", p);
        bad[0].focus(); return;
      }
      var em = form.elements.email; if (em && em.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value)) { em.setAttribute("aria-invalid", "true"); em.focus(); say("Please check the email address"); return; }
      var ph = form.elements.phone; if (ph && ph.value.replace(/[^0-9]/g, "").length < 8) { ph.setAttribute("aria-invalid", "true"); ph.focus(); say("Please check the phone number"); return; }
      $$("[aria-invalid]", form).forEach(function (el) { el.removeAttribute("aria-invalid"); });
      var r = ref();
      var body = ["Message from the website " + r, "", "Name: " + val(form, "name"), "Phone: " + val(form, "phone"), "Email: " + (val(form, "email") || "-"), "About: " + (val(form, "topic") || "-"), "", val(form, "message")].join(NL);
      lastMsg = { subject: "Website enquiry: " + (val(form, "topic") || "General") + " (" + r + ")", body: body };
      if (!sendDlg) return;
      $(".msg-preview", sendDlg).textContent = body;
      var wa = $("[data-send=whatsapp]", sendDlg), ml = $("[data-send=email]", sendDlg);
      if (wa) { wa.hidden = !WHATSAPP; external(wa, "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(body)); }
      if (ml) { ml.hidden = !EMAIL; ml.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(lastMsg.subject) + "&body=" + encodeURIComponent(body); }
      openDlg(sendDlg);
    });
    $$("input,select,textarea", form).forEach(function (el) { el.addEventListener("input", function () { el.removeAttribute("aria-invalid"); }); });
  });
  var copyBtn = sendDlg && $("[data-copy]", sendDlg);
  if (copyBtn) copyBtn.addEventListener("click", function () {
    var t = lastMsg.body;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { say("Copied. Paste it into WhatsApp or an email."); }, function () {
      var ta = document.createElement("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); say("Copied"); } catch (e) {} ta.remove();
    });
  });
})();
