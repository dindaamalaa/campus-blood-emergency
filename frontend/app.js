
const API_URL = 'http://localhost:3000/api';

let isRegisterMode = false;
let currentProfile = null;
let kegiatanDonor = [];
let kegiatanDipilih = null;

// Data P3K
let p3kKategori = [];
let p3kPanduan = [];
let p3kTips = [];
let kategoriAktif = 'semua';

const pageLogin = document.getElementById('page-login');
const pageProfil = document.getElementById('page-profil');
const pageBeranda = document.getElementById('page-beranda');
const alertBox = document.getElementById('alert-box');

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function showAlert(msg) {
  alertBox.textContent = msg;
  alertBox.classList.remove('hidden');
  setTimeout(() => alertBox.classList.add('hidden'), 4000);
}

function tokenHeader() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('cbe_token')}`
  };
}

async function apiRequest(endpoint, options = {}) {
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      ...(options.headers || {}),
      ...(localStorage.getItem('cbe_token')
        ? { Authorization: `Bearer ${localStorage.getItem('cbe_token')}` }
        : {})
    }
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || 'Terjadi kesalahan pada server.');
  }

  return data;
}

function ambilArray(data, keys = []) {
  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function formatTanggal(tanggal) {
  if (!tanggal) return '-';

  const date = new Date(`${String(tanggal).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return String(tanggal);

  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function formatJam(jam) {
  return jam ? String(jam).slice(0, 5) : '-';
}

function formatTanggalHari(tanggal) {
  if (!tanggal) return '-';

  const date = new Date(`${String(tanggal).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return String(tanggal);

  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function showScreen(screenName) {
  pageLogin.classList.add('hidden');
  pageProfil.classList.add('hidden');
  pageBeranda.classList.add('hidden');

  if (screenName === 'login') pageLogin.classList.remove('hidden');

  if (screenName === 'profil') {
    pageProfil.classList.remove('hidden');
    document.getElementById('btn-batal-profil')
      .classList.toggle('hidden', !currentProfile);
  }

  if (screenName === 'beranda') pageBeranda.classList.remove('hidden');
}


const authTitle = document.getElementById('auth-title');
const authSubmitBtn = document.getElementById('auth-submit-btn');
const authSwitchText = document.getElementById('auth-switch-text');
const authSwitchLink = document.getElementById('auth-switch-link');

authSwitchLink.addEventListener('click', (e) => {
  e.preventDefault();
  isRegisterMode = !isRegisterMode;

  if (isRegisterMode) {
    authTitle.textContent = 'Daftar dengan Email kampus';
    authSubmitBtn.textContent = 'Daftar';
    authSwitchText.textContent = 'Sudah punya akun?';
    authSwitchLink.textContent = 'Masuk';
  } else {
    authTitle.textContent = 'Masuk dengan Email kampus';
    authSubmitBtn.textContent = 'Masuk';
    authSwitchText.textContent = 'Belum punya akun?';
    authSwitchLink.textContent = 'Daftar di sini';
  }
});

document.getElementById('auth-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const email_kampus = document.getElementById('email_kampus').value;
  const password = document.getElementById('password').value;
  const endpoint = isRegisterMode ? '/register' : '/login';

  try {
    const data = await apiRequest(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email_kampus, password })
    });

    localStorage.setItem('cbe_token', data.token);
    localStorage.setItem('cbe_email', data.user.email_kampus);

    if (isRegisterMode || !data.hasProfile) {
      currentProfile = null;
      resetProfileForm();
      showScreen('profil');
    } else {
      currentProfile = data.profil;
      renderBeranda(false);
      switchTab('beranda');
      showScreen('beranda');
    }
  } catch (err) {
    showAlert(err.message || 'Tidak dapat terhubung ke server backend.');
  }
});


const chips = document.querySelectorAll('#blood-chips .chip');
const golonganInput = document.getElementById('golongan_darah');

chips.forEach((chip) => {
  chip.addEventListener('click', () => {
    chips.forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    golonganInput.value = chip.dataset.value;
  });
});

function resetProfileForm() {
  document.getElementById('profil-form').reset();
  golonganInput.value = 'A';
  chips.forEach((c) => c.classList.toggle('active', c.dataset.value === 'A'));
}

function populateProfileForm(profil) {
  if (!profil) return;

  document.getElementById('nama_lengkap').value = profil.nama_lengkap || '';
  document.getElementById('nim_id_civitas').value = profil.nim_id_civitas || '';
  document.getElementById('no_telepon').value = profil.no_telepon || '';
  document.getElementById('fakultas_unit').value = profil.fakultas_unit || '';
  document.getElementById('bersedia_donor').checked = profil.bersedia_donor == 1;

  const goldar = profil.golongan_darah || 'A';
  golonganInput.value = goldar;

  chips.forEach((c) => {
    c.classList.toggle('active', c.dataset.value === goldar);
  });
}

document.getElementById('profil-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const payload = {
    nama_lengkap: document.getElementById('nama_lengkap').value,
    nim_id_civitas: document.getElementById('nim_id_civitas').value,
    no_telepon: document.getElementById('no_telepon').value,
    fakultas_unit: document.getElementById('fakultas_unit').value,
    golongan_darah: golonganInput.value,
    bersedia_donor: document.getElementById('bersedia_donor').checked ? 1 : 0
  };

  try {
    const data = await apiRequest('/profil', {
      method: 'POST',
      headers: tokenHeader(),
      body: JSON.stringify(payload)
    });

    currentProfile = data.profil;
    renderBeranda(true, data.message);
    switchTab('beranda');
    showScreen('beranda');
  } catch (err) {
    showAlert(err.message || 'Gagal menyimpan profil.');
  }
});


function renderBeranda(showBanner = false, bannerMessage = 'Profil pendonor berhasil disimpan') {
  const banner = document.getElementById('success-banner');
  const bannerText = document.getElementById('success-banner-text');

  if (showBanner) {
    bannerText.textContent = bannerMessage || 'Profil pendonor berhasil disimpan';
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }

  const greetingName = document.getElementById('greeting-name');

  if (currentProfile?.nama_lengkap) {
    greetingName.textContent = `Halo, ${currentProfile.nama_lengkap.split(' ')[0]}!`;
  } else {
    greetingName.textContent = 'Halo, Pendonor!';
  }

  const summaryBox = document.getElementById('profile-summary-box');

  if (currentProfile) {
    summaryBox.innerHTML = `
      <strong>${esc(currentProfile.nama_lengkap)}</strong>
      <p>NIM/ID: ${esc(currentProfile.nim_id_civitas)}</p>
      <p>Fakultas/Unit: ${esc(currentProfile.fakultas_unit)}</p>
      <p>No. Telepon: ${esc(currentProfile.no_telepon)}</p>
      <p>Golongan Darah: <b>${esc(currentProfile.golongan_darah)}</b></p>
      <p>Status: ${currentProfile.bersedia_donor == 1 ? 'Bersedia Donor' : 'Tidak Aktif Donor'}</p>
    `;
  }

  tampilkanJadwalBeranda();
}


function switchTab(tabName) {
  document.querySelectorAll('.tab-view').forEach((el) => {
    el.classList.add('hidden');
  });

  document.querySelectorAll('.donor-page').forEach((el) => {
    el.classList.add('hidden');
  });

  const targetTab = document.getElementById(`tab-${tabName}`);
  if (!targetTab) return;

  targetTab.classList.remove('hidden');

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });

  if (tabName === 'jadwal') {
    tampilkanKegiatanDonor();
  }

  if (tabName === 'p3k') {
    tampilkanBerandaP3K();
  }

  if (tabName === 'riwayat') {
    tampilkanRiwayatDonor();
  }

  if (tabName === 'beranda') {
    tampilkanJadwalBeranda();
  }
}

document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});


async function tampilkanKegiatanDonor() {
  const container = document.getElementById('daftar-kegiatan');
  container.innerHTML = '<p class="p3k-loading">Memuat kegiatan donor...</p>';

  try {
    const data = await apiRequest('/kegiatan-donor');
    kegiatanDonor = ambilArray(data, ['kegiatan', 'kegiatanDonor', 'data']);

    if (!kegiatanDonor.length) {
      container.innerHTML = `
        <div class="empty-state">
          <div>📅</div>
          <strong>Belum ada kegiatan donor</strong>
          <p>Kegiatan donor yang tersedia akan ditampilkan di sini.</p>
        </div>`;
      return;
    }

    container.innerHTML = kegiatanDonor.map((item) => {
      const kuota = Number(item.kuota || 0);
      const jumlah = Number(item.jumlah_pendaftar || 0);
      const sisa = Math.max(kuota - jumlah, 0);
      const penuh = kuota > 0 && sisa <= 0;

      return `
        <div class="donor-event-card">
          <div class="event-card-top">
            <span class="event-status ${esc(String(item.status_kegiatan || '').toLowerCase())}">
              ${esc(item.status_kegiatan || 'Dibuka')}
            </span>
            <span class="event-quota">${kuota > 0 ? `Sisa kuota: ${sisa}` : 'Kuota terbatas'}</span>
          </div>
          <h3>${esc(item.nama_kegiatan)}</h3>
          <p>📅 ${formatTanggalHari(item.tanggal_kegiatan)}</p>
          <p>🕒 ${formatJam(item.jam_mulai)} - ${formatJam(item.jam_selesai)} WIB</p>
          <p>📍 ${esc(item.lokasi)}</p>
          <p>👥 ${esc(item.penyelenggara)}</p>
          <button type="button" class="btn-primary-red btn-detail-kegiatan"
            data-id="${esc(item.id_kegiatan)}" ${penuh || item.status_kegiatan !== 'Dibuka' ? 'disabled' : ''}>
            ${penuh ? 'Kuota Penuh' : 'Lihat Detail Kegiatan'}
          </button>
        </div>`;
    }).join('');

    container.querySelectorAll('.btn-detail-kegiatan').forEach((button) => {
      button.addEventListener('click', () => bukaDetailKegiatan(button.dataset.id));
    });

  } catch (err) {
    console.error(err);
    container.innerHTML = '<p class="empty-state">Gagal memuat kegiatan donor. Periksa koneksi backend.</p>';
  }
}

async function bukaDetailKegiatan(id) {
  try {
    const data = await apiRequest(`/kegiatan-donor/${id}`);
    kegiatanDipilih = data.kegiatan || data.data || data;

    document.getElementById('tab-jadwal').classList.add('hidden');
    document.getElementById('halaman-detail-kegiatan').classList.remove('hidden');

    const item = kegiatanDipilih;
    const kuota = Number(item.kuota || 0);
    const jumlah = Number(item.jumlah_pendaftar || 0);
    const sisa = Math.max(kuota - jumlah, 0);

    document.getElementById('detail-kegiatan-content').innerHTML = `
      <div class="donor-detail-card">
        <span class="event-status">${esc(item.status_kegiatan || 'Dibuka')}</span>
        <h2 class="tab-title mt-12">${esc(item.nama_kegiatan)}</h2>
        <div class="detail-info-list">
          <div><span>📅</span><p><b>Tanggal</b><br>${formatTanggalHari(item.tanggal_kegiatan)}</p></div>
          <div><span>🕒</span><p><b>Waktu</b><br>${formatJam(item.jam_mulai)} - ${formatJam(item.jam_selesai)} WIB</p></div>
          <div><span>📍</span><p><b>Lokasi</b><br>${esc(item.lokasi)}</p></div>
          <div><span>👥</span><p><b>Penyelenggara</b><br>${esc(item.penyelenggara)}</p></div>
          <div><span>🎟️</span><p><b>Kuota tersedia</b><br>${kuota > 0 ? `${sisa} dari ${kuota} peserta` : 'Terbatas'}</p></div>
        </div>
        <div class="event-description">
          <h3>Deskripsi Kegiatan</h3>
          <p>${esc(item.deskripsi || 'Tidak ada deskripsi kegiatan.')}</p>
        </div>
        <button type="button" id="btn-daftar-kegiatan-ini" class="btn-primary-red"
          ${item.status_kegiatan !== 'Dibuka' || (kuota > 0 && sisa <= 0) ? 'disabled' : ''}>
          Daftar Kegiatan Ini
        </button>
      </div>`;

    document.getElementById('btn-daftar-kegiatan-ini')
      ?.addEventListener('click', bukaFormPendaftaran);

  } catch (err) {
    showAlert(err.message || 'Gagal membuka detail kegiatan.');
  }
}

document.getElementById('btn-kembali-kegiatan').addEventListener('click', () => {
  document.getElementById('halaman-detail-kegiatan').classList.add('hidden');
  document.getElementById('tab-jadwal').classList.remove('hidden');
});

function bukaFormPendaftaran() {
  if (!currentProfile) {
    showAlert('Lengkapi profil pendonor terlebih dahulu.');
    return;
  }

  if (currentProfile.bersedia_donor != 1) {
    showAlert('Status profil kamu belum bersedia menjadi pendonor. Silakan perbarui profil terlebih dahulu.');
    return;
  }

  document.getElementById('halaman-detail-kegiatan').classList.add('hidden');
  document.getElementById('halaman-form-pendaftaran').classList.remove('hidden');

  document.getElementById('daftar-nama').value = currentProfile.nama_lengkap || '';
  document.getElementById('daftar-nim').value = currentProfile.nim_id_civitas || '';
  document.getElementById('daftar-telepon').value = currentProfile.no_telepon || '';
  document.getElementById('daftar-fakultas').value = currentProfile.fakultas_unit || '';
  document.getElementById('daftar-goldar').value = currentProfile.golongan_darah || '';

  const item = kegiatanDipilih;

  document.getElementById('form-event-summary').innerHTML = `
    <h3>${esc(item.nama_kegiatan)}</h3>
    <p>📅 ${formatTanggalHari(item.tanggal_kegiatan)}</p>
    <p>🕒 ${formatJam(item.jam_mulai)} - ${formatJam(item.jam_selesai)} WIB</p>
    <p>📍 ${esc(item.lokasi)}</p>`;

  document.getElementById('konfirmasi-kesehatan').checked = false;
}

document.getElementById('btn-kembali-form').addEventListener('click', () => {
  document.getElementById('halaman-form-pendaftaran').classList.add('hidden');
  document.getElementById('halaman-detail-kegiatan').classList.remove('hidden');
});


document.getElementById('form-pendaftaran-donor').addEventListener('submit', async (e) => {
  e.preventDefault();

  if (!kegiatanDipilih) {
    showAlert('Pilih kegiatan donor terlebih dahulu.');
    return;
  }

  const konfirmasi = document.getElementById('konfirmasi-kesehatan').checked;

  if (!konfirmasi) {
    showAlert('Silakan centang konfirmasi kesehatan terlebih dahulu.');
    return;
  }

  const button = document.getElementById('btn-kirim-pendaftaran');
  button.disabled = true;
  button.textContent = 'Mengirim...';

  try {
    await apiRequest('/pendaftaran-donor', {
      method: 'POST',
      headers: tokenHeader(),
      body: JSON.stringify({
        id_kegiatan: kegiatanDipilih.id_kegiatan,
        konfirmasi_kesehatan: 1
      })
    });

    document.getElementById('halaman-form-pendaftaran').classList.add('hidden');
    document.getElementById('halaman-pendaftaran-berhasil').classList.remove('hidden');

    document.getElementById('berhasil-event-info').innerHTML = `
      <h3>${esc(kegiatanDipilih.nama_kegiatan)}</h3>
      <p>📅 ${formatTanggalHari(kegiatanDipilih.tanggal_kegiatan)}</p>
      <p>🕒 ${formatJam(kegiatanDipilih.jam_mulai)} - ${formatJam(kegiatanDipilih.jam_selesai)} WIB</p>
      <p>📍 ${esc(kegiatanDipilih.lokasi)}</p>`;

  } catch (err) {
    showAlert(err.message || 'Pendaftaran gagal dikirim.');
  } finally {
    button.disabled = false;
    button.textContent = 'Kirim Pendaftaran';
  }
});

document.getElementById('btn-lihat-riwayat-pendaftaran').addEventListener('click', () => {
  document.getElementById('halaman-pendaftaran-berhasil').classList.add('hidden');
  switchTab('riwayat');
});

document.getElementById('btn-kembali-beranda').addEventListener('click', () => {
  document.getElementById('halaman-pendaftaran-berhasil').classList.add('hidden');
  switchTab('beranda');
});


async function tampilkanJadwalBeranda() {
  const container = document.getElementById('beranda-jadwal-list');

  try {
    const data = await apiRequest('/pendaftaran-donor/saya');
    const daftar = ambilArray(data, ['pendaftaran', 'data']);

    if (!daftar.length) {
      container.innerHTML = `
        <div class="info-card">
          <div class="card-icon-square gray-soft">📅</div>
          <div class="card-body">
            <strong>Belum ada jadwal donor</strong>
            <p>Jadwal yang kamu pilih akan tampil di sini.</p>
            <a href="#" class="link-red" onclick="switchTab('jadwal'); return false;">Temukan jadwal</a>
          </div>
        </div>`;
      return;
    }

    const aktif = daftar.filter((item) => item.status_pendaftaran === 'Terdaftar');

    if (!aktif.length) {
      container.innerHTML = '<div class="info-card"><div class="card-body"><strong>Belum ada jadwal aktif</strong><p>Silakan pilih kegiatan donor yang tersedia.</p></div></div>';
      return;
    }

    container.innerHTML = aktif.slice(0, 2).map((item) => `
      <div class="info-card mt-12">
        <div class="card-icon-square gray-soft">📅</div>
        <div class="card-body">
          <strong>${esc(item.nama_kegiatan)}</strong>
          <p>${formatTanggalHari(item.tanggal_kegiatan)}</p>
          <p>${esc(item.lokasi)}</p>
          <span class="link-red">Status: ${esc(item.status_pendaftaran)}</span>
        </div>
      </div>`).join('');

  } catch (err) {
    container.innerHTML = '<div class="info-card"><div class="card-body"><strong>Jadwal belum dapat dimuat</strong><p>Silakan coba kembali.</p></div></div>';
  }
}


async function tampilkanRiwayatDonor() {
  const riwayatContainer = document.getElementById('riwayat-donor-list');
  const pendaftaranContainer = document.getElementById('pendaftaran-saya-list');

  riwayatContainer.innerHTML = '<p class="p3k-loading">Memuat riwayat donor...</p>';
  pendaftaranContainer.innerHTML = '<p class="p3k-loading">Memuat pendaftaran...</p>';

  try {
    const [dataRiwayat, dataEstimasi, dataPendaftaran] = await Promise.all([
      apiRequest('/riwayat-donor'),
      apiRequest('/estimasi-donor'),
      apiRequest('/pendaftaran-donor/saya')
    ]);

    const riwayat = ambilArray(dataRiwayat, ['riwayat', 'data']);
    const pendaftaran = ambilArray(dataPendaftaran, ['pendaftaran', 'data']);

    const tanggalTerakhir =
      dataEstimasi.tanggal_donor_terakhir ||
      dataEstimasi.donor_terakhir ||
      null;

    const tanggalKembali =
      dataEstimasi.bisa_donor_kembali ||
      dataEstimasi.tanggal_bisa_donor ||
      null;

    document.getElementById('tanggal-donor-terakhir').textContent =
      tanggalTerakhir ? formatTanggal(tanggalTerakhir) : 'Belum ada data';

    document.getElementById('tanggal-bisa-donor').textContent =
      tanggalKembali ? formatTanggal(tanggalKembali) : 'Belum tersedia';

    if (!riwayat.length) {
      riwayatContainer.innerHTML = `
        <div class="empty-state">
          <div>🩸</div>
          <strong>Belum ada riwayat donor</strong>
          <p>Riwayat akan muncul setelah donor dilakukan dan diverifikasi petugas.</p>
        </div>`;
    } else {
      riwayatContainer.innerHTML = riwayat.map((item) => `
        <div class="donor-history-card">
          <div class="history-icon">🩸</div>
          <div class="card-body">
            <strong>${formatTanggal(item.tanggal_donor)}</strong>
            <p>${esc(item.lokasi_donor || item.nama_kegiatan || '-')}</p>
            <span class="history-status">${esc(item.status_verifikasi || 'Menunggu')}</span>
            ${item.catatan ? `<p>${esc(item.catatan)}</p>` : ''}
          </div>
        </div>`).join('');
    }

    if (!pendaftaran.length) {
      pendaftaranContainer.innerHTML = `
        <div class="empty-state">
          <strong>Belum ada pendaftaran kegiatan</strong>
          <p>Kegiatan yang kamu daftarkan akan muncul di sini.</p>
        </div>`;
    } else {
      pendaftaranContainer.innerHTML = pendaftaran.map((item) => `
        <div class="donor-history-card">
          <div class="history-icon">📅</div>
          <div class="card-body">
            <strong>${esc(item.nama_kegiatan || 'Kegiatan donor')}</strong>
            <p>${formatTanggalHari(item.tanggal_kegiatan)}</p>
            <p>${esc(item.lokasi || '-')}</p>
            <span class="history-status">${esc(item.status_pendaftaran || '-')}</span>
          </div>
        </div>`).join('');
    }

  } catch (err) {
    console.error(err);
    riwayatContainer.innerHTML = '<p class="empty-state">Gagal memuat riwayat donor.</p>';
    pendaftaranContainer.innerHTML = '<p class="empty-state">Gagal memuat data pendaftaran.</p>';
    showAlert(err.message || 'Gagal mengambil data riwayat donor.');
  }
}


async function ambilDataP3K(endpoint) {
  const res = await fetch(`${API_URL}${endpoint}`);
  if (!res.ok) throw new Error('Gagal mengambil data P3K.');
  return await res.json();
}

async function tampilkanBerandaP3K() {
  bukaHalamanP3K('p3k-beranda');
}

function bukaHalamanP3K(idHalaman) {
  const halaman = [
    'p3k-beranda',
    'p3k-kontak-page',
    'p3k-panduan-page',
    'p3k-detail-page'
  ];

  halaman.forEach((id) => document.getElementById(id).classList.add('hidden'));
  document.getElementById(idHalaman).classList.remove('hidden');
}

async function bukaPanduanP3K() {
  switchTab('p3k');
  bukaHalamanP3K('p3k-panduan-page');

  const kategoriContainer = document.getElementById('p3k-kategori-list');
  const panduanContainer = document.getElementById('p3k-panduan-list');

  kategoriContainer.innerHTML = '';
  panduanContainer.innerHTML = '<p class="p3k-loading">Memuat panduan P3K...</p>';

  try {
    const [kategori, panduan] = await Promise.all([
      ambilDataP3K('/p3k/kategori'),
      ambilDataP3K('/p3k/panduan')
    ]);

    p3kKategori = kategori;
    p3kPanduan = panduan;
    kategoriAktif = 'semua';

    tampilkanKategoriP3K();
    tampilkanDaftarPanduan();

    if (p3kTips.length === 0) {
      p3kTips = await ambilDataP3K('/p3k/tips');
    }

    tampilkanTipsP3K();
  } catch (err) {
    console.error('Gagal memuat panduan P3K:', err);
    panduanContainer.innerHTML = '<p>Gagal memuat panduan P3K. Periksa koneksi backend.</p>';
  }
}

document.getElementById('btn-beranda-panduan-p3k').addEventListener('click', bukaPanduanP3K);
document.getElementById('btn-p3k-panduan').addEventListener('click', bukaPanduanP3K);


document.getElementById('btn-p3k-kontak').addEventListener('click', async () => {
  bukaHalamanP3K('p3k-kontak-page');

  const container = document.getElementById('p3k-kontak-list');
  container.innerHTML = '<p class="p3k-loading">Memuat kontak darurat...</p>';

  try {
    const kontak = await ambilDataP3K('/p3k/kontak');

    if (!kontak.length) {
      container.innerHTML = '<p>Belum ada kontak darurat.</p>';
      return;
    }

    const kontakTampil = [];
    const kontakPMI = kontak.filter((item) =>
      String(item.jenis_kontak).toLowerCase() === 'pmi'
    );

    kontak.forEach((item) => {
      if (String(item.jenis_kontak).toLowerCase() === 'pmi') return;

      kontakTampil.push({
        ...item,
        daftarNomor: item.nomor_telepon ? [item.nomor_telepon] : []
      });
    });

    if (kontakPMI.length > 0) {
      kontakTampil.push({
        ...kontakPMI[0],
        nama_kontak: 'Petugas PMI Kudus',
        daftarNomor: kontakPMI.map((item) => item.nomor_telepon).filter(Boolean)
      });
    }

    container.innerHTML = kontakTampil.map((item) => {
      const nomorList = item.daftarNomor || [];

      const nomorHTML = nomorList.map((nomor, index) => {
        const nomorLink = nomor.replace(/[^\d+]/g, '');

        return `
          <div class="p3k-contact-number">
            <div class="p3k-contact-number-info">
              <span class="p3k-contact-number-label">
                ${nomorList.length > 1 ? `Nomor Kontak ${index + 1}` : 'Nomor Telepon'}
              </span>
              <a class="p3k-phone" href="tel:${esc(nomorLink)}">${esc(nomor)}</a>
            </div>
            ${index === 0 ? `
              <a class="p3k-call-button" href="tel:${esc(nomorLink)}" aria-label="Hubungi ${esc(item.nama_kontak)}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.79a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.89.34 1.83.58 2.79.7A2 2 0 0 1 22 16.92z"/>
                </svg>
              </a>` : ''}
          </div>`;
      }).join('');

      return `
        <div class="info-card mt-12 p3k-contact-card">
          <div class="p3k-profile-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="8" r="4"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>
            </svg>
          </div>
          <div class="card-body">
            <strong>${esc(item.nama_kontak)}</strong>
            <p class="p3k-contact-type">${esc(item.jenis_kontak)} <span class="p3k-status-dot"></span></p>
            ${item.keterangan ? `<p>${esc(item.keterangan)}</p>` : ''}
            ${nomorHTML || '<p>Nomor telepon tidak tersedia.</p>'}
            ${item.jam_operasional ? `<p class="p3k-contact-hours">Jam operasional: ${esc(item.jam_operasional)}</p>` : ''}
          </div>
        </div>`;
    }).join('');

  } catch (err) {
    console.error('Gagal memuat kontak:', err);
    container.innerHTML = '<p>Gagal memuat kontak. Periksa koneksi backend.</p>';
  }
});


function tampilkanKategoriP3K() {
  const container = document.getElementById('p3k-kategori-list');

  container.innerHTML = `
    <div class="p3k-category-list">
      <button type="button" class="chip active" data-kategori="semua">Semua</button>
      ${p3kKategori.map((kategori) => `
        <button type="button" class="chip" data-kategori="${kategori.id_kategori}">
          ${esc(kategori.nama_kategori)}
        </button>`).join('')}
    </div>`;

  container.querySelectorAll('[data-kategori]').forEach((button) => {
    button.addEventListener('click', () => {
      kategoriAktif = button.dataset.kategori;

      container.querySelectorAll('[data-kategori]').forEach((btn) => {
        btn.classList.toggle('active', btn === button);
      });

      tampilkanDaftarPanduan();
    });
  });
}

function tampilkanDaftarPanduan() {
  const container = document.getElementById('p3k-panduan-list');

  const hasil = kategoriAktif === 'semua'
    ? p3kPanduan
    : p3kPanduan.filter((item) =>
        String(item.id_kategori) === String(kategoriAktif)
      );

  if (!hasil.length) {
    container.innerHTML = '<p>Belum ada panduan pada kategori ini.</p>';
    return;
  }

  container.innerHTML = hasil.map((item) => `
    <div class="info-card clickable mt-12 p3k-guide-card" data-panduan="${item.id_panduan}">
      <div class="card-body">
        <strong>${esc(item.judul_panduan)}</strong>
        <p>${esc(item.deskripsi || '')}</p>
        <span class="link-red">Lihat langkah-langkah →</span>
      </div>
      <span class="chevron">›</span>
    </div>`).join('');

  container.querySelectorAll('[data-panduan]').forEach((card) => {
    card.addEventListener('click', () => tampilkanDetailPanduan(card.dataset.panduan));
  });
}


async function tampilkanDetailPanduan(id) {
  bukaHalamanP3K('p3k-detail-page');

  const container = document.getElementById('p3k-detail-content');
  container.innerHTML = '<p class="p3k-loading">Memuat detail panduan...</p>';

  try {
    const panduan = p3kPanduan.find((item) =>
      String(item.id_panduan) === String(id)
    );

    if (!panduan) throw new Error('Panduan tidak ditemukan.');

    const langkah = await ambilDataP3K(`/p3k/panduan/${id}/langkah`);

    container.innerHTML = `
      <h2 class="tab-title">${esc(panduan.judul_panduan)}</h2>
      <p class="tab-subtitle">${esc(panduan.deskripsi || '')}</p>
      <div class="p3k-detail-info mt-16">
        <strong>Kategori:</strong> ${esc(panduan.nama_kategori || '-')}<br />
        <strong>Tingkat kondisi:</strong> ${esc(panduan.tingkat_kondisi || '-')}
      </div>
      <h3 class="block-title mt-16">Langkah-langkah Pertolongan</h3>
      ${langkah.length ? `
        <div class="p3k-steps">
          ${langkah.map((item, index) => `
            <div class="p3k-step">
              <div class="p3k-step-number">${esc(item.urutan || index + 1)}</div>
              <div class="p3k-step-content">
                <strong>${esc(item.judul_langkah || `Langkah ${index + 1}`)}</strong>
                <p>${esc(item.deskripsi_langkah)}</p>
              </div>
            </div>`).join('')}
        </div>` : '<p>Belum ada langkah pertolongan untuk panduan ini.</p>'}
      <div class="p3k-warning mt-16">
        <strong>Perhatian!</strong>
        <p>Segera minta bantuan tenaga medis jika kondisi korban memburuk atau termasuk keadaan darurat.</p>
      </div>`;

  } catch (err) {
    console.error('Gagal memuat detail panduan:', err);
    container.innerHTML = '<p>Gagal memuat detail panduan P3K.</p>';
  }
}


function tampilkanTipsP3K() {
  const panduanPage = document.getElementById('p3k-panduan-page');
  let tipsContainer = document.getElementById('p3k-tips-list');

  if (!tipsContainer) {
    tipsContainer = document.createElement('div');
    tipsContainer.id = 'p3k-tips-list';
    panduanPage.appendChild(tipsContainer);
  }

  if (!p3kTips.length) {
    tipsContainer.innerHTML = '';
    return;
  }

  tipsContainer.innerHTML = `
    <div class="p3k-tips-card">
      <h3 class="block-title">Tips Penting</h3>
      ${p3kTips.map((item) => `
        <div class="p3k-tip-item">
          <strong>${esc(item.judul_tips)}</strong>
          <p>${esc(item.isi_tips)}</p>
        </div>`).join('')}
    </div>`;
}


document.getElementById('btn-kembali-p3k-kontak').addEventListener('click', () => {
  bukaHalamanP3K('p3k-beranda');
});

document.getElementById('btn-kembali-p3k-panduan').addEventListener('click', () => {
  bukaHalamanP3K('p3k-beranda');
});

document.getElementById('btn-kembali-p3k-detail').addEventListener('click', () => {
  bukaHalamanP3K('p3k-panduan-page');
});


document.getElementById('btn-edit-profil').addEventListener('click', () => {
  populateProfileForm(currentProfile);
  showScreen('profil');
});

document.getElementById('btn-ubah-profil-tab').addEventListener('click', () => {
  populateProfileForm(currentProfile);
  showScreen('profil');
});

document.getElementById('btn-batal-profil').addEventListener('click', () => {
  showScreen('beranda');
});


document.getElementById('btn-logout').addEventListener('click', () => {
  localStorage.removeItem('cbe_token');
  localStorage.removeItem('cbe_email');

  currentProfile = null;
  kegiatanDipilih = null;

  document.getElementById('auth-form').reset();
  resetProfileForm();

  switchTab('beranda');
  showScreen('login');
});


async function initSession() {
  const token = localStorage.getItem('cbe_token');

  if (!token) {
    showScreen('login');
    return;
  }

  try {
    const res = await fetch(`${API_URL}/profil`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!res.ok) {
      localStorage.removeItem('cbe_token');
      localStorage.removeItem('cbe_email');
      showScreen('login');
      return;
    }

    const data = await res.json();

    if (data.hasProfile) {
      currentProfile = data.profil;
      renderBeranda(false);
      switchTab('beranda');
      showScreen('beranda');
    } else {
      currentProfile = null;
      showScreen('profil');
    }

  } catch (err) {
    showScreen('login');
  }
}

initSession();
