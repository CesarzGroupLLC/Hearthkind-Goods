(function () {
  function productName(anchor) {
    var card = anchor.closest("article, .pick, .set-pieces article");
    if (card) {
      var heading = card.querySelector("h2, h3");
      if (heading && heading.textContent.trim()) return heading.textContent.trim();
    }
    var text = (anchor.textContent || "").replace(/\s+/g, " ").trim();
    return text;
  }

  function positionOf(anchor) {
    var marked = anchor.getAttribute("data-position");
    if (marked) return marked;
    var links = document.querySelectorAll(
      'a[href*="amazon.com"], a[href*="amzn.to"], a[href*="clearpath-solutions.printful.me"]'
    );
    for (var i = 0; i < links.length; i++) {
      if (links[i] === anchor) return String(i + 1);
    }
    return "";
  }

  document.addEventListener(
    "click",
    function (event) {
      var anchor = event.target && event.target.closest ? event.target.closest("a[href]") : null;
      if (!anchor) return;
      var href = anchor.href || "";
      var amazon = /(^|\/\/|\.)amazon\.com\//.test(href) || href.indexOf("amzn.to/") !== -1;
      var store = href.indexOf("clearpath-solutions.printful.me") !== -1;
      if (!amazon && !store) return;
      if (typeof gtag !== "function") return;
      try {
        gtag("event", amazon ? "affiliate_click" : "store_click", {
          link_url: href,
          product_name: productName(anchor),
          guide_page: location.pathname,
          position: positionOf(anchor),
          transport_type: "beacon",
        });
      } catch (err) {}
    },
    true
  );
})();
