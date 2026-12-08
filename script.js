document.documentElement.classList.add("js");

// ---- Mobile menu (runs first so nothing else can block it) ----
document.addEventListener("DOMContentLoaded", function () {
  var burger = document.getElementById("burger");
  var menu = document.getElementById("menu");

  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });

    // close the menu when a link is tapped
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        menu.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }


  // ---- Headline: split into words for the load animation ----
  var h1 = document.querySelector("h1");
  if (h1) {
    var words = h1.textContent.trim().split(/\s+/);
    h1.setAttribute("aria-label", h1.textContent.trim());
    h1.innerHTML = words.map(function (w, i) {
      var isAmethyst = w.toLowerCase().replace(/[.,]/g, "") === "stitch" || w.toLowerCase().replace(/[.,]/g, "") === "print";
      return '<span class="w' + (isAmethyst ? ' amethyst' : '') + '" aria-hidden="true"><span style="--i:' + i + '">' + w + '</span></span>';
    }).join(" ");
  }

  // ---- Logo: show only if a src is set ----
  var logo = document.getElementById("logo");
  if (logo && logo.getAttribute("src")) {
    logo.classList.add("has-logo");
  }

  // ---- Placeholder spools (only if the placeholder still exists) ----
  var ph = document.getElementById("ph");
  if (ph) {
    var cols = ["#8e1f7a", "#e63b4b", "#f47c3c", "#4fc3c9", "#9fb89a", "#d4457f", "#6b2a6b", "#cfe6e8"];
    var h = "";
    for (var i = 0; i < 36; i++) {
      h += '<i style="--c:' + cols[(i * 3 + Math.floor(i / 6)) % cols.length] + '"></i>';
    }
    ph.innerHTML = h;
  }

  // ---- Scroll reveal for the "Why us" section ----
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    items.forEach(function (el, i) {
      el.style.setProperty("--d", (i % 4) * 0.1 + "s");
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }
});
// ===== "Why us" section transition =====
(function () {
  var sec = document.querySelector(".why");
  if (!sec) return;

  // remove the older simple reveal so the two effects don't clash
  sec.querySelectorAll(".reveal").forEach(function (el) { el.classList.remove("reveal"); });

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;

  var ease = "cubic-bezier(.2,.7,.2,1)";
  var css = `
    .why-anim .ph-1{opacity:0;transform:translateX(-70px) rotate(-3deg);transition:opacity .9s ease,transform 1s ${ease}}
    .why-anim .ph-2{opacity:0;transform:translate(70px,50px) rotate(3deg);transition:opacity .9s ease .2s,transform 1s ${ease} .2s}
    .why-anim .badge{opacity:0;transform:scale(.6);transition:opacity .6s ease .65s,transform .8s cubic-bezier(.34,1.56,.64,1) .65s}

    .why-anim .pill,.why-anim h2,.why-anim .lead,.why-anim .reasons li,.why-anim .btn{
      opacity:0;transform:translateY(32px);animation:none;
      transition:opacity .8s ease,transform .9s ${ease}}
    .why-anim .pill{transition-delay:.15s}
    .why-anim h2{transition-delay:.3s}
    .why-anim .lead{transition-delay:.45s}
    .why-anim .reasons li:nth-child(1){transition-delay:.6s}
    .why-anim .reasons li:nth-child(2){transition-delay:.75s}
    .why-anim .reasons li:nth-child(3){transition-delay:.9s}
    .why-anim .btn{transition-delay:1.05s}

    .why-in .ph-1,.why-in .ph-2,.why-in .badge,
    .why-in .pill,.why-in h2,.why-in .lead,.why-in .reasons li,.why-in .btn{opacity:1;transform:none}
    .why-in .btn:hover{transform:translateY(-2px)}
  `;
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  sec.classList.add("why-anim");

  var io = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) {
      sec.classList.add("why-in");
      io.disconnect();
    }
  }, { threshold: 0.2 });
  io.observe(sec);
})();
// ===== Samples carousel + entrance animation =====
(function () {
  var sec = document.querySelector(".samples");
  if (!sec) return;

  var track = sec.querySelector(".s-track");
  var cards = [].slice.call(track.children);
  var dotsBox = sec.querySelector(".s-dots");
  var prev = sec.querySelector(".s-prev");
  var next = sec.querySelector(".s-next");
  var dots = [];

  function step() {
    var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return cards[0].getBoundingClientRect().width + gap;
  }
  function perView() { return Math.max(1, Math.floor(track.clientWidth / step() + 0.05)); }
  function pages() { return Math.max(1, cards.length - perView() + 1); }
  function current() { return Math.min(pages() - 1, Math.round(track.scrollLeft / step())); }

  function go(i) {
    i = Math.max(0, Math.min(pages() - 1, i));
    track.scrollTo({ left: i * step(), behavior: "smooth" });
  }

  function buildDots() {
    dotsBox.innerHTML = "";
    dots = [];
    for (var i = 0; i < pages(); i++) {
      (function (n) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", "Go to slide " + (n + 1));
        b.addEventListener("click", function () { go(n); });
        dotsBox.appendChild(b);
        dots.push(b);
      })(i);
    }
    update();
  }

  function update() {
    var c = current();
    dots.forEach(function (d, i) { d.classList.toggle("on", i === c); });
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
  }

  prev.addEventListener("click", function () { go(current() - 1); });
  next.addEventListener("click", function () { go(current() + 1); });
  track.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", buildDots);

  // drag to scroll with the mouse (touch already scrolls natively)
  var down = false, startX = 0, startLeft = 0;
  track.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse") return;
    down = true; startX = e.clientX; startLeft = track.scrollLeft;
    track.style.scrollSnapType = "none";
  });
  window.addEventListener("pointermove", function (e) {
    if (!down) return;
    track.scrollLeft = startLeft - (e.clientX - startX);
  });
  window.addEventListener("pointerup", function () {
    if (!down) return;
    down = false;
    track.style.scrollSnapType = "";
    go(Math.round(track.scrollLeft / step()));
  });

  buildDots();

  // entrance animation: heading fades up, cards rise in one by one
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;

  sec.classList.add("samples-anim");
  var io = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) {
      sec.classList.add("samples-in");
      io.disconnect();
    }
  }, { threshold: 0.2 });
  io.observe(sec);
})();
// ===== Reviews: switch quote + photo, autoplay, entrance =====
(function () {
  var sec = document.querySelector(".reviews");
  if (!sec) return;

  var tabs = [].slice.call(sec.querySelectorAll(".rv-tab"));
  var quotes = [].slice.call(sec.querySelectorAll(".rv-quote"));
  var imgs = [].slice.call(sec.querySelectorAll(".rv-img"));
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DELAY = 6000, cur = 0, timer = null, paused = false;

  function show(i) {
    cur = (i + tabs.length) % tabs.length;
    [tabs, quotes, imgs].forEach(function (list) {
      list.forEach(function (el, n) { el.classList.toggle("on", n === cur); });
    });
    tabs.forEach(function (t, n) { t.setAttribute("aria-selected", n === cur ? "true" : "false"); });

    // restart the progress bar and the autoplay timer
    tabs.forEach(function (t) { t.classList.remove("run"); });
    clearTimeout(timer);
    if (!reduce && !paused) {
      void tabs[cur].offsetWidth;
      tabs[cur].classList.add("run");
      timer = setTimeout(function () { show(cur + 1); }, DELAY);
    }
  }

  tabs.forEach(function (t, n) { t.addEventListener("click", function () { show(n); }); });

  // pause while a mouse hovers the section
  var inner = sec.querySelector(".rv-inner");
  inner.addEventListener("pointerenter", function (e) {
    if (e.pointerType !== "mouse") return;
    paused = true; clearTimeout(timer);
    tabs.forEach(function (t) { t.classList.remove("run"); });
  });
  inner.addEventListener("pointerleave", function (e) {
    if (e.pointerType !== "mouse") return;
    paused = false; show(cur);
  });

  // entrance animation + start autoplay once the section is visible
  if (reduce || !("IntersectionObserver" in window)) { show(0); return; }
  sec.classList.add("rv-anim");
  paused = true; // don't autoplay until it is on screen
  var io = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) {
      sec.classList.add("rv-in");
      paused = false; show(cur);
      io.disconnect();
    }
  }, { threshold: 0.2 });
  io.observe(sec);
})();
// ===== Contact form -> Gmail (via Web3Forms) + footer year =====
(function () {
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  var form = document.getElementById("inquiryForm");
  if (!form) return;

  var status = document.getElementById("ctStatus");
  var btn = form.querySelector(".ct-submit");
  var EMAIL = "snprint.qa@gmail.com";

  function say(msg, cls) { status.className = "ct-status " + (cls || ""); status.innerHTML = msg; }

  // fallback: opens the customer's own email app with the inquiry already written
  function mailtoLink() {
    var v = function (n) { return (form.elements[n] && form.elements[n].value || "").trim(); };
    var body = "Name: " + v("name") + "\nEmail: " + v("email") + "\nPhone: " + v("phone") +
      "\nService: " + v("service") + (form.elements["rush"].checked ? "\nRUSH ORDER" : "") +
      "\n\n" + v("message");
    return "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Inquiry from the website") +
      "&body=" + encodeURIComponent(body);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    // check required fields
    var ok = true;
    form.querySelectorAll("[required]").forEach(function (f) {
      var bad = !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value));
      f.classList.toggle("invalid", bad);
      if (bad) ok = false;
    });
    if (!ok) { say("Please fill in your name, a valid email, the service and your message.", "err"); return; }

    // spam trap: bots tick this hidden box, real people never see it
    if (form.elements["botcheck"] && form.elements["botcheck"].checked) { say("Thank you!", "ok"); return; }

    btn.disabled = true;
    btn.textContent = "Sending...";
    say("");

    fetch(form.action, {
      method: "POST",
      headers: { "Accept": "application/json" },
      body: new FormData(form)
    })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && j.success) {
          form.reset();
          say("Thank you! Your inquiry was sent. We will get back to you soon.", "ok");
        } else {
          throw new Error("failed");
        }
      })
      .catch(function () {
        say('Sorry, we could not send that just now. <a href="' + mailtoLink() +
          '">Click here to send it by email instead</a>, or call +974 3356 0220.', "err");
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = "Send inquiry";
      });
  });

  form.addEventListener("input", function (e) { e.target.classList.remove("invalid"); });
})();