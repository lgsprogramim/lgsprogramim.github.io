// LGS kişisel çalışma programı motoru — saf JS, bağımlılık yok.
// Tarayıcıda window.PlanMotoru, Node'da module.exports olarak kullanılır.
(function (root) {
  "use strict";
  var GUN = 86400000;
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function tarih(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function ekle(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function fark(a, b) { return Math.round((tarih(iso(b)) - tarih(iso(a))) / GUN); }
  function y5(n) { return Math.max(10, Math.round(n / 5) * 5); }
  function olustur(ayar, LGS, ilerleme) {
    ilerleme = ilerleme || {};
    var bugun = tarih(ayar.bugun);
    var sinav = tarih(ayar.sinavTarihi || LGS.sinavTarihi);
    var denemeGunu = ayar.denemeGunu == null ? 0 : ayar.denemeGunu;
    var gunSet = {};
    (ayar.gunler || [1, 2, 3, 4, 5, 6, 0]).forEach(function (g) { gunSet[g] = true; });
    var dersler = Object.keys(LGS.dersler);
    var SAYISAL = { matematik: 1, fen: 1 };
    function zayif(d) {
      if (ayar.netler && typeof ayar.netler[d] === "number") {
        return 1 + 0.8 * (1 - ayar.netler[d] / LGS.dersler[d].soru);
      }
      var s = (ayar.seviye && ayar.seviye[d]) || "orta";
      return s === "zayif" ? 1.5 : s === "iyi" ? 0.7 : 1.0;
    }
    var agirlik = {}, toplamAgirlik = 0;
    dersler.forEach(function (d) {
      agirlik[d] = LGS.dersler[d].soru * LGS.dersler[d].dkSoru * zayif(d);
      toplamAgirlik += agirlik[d];
    });
    var bitmisSet = {};
    (ayar.bitmisKonular || []).forEach(function (k) { bitmisSet[k] = true; });
    var cozulenMap = {};
    Object.keys(ilerleme).forEach(function (id) {
      var p = id.split("|");
      if (p.length >= 4) {
        var key = p[1] + "|" + p[2];
        cozulenMap[key] = (cozulenMap[key] || 0) + (+ilerleme[id] || 0);
      }
    });
    var durum = {};
    dersler.forEach(function (d) {
      durum[d] = { aktif: 0, konular: [] };
      LGS.dersler[d].konular.forEach(function (k) {
        var hergun = !!k.hergun;
        var bitmis = !!bitmisSet[d + "|" + k.ad];
        var hedef = (bitmis || hergun) ? 0 : Math.round((60 + 40 * k.zorluk) * zayif(d));
        var coz = cozulenMap[d + "|" + k.ad] || 0;
        durum[d].konular.push({
          ad: k.ad, ay: k.ay, hergun: hergun, hedef: hedef, cozulen: coz,
          bitti: bitmis ? bugun : null
        });
      });
    });
    var tekrarKuyrugu = [];
    function planTekrar(d, konuAd, bitis) {
      [3, 10, 30].forEach(function (g) {
        var t = ekle(bitis, g);
        if (t < sinav) tekrarKuyrugu.push({ tarih: t, ders: d, konu: konuAd });
      });
    }
    dersler.forEach(function (d) {
      durum[d].konular.forEach(function (k) {
        if (k.bitti) planTekrar(d, k.ad, k.bitti);
      });
    });
    // denemede yanlış yapılan konular: 2, 6 ve 14 gün sonra ekstra tekrar
    (ayar.zayifKonular || []).forEach(function (z) {
      var p = z.anahtar.split("|"), t0 = tarih(z.tarih);
      [2, 6, 14].forEach(function (g) {
        var t = ekle(t0, g);
        if (t >= bugun && t < sinav) tekrarKuyrugu.push({ tarih: t, ders: p[0], konu: p[1], zayif: true });
      });
    });
    function ayUygun(k, t) {
      if (ayar.onden) return true;
      var m = t.getMonth() + 1;
      var okulBas = m >= 9 ? t.getFullYear() : t.getFullYear() - 1;
      var yil = k.ay >= 9 ? okulBas : okulBas + 1;
      return t >= new Date(yil, k.ay - 1, 1);
    }
    function aktifKonu(d) {
      var s = durum[d];
      while (s.aktif < s.konular.length) {
        var k = s.konular[s.aktif];
        if (k.hergun || k.bitti) { s.aktif++; continue; }
        return k;
      }
      return null;
    }
    function konuVar(d, t) {
      var k = aktifKonu(d);
      return !!k && ayUygun(k, t) && k.hedef - k.cozulen > 0;
    }
    function tamamlananVar(d) {
      return durum[d].konular.some(function (k) { return k.bitti && !k.hergun; });
    }
    function sonTamamlanan(d) {
      var ks = durum[d].konular;
      for (var i = ks.length - 1; i >= 0; i--) if (ks[i].bitti && !ks[i].hergun) return ks[i];
      return null;
    }
    var debt = {};
    dersler.forEach(function (d) { debt[d] = 0; });
    var ardisik = {};
    var analizBorc = 0;
    var bransDersler = ["matematik", "fen", "turkce"];
    var bransSayac = 0;
    var gunler = [];
    var taskIdler = {};
    var konuRef = {};
    function gorev(t, ders, konu, tur, soru, dk, not) {
      var id = iso(t) + "|" + ders + "|" + konu + "|" + tur;
      var n = 2;
      while (taskIdler[id]) { id = iso(t) + "|" + ders + "|" + konu + "|" + tur + "-" + n; n++; }
      taskIdler[id] = true;
      return { id: id, ders: ders, konu: konu, tur: tur, soru: soru, dk: dk, not: not || "" };
    }
    function secDersler(adaylar) {
      var sirali = adaylar.slice().sort(function (a, b) {
        return debt[b] - debt[a] || (a < b ? -1 : 1);
      });
      var out = [];
      for (var i = 0; i < sirali.length && out.length < 4; i++) {
        var d = sirali[i];
        if ((ardisik[d] || 0) >= 2) continue;
        out.push(d);
      }
      function varMi(f) { return out.some(f); }
      function eksikEkle(tip) {
        if (varMi(tip)) return;
        var alt = sirali.filter(function (d) { return tip(d) && out.indexOf(d) < 0; })[0];
        if (!alt) return;
        if (out.length < 4) out.push(alt);
        else out[out.length - 1] = alt;
      }
      eksikEkle(function (d) { return SAYISAL[d]; });
      eksikEkle(function (d) { return !SAYISAL[d]; });
      if (!out.length && sirali.length) out = sirali.slice(0, Math.min(2, sirali.length));
      return out;
    }
    for (var cur = new Date(bugun); cur <= sinav; cur = ekle(cur, 1)) {
      var wd = cur.getDay();
      var gf = fark(cur, sinav);
      var period = gf === 0 ? "sinav" : gf === 1 ? "dinlenme" : gf <= 14 ? "C" : gf <= 70 ? "B" : "A";
      var calisma = !!gunSet[wd];
      var gun = { tarih: iso(cur), tur: "calisma", gorevler: [], toplamDk: 0 };
      if (period === "sinav") {
        gun.tur = "sinav";
        gun.gorevler.push(gorev(cur, "genel", "LGS Sınavı", "sinav", 0, 0, "Başarılar! Sakin kal."));
        gunler.push(gun); continue;
      }
      if (period === "dinlenme") {
        gun.tur = "dinlenme";
        var pdk0 = Math.round(15 * LGS.dersler.turkce.dkSoru);
        gun.gorevler.push(gorev(cur, "turkce", "Paragrafta Anlam", "paragraf", 15, pdk0, "Hafif tempo."));
        gun.gorevler.push(gorev(cur, "genel", "Motivasyon", "analiz", 0, 0, "Yarın sınav! Erken yat."));
        gun.toplamDk = pdk0;
        gunler.push(gun); continue;
      }
      if (!calisma) {
        gun.tur = "tatil";
        gunler.push(gun); continue;
      }
      var deneme = null;
      if (period === "A") {
        if (cur >= new Date(sinav.getFullYear(), 0, 1) && wd === denemeGunu) deneme = "genel";
      } else if (period === "B") {
        if (wd === denemeGunu || wd === (denemeGunu + 3) % 7) deneme = "genel";
        else if (wd === (denemeGunu + 1) % 7 || wd === (denemeGunu + 5) % 7) deneme = "brans";
      } else if (period === "C") {
        if (gf % 2 === 0) deneme = "genel";
      }
      if (deneme === "genel") {
        gun.tur = "deneme";
        gun.gorevler.push(gorev(cur, "genel", "Genel Deneme", "deneme", 90, 155, "Sınav gibi çöz, süre tut."));
        gun.toplamDk = 155;
        analizBorc++;
        gunler.push(gun); continue;
      }
      if (deneme === "brans") {
        var bd = bransDersler[bransSayac % bransDersler.length];
        bransSayac++;
        var bdk = Math.round(20 * LGS.dersler[bd].dkSoru);
        gun.tur = "deneme";
        gun.gorevler.push(gorev(cur, bd, "Branş Denemesi", "brans", 20, bdk, "Branş denemesi."));
        gun.toplamDk = bdk;
        analizBorc++;
        gunler.push(gun); continue;
      }
      var hedefDk = (wd === 0 || wd === 6) ? (ayar.haftaSonuDk || 240) : (ayar.haftaIciDk || 120);
      var kullanilan = 0;
      dersler.forEach(function (d) { debt[d] += hedefDk * agirlik[d] / toplamAgirlik; });
      var paraSoru = period === "C" ? 20 : 15;
      var paraDk = Math.round(paraSoru * LGS.dersler.turkce.dkSoru);
      gun.gorevler.push(gorev(cur, "turkce", "Paragrafta Anlam", "paragraf", paraSoru, paraDk, "Her gün paragraf."));
      kullanilan += paraDk;
      var bloklar = { turkce: true };
      if (analizBorc > 0) {
        gun.gorevler.push(gorev(cur, "genel", "Deneme Analizi", "analiz", 0, 30, "Yanlışları incele."));
        kullanilan += 30;
        analizBorc--;
      }
      var sinir = Math.floor(hedefDk * 1.1);
      tekrarKuyrugu.sort(function (a, b) { return a.tarih - b.tarih; });
      var sayisalAday = dersler.some(function (d) { return SAYISAL[d] && konuVar(d, cur); });
      var tekrarDers = {};
      for (var ri = 0; ri < tekrarKuyrugu.length;) {
        var r = tekrarKuyrugu[ri];
        if (r.tarih > cur) break;
        if (tekrarDers[r.ders]) { ri++; continue; }
        if (!bloklar[r.ders] && Object.keys(bloklar).length >= 4) { ri++; continue; }
        if (!SAYISAL[r.ders] && sayisalAday && !bloklar.matematik && !bloklar.fen && Object.keys(bloklar).length >= 3) { ri++; continue; }
        var rsoru = r.zayif ? 20 : 15, rdk = Math.round(rsoru * LGS.dersler[r.ders].dkSoru);
        if (kullanilan + rdk > sinir) { ri++; continue; }
        gun.gorevler.push(gorev(cur, r.ders, r.konu, "tekrar", rsoru, rdk, r.zayif ? "Denemede yanlış yaptığın konu." : "Aralıklı tekrar."));
        kullanilan += rdk;
        debt[r.ders] -= rdk;
        tekrarDers[r.ders] = true;
        bloklar[r.ders] = true;
        tekrarKuyrugu.splice(ri, 1);
      }
      var bugunSecilen = [];
      if (period !== "C") {
        var adaylar = dersler.filter(function (d) { return konuVar(d, cur); });
        var sec = secDersler(adaylar);
        sec.sort(function (a, b) {
          var ra = bloklar[a] ? 0 : 1, rb = bloklar[b] ? 0 : 1;
          if (ra !== rb) return ra - rb;
          var sa = SAYISAL[a] ? 0 : 1, sb = SAYISAL[b] ? 0 : 1;
          if (sa !== sb) return sa - sb;
          return (debt[b] || 0) - (debt[a] || 0);
        });
        if (sec.indexOf("turkce") < 0 && sec.length > 3) {
          var at = -1;
          for (var qi = sec.length - 1; qi >= 0; qi--) {
            if (!SAYISAL[sec[qi]]) { at = qi; break; }
          }
          if (at < 0) at = sec.length - 1;
          sec.splice(at, 1);
        }
        sec = sec.filter(function (d) {
          if (bloklar[d] || Object.keys(bloklar).length < 4) { bloklar[d] = true; return true; }
          return false;
        });
        var kalanDk = Math.max(0, hedefDk - kullanilan);
        if (sec.length && kalanDk > 0) {
          var toplam = 0;
          sec.forEach(function (d) { toplam += Math.max(debt[d], 0.0001); });
          sec.forEach(function (d) {
            var k = aktifKonu(d);
            if (!k) return;
            var pay = kalanDk * Math.max(debt[d], 0.0001) / toplam;
            var soru = y5(pay / LGS.dersler[d].dkSoru);
            var kal = k.hedef - k.cozulen;
            if (soru > kal) soru = Math.max(10, Math.round(kal / 5) * 5);
            var dk = Math.round(soru * LGS.dersler[d].dkSoru);
            if (kullanilan + dk > sinir) {
              var sigS = Math.floor((sinir - kullanilan) / LGS.dersler[d].dkSoru / 5) * 5;
              if (sigS < 10) return;
              soru = Math.min(soru, sigS);
              dk = Math.round(soru * LGS.dersler[d].dkSoru);
            }
            var gt = gorev(cur, d, k.ad, "konu", soru, dk, "");
            gun.gorevler.push(gt);
            konuRef[gt.id] = { k: k };
            k.cozulen += soru;
            debt[d] -= dk;
            kullanilan += dk;
            if (k.cozulen >= k.hedef) { k.bitti = cur; planTekrar(d, k.ad, cur); }
            bugunSecilen.push(d);
          });
        }
      }
      if (period === "C" || bugunSecilen.length === 0) {
        var kalanDk2 = Math.max(0, hedefDk - kullanilan);
        if (kalanDk2 >= 15) {
          var karma = dersler.filter(function (d) { return tamamlananVar(d) && !tekrarDers[d]; });
          var ksec = secDersler(karma).slice(0, 2);
          ksec.forEach(function (d) {
            if (tekrarDers[d]) return;
            if (!bloklar[d] && Object.keys(bloklar).length >= 4) return;
            var kk = sonTamamlanan(d);
            if (!kk) return;
            var dk2 = Math.round(15 * LGS.dersler[d].dkSoru);
            if (kullanilan + dk2 > sinir) return;
            gun.gorevler.push(gorev(cur, d, kk.ad, "tekrar", 15, dk2, "Hafif karma tekrar."));
            debt[d] -= dk2;
            kullanilan += dk2;
            bloklar[d] = true;
            bugunSecilen.push(d);
          });
        }
      }
      function gorevVarMi(f) { return gun.gorevler.some(function (t) { return f(t.ders); }); }
      if (!gorevVarMi(function (d) { return SAYISAL[d]; })) {
        var adayS = dersler.filter(function (d) { return SAYISAL[d] && tamamlananVar(d) && !tekrarDers[d]; });
        adayS.sort(function (a, b) { return (debt[b] || 0) - (debt[a] || 0); });
        var ds = adayS[0];
        if (ds) {
          var kkS = sonTamamlanan(ds);
          var dkS = Math.round(10 * LGS.dersler[ds].dkSoru);
          for (var gi = gun.gorevler.length - 1; gi >= 0 && kullanilan + dkS > sinir; gi--) {
            var tt = gun.gorevler[gi];
            var ref = konuRef[tt.id];
            if (tt.tur === "konu" && !SAYISAL[tt.ders] && ref) {
              if (ref.k.bitti === cur) {
                ref.k.bitti = null;
                tekrarKuyrugu = tekrarKuyrugu.filter(function (x) { return !(x.ders === tt.ders && x.konu === ref.k.ad && x.tarih > cur); });
              }
              ref.k.cozulen -= tt.soru;
              debt[tt.ders] += tt.dk;
              kullanilan -= tt.dk;
              gun.gorevler.splice(gi, 1);
            }
          }
          var dsBlok = {};
          gun.gorevler.forEach(function (t) { if (t.ders !== "genel") dsBlok[t.ders] = true; });
          if ((dsBlok[ds] || Object.keys(dsBlok).length < 4) && kullanilan + dkS <= sinir) {
            gun.gorevler.push(gorev(cur, ds, kkS.ad, "tekrar", 10, dkS, "Sayısal denge tekrarı."));
            debt[ds] -= dkS;
            kullanilan += dkS;
          }
        }
      }
      dersler.forEach(function (d) {
        if (bugunSecilen.indexOf(d) >= 0) ardisik[d] = (ardisik[d] || 0) + 1;
        else ardisik[d] = 0;
      });
      gun.toplamDk = gun.gorevler.reduce(function (s, x) { return s + x.dk; }, 0);
      gunler.push(gun);
    }
    var ozet = { kalanGun: Math.max(0, fark(bugun, sinav)), calismaGunu: 0, toplamSoru: 0, dersSoru: {}, konuBitis: {}, denemeSayisi: 0 };
    dersler.forEach(function (d) { ozet.dersSoru[d] = 0; });
    gunler.forEach(function (g) {
      if (g.tur === "calisma" || g.tur === "deneme") ozet.calismaGunu++;
      g.gorevler.forEach(function (t) {
        if (t.tur === "deneme" || t.tur === "brans") ozet.denemeSayisi++;
        ozet.toplamSoru += t.soru;
        if (ozet.dersSoru[t.ders] != null) ozet.dersSoru[t.ders] += t.soru;
      });
    });
    dersler.forEach(function (d) {
      durum[d].konular.forEach(function (k) {
        if (k.bitti) ozet.konuBitis[d + "|" + k.ad] = iso(k.bitti);
      });
    });
    return { gunler: gunler, ozet: ozet };
  }
  if (typeof module !== "undefined" && module.exports && typeof require !== "undefined" && require.main === module) {
    var LGS = require("./lgs-veri.js");
    var ayar = { bugun: "2026-12-11", sinavTarihi: "2027-06-13", gunler: [1, 2, 3, 4, 5, 6, 0], haftaIciDk: 120, haftaSonuDk: 240, seviye: { turkce: "orta", matematik: "zayif", fen: "orta", inkilap: "iyi", din: "orta", ingilizce: "orta" }, denemeGunu: 0, onden: false, bitmisKonular: [] };
    var sonuc = olustur(ayar, LGS, {});
    sonuc.gunler.slice(0, 7).forEach(function (g) {
      console.log(g.tarih, g.tur, g.toplamDk + "dk");
      g.gorevler.forEach(function (t) { console.log("   - " + t.ders + " | " + t.konu + " | " + t.tur + " | " + t.soru + " soru / " + t.dk + " dk"); });
    });
    console.log("\nÖZET:"); console.log(JSON.stringify(sonuc.ozet, null, 2));
  }
  var PlanMotoru = { olustur: olustur };
  if (typeof module !== "undefined" && module.exports) module.exports = PlanMotoru;
  if (typeof window !== "undefined") window.PlanMotoru = PlanMotoru;
  if (typeof root !== "undefined" && root) root.PlanMotoru = root.PlanMotoru || PlanMotoru;
})(typeof window !== "undefined" ? window : globalThis);
