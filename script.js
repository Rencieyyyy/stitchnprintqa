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
  var filters = [].slice.call(sec.querySelectorAll(".s-filter button"));
  var WHATSAPP = "97433560220";
  var dots = [];

  function visibleCards() {
    return cards.filter(function (card) { return !card.hidden; });
  }

  function step() {
    var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    var first = visibleCards()[0];
    return first ? first.getBoundingClientRect().width + gap : 0;
  }
  function perView() {
    var distance = step();
    return distance ? Math.max(1, Math.floor(track.clientWidth / distance + 0.05)) : 1;
  }
  function pages() { return Math.max(1, visibleCards().length - perView() + 1); }
  function current() {
    var distance = step();
    return distance ? Math.min(pages() - 1, Math.round(track.scrollLeft / distance)) : 0;
  }

  function go(i) {
    var distance = step();
    if (!distance) return;
    i = Math.max(0, Math.min(pages() - 1, i));
    track.scrollTo({ left: i * distance, behavior: "smooth" });
  }

  function buildDots() {
    if (!dotsBox) return;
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
    if (prev) prev.disabled = track.scrollLeft <= 2;
    if (next) next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
  }

  if (prev) prev.addEventListener("click", function () { go(current() - 1); });
  if (next) next.addEventListener("click", function () { go(current() + 1); });
  track.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", buildDots);

  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      filters.forEach(function (filter) {
        var selected = filter === button;
        filter.classList.toggle("on", selected);
        filter.setAttribute("aria-selected", selected ? "true" : "false");
      });

      var category = button.dataset.filter;
      cards.forEach(function (card) {
        card.hidden = category !== "all" && card.dataset.cat !== category;
      });
      track.scrollLeft = 0;
      buildDots();
    });
  });

  var ord = document.getElementById("ord");
  var form = document.getElementById("ordForm");
  var fName = document.getElementById("ordName");
  var fQty = document.getElementById("ordQty");
  var fText = document.getElementById("ordText");
  var fNote = document.getElementById("ordNote");
  var total = document.getElementById("ordTotal");
  var orderItem = null;
  var lastOrderButton = null;

  function unit(price) {
    var match = price.match(/[\d.]+/);
    return match ? parseFloat(match[0]) : 0;
  }

  function quantity() {
    var value = Number(fQty.value);
    return Number.isInteger(value) && value >= 1 ? value : null;
  }

  function updateTotal() {
    var count = quantity();
    total.textContent = count && orderItem.unit
      ? "QAR " + (count * orderItem.unit)
      : orderItem.price;
  }

  function openOrder(card, button) {
    lastOrderButton = button;
    form.reset();
    fName.classList.remove("invalid");
    fQty.classList.remove("invalid");
    orderItem = {
      name: card.querySelector(".s-name").textContent.trim(),
      desc: card.querySelector(".s-desc").textContent.trim(),
      size: card.querySelector(".s-size").textContent.trim(),
      price: card.querySelector(".s-price").textContent.trim()
    };
    orderItem.unit = unit(orderItem.price);

    document.getElementById("ordTitle").textContent = orderItem.name;
    document.getElementById("ordSize").textContent = orderItem.size;
    document.getElementById("ordPrice").textContent = orderItem.price;
    fQty.value = "1";
    updateTotal();
    ord.hidden = false;
    document.body.classList.add("ord-open");
    window.setTimeout(function () { fName.focus(); }, 50);
  }

  function closeOrder() {
    if (ord.hidden) return;
    ord.hidden = true;
    document.body.classList.remove("ord-open");
    if (lastOrderButton) lastOrderButton.focus();
  }

  cards.forEach(function (card) {
    var button = card.querySelector(".s-order");
    button.addEventListener("click", function (event) {
      event.preventDefault();
      openOrder(card, button);
    });
  });

  ord.querySelectorAll("[data-close]").forEach(function (element) {
    element.addEventListener("click", closeOrder);
  });
  document.addEventListener("keydown", function (event) {
    if (ord.hidden) return;
    if (event.key === "Escape") {
      closeOrder();
      return;
    }
    if (event.key !== "Tab") return;

    var focusable = [].slice.call(ord.querySelectorAll(
      'button:not([disabled]),input:not([disabled]),textarea:not([disabled])'
    ));
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  fQty.addEventListener("input", function () {
    fQty.classList.remove("invalid");
    updateTotal();
  });
  fName.addEventListener("input", function () { fName.classList.remove("invalid"); });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var name = fName.value.trim();
    var count = quantity();
    if (!name) {
      fName.classList.add("invalid");
      fName.focus();
      return;
    }
    fName.classList.remove("invalid");
    if (!count) {
      fQty.classList.add("invalid");
      fQty.focus();
      return;
    }
    fQty.classList.remove("invalid");

    var lines = [
      "Hello! I would like to place an order.",
      "",
      "*Item:* " + orderItem.name + " (" + orderItem.desc + ")",
      "*Size:* " + orderItem.size,
      "*Quantity:* " + count,
      "*Price:* " + orderItem.price,
      "*Estimated total:* " + total.textContent
    ];
    if (fText.value.trim()) lines.push("*Name/text on item:* " + fText.value.trim());
    if (fNote.value.trim()) lines.push("*Notes:* " + fNote.value.trim());
    lines.push("", "*My name:* " + name);

    var url = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(lines.join("\n"));
    var whatsappWindow = window.open(url, "_blank");
    if (whatsappWindow) whatsappWindow.opener = null;
    if (!whatsappWindow) window.location.href = url;
    form.reset();
    closeOrder();
  });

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
    var distance = step();
    if (distance) go(Math.round(track.scrollLeft / distance));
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
// ===== Contact form -> WhatsApp + footer year =====
(function () {
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  var form = document.getElementById("inquiryForm");
  if (!form) return;

  var WHATSAPP = "97433560220"; // country code + number, digits only (no + or spaces)
  var status = document.getElementById("ctStatus");

  function say(msg, cls) { status.className = "ct-status " + (cls || ""); status.innerHTML = msg; }
  function val(n) { return (form.elements[n] && form.elements[n].value || "").trim(); }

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

    // build the WhatsApp message
    var lines = [
      "Hello Stitch & Print! New inquiry from the website:",
      "",
      "Name: " + val("name"),
      "Email: " + val("email"),
      "Phone: " + (val("phone") || "-"),
      "Service: " + val("service"),
      form.elements["rush"].checked ? "RUSH ORDER: Yes" : "",
      "",
      "Message: " + val("message")
    ];
    var text = lines.filter(function (l, i) { return l !== "" || i === 1 || i === 7; }).join("\n");
    var url = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(text);

    var win = window.open(url, "_blank");
    if (!win) { window.location.href = url; } // popup blocked: open in the same tab

    say('WhatsApp is opening. Please press <strong>Send</strong> there to deliver your inquiry. ' +
        'Nothing opened? <a href="' + url + '" target="_blank" rel="noopener">Tap here</a>.', "ok");
    form.reset();
  });

  form.addEventListener("input", function (e) { e.target.classList.remove("invalid"); });
})();

