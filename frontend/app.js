
const API_URL = 'http://localhost:3000/api';

let isRegisterMode = false;
let currentProfile = null;

// Data P3K
let p3kKategori = [];
let p3kPanduan = [];
let p3kTips = [];
let kategoriAktif = 'semua';

// Elemen Halaman
const pageLogin = document.getElementById('page-login');
const pageProfil = document.getElementById('page-profil');
const pageBeranda = document.getElementById('page-beranda');
const alertBox = document.getElementById('alert-box');

// Escape HTML agar data pengguna aman ditampilkan
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Helper tampilkan pesan error
function showAlert(msg) {
  alertBox.textContent = msg;
  alertBox.classList.remove('hidden');
  setTimeout(() => alertBox.classList.add('hidden'), 4000);
}

// Helper navigasi antar layar utama
function showScreen(screenName) {
  pageLogin.classList.add('hidden');
  pageProfil.classList.add('hidden');
  pageBeranda.classList.add('hidden');

  if (screenName === 'login') pageLogin.classList.remove('hidden');

  if (screenName === 'profil') {
    pageProfil.classList.remove('hidden');
    document.getElementById('btn-batal-profil').classList.toggle('hidden', !currentProfile);
  }

  if (screenName === 'beranda') pageBeranda.classList.remove('hidden');
}

// =====================================================
// LOGIN DAN DAFTAR
// =====================================================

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

// Submit Form Login / Daftar
document.getElementById('auth-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const email_kampus = document.getElementById('email_kampus').value;
  const password = document.getElementById('password').value;
  const endpoint = isRegisterMode ? '/register' : '/login';

  try {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email_kampus, password })
    });

    const data = await res.json();

    if (!res.ok) {
      showAlert(data.message || 'Terjadi kesalahan.');
      return;
    }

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
    showAlert('Tidak dapat terhubung ke server backend.');
  }
});

// =====================================================
// PROFIL PENDONOR
// =====================================================

// Pilihan Chip Golongan Darah
const chips = document.querySelectorAll('#blood-chips .chip');
const golonganInput = document.getElementById('golongan_darah');

chips.forEach((chip) => {
  chip.addEventListener('click', () => {
    chips.forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    golonganInput.value = chip.dataset.value;
  });
});

// Kosongkan form profil
function resetProfileForm() {
  document.getElementById('profil-form').reset();
  golonganInput.value = 'A';
  chips.forEach((c) => c.classList.toggle('active', c.dataset.value === 'A'));
}

// Isi form profil saat edit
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

// Submit Form Profil
document.getElementById('profil-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const token = localStorage.getItem('cbe_token');

  const payload = {
    nama_lengkap: document.getElementById('nama_lengkap').value,
    nim_id_civitas: document.getElementById('nim_id_civitas').value,
    no_telepon: document.getElementById('no_telepon').value,
    fakultas_unit: document.getElementById('fakultas_unit').value,
    golongan_darah: golonganInput.value,
    bersedia_donor: document.getElementById('bersedia_donor').checked ? 1 : 0
  };

  try {
    const res = await fetch(`${API_URL}/profil`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    if (!res.ok) {
      showAlert(data.message || 'Gagal menyimpan profil.');
      return;
    }

    currentProfile = data.profil;
    renderBeranda(true, data.message);
    switchTab('beranda');
    showScreen('beranda');
  } catch (err) {
    showAlert('Gagal menghubungi server saat menyimpan profil.');
  }
});

// =====================================================
// RENDER BERANDA DAN PROFIL
// =====================================================

function renderBeranda(showBanner = false, bannerMessage = 'Profil pendonor berhasil disimpan') {
  const banner = document.getElementById('success-banner');
  const bannerText = document.getElementById('success-banner-text');

  if (showBanner) {
    bannerText.textContent = bannerMessage;
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }

  const greetingName = document.getElementById('greeting-name');

  if (currentProfile && currentProfile.nama_lengkap) {
    const firstName = currentProfile.nama_lengkap.split(' ')[0];
    greetingName.textContent = `Halo, ${firstName}!`;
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
}

// =====================================================
// NAVIGASI TAB UTAMA
// =====================================================

function switchTab(tabName) {
  document.querySelectorAll('.tab-view').forEach((el) => {
    el.classList.add('hidden');
  });

  const targetTab = document.getElementById(`tab-${tabName}`);

  if (!targetTab) return;

  targetTab.classList.remove('hidden');

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });

  if (tabName === 'p3k') {
    tampilkanBerandaP3K();
  }
}

