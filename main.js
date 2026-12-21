/* Kopi Kapal Selam – skrip bersama untuk semua halaman */
(function () {
  'use strict';

  /* ====== GANTI DATA DI BAWAH INI DENGAN DATA ASLI ====== */
  var WA = '6283134953464';                                   // nomor WhatsApp owner (format 62...)
  var BANK = { bank: 'BCA', no: '000 000 0000', name: 'Kopi Kapal Selam' };
  var QRIS_IMG = 'assets/img/qris.jpg';                       // gambar QRIS
  /* ======================================================= */

  var P = {
    gayo:       { name: 'Arabika Gayo',      sub: 'Aceh · Single origin · Medium roast · 300 g',                      price: 105000 },
    lembang:    { name: 'Arabika Lembang',   sub: 'Jawa Barat · Medium roast · 300 g',                                price: 92000 },
    dampit:     { name: 'Robusta Dampit',    sub: 'Malang, Jawa Timur · Medium–dark roast · 300 g',                   price: 58000 },
    blendbiji:  { name: 'House Blend Biji',  sub: 'Robusta Lampung & Arabika Lembang · Medium–dark roast · 300 g',    price: 56000 },
    blendbubuk: { name: 'House Blend Bubuk', sub: 'Robusta Lampung & Arabika Nusantara · Gilingan kasar · 300 g',     price: 52000 },
    preanger: { name: 'Arabika Preanger', sub: 'Priangan, Jawa Barat · Medium–dark roast · 300 g', price: 90000 },
    kintamani: { name: 'Arabika Kintamani', sub: 'Bali · Medium roast · 300 g', price: 98000 },
    mandailing: { name: 'Arabika Mandailing', sub: 'Sumatera Utara · Medium roast · 300 g', price: 108000 },
    arabikaflores: { name: 'Arabika Flores', sub: 'Flores, NTT · Medium roast · 300 g', price: 102000 },
    toraja: { name: 'Robusta Toraja', sub: 'Toraja, Sulawesi Selatan · Medium–dark roast · 300 g', price: 62000 },
    robustagayo: { name: 'Robusta Gayo', sub: 'Gayo, Aceh · Medium–dark roast · 300 g', price: 72000 },
    robustaflores: { name: 'Robusta Flores', sub: 'Flores, NTT · Medium–dark roast · 300 g', price: 64000 },
    selaikopi: { name: 'Selai Kopi', sub: 'Selai kopi istimewa · 150 g', price: 45000 },
    selaicokelat: { name: 'Selam Nusantara Selai Cokelat', sub: 'Selai cokelat premium · 150 g', price: 48000 },
    trinitario: { name: 'Bubuk Cokelat Trinitario', sub: 'Single origin Indonesia · 150 g', price: 62000 },
    forastero: { name: 'Cokelat Bubuk Forastero', sub: 'Sulawesi · tanpa gula · 150 g', price: 48000 },
    criollo: { name: 'Bubuk Cokelat Criollo', sub: 'Nusantara · tanpa gula · 150 g', price: 68000 }
  };
  var order = Object.keys(P);
  order.forEach(function (k) { P[k].img = 'assets/img/product-' + k + '.jpg'; });

  var REDUCE = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var $ = function (id) { return document.getElementById(id); };
  var rp = function (n) { return 'Rp' + n.toLocaleString('id-ID'); };
  var esc = function (t) {
    return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  };

  /* ---------- chart (disimpan di browser) ---------- */
  var KEY = 'kks_chart_v1', cart = {};
  order.forEach(function (k) { cart[k] = 0; });
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    order.forEach(function (k) { var n = parseInt(saved[k], 10); if (n > 0) cart[k] = Math.min(99, n); });
  } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function emptyCart() { order.forEach(function (k) { cart[k] = 0; }); save(); }
  function count() { return order.reduce(function (a, k) { return a + cart[k]; }, 0); }
  function total() { return order.reduce(function (a, k) { return a + cart[k] * P[k].price; }, 0); }

  /* ---------- notifikasi kecil ---------- */
  var toastT;
  function toast(msg) {
    var t = $('toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite');
      t.innerHTML = '<span></span><a href="chart.html">Lihat chart</a>';
      document.body.appendChild(t);
    }
    t.querySelector('span').textContent = msg;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('on'); }, 3200);
  }

  /* ---------- tampilan chart & checkout ---------- */
  function itemRow(k) {
    return '<div class="item"><img src="' + P[k].img + '" alt="">' +
      '<div><b>' + P[k].name + '</b><small>' + esc(P[k].sub) + '<br>' + rp(P[k].price) + '</small><br><button type="button" class="rm" data-rm="' + k + '">Hapus</button></div>' +
      '<div class="ir"><div class="step"><button type="button" data-d="-1" data-k="' + k + '" aria-label="Kurangi ' + P[k].name + '">&minus;</button>' +
      '<span aria-live="polite">' + cart[k] + '</span>' +
      '<button type="button" data-d="1" data-k="' + k + '" aria-label="Tambah ' + P[k].name + '">+</button></div>' +
      '<b class="sub">' + rp(P[k].price * cart[k]) + '</b></div></div>';
  }
  function render() {
    var n = count(), inCart = order.filter(function (k) { return cart[k] > 0; });
    var badge = $('cartCount'); if (badge) { var ch = badge.textContent !== String(n); badge.textContent = n; badge.hidden = n === 0; if (ch && !REDUCE && badge.dataset.init) { badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump'); } badge.dataset.init = '1'; }
    var rows = inCart.map(itemRow).join('');
    var lis = inCart.length ? inCart.map(function (k) {
      return '<li><span>' + P[k].name + ' × ' + cart[k] + '</span><span>' + rp(P[k].price * cart[k]) + '</span></li>';
    }).join('') : '<li class="empty">Belum ada produk dipilih.</li>';

    if ($('qrAmount')) { $('qrAmount').textContent = rp(total()); $('bkAmount').textContent = rp(total()); }
    var cb = $('chartBody');
    if (cb) {
      cb.innerHTML = inCart.length ?
        '<div class="cogrid chart-wrap"><div>' + rows + '<a class="lnk more" href="product.html">+ Tambah produk lain</a></div>' +
        '<aside class="cosum"><h3>Ringkasan</h3><ul>' + lis + '</ul><div class="tot"><span>Total</span><b>' + rp(total()) + '</b></div>' +
        '<p class="fine">Total belum termasuk ongkos kirim.</p>' +
        '<a class="btn wa" style="display:block;text-align:center" href="checkout.html">Lanjut ke checkout &#8599;</a></aside></div>' :
        '<div class="empty-state"><p>Chart kamu masih kosong.</p><a class="btn" href="product.html">Lihat produk</a></div>';
    }
    if ($('items')) {
      $('items').innerHTML = inCart.length ? rows + '<a class="lnk more" href="product.html">+ Tambah produk lain</a>' :
        '<div class="empty-state" style="padding:24px 0"><p>Chart masih kosong.</p><a class="btn" href="product.html">Pilih produk</a></div>';
      $('sumList').innerHTML = lis;
      $('sumTotal').textContent = rp(total());
    }
  }

  function flyToCart(from) {
    if (REDUCE) return;
    var t = document.querySelector('header a[href="chart.html"]');
    if (!t || !from.animate) return;
    var f = from.getBoundingClientRect(), r = t.getBoundingClientRect(), d = document.createElement('div');
    var sx = f.left + f.width / 2, sy = f.top + f.height / 2, dx = r.left + r.width / 2 - sx, dy = r.top + r.height / 2 - sy;
    d.className = 'fly'; d.style.left = (sx - 7) + 'px'; d.style.top = (sy - 7) + 'px'; document.body.appendChild(d);
    var an = d.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: 'translate(' + dx * 0.45 + 'px,' + (dy * 0.45 - 70) + 'px) scale(1.25)', opacity: 1, offset: 0.45 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.3)', opacity: 0.25 }
    ], { duration: 800, easing: 'cubic-bezier(.5,0,.3,1)' });
    an.onfinish = function () { d.remove(); };
  }

  /* ---------- klik: jumlah, tambah ke chart, hapus, filter, menu ---------- */
  document.addEventListener('click', function (e) {
    var q = e.target.closest('.q button');
    if (q) {
      var sp = q.closest('.q').querySelector('span');
      sp.textContent = Math.max(1, Math.min(99, (parseInt(sp.textContent, 10) || 1) + Number(q.dataset.qd)));
      return;
    }
    var a = e.target.closest('.add');
    if (a && a.dataset.id) {
      var id = a.dataset.id, buy = a.closest('.buy'), qs = buy && buy.querySelector('.q span');
      var n = qs ? (parseInt(qs.textContent, 10) || 1) : 1;
      cart[id] = Math.min(99, cart[id] + n); save(); render();
      flyToCart(a);
      if (qs) qs.textContent = '1';
      toast(P[id].name + ' × ' + n + ' masuk ke chart');
      var t = a.textContent; a.textContent = 'Masuk chart ✓';
      setTimeout(function () { a.textContent = t; }, 1300);
      return;
    }
    var r = e.target.closest('[data-rm]');
    if (r) { cart[r.dataset.rm] = 0; save(); render(); return; }
    var b = e.target.closest('button[data-k]');
    if (b) { var k = b.dataset.k; cart[k] = Math.max(0, Math.min(99, cart[k] + Number(b.dataset.d))); save(); render(); return; }
    var c = e.target.closest('.chip');
    if (c) {
      [].forEach.call(document.querySelectorAll('.chip'), function (x) { x.classList.toggle('on', x === c); });
      var f = c.dataset.f;
      [].forEach.call(document.querySelectorAll('.pgroup'), function (g) { g.hidden = !(f === 'all' || g.dataset.cat === f); });
      return;
    }
    var bg = e.target.closest('.burger');
    if (bg) {
      var open = $('menu').classList.toggle('open');
      bg.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  });

  /* ---------- halaman checkout ---------- */
  var form = $('orderForm');
  if (form) {
    var proofFile = null, proofUrl = '';
    $('bkBank').textContent = BANK.bank; $('bkNo').textContent = BANK.no; $('bkName').textContent = BANK.name;
    if (QRIS_IMG) { $('qrBox').innerHTML = '<img alt="Kode QRIS Kopi Kapal Selam" src="' + QRIS_IMG + '">'; }

    /* ---- pilih titik lokasi lewat peta (OpenStreetMap + Leaflet) ---- */
    var map = null, marker = null, loc = null, pm = $('pickMap');
    var mapsUrl = function () { return 'https://www.google.com/maps?q=' + loc.lat + ',' + loc.lng; };
    var locInfoDefault = 'Ketuk peta untuk menaruh pin lokasi. Geser pin untuk menyesuaikan.';
    function setLoc(lat, lng, zoom) {
      loc = { lat: +lat.toFixed(6), lng: +lng.toFixed(6) };
      if (!marker) {
        marker = L.marker([lat, lng], { draggable: true, icon: L.divIcon({ className: 'pin-wrap', html: '<div class="pin"></div>', iconSize: [22, 22], iconAnchor: [11, 11] }) }).addTo(map);
        marker.on('dragend', function () { var p = marker.getLatLng(); setLoc(p.lat, p.lng); });
      } else { marker.setLatLng([lat, lng]); }
      if (zoom) map.setView([lat, lng], Math.max(map.getZoom(), zoom));
      $('locInfo').innerHTML = 'Titik dipilih: ' + loc.lat + ', ' + loc.lng + ' · <a class="lnk" target="_blank" rel="noopener" href="' + mapsUrl() + '">Lihat di Google Maps</a>';
    }
    function clearLoc() {
      if (marker && map) { map.removeLayer(marker); }
      marker = null; loc = null; $('locInfo').textContent = locInfoDefault;
    }
    if (pm) {
      if (window.L) {
        map = L.map(pm, { scrollWheelZoom: false }).setView([-6.9157, 107.6049], 13);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(map);
        map.on('click', function (e) { setLoc(e.latlng.lat, e.latlng.lng); });
        $('clearLoc').addEventListener('click', clearLoc);
        $('useLoc').addEventListener('click', function () {
          if (!navigator.geolocation) { $('locInfo').textContent = 'Perangkat ini tidak mendukung lokasi. Ketuk peta untuk memilih manual.'; return; }
          $('locInfo').textContent = 'Mencari lokasimu...';
          navigator.geolocation.getCurrentPosition(function (p) { setLoc(p.coords.latitude, p.coords.longitude, 17); },
            function () { $('locInfo').textContent = 'Lokasi tidak bisa diakses. Ketuk peta untuk memilih manual.'; },
            { enableHighAccuracy: true, timeout: 12000 });
        });
        var search = function () {
          var q = $('locQuery').value.trim(); if (!q) return;
          $('locInfo').textContent = 'Mencari...';
          fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=id&q=' + encodeURIComponent(q))
            .then(function (r) { return r.json(); })
            .then(function (res) {
              if (!res.length) { $('locInfo').textContent = 'Tempat tidak ditemukan. Coba kata kunci lain atau ketuk peta.'; return; }
              setLoc(parseFloat(res[0].lat), parseFloat(res[0].lon), 17);
            })
            .catch(function () { $('locInfo').textContent = 'Pencarian gagal. Ketuk peta untuk memilih manual.'; });
        };
        $('searchLoc').addEventListener('click', search);
        $('locQuery').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); search(); } });
      } else {
        pm.innerHTML = '<p class="fine" style="padding:16px">Peta tidak bisa dimuat (butuh internet). Tulis alamat lengkap saja.</p>';
      }
    }


    [].forEach.call(document.querySelectorAll('input[name=pay]'), function (r) {
      r.addEventListener('change', function () {
        var isQ = document.querySelector('input[name=pay]:checked').value === 'QRIS';
        $('payBank').hidden = isQ; $('payQris').hidden = !isQ;
      });
    });
    $('copyNo').addEventListener('click', function () {
      var b = this, t = BANK.no.replace(/\s/g, '');
      try { navigator.clipboard.writeText(t).then(function () { b.textContent = 'Tersalin ✓'; }); } catch (e) { b.textContent = t; }
      setTimeout(function () { b.textContent = 'Salin nomor rekening'; }, 1500);
    });

    // foto bukti pembayaran: diperkecil supaya ringan
    $('fProof').addEventListener('change', function () {
      var f = this.files[0], err = $('formErr'); err.hidden = true; proofFile = null; $('proofPrev').hidden = true;
      if (!f) return;
      if (!/^image\//.test(f.type)) { err.textContent = 'Bukti pembayaran harus berupa gambar.'; err.hidden = false; this.value = ''; return; }
      if (f.size > 15 * 1024 * 1024) { err.textContent = 'Ukuran gambar maksimal 15 MB.'; err.hidden = false; this.value = ''; return; }
      var img = new Image(), u = URL.createObjectURL(f);
      img.onload = function () {
        var m = 1200, r = Math.min(1, m / Math.max(img.width, img.height));
        var c = document.createElement('canvas'); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (bl) {
          if (!bl) { proofFile = f; proofUrl = u; } else {
            proofFile = new File([bl], 'bukti-pembayaran.jpg', { type: 'image/jpeg' });
            proofUrl = URL.createObjectURL(bl); URL.revokeObjectURL(u);
          }
          $('proofPrev').src = proofUrl; $('proofPrev').hidden = false;
        }, 'image/jpeg', 0.82);
      };
      img.onerror = function () { err.textContent = 'Gambar tidak bisa dibaca. Coba foto lain.'; err.hidden = false; };
      img.src = u;
    });

    var orderId = function () {
      var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); };
      return 'KKS-' + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + '-' + Math.floor(100 + Math.random() * 900);
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('formErr'); err.hidden = true;
      [].forEach.call(form.querySelectorAll('input,textarea'), function (x) { x.classList.add('touched'); });
      if (count() === 0) { err.textContent = 'Pilih minimal satu produk dulu.'; err.hidden = false; return; }
      if (!form.checkValidity()) { err.textContent = 'Lengkapi nama, nomor telepon (angka saja), dan alamat.'; err.hidden = false; return; }
      if (!proofFile) { err.textContent = 'Unggah bukti pembayaran dulu supaya pesanan bisa diproses.'; err.hidden = false; return; }

      var d = {
        id: orderId(), time: new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' }),
        name: $('fName').value.trim(), phone: $('fPhone').value.trim(), addr: $('fAddr').value.trim(), note: $('fNote').value.trim(),
        method: document.querySelector('input[name=pay]:checked').value, total: total(),
        lines: order.filter(function (k) { return cart[k] > 0; }).map(function (k) { return { n: P[k].name, q: cart[k], s: P[k].price * cart[k] }; })
      };
      var locUrl = loc ? mapsUrl() : '';
      var msg = ['*PESANAN BARU – Kopi Kapal Selam*', 'No. pesanan: ' + d.id, 'Waktu: ' + d.time, '', '*Pesanan*']
        .concat(d.lines.map(function (l) { return '• ' + l.n + ' × ' + l.q + ' = ' + rp(l.s); }),
          ['*Total: ' + rp(d.total) + '*', '', '*Pembayaran*', 'Metode: ' + d.method,
           'Status: sudah dibayar, bukti pembayaran terlampir (foto dikirim di chat ini)', '',
           '*Data pemesan*', 'Nama: ' + d.name, 'No. telp: ' + d.phone, 'Alamat: ' + d.addr, 'Titik lokasi: ' + (locUrl || '-'), 'Catatan: ' + (d.note || '-'), '',
           'Mohon konfirmasi pesanan dan ongkir. Terima kasih!']).join('\n');
      var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);

      var canShare = false;
      try { canShare = !!(navigator.canShare && navigator.share && navigator.canShare({ files: [proofFile] })); } catch (x) {}
      $('receipt').innerHTML =
        '<h3>Bukti pesanan</h3><span class="pill">Menunggu konfirmasi owner</span>' +
        '<dl class="rc"><dt>No. pesanan</dt><dd>' + d.id + '</dd><dt>Waktu</dt><dd>' + esc(d.time) + '</dd>' +
        '<dt>Nama</dt><dd>' + esc(d.name) + '</dd><dt>No. telepon</dt><dd>' + esc(d.phone) + '</dd>' +
        '<dt>Alamat</dt><dd>' + esc(d.addr) + '</dd><dt>Titik lokasi</dt><dd>' + (locUrl ? '<a class="lnk" target="_blank" rel="noopener" href="' + locUrl + '">Lihat di peta</a>' : '-') + '</dd><dt>Catatan</dt><dd>' + esc(d.note || '-') + '</dd>' +
        '<dt>Pembayaran</dt><dd>' + esc(d.method) + '</dd></dl>' +
        '<ul class="rl">' + d.lines.map(function (l) { return '<li><span>' + esc(l.n) + ' × ' + l.q + '</span><span>' + rp(l.s) + '</span></li>'; }).join('') + '</ul>' +
        '<div class="rt"><span>Total dibayar</span><span>' + rp(d.total) + '</span></div>' +
        '<p class="rnote" style="margin-bottom:8px">Bukti pembayaran</p><img class="proofprev" src="' + proofUrl + '" alt="Bukti pembayaran">' +
        '<div class="ract"><a id="waGo" class="btn" target="_blank" rel="noopener" href="' + url + '">1. Kirim bukti pesanan ke WhatsApp &#8599;</a>' +
        (canShare ? '<button type="button" id="shareProof" class="btn outline">2. Kirim foto bukti pembayaran</button>' : '') +
        '<p class="rnote">' + (canShare ? 'Pilih WhatsApp lalu kontak owner (0831 3495 3464) untuk mengirim foto bukti bayar.' :
          'Setelah pesan terkirim, tekan ikon lampiran di chat WhatsApp dan pilih foto bukti pembayaran yang sama.') + '</p>' +
        '<button type="button" id="newOrder" class="btn outline">Buat pesanan baru</button></div>';
      form.hidden = true; $('receipt').hidden = false; window.scrollTo(0, 0);
      emptyCart(); render();

      var sp = $('shareProof');
      if (sp) sp.addEventListener('click', function () {
        navigator.share({ files: [proofFile], text: 'Bukti pembayaran ' + d.id + ' – ' + rp(d.total) }).catch(function () {});
      });
      $('newOrder').addEventListener('click', function () {
        emptyCart(); proofFile = null; proofUrl = '';
        form.reset(); clearLoc(); $('proofPrev').hidden = true; $('payBank').hidden = false; $('payQris').hidden = true;
        [].forEach.call(form.querySelectorAll('.touched'), function (x) { x.classList.remove('touched'); });
        $('receipt').hidden = true; form.hidden = false; render(); window.scrollTo(0, 0);
      });
      // buka WhatsApp otomatis setelah transaksi selesai
      var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
    });
  }

  /* ---------- halaman kontak: kotak saran & kritik (landscape, nilai per produk) ---------- */
  var cf = $('contactForm');
  if (cf) {
    var WORDS = ['', 'Sangat kurang', 'Kurang', 'Cukup', 'Baik', 'Sangat baik'];
    var GEN = { service: 'Pelayanan', store: 'Kepuasan terhadap toko' };
    var starStr = function (n) { return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); };
    var sel = $('cProduct'), rated = $('cRated'), added = [];
    sel.innerHTML = '<option value="">Pilih produk...</option>' + order.map(function (k) { return '<option value="' + k + '">' + esc(P[k].name) + '</option>'; }).join('');
    var starsHtml = function (name) {
      return [5, 4, 3, 2, 1].map(function (n) {
        return '<input type="radio" id="' + name + '-' + n + '" name="' + name + '" value="' + n + '"><label for="' + name + '-' + n + '" title="' + n + ' bintang"><span class="sr-only">' + n + ' bintang</span>&#9733;</label>';
      }).join('');
    };
    var syncEmpty = function () {
      var e = rated.querySelector('.emptyp');
      if (!added.length && !e) rated.innerHTML = '<p class="emptyp">Belum ada produk dipilih.</p>';
      if (added.length && e) e.remove();
    };
    $('cAddProd').addEventListener('click', function () {
      var k = sel.value, err = $('cErr'); err.hidden = true;
      if (!k) { err.textContent = 'Pilih produk dulu, lalu tekan Tambah.'; err.hidden = false; return; }
      if (added.indexOf(k) > -1) return;
      added.push(k); syncEmpty();
      sel.querySelector('option[value="' + k + '"]').disabled = true; sel.value = '';
      var row = document.createElement('div'); row.className = 'prow'; row.dataset.id = k;
      row.innerHTML = '<img src="' + P[k].img + '" alt="">' +
        '<div class="pm"><b>' + esc(P[k].name) + '</b><div class="pr"><div class="stars">' + starsHtml('p-' + k) + '</div><span class="rv" data-for="p-' + k + '">Belum dinilai</span></div></div>' +
        '<button type="button" class="px" data-rmp="' + k + '" aria-label="Hapus ' + esc(P[k].name) + '">×</button>';
      rated.appendChild(row);
    });
    cf.addEventListener('change', function (e) {
      var r = e.target.closest('.stars input'); if (!r) return;
      var rv = cf.querySelector('.rv[data-for="' + r.name + '"]'); if (rv) rv.textContent = r.value + ' dari 5 · ' + WORDS[r.value];
    });
    rated.addEventListener('click', function (e) {
      var b = e.target.closest('[data-rmp]'); if (!b) return;
      var k = b.dataset.rmp; added.splice(added.indexOf(k), 1); b.closest('.prow').remove();
      sel.querySelector('option[value="' + k + '"]').disabled = false; syncEmpty();
    });

    var showDone = function (d, url) {
      $('cDone').innerHTML =
        '<h3>Terima kasih, ' + esc(d.user) + '!</h3><p class="ct-lead">Penilaianmu sudah siap dikirim ke owner.</p>' +
        '<ul class="rl">' + d.prods.map(function (p) { return '<li><span>' + esc(P[p.k].name) + '</span><span>' + starStr(p.v) + ' ' + p.v + '/5</span></li>'; }).join('') +
        Object.keys(GEN).map(function (k) { return '<li><span>' + GEN[k] + '</span><span>' + starStr(d.G[k]) + ' ' + d.G[k] + '/5</span></li>'; }).join('') + '</ul>' +
        '<div class="rt"><span>Rata-rata keseluruhan</span><span>' + d.avg + ' / 5</span></div>' +
        '<p class="rnote" style="margin-bottom:10px">WhatsApp akan terbuka dengan pesanmu. Tekan tombol kirim di sana untuk menyelesaikan.</p>' +
        '<div class="ract"><a class="btn" target="_blank" rel="noopener" href="' + url + '">Kirim penilaian ke WhatsApp &#8599;</a>' +
        '<button type="button" id="cAgain" class="btn outline">Kirim penilaian lain</button></div>';
      cf.hidden = true; $('cDone').hidden = false; $('cDone').scrollIntoView({ block: 'start' });
      $('cAgain').addEventListener('click', function () {
        cf.reset(); added = []; rated.innerHTML = ''; syncEmpty();
        [].forEach.call(sel.options, function (o) { o.disabled = false; });
        [].forEach.call(cf.querySelectorAll('.rv'), function (r) { r.textContent = 'Belum dinilai'; });
        $('cDone').hidden = true; cf.hidden = false;
      });
    };

    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('cErr'); err.hidden = true;
      var fail = function (t, el) { err.textContent = t; err.hidden = false; if (el) el.focus(); };
      var user = $('cUser').value.trim(), email = $('cEmail').value.trim();
      if (user.length < 3) return fail('Isi username minimal 3 karakter.', $('cUser'));
      if (!email || !$('cEmail').checkValidity()) return fail('Isi email dengan format yang benar, mis. nama@email.com.', $('cEmail'));
      if (!added.length) return fail('Tambahkan minimal satu produk yang ingin kamu nilai.');
      var prods = [];
      for (var i = 0; i < added.length; i++) {
        var c = cf.querySelector('input[name="p-' + added[i] + '"]:checked');
        if (!c) return fail('Beri bintang untuk ' + P[added[i]].name + ', atau hapus produk itu dari daftar.');
        prods.push({ k: added[i], v: Number(c.value) });
      }
      var G = {};
      for (var g in GEN) {
        var cg = cf.querySelector('input[name="' + g + '"]:checked');
        if (!cg) return fail('Beri bintang untuk ' + GEN[g].toLowerCase() + '.');
        G[g] = Number(cg.value);
      }
      var pAvg = prods.reduce(function (a, p) { return a + p.v; }, 0) / prods.length;
      var d = { user: user, email: email, prods: prods, G: G, note: $('cMsg').value.trim(), pAvg: pAvg.toFixed(1), avg: ((pAvg + G.service + G.store) / 3).toFixed(1) };
      var msg = ['*SARAN & KRITIK – Kopi Kapal Selam*', 'Username: ' + user, 'Email: ' + email, '', '*Penilaian produk*']
        .concat(prods.map(function (p) { return '• ' + P[p.k].name + ': ' + starStr(p.v) + ' (' + p.v + '/5)'; }),
          ['Rata-rata produk: ' + d.pAvg + '/5', '', '*Penilaian toko*',
           'Pelayanan: ' + starStr(G.service) + ' (' + G.service + '/5)', 'Kepuasan terhadap toko: ' + starStr(G.store) + ' (' + G.store + '/5)',
           'Rata-rata keseluruhan: ' + d.avg + '/5', '', '*Saran & kritik*', d.note || '-']).join('\n');
      var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
      showDone(d, url);
      var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
    });
  }

  /* ---------- gerak dan animasi ---------- */
  (function () {
    var hdr = document.querySelector('header');
    var bar = document.createElement('div'); bar.id = 'prog'; document.body.appendChild(bar);
    var onScroll = function () {
      var max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
      if (hdr) hdr.classList.toggle('scrolled', scrollY > 8);
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    if (REDUCE) return;

    // gelembung naik di bagian hero (tema kapal selam)
    [].forEach.call(document.querySelectorAll('.hero, .ab-hero'), function (h) {
      var box = document.createElement('div'); box.className = 'bubbles'; box.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 9; i++) {
        var b = document.createElement('span'), s = 8 + Math.random() * 22;
        b.className = 'bub';
        b.style.cssText = 'left:' + (Math.random() * 96) + '%;width:' + s + 'px;height:' + s + 'px;animation-duration:' + (9 + Math.random() * 9) + 's;animation-delay:-' + (Math.random() * 12) + 's;--dx:' + ((Math.random() - 0.5) * 60) + 'px';
        box.appendChild(b);
      }
      h.insertBefore(box, h.firstChild);
    });

    // ombak bergerak di atas footer
    var foot = document.querySelector('footer');
    if (foot) {
      var p = 'M0 40 Q180 0 360 40 T720 40 T1080 40 T1440 40 T1800 40 T2160 40 T2520 40 T2880 40 V80 H0Z';
      var w = document.createElement('div'); w.className = 'wave'; w.setAttribute('aria-hidden', 'true');
      w.innerHTML = '<svg viewBox="0 0 2880 80" preserveAspectRatio="none"><path class="w2" d="' + p + '" transform="translate(180 8)"/><path d="' + p + '"/></svg>';
      foot.parentNode.insertBefore(w, foot);
    }

    // muncul perlahan saat digulir
    var rules = [
      ['.hero > div:first-of-type > *', ''], ['.ab-hero > *', ''], ['.perks li', ''], ['.head', ''], ['.chips', ''], ['.pghead', ''],
      ['.bestgrid .card', 'zoom'], ['.pgroup .card', 'zoom'], ['.oc', 'zoom'], ['.jc', 'zoom'], ['.flow6 > div', ''], ['.tips > div', ''], ['.steps > div', ''],
      ['.story .land', 'left'], ['.story .wrap > div:last-child', 'right'], ['.quote > *', ''], ['.vframe', 'zoom'], ['.ab-photo', 'zoom'],
      ['.facts > div', ''], ['.art > *', ''], ['.ab-split > div', ''], ['.vals h2', ''], ['.ctab .wrap > *', ''], ['.cards3 > div', 'zoom'],
      ['.ct-strip .ct-item', ''], ['.ct-land', 'zoom'], ['.map', 'zoom'], ['.jumps', ''], ['.asec > h2', ''], ['.asec > p', ''], ['.tbl', ''], ['.callout', ''],
      ['.co .cot', ''], ['.co .cosub', ''], ['.coleft h3', ''], ['.cosum', 'right'], ['.pinfo li', ''], ['.duo > *', ''], ['.trio figure', 'zoom'], ['.banner', 'zoom'], ['.fgrid > div', '']
    ];
    var targets = [], seen = new WeakSet(), counters = new Map();
    rules.forEach(function (r) {
      [].forEach.call(document.querySelectorAll(r[0]), function (el) {
        if (seen.has(el) || el.closest('[hidden]')) return;
        seen.add(el);
        var par = el.parentNode, i = counters.get(par) || 0; counters.set(par, i + 1);
        el.classList.add('rvl'); if (r[1]) el.classList.add(r[1]);
        el.style.setProperty('--d', (Math.min(i, 6) * 0.08).toFixed(2) + 's');
        targets.push(el);
      });
    });
    var show = function (el) {
      el.classList.add('in');
      setTimeout(function () { el.classList.remove('rvl', 'in', 'zoom', 'left', 'right'); el.style.removeProperty('--d'); }, 1300);
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      targets.forEach(function (t) { io.observe(t); });
    } else { targets.forEach(show); }
    addEventListener('beforeprint', function () { targets.forEach(function (t) { t.classList.add('in'); }); });

    // transisi halus saat pindah halaman
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest('a[href]'); if (!a || a.target || a.hasAttribute('download')) return;
      var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
      if (u.protocol !== location.protocol || u.host !== location.host || !/\.html$/.test(u.pathname) || u.pathname === location.pathname) return;
      e.preventDefault(); document.body.classList.add('leaving');
      setTimeout(function () { location.href = a.href; }, 230);
    });
    addEventListener('pageshow', function (e) { if (e.persisted) document.body.classList.remove('leaving'); });
  })();

  /* ---------- video intro di Home: putar otomatis (tanpa suara) saat terlihat ---------- */
  var iv = $('introVideo');
  if (iv && 'IntersectionObserver' in window && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { var p = iv.play(); if (p && p.catch) p.catch(function () {}); } else { iv.pause(); }
      });
    }, { threshold: 0.5 }).observe(iv);
  }

  render();
})();
