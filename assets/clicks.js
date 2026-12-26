(function () {
  function hostOf(href) {
    try {
      return new URL(href, location.href).hostname.replace(/^www\./, "").toLowerCase();
    } catch (err) {
      return "";
    }
  }

  function merchantOf(host) {
    if (host === "amazon.com" || host.slice(-11) === ".amazon.com" || host === "amzn.to") return "amazon";
    if (host === "clearpath-solutions.printful.me") return "printful_store";
    if (host === "target.com" || host.slice(-11) === ".target.com") return "target";
    if (host === "walmart.com" || host.slice(-12) === ".walmart.com") return "walmart";
    if (host === "etsy.com" || host.slice(-9) === ".etsy.com") return "etsy";
    return "other";
  }

  function isOffsite(href) {
    try {
      var url = new URL(href, location.href);
      if (url.protocol !== "http:" && url.protocol !== "https:") return false;
      return url.hostname !== location.hostname;
    } catch (err) {
      return false;
    }
  }

  function isProductLink(anchor, merchant) {
    if (merchant !== "other") return true;
    if (anchor.getAttribute("data-affiliate") === "true") return true;
    var rel = (anchor.getAttribute("rel") || "").toLowerCase();
    if (rel.indexOf("sponsored") !== -1) return true;
    return !!anchor.closest("article.pick, .pick, .set-pieces article");
  }

  function productName(anchor) {
    var card = anchor.closest("article, .pick, .set-pieces article");
    if (card) {
      var heading = card.querySelector("h2, h3");
      if (heading && heading.textContent.trim()) return heading.textContent.trim();
    }
    return (anchor.textContent || "")
      .replace(/\s+/g, " ")
      .replace(/\s*\(opens in a new tab\)\s*$/i, "")
      .trim();
  }

  function linkPosition(anchor) {
    var marked = anchor.getAttribute("data-position");
    if (marked) return marked;
    var card = anchor.closest("article.pick, .pick, .set-pieces article");
    if (!card) return "";
    var cards = document.querySelectorAll("article.pick, .set-pieces article");
    for (var i = 0; i < cards.length; i++) {
      if (cards[i] === card) return String(i + 1);
    }
    return "";
  }

  function send(name, params) {
    if (typeof gtag !== "function") return;
    gtag("event", name, params);
  }

  document.addEventListener(
    "click",
    function (event) {
      var anchor = event.target && event.target.closest ? event.target.closest("a[href]") : null;
      if (!anchor) return;
      var href = anchor.href || "";
      if (!isOffsite(href)) return;
      var host = hostOf(href);
      var merchant = merchantOf(host);
      if (!isProductLink(anchor, merchant)) return;
      var params = {
        link_domain: host,
        link_url: href,
        merchant: merchant,
        product_name: productName(anchor),
        guide_page: location.pathname,
        link_position: linkPosition(anchor),
        transport_type: "beacon",
      };
      try {
        send("affiliate_click", params);
        if (merchant === "printful_store") send("store_click", params);
      } catch (err) {}
    },
    true
  );
})();