document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// =====================================================
// FITUR P3K
// =====================================================

// Mengambil data dari API
async function ambilDataP3K(endpoint) {
  const res = await fetch(`${API_URL}${endpoint}`);

  if (!res.ok) {
    throw new Error('Gagal mengambil data P3K.');
  }

  return await res.json();
}

// Menampilkan halaman awal P3K
async function tampilkanBerandaP3K() {
  bukaHalamanP3K('p3k-beranda');
}

// Mengatur halaman di dalam menu P3K
function bukaHalamanP3K(idHalaman) {
  const halaman = [
    'p3k-beranda',
    'p3k-kontak-page',
    'p3k-panduan-page',
    'p3k-detail-page'
  ];

  halaman.forEach((id) => {
    document.getElementById(id).classList.add('hidden');
  });

  document.getElementById(idHalaman).classList.remove('hidden');
}

// =====================================================
// MEMBUKA PANDUAN P3K
// =====================================================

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

// Tombol Panduan P3K dari Beranda utama
document.getElementById('btn-beranda-panduan-p3k').addEventListener('click', () => {
  bukaPanduanP3K();
});

// Tombol Panduan P3K dari Beranda P3K
document.getElementById('btn-p3k-panduan').addEventListener('click', () => {
  bukaPanduanP3K();
});

// =====================================================
// KONTAK DARURAT
// =====================================================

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

    // Menggabungkan dua nomor PMI dalam satu kartu
    const kontakTampil = [];
    const kontakPMI = kontak.filter((item) =>
      String(item.jenis_kontak).toLowerCase() === 'pmi'
    );

    kontak.forEach((item) => {
      if (String(item.jenis_kontak).toLowerCase() === 'pmi') {
        return;
      }

      kontakTampil.push({
        ...item,
        daftarNomor: item.nomor_telepon ? [item.nomor_telepon] : []
      });
    });

    if (kontakPMI.length > 0) {
      const pmiPertama = kontakPMI[0];

      kontakTampil.push({
        ...pmiPertama,
        nama_kontak: 'Petugas PMI Kudus',
        daftarNomor: kontakPMI
          .map((item) => item.nomor_telepon)
          .filter(Boolean)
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
              <a class="p3k-phone" href="tel:${esc(nomorLink)}">
                ${esc(nomor)}
              </a>
            </div>

            ${index === 0 ? `
              <a
                class="p3k-call-button"
                href="tel:${esc(nomorLink)}"
                aria-label="Hubungi ${esc(item.nama_kontak)}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2
                    19.79 19.79 0 0 1-8.63-3.07
                    19.5 19.5 0 0 1-6-6
                    19.79 19.79 0 0 1-3.07-8.67
                    A2 2 0 0 1 4.11 2h3
                    a2 2 0 0 1 2 1.72
                    c.12.96.36 1.9.7 2.79
                    a2 2 0 0 1-.45 2.11L8.09 9.91
                    a16 16 0 0 0 6 6l1.27-1.27
                    a2 2 0 0 1 2.11-.45
                    c.89.34 1.83.58 2.79.7
                    A2 2 0 0 1 22 16.92z"/>
                </svg>
              </a>
            ` : ''}
          </div>
        `;
      }).join('');

      return `
        <div class="info-card mt-12 p3k-contact-card">
          <div class="p3k-profile-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="8" r="4"/>
              <path d="M5 21v-2a7 7 0 0 1 14 0v2"/>
            </svg>
          </div>

          <div class="card-body">
            <strong>${esc(item.nama_kontak)}</strong>
            <p class="p3k-contact-type">
              ${esc(item.jenis_kontak)}
              <span class="p3k-status-dot"></span>
            </p>

            ${item.keterangan ? `<p>${esc(item.keterangan)}</p>` : ''}

            ${nomorHTML || '<p>Nomor telepon tidak tersedia.</p>'}

            ${item.jam_operasional ? `
              <p class="p3k-contact-hours">
                Jam operasional: ${esc(item.jam_operasional)}
              </p>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');

  } catch (err) {
    console.error('Gagal memuat kontak:', err);
    container.innerHTML = '<p>Gagal memuat kontak. Periksa koneksi backend.</p>';
  }
});

// =====================================================
// PANDUAN P3K DAN KATEGORI
// =====================================================

// Menampilkan tombol kategori
function tampilkanKategoriP3K() {
  const container = document.getElementById('p3k-kategori-list');

  container.innerHTML = `
    <div class="p3k-category-list">
      <button type="button" class="chip active" data-kategori="semua">
        Semua
      </button>

      ${p3kKategori.map((kategori) => `
        <button
          type="button"
          class="chip"
          data-kategori="${kategori.id_kategori}">
          ${esc(kategori.nama_kategori)}
        </button>
      `).join('')}
    </div>
  `;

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

// Menampilkan daftar panduan sesuai kategori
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
    <div
      class="info-card clickable mt-12 p3k-guide-card"
      data-panduan="${item.id_panduan}">

      <div class="card-body">
        <strong>${esc(item.judul_panduan)}</strong>
        <p>${esc(item.deskripsi || '')}</p>
        <span class="link-red">Lihat langkah-langkah →</span>
      </div>

      <span class="chevron">›</span>
    </div>
  `).join('');

  container.querySelectorAll('[data-panduan]').forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.dataset.panduan;
      tampilkanDetailPanduan(id);
    });
  });
}

