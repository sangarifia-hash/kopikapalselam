/* Kopi Kapal Selam – skrip bersama untuk semua halaman */
(function () {
  'use strict';

  /* ====== GANTI DATA DI BAWAH INI DENGAN DATA ASLI ====== */
  var WA = '6283134953464';                                   // nomor WhatsApp owner (format 62...)
  var BANK = { bank: 'BCA', no: '000 000 0000', name: 'Kopi Kapal Selam' };
  var QRIS_IMG = 'assets/img/qris.jpg';                       // gambar QRIS
  // Penyimpanan foto/video penilaian (Cloudinary, ada paket gratis). Isi kedua nilai ini agar foto/video
  // otomatis terunggah dan tautannya ikut di pesan WhatsApp.
  var CLOUD = { name: '', preset: '' };                       // contoh: { name: 'dxyz123', preset: 'kks_ulasan' }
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
    var badge = $('cartCount'); if (badge) { badge.textContent = n; badge.hidden = n === 0; }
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

  /* ---------- halaman kontak: kotak saran & kritik ---------- */
  var cf = $('contactForm');
  if (cf) {
    var WORDS = ['', 'Sangat kurang', 'Kurang', 'Cukup', 'Baik', 'Sangat baik'];
    var LABELS = { quality: 'Kualitas produk', service: 'Pelayanan', store: 'Kepuasan terhadap toko' };
    var starStr = function (n) { return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); };
    $('cProduct').innerHTML = '<option value="">Pilih produk (opsional)</option>' +
      order.map(function (k) { return '<option value="' + k + '">' + esc(P[k].name) + '</option>'; }).join('');

    [].forEach.call(cf.querySelectorAll('.stars input'), function (r) {
      r.addEventListener('change', function () {
        cf.querySelector('.rv[data-for="' + r.name + '"]').textContent = r.value + ' dari 5 · ' + WORDS[r.value];
      });
    });

    // foto / video
    var media = [], MAXF = 5;
    var shrinkImage = function (f) {
      return new Promise(function (res) {
        var u = URL.createObjectURL(f), im = new Image();
        im.onload = function () {
          var r = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement('canvas');
          c.width = Math.round(im.width * r); c.height = Math.round(im.height * r);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
          c.toBlob(function (b) { URL.revokeObjectURL(u); res(b ? new File([b], f.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' }) : f); }, 'image/jpeg', 0.85);
        };
        im.onerror = function () { URL.revokeObjectURL(u); res(f); };
        im.src = u;
      });
    };
    var renderThumbs = function () {
      $('cThumbs').innerHTML = media.map(function (m, i) {
        return '<div class="thumb">' + (m.video ?
          '<video src="' + m.url + '#t=0.1" muted playsinline preload="metadata"></video><span class="vid">Video</span>' :
          '<img src="' + m.url + '" alt="Foto produk ' + (i + 1) + '">') +
          '<button type="button" data-rmm="' + i + '" aria-label="Hapus file ' + (i + 1) + '">×</button></div>';
      }).join('');
    };
    $('cMedia').addEventListener('change', async function () {
      var err = $('cErr'); err.hidden = true;
      var files = [].slice.call(this.files); this.value = '';
      for (var i = 0; i < files.length; i++) {
        var f = files[i], isImg = /^image\//.test(f.type), isVid = /^video\//.test(f.type);
        if (media.length >= MAXF) { err.textContent = 'Maksimal ' + MAXF + ' file.'; err.hidden = false; break; }
        if (!isImg && !isVid) { err.textContent = 'Hanya foto atau video yang bisa diunggah.'; err.hidden = false; continue; }
        if (isVid && f.size > 30 * 1024 * 1024) { err.textContent = 'Ukuran video maksimal 30 MB.'; err.hidden = false; continue; }
        if (isImg && f.size > 20 * 1024 * 1024) { err.textContent = 'Ukuran foto maksimal 20 MB.'; err.hidden = false; continue; }
        var file = isImg ? await shrinkImage(f) : f;
        media.push({ file: file, url: URL.createObjectURL(file), video: isVid });
      }
      renderThumbs();
    });
    $('cThumbs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-rmm]'); if (!b) return;
      var m = media.splice(Number(b.dataset.rmm), 1)[0]; URL.revokeObjectURL(m.url); renderThumbs();
    });

    var cloudOn = !!(CLOUD.name && CLOUD.preset);
    var uploadOne = function (file) {
      var fd = new FormData();
      fd.append('file', file); fd.append('upload_preset', CLOUD.preset); fd.append('folder', 'kopi-kapal-selam/ulasan');
      return fetch('https://api.cloudinary.com/v1_1/' + CLOUD.name + '/auto/upload', { method: 'POST', body: fd })
        .then(function (r) { if (!r.ok) throw new Error('upload'); return r.json(); })
        .then(function (j) { if (!j.secure_url) throw new Error('upload'); return j.secure_url; });
    };
    var waUrl = function (msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); };
    var buildMsg = function (d, links, count) {
      var med = links ? 'Foto/video produk (' + links.length + ' file):\n' + links.map(function (l, i) { return (i + 1) + '. ' + l; }).join('\n') :
        (count ? count + ' file (dikirim di chat ini)' : 'tidak ada');
      return ['*SARAN & KRITIK – Kopi Kapal Selam*', 'Username: ' + d.user, 'Email: ' + d.email, 'Produk dinilai: ' + d.prod, '', '*Penilaian*']
        .concat(Object.keys(LABELS).map(function (k) { return LABELS[k] + ': ' + starStr(d.R[k]) + ' (' + d.R[k] + '/5)'; }),
          ['Rata-rata: ' + d.avg + '/5', '', '*Saran & kritik*', d.note || '-', '', links ? med : 'Foto/video produk: ' + med]).join('\n');
    };
    var autoOpen = function (url) {
      var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
    };
    var resetBtn = function () { var b = cf.querySelector('button[type=submit]'); b.disabled = false; b.innerHTML = 'Kirim penilaian lewat WhatsApp &#8599;'; };

    var showDone = function (d, url, mode, ctx) {
      var n = ctx.files.length, msgs = {
        cloud: 'Foto/video sudah diunggah dan tautannya ikut di pesan WhatsApp. Tekan tombol di bawah, lalu tekan kirim di WhatsApp.',
        shared: 'Pesan dan ' + n + ' foto/video sudah dibagikan lewat menu bagikan. Pastikan kamu memilih WhatsApp dan kontak owner (0831 3495 3464).',
        cancel: 'Menu bagikan ditutup sebelum terkirim. Tekan tombol di bawah untuk mencoba lagi.',
        manual: 'Setelah pesan terkirim, tekan ikon lampiran di chat WhatsApp dan pilih ' + n + ' foto/video yang sama.',
        text: 'WhatsApp akan terbuka dengan pesanmu. Tekan tombol kirim di sana untuk menyelesaikan.'
      };
      var canShareNow = false;
      try { canShareNow = !!(n && navigator.canShare && navigator.share && navigator.canShare({ files: ctx.files })); } catch (x) {}
      $('cDone').innerHTML =
        '<h3>Terima kasih, ' + esc(d.user) + '!</h3><p class="ct-lead">Penilaianmu sudah siap dikirim ke owner.</p>' +
        '<ul class="rl">' + Object.keys(LABELS).map(function (k) { return '<li><span>' + LABELS[k] + '</span><span>' + starStr(d.R[k]) + ' ' + d.R[k] + '/5</span></li>'; }).join('') + '</ul>' +
        '<div class="rt"><span>Rata-rata</span><span>' + d.avg + ' / 5</span></div>' +
        '<p class="rnote" style="margin-bottom:10px">' + msgs[mode] + '</p>' +
        '<div class="ract">' +
        '<a class="btn" target="_blank" rel="noopener" href="' + url + '">' + (mode === 'shared' ? 'Buka WhatsApp (pesan teks)' : 'Kirim penilaian ke WhatsApp') + ' &#8599;</a>' +
        ((mode === 'cancel' || mode === 'shared') && canShareNow ? '<button type="button" id="cShare" class="btn outline">' + (mode === 'shared' ? 'Bagikan lagi' : 'Bagikan pesan + foto/video') + '</button>' : '') +
        '<button type="button" id="cAgain" class="btn outline">Kirim penilaian lain</button></div>';
      resetBtn(); cf.hidden = true; $('cDone').hidden = false;
      $('cDone').scrollIntoView({ block: 'start' });
      var sh = $('cShare');
      if (sh) sh.addEventListener('click', function () { navigator.share({ files: ctx.files, text: ctx.msg }).catch(function () {}); });
      $('cAgain').addEventListener('click', function () {
        media.forEach(function (m) { URL.revokeObjectURL(m.url); }); media = []; renderThumbs();
        cf.reset(); [].forEach.call(cf.querySelectorAll('.rv'), function (r) { r.textContent = 'Belum dinilai'; });
        $('cDone').hidden = true; cf.hidden = false;
      });
    };

    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('cErr'); err.hidden = true;
      var user = $('cUser').value.trim(), email = $('cEmail').value.trim();
      if (user.length < 3) { err.textContent = 'Isi username minimal 3 karakter.'; err.hidden = false; $('cUser').focus(); return; }
      if (!email || !$('cEmail').checkValidity()) { err.textContent = 'Isi email dengan format yang benar, mis. nama@email.com.'; err.hidden = false; $('cEmail').focus(); return; }
      var R = {}, missing = false;
      Object.keys(LABELS).forEach(function (k) {
        var c = cf.querySelector('input[name="' + k + '"]:checked'); if (c) R[k] = Number(c.value); else missing = true;
      });
      if (missing) { err.textContent = 'Beri bintang untuk kualitas produk, pelayanan, dan kepuasan terhadap toko.'; err.hidden = false; return; }
      var d = { user: user, email: email, R: R, avg: ((R.quality + R.service + R.store) / 3).toFixed(1),
        prod: $('cProduct').value ? P[$('cProduct').value].name : '-', note: $('cMsg').value.trim() };
      var files = media.map(function (m) { return m.file; }), btn = cf.querySelector('button[type=submit]');
      var canShare = false;
      try { canShare = !!(files.length && navigator.canShare && navigator.share && navigator.canShare({ files: files })); } catch (x) {}

      // 1) Cloudinary aktif: unggah foto/video, tautannya masuk ke pesan WhatsApp
      if (files.length && cloudOn) {
        btn.disabled = true; btn.textContent = 'Mengunggah ' + files.length + ' file...';
        var pre = window.open('', '_blank');           // dibuka sekarang supaya tidak diblokir browser
        Promise.all(files.map(uploadOne)).then(function (links) {
          var msg = buildMsg(d, links), url = waUrl(msg);
          if (pre) { pre.location.href = url; } else { autoOpen(url); }
          showDone(d, url, 'cloud', { files: files, msg: msg });
        }).catch(function () {
          if (pre) pre.close();
          resetBtn(); err.textContent = 'Foto/video gagal diunggah. Periksa koneksi lalu coba lagi, atau hapus file dan kirim teks saja.'; err.hidden = false;
        });
        return;
      }
      // 2) Ponsel yang mendukung: pesan + foto/video dibagikan sekaligus lewat menu bagikan
      var msg2 = buildMsg(d, null, files.length), url2 = waUrl(msg2);
      if (canShare) {
        navigator.share({ files: files, text: msg2 })
          .then(function () { showDone(d, url2, 'shared', { files: files, msg: msg2 }); })
          .catch(function () { showDone(d, url2, 'cancel', { files: files, msg: msg2 }); });
        return;
      }
      // 3) Cadangan: pesan teks lewat WhatsApp; foto/video dilampirkan manual
      showDone(d, url2, files.length ? 'manual' : 'text', { files: files, msg: msg2 });
      autoOpen(url2);
    });
  }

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
