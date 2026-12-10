/* Lisans: Ed25519 imzalı aktivasyon kodları. Sadece GENEL anahtar burada; özel anahtar satıcıda. */
window.LISANS = (function () {
  "use strict";
  var GENEL_ANAHTAR = "dm/0EWQ6ER0W8SjPO1uLAXmYM7R+dlhmUUCMvPNZ2pE=";
  var SATIN_AL = { pro: "https://www.shopier.com/ordu23/54079141", proSezon: "https://www.shopier.com/ordu23/54079250", promax: "https://www.shopier.com/ordu23/54079371", promaxSezon: "https://www.shopier.com/ordu23/54079421" }; // Shopier ürün linkleri buraya
  var FIYAT = { pro: "79 TL / ay", promax: "149 TL / ay", proSezon: "349 TL · sınava kadar", promaxSezon: "599 TL · sınava kadar" };
  function b64(s) { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  function dogrula(kod) {
    kod = (kod || "").trim().replace(/\s+/g, "");
    var m = /^LGS-([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(kod);
    if (!m) return Promise.reject("Kod biçimi hatalı.");
    if (!(window.crypto && crypto.subtle)) return Promise.reject("Bu tarayıcı kod doğrulamayı desteklemiyor. Chrome veya Safari'nin güncel sürümünü kullan.");
    return crypto.subtle.importKey("raw", b64(GENEL_ANAHTAR), { name: "Ed25519" }, false, ["verify"]).then(function (k) {
      return crypto.subtle.verify({ name: "Ed25519" }, k, b64(m[2]), new TextEncoder().encode(m[1]));
    }).then(function (ok) {
      if (!ok) throw "Kod geçersiz.";
      var y = JSON.parse(new TextDecoder().decode(b64(m[1])));
      if (y.b < new Date().toISOString().slice(0, 10)) throw "Bu kodun süresi dolmuş.";
      return { kod: kod, seviye: y.s, bitis: y.b };
    }, function (e) { throw typeof e === "string" ? e : "Kod doğrulanamadı (" + (e && e.name || e) + ")."; });
  }
  return { dogrula: dogrula, SATIN_AL: SATIN_AL, FIYAT: FIYAT };
})();