// =====================================================
// DETAIL PANDUAN DAN LANGKAH P3K
// =====================================================

async function tampilkanDetailPanduan(id) {
  bukaHalamanP3K('p3k-detail-page');

  const container = document.getElementById('p3k-detail-content');
  container.innerHTML = '<p class="p3k-loading">Memuat detail panduan...</p>';

  try {
    const panduan = p3kPanduan.find(
      (item) => String(item.id_panduan) === String(id)
    );

    if (!panduan) {
      throw new Error('Panduan tidak ditemukan.');
    }

    const langkah = await ambilDataP3K(`/p3k/panduan/${id}/langkah`);

    container.innerHTML = `
      <h2 class="tab-title">${esc(panduan.judul_panduan)}</h2>

      <p class="tab-subtitle">
        ${esc(panduan.deskripsi || '')}
      </p>

      <div class="p3k-detail-info mt-16">
        <strong>Kategori:</strong> ${esc(panduan.nama_kategori || '-')}
        <br />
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
            </div>
          `).join('')}
        </div>
      ` : '<p>Belum ada langkah pertolongan untuk panduan ini.</p>'}

      <div class="p3k-warning mt-16">
        <strong>Perhatian!</strong>
        <p>Segera minta bantuan tenaga medis jika kondisi korban memburuk atau termasuk keadaan darurat.</p>
      </div>
    `;

  } catch (err) {
    console.error('Gagal memuat detail panduan:', err);
    container.innerHTML = '<p>Gagal memuat detail panduan P3K.</p>';
  }
}

// =====================================================
// TIPS P3K
// =====================================================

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
        </div>
      `).join('')}
    </div>
  `;
}

// =====================================================
// TOMBOL KEMBALI HALAMAN P3K
// =====================================================

document.getElementById('btn-kembali-p3k-kontak').addEventListener('click', () => {
  bukaHalamanP3K('p3k-beranda');
});

document.getElementById('btn-kembali-p3k-panduan').addEventListener('click', () => {
  bukaHalamanP3K('p3k-beranda');
});

document.getElementById('btn-kembali-p3k-detail').addEventListener('click', () => {
  bukaHalamanP3K('p3k-panduan-page');
});

// =====================================================
// EDIT PROFIL
// =====================================================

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

// =====================================================
// LOGOUT
// =====================================================

document.getElementById('btn-logout').addEventListener('click', () => {
  localStorage.removeItem('cbe_token');
  localStorage.removeItem('cbe_email');

  currentProfile = null;

  document.getElementById('auth-form').reset();
  resetProfileForm();

  switchTab('beranda');
  showScreen('login');
});

// =====================================================
// CEK SESI SAAT HALAMAN DIBUKA
// =====================================================

async function initSession() {
  const token = localStorage.getItem('cbe_token');

  if (!token) {
    showScreen('login');
    return;
  }

  try {
    const res = await fetch(`${API_URL}/profil`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!res.ok) {
      localStorage.removeItem('cbe_token');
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