// ===== Products & Services catalog =====
(function () {
  var sec = document.getElementById("gallery");
  if (!sec || !sec.classList.contains("shop")) return;

  var WHATSAPP = "97433560220";

    var CATS = [
    { id: "all",    label: "All" },
    { id: "kids",   label: "Kids & Baby" },
    { id: "names",  label: "Names & Initials" },
    { id: "events", label: "Events & Graduation" },
    { id: "brand",  label: "Logo & Business" },
    { id: "home",   label: "Home & Gifts" }
  ];

  var P = [
    //  1
    { id:"logo",     n:"Company Logo Embroidery", d:"Your company logo, stitched cleanly",            s:"",                p:50,  t:"from",  c:"brand"  },
    //  2
    { id:"cartoon",  n:"Cartoons Embroidery",     d:"Your child's favourite cartoon, stitched",       s:"10×15 cm",        p:100, t:"image", c:"kids",   b:"Popular" },
    //  3
    { id:"kshirt",   n:"Kids Shirt",              d:"Kids shirt plus embroidery",                     s:"Design 20×17 cm", p:180, t:"",      c:"kids",   b:"Popular" },
    //  4
    { id:"shawl",    n:"Shawl Name Writing",      d:"Your name written on a shawl",                   s:"10 cm width",     p:50,  t:"",      c:"names"  },
    //  5
    { id:"labcoat",  n:"Kids Laboratory Coat",    d:"Kids laboratory coat with full printing",        s:"",                p:300, t:"",      c:"kids"   },
    //  6
    { id:"ribbon",   n:"Satin Ribbon",            d:"Customized satin ribbon with metallic gold printing", s:"",           p:100, t:"meter", c:"events" },
    //  7
    { id:"init1",    n:"Initial Embroidery",      d:"Initials or monogram",                           s:"",                p:50,  t:"",      c:"names"  },
    //  8
    { id:"init2",    n:"Initial Embroidery",      d:"Initials or monogram",                           s:"",                p:50,  t:"",      c:"names"  },
    //  9
    { id:"init3",    n:"Initial Embroidery",      d:"Initials or monogram",                           s:"",                p:50,  t:"",      c:"names"  },
    // 10
    { id:"sash",     n:"Printed Sash",            d:"Custom printed sash",                            s:"",                p:120, t:"piece", c:"events", b:"Popular" },
    // 11
    { id:"grad",     n:"Graduation Scarf",        d:"Embroidered graduation scarf",                   s:"",                p:180, t:"",      c:"events" },
    // 12
    { id:"sleep",    n:"Sleepwear Embroidery",    d:"Embroidery on sleepwear",                        s:"",                p:50,  t:"logo",  c:"names"  },
    // 13
    { id:"kpj",      n:"Kids Pajama",             d:"Kids pajama with embroidery",                    s:"",                p:120, t:"",      c:"kids"   },
    // 14
    { id:"toy",      n:"Toys Embroidery",         d:"Name or design on a toy",                        s:"",                p:50,  t:"",      c:"kids"   },
    // 15
    { id:"hanger",   n:"Hanger Cover",            d:"Hanger cover with embroidery",                   s:"",                p:120, t:"",      c:"home"   },
    // 16
    { id:"onesie",   n:"Baby Onesies",            d:"Baby onesie",                                    s:"",                p:100, t:"",      c:"kids"   },
    // 17
    { id:"onesie1",  n:"Onesies Single Color",    d:"Onesie with single color embroidery",            s:"",                p:90,  t:"",      c:"kids"   },
    // 18
    { id:"blanket",  n:"Kids Blanket",            d:"Kids blanket embroidery",                        s:"",                p:100, t:"from",  c:"kids"   },
    // 19
    { id:"banner",   n:"Printed Banner",          d:"Printed banner without ribbons",                 s:"",                p:200, t:"",      c:"events" },
    // 20
    { id:"banner1",  n:"Single Color Banner",     d:"Single color printed banner",                    s:"",                p:180, t:"",      c:"events" },
    // 21
    { id:"apron1",   n:"Custom Apron",            d:"Apron with logo embroidery",                     s:"",                p:100, t:"",      c:"brand",  b:"Popular" },
    // 22
    { id:"apron2",   n:"Custom Apron",            d:"Apron with logo embroidery",                     s:"",                p:100, t:"",      c:"brand"  },
    // 23
    { id:"napkin",   n:"Embroidered Napkin",      d:"Napkin with embroidery",                         s:"",                p:50,  t:"",      c:"home"   },
    // 24
    { id:"pnapkin",  n:"Printed Napkin",          d:"Napkin with your print",                         s:"",                p:35,  t:"",      c:"home"   }
  ];

  var SHOP_IMG = {
    logo:"logo.jfif", cartoon:"kshirt.jfif", kshirt:"kshirt.jfif",
    shawl:"shawl.jfif", labcoat:"labcoat.jfif", ribbon:"ribbon (2).jfif",
    init1:"init1.jfif", init2:"init2.jfif", init3:"init3.jfif",
    sash:"sash.jfif", grad:"grad.jfif", sleep:"sleep.jfif",
    kpj:"kpj.jfif", toy:"toy.jfif", hanger:"hanger.jfif",
    onesie:"onesie.jfif", onesie1:"onesie1.jfif", blanket:"blanket.jfif",
    banner:"banner.jfif", banner1:"banner1.jfif", apron1:"apron1.jfif",
    apron2:"apron.jfif", napkin:"napkin.jfif", pnapkin:"pnapkin.jfif"
  };

  var SUF = { image:"per image", meter:"per meter", piece:"per piece", each:"each", logo:"per logo / name" };
  var LABEL = {}; CATS.forEach(function (c) { LABEL[c.id] = c.label; });
  var PAGE = window.innerWidth <= 760 ? 8 : 12;
  var state = { cat: "all", q: "", sort: "featured", shown: PAGE };

  var PH = '<div class="pc-ph" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="24" cy="24" r="16" stroke-dasharray="4 5"/><path d="M16 32 32 16"/><circle cx="30" cy="18" r="1.6" fill="currentColor"/></svg><span>Photo soon</span></div>';

  var $ = function (id) { return document.getElementById(id); };
  var grid = $("shopGrid"), catsBox = $("shopCats"), count = $("shopCount"),
      moreBtn = $("shopMore"), empty = $("shopEmpty"), search = $("shopSearch"), sort = $("shopSort");

  function waLink(text) { return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(text); }
  function priceText(p) { return (p.t === "from" ? "From " : "") + "QAR " + p.p + (SUF[p.t] ? " " + SUF[p.t] : ""); }

  /* ---------- filtering ---------- */
  function filtered() {
    var q = state.q.trim().toLowerCase();
    var out = P.filter(function (p) {
      if (state.cat !== "all" && p.c !== state.cat) return false;
      if (!q) return true;
      return (p.n + " " + p.d + " " + p.s + " " + LABEL[p.c]).toLowerCase().indexOf(q) !== -1;
    });
    if (state.sort === "low")  out = out.slice().sort(function (a, b) { return a.p - b.p; });
    if (state.sort === "high") out = out.slice().sort(function (a, b) { return b.p - a.p; });
    return out;
  }

  /* ---------- cards ---------- */
  function card(p, i) {
    var a = document.createElement("article");
    a.className = "pc";
    a.style.setProperty("--i", i);
    a.innerHTML =
      '<figure class="pc-media"><span class="pc-tag">' + LABEL[p.c] + '</span>' + (p.b ? '<span class="pc-badge">' + p.b + '</span>' : '') + '</figure>' +
      '<div class="pc-body">' +
        '<h3 class="pc-name">' + p.n + '</h3>' +
        '<p class="pc-desc">' + p.d + '</p>' +
        (p.s ? '<span class="pc-size">' + p.s + '</span>' : '') +
        '<div class="pc-foot">' +
          '<div class="pc-price">' + (p.t === "from" ? '<small>From</small>' : '') +
            '<b>QAR ' + p.p + '</b>' + (SUF[p.t] ? '<em>' + SUF[p.t] + '</em>' : '') + '</div>' +
          '<button type="button" class="pc-btn" aria-label="Order ' + p.n + '">Order</button>' +
        '</div>' +
      '</div>';

    var fig = a.querySelector(".pc-media");
    var img = new Image();
    img.alt = p.n; img.loading = "lazy"; img.decoding = "async";
    img.onerror = function () { img.remove(); fig.insertAdjacentHTML("afterbegin", PH); };
    img.src = p.img || ("images/" + (SHOP_IMG[p.id] || p.id + ".jfif"));
    fig.insertBefore(img, fig.firstChild);

    a.querySelector(".pc-btn").addEventListener("click", function (e) { openOrder(p, e.currentTarget); });
    return a;
  }

  function render(keep) {
    var items = filtered();
    var slice = items.slice(0, state.shown);
    var start = keep ? grid.children.length : 0;
    if (!keep) grid.innerHTML = "";
    slice.slice(start).forEach(function (p, i) { grid.appendChild(card(p, i)); });

    var left = items.length - slice.length;
    moreBtn.hidden = left <= 0;
    moreBtn.textContent = "Show more (" + left + " more)";
    empty.hidden = items.length > 0;
    count.textContent = items.length
      ? "Showing " + slice.length + " of " + items.length + (items.length === 1 ? " product" : " products")
      : "";
    $("shopAsk").href = waLink("Hello! I'm looking for: " + (state.q.trim() || "a custom item") + ". Can you help?");
  }

  function reset() { state.shown = PAGE; render(false); }

  /* ---------- category chips ---------- */
  CATS.forEach(function (c) {
    var n = c.id === "all" ? P.length : P.filter(function (p) { return p.c === c.id; }).length;
    var b = document.createElement("button");
    b.type = "button"; b.className = "shop-cat"; b.dataset.cat = c.id;
    b.setAttribute("aria-pressed", c.id === "all" ? "true" : "false");
    b.innerHTML = c.label + " <i>" + n + "</i>";
    b.addEventListener("click", function () {
      state.cat = c.id;
      [].forEach.call(catsBox.children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      reset();
    });
    catsBox.appendChild(b);
  });

  search.addEventListener("input", function () { state.q = search.value; reset(); });
  sort.addEventListener("change", function () { state.sort = sort.value; reset(); });
  moreBtn.addEventListener("click", function () { state.shown += PAGE; render(true); });
  $("shopClear").addEventListener("click", function () {
    search.value = ""; state.q = ""; state.cat = "all";
    [].forEach.call(catsBox.children, function (x) { x.setAttribute("aria-pressed", x.dataset.cat === "all" ? "true" : "false"); });
    reset(); search.focus();
  });
  $("shopCustom").href = waLink("Hello Stitch & Print! I'd like a custom quote. Here is my idea:");

  /* ---------- order popup (uses the #ord markup already on the page) ---------- */
  var ord = $("ord"), form = $("ordForm"), fName = $("ordName"), fQty = $("ordQty"),
      fText = $("ordText"), fNote = $("ordNote"), total = $("ordTotal");
  var item = null, lastBtn = null;

  function qty() { var v = Number(fQty.value); return Number.isInteger(v) && v >= 1 ? v : null; }
  function updateTotal() {
    var q = qty();
    total.textContent = q ? (item.t === "from" ? "From " : "") + "QAR " + (q * item.p) : priceText(item);
  }
  function openOrder(p, btn) {
    item = p; lastBtn = btn;
    form.reset();
    fName.classList.remove("invalid"); fQty.classList.remove("invalid");
    $("ordTitle").textContent = p.n;
    $("ordSize").textContent  = p.s || "Custom size";
    $("ordPrice").textContent = priceText(p);
    fQty.parentNode.childNodes[0].nodeValue = (p.t === "meter" ? "Meters" : "Quantity") + " ";
    fQty.value = "1"; updateTotal();
    ord.hidden = false;
    document.body.classList.add("ord-open");
    setTimeout(function () { fName.focus(); }, 50);
  }
  function closeOrder() {
    if (ord.hidden) return;
    ord.hidden = true;
    document.body.classList.remove("ord-open");
    if (lastBtn) lastBtn.focus();
  }

  ord.querySelectorAll("[data-close]").forEach(function (el) { el.addEventListener("click", closeOrder); });
  document.addEventListener("keydown", function (e) {
    if (ord.hidden) return;
    if (e.key === "Escape") { closeOrder(); return; }
    if (e.key !== "Tab") return;
    var f = [].slice.call(ord.querySelectorAll("button:not([disabled]),input:not([disabled]),textarea:not([disabled])"));
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  fQty.addEventListener("input", function () { fQty.classList.remove("invalid"); updateTotal(); });
  fName.addEventListener("input", function () { fName.classList.remove("invalid"); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = fName.value.trim(), q = qty();
    if (!name) { fName.classList.add("invalid"); fName.focus(); return; }
    if (!q)    { fQty.classList.add("invalid");  fQty.focus();  return; }

    var lines = [
      "Hello! I would like to place an order.",
      "",
      "*Item:* " + item.n + " (" + item.d + ")",
      "*Size:* " + (item.s || "Custom"),
      "*" + (item.t === "meter" ? "Meters" : "Quantity") + ":* " + q,
      "*Price:* " + priceText(item),
      "*Estimated total:* " + total.textContent
    ];
    if (item.t === "from") lines.push("_Starting price, please confirm the final quote._");
    if (fText.value.trim()) lines.push("*Name/text on item:* " + fText.value.trim());
    if (fNote.value.trim()) lines.push("*Notes:* " + fNote.value.trim());
    lines.push("", "*My name:* " + name);

    var url = waLink(lines.join("\n"));
    var w = window.open(url, "_blank");
    if (w) w.opener = null; else window.location.href = url;
    form.reset(); closeOrder();
  });

  render(false);
})();

// ===== WhatsApp buttons: any element with data-wa opens a prefilled chat =====
(function () {
  var WHATSAPP = "97433560220";
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    a.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(a.dataset.wa);
    a.target = "_blank";
    a.rel = "noopener";
  });
})();