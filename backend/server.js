const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'campus_blood_emergency_secret_key_2026';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'campus_blood_emergency',
    waitForConnections: true,
    connectionLimit: 10
});

function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            message: 'Akses ditolak, token tidak ditemukan.'
        });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                message: 'Token tidak valid atau kedaluwarsa.'
            });
        }

        req.user = user;
        next();
    });
}

app.post('/api/register', async (req, res) => {
    const { email_kampus, password } = req.body;

    if (!email_kampus || !password) {
        return res.status(400).json({
            message: 'Email kampus dan password wajib diisi.'
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            message: 'Password minimal 6 karakter.'
        });
    }

    try {
        const [existing] = await pool.execute(
            'SELECT id_user FROM users WHERE email_kampus = ?',
            [email_kampus.trim()]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                message: 'Email kampus sudah terdaftar. Silakan masuk.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await pool.execute(
            'INSERT INTO users (email_kampus, password) VALUES (?, ?)',
            [email_kampus.trim(), hashedPassword]
        );

        const token = jwt.sign(
            {
                id_user: result.insertId,
                email_kampus: email_kampus.trim()
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({
            message: 'Registrasi berhasil!',
            token,
            user: {
                id_user: result.insertId,
                email_kampus: email_kampus.trim()
            },
            hasProfile: false
        });

    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({
            message: 'Terjadi kesalahan pada server.'
        });
    }
});

app.post('/api/login', async (req, res) => {
    const { email_kampus, password } = req.body;

    if (!email_kampus || !password) {
        return res.status(400).json({
            message: 'Email kampus dan password wajib diisi.'
        });
    }

    try {
        const [users] = await pool.execute(
            'SELECT * FROM users WHERE email_kampus = ?',
            [email_kampus.trim()]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: 'Email kampus atau password salah.'
            });
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                message: 'Email kampus atau password salah.'
            });
        }

        const [pendonorRows] = await pool.execute(
            'SELECT * FROM pendonor WHERE user_id = ?',
            [user.id_user]
        );

        const token = jwt.sign(
            {
                id_user: user.id_user,
                email_kampus: user.email_kampus
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Login berhasil!',
            token,
            user: {
                id_user: user.id_user,
                email_kampus: user.email_kampus
            },
            hasProfile: pendonorRows.length > 0,
            profil: pendonorRows[0] || null
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            message: 'Terjadi kesalahan pada server.'
        });
    }
});

app.get('/api/profil', authenticateToken, async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT * FROM pendonor WHERE user_id = ?',
            [req.user.id_user]
        );

        if (rows.length === 0) {
            return res.json({
                hasProfile: false,
                profil: null
            });
        }

        res.json({
            hasProfile: true,
            profil: rows[0]
        });

    } catch (error) {
        console.error('Get profil error:', error);
        res.status(500).json({
            message: 'Gagal mengambil data profil.'
        });
    }
});

app.post('/api/profil', authenticateToken, async (req, res) => {
    const {
        nama_lengkap,
        nim_id_civitas,
        no_telepon,
        fakultas_unit,
        golongan_darah,
        bersedia_donor
    } = req.body;

    if (!nama_lengkap || !nim_id_civitas || !no_telepon || !fakultas_unit) {
        return res.status(400).json({
            message: 'Semua kolom identitas wajib diisi.'
        });
    }

    const validGolongan = ['A', 'B', 'AB', 'O', 'Belum Tahu'];
    const goldar = validGolongan.includes(golongan_darah)
        ? golongan_darah
        : 'Belum Tahu';

    const bersedia = bersedia_donor ? 1 : 0;

    try {
        const [existing] = await pool.execute(
            'SELECT id_pendonor FROM pendonor WHERE user_id = ?',
            [req.user.id_user]
        );

        if (existing.length > 0) {
            await pool.execute(
                `UPDATE pendonor
                 SET nama_lengkap = ?,
                     nim_id_civitas = ?,
                     no_telepon = ?,
                     fakultas_unit = ?,
                     golongan_darah = ?,
                     bersedia_donor = ?,
                     update_at = CURRENT_TIMESTAMP
                 WHERE user_id = ?`,
                [
                    nama_lengkap.trim(),
                    nim_id_civitas.trim(),
                    no_telepon.trim(),
                    fakultas_unit.trim(),
                    goldar,
                    bersedia,
                    req.user.id_user
                ]
            );
        } else {
            await pool.execute(
                `INSERT INTO pendonor
                 (user_id, nama_lengkap, nim_id_civitas, no_telepon,
                  fakultas_unit, golongan_darah, bersedia_donor)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    req.user.id_user,
                    nama_lengkap.trim(),
                    nim_id_civitas.trim(),
                    no_telepon.trim(),
                    fakultas_unit.trim(),
                    goldar,
                    bersedia
                ]
            );
        }

        const [updated] = await pool.execute(
            'SELECT * FROM pendonor WHERE user_id = ?',
            [req.user.id_user]
        );

        res.json({
            message: 'Profil pendonor berhasil disimpan.',
            profil: updated[0]
        });

    } catch (error) {
        console.error('Save profil error:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'NIM / ID Civitas sudah terdaftar pada akun lain.'
            });
        }

        res.status(500).json({
            message: 'Gagal menyimpan profil pendonor.'
        });
    }
});

app.get('/api/p3k/kategori', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM kategori_p3k ORDER BY id_kategori ASC'
        );

        res.json(rows);

    } catch (error) {
        console.error('Error kategori P3K:', error);
        res.status(500).json({
            message: 'Gagal mengambil kategori P3K.'
        });
    }
});

app.get('/api/p3k/panduan', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT
                p.id_panduan,
                p.id_kategori,
                p.judul_panduan,
                p.deskripsi,
                p.tingkat_kondisi,
                k.nama_kategori
            FROM panduan_p3k p
            JOIN kategori_p3k k
                ON p.id_kategori = k.id_kategori
            WHERE p.status_aktif = 1
            ORDER BY p.id_panduan ASC
        `);

        res.json(rows);

    } catch (error) {
        console.error('Error panduan P3K:', error);
        res.status(500).json({
            message: 'Gagal mengambil panduan P3K.'
        });
    }
});

app.get('/api/p3k/panduan/:id/langkah', async (req, res) => {
    try {
        const id = req.params.id;

        const [rows] = await pool.query(`
            SELECT
                id_langkah,
                id_panduan,
                urutan,
                judul_langkah,
                deskripsi_langkah
            FROM langkah_p3k
            WHERE id_panduan = ?
            ORDER BY urutan ASC
        `, [id]);

        res.json(rows);

    } catch (error) {
        console.error('Error langkah P3K:', error);
        res.status(500).json({
            message: 'Gagal mengambil langkah P3K.'
        });
    }
});

app.get('/api/p3k/kontak', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT
                id_kontak,
                nama_kontak,
                jenis_kontak,
                nomor_telepon,
                keterangan,
                jam_operasional
            FROM kontak_darurat
            WHERE status_aktif = 1
            ORDER BY id_kontak ASC
        `);

        res.json(rows);

    } catch (error) {
        console.error('Error kontak darurat:', error);
        res.status(500).json({
            message: 'Gagal mengambil kontak darurat.'
        });
    }
});

app.get('/api/p3k/tips', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT
                t.id_tips,
                t.id_panduan,
                t.judul_tips,
                t.isi_tips
            FROM tips_p3k t
            ORDER BY t.id_tips ASC
        `);

        res.json(rows);

    } catch (error) {
        console.error('Error tips P3K:', error);
        res.status(500).json({
            message: 'Gagal mengambil tips P3K.'
        });
    }
});

app.get('/api/kegiatan-donor', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT
                k.id_kegiatan,
                k.nama_kegiatan,
                k.tanggal_kegiatan,
                k.jam_mulai,
                k.jam_selesai,
                k.lokasi,
                k.penyelenggara,
                k.kuota,
                k.deskripsi,
                k.status_kegiatan,
                COUNT(p.id_pendaftaran) AS jumlah_pendaftar
            FROM kegiatan_donor k
            LEFT JOIN pendaftaran_donor p
                ON k.id_kegiatan = p.id_kegiatan
                AND p.status_pendaftaran = 'Terdaftar'
            GROUP BY
                k.id_kegiatan,
                k.nama_kegiatan,
                k.tanggal_kegiatan,
                k.jam_mulai,
                k.jam_selesai,
                k.lokasi,
                k.penyelenggara,
                k.kuota,
                k.deskripsi,
                k.status_kegiatan
            ORDER BY k.tanggal_kegiatan ASC, k.jam_mulai ASC
        `);

        res.json(rows);

    } catch (error) {
        console.error('Error kegiatan donor:', error);
        res.status(500).json({
            message: 'Gagal mengambil daftar kegiatan donor.'
        });
    }
});

app.get('/api/kegiatan-donor/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID kegiatan tidak valid.'
        });
    }

    try {
        const [rows] = await pool.execute(`
            SELECT
                k.id_kegiatan,
                k.nama_kegiatan,
                k.tanggal_kegiatan,
                k.jam_mulai,
                k.jam_selesai,
                k.lokasi,
                k.penyelenggara,
                k.kuota,
                k.deskripsi,
                k.status_kegiatan,
                COUNT(p.id_pendaftaran) AS jumlah_pendaftar
            FROM kegiatan_donor k
            LEFT JOIN pendaftaran_donor p
                ON k.id_kegiatan = p.id_kegiatan
                AND p.status_pendaftaran = 'Terdaftar'
            WHERE k.id_kegiatan = ?
            GROUP BY k.id_kegiatan
        `, [id]);

        if (rows.length === 0) {
            return res.status(404).json({
                message: 'Kegiatan donor tidak ditemukan.'
            });
        }

        res.json(rows[0]);

    } catch (error) {
        console.error('Error detail kegiatan donor:', error);
        res.status(500).json({
            message: 'Gagal mengambil detail kegiatan donor.'
        });
    }
});

app.post('/api/pendaftaran-donor', authenticateToken, async (req, res) => {
    const { id_kegiatan, konfirmasi_kesehatan } = req.body;
    const kegiatanId = Number(id_kegiatan);

    if (!Number.isInteger(kegiatanId) || kegiatanId <= 0) {
        return res.status(400).json({
            message: 'Kegiatan donor tidak valid.'
        });
    }

    if (
        konfirmasi_kesehatan !== true &&
        konfirmasi_kesehatan !== 1
    ) {
        return res.status(400).json({
            message: 'Konfirmasi kesehatan wajib disetujui sebelum mendaftar.'
        });
    }

    let connection;

    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        const [pendonorRows] = await connection.execute(
            'SELECT id_pendonor FROM pendonor WHERE user_id = ?',
            [req.user.id_user]
        );

        if (pendonorRows.length === 0) {
            await connection.rollback();

            return res.status(400).json({
                message: 'Lengkapi profil pendonor terlebih dahulu.'
            });
        }

        const idPendonor = pendonorRows[0].id_pendonor;

        // Kunci data kegiatan agar pengecekan kuota lebih aman.
        const [kegiatanRows] = await connection.execute(
            `SELECT *
             FROM kegiatan_donor
             WHERE id_kegiatan = ?
             FOR UPDATE`,
            [kegiatanId]
        );

        if (kegiatanRows.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                message: 'Kegiatan donor tidak ditemukan.'
            });
        }

        const kegiatan = kegiatanRows[0];

        if (kegiatan.status_kegiatan !== 'Dibuka') {
            await connection.rollback();

            return res.status(400).json({
                message: 'Pendaftaran kegiatan ini sudah tidak dibuka.'
            });
        }

        // Cek apakah kegiatan sudah lewat.
        const tanggalKegiatan = new Date(kegiatan.tanggal_kegiatan);
        const sekarang = new Date();

        const tanggalLokal = new Date(
            sekarang.getFullYear(),
            sekarang.getMonth(),
            sekarang.getDate()
        );

        const tanggalEvent = new Date(
            tanggalKegiatan.getFullYear(),
            tanggalKegiatan.getMonth(),
            tanggalKegiatan.getDate()
        );

        if (tanggalEvent < tanggalLokal) {
            await connection.rollback();

            return res.status(400).json({
                message: 'Kegiatan donor ini sudah lewat.'
            });
        }

        // Cek pendaftaran ganda.
        const [existing] = await connection.execute(
            `SELECT id_pendaftaran
             FROM pendaftaran_donor
             WHERE id_pendonor = ?
             AND id_kegiatan = ?
             AND status_pendaftaran = 'Terdaftar'`,
            [idPendonor, kegiatanId]
        );

        if (existing.length > 0) {
            await connection.rollback();

            return res.status(409).json({
                message: 'Kamu sudah terdaftar pada kegiatan ini.'
            });
        }

        // Hitung jumlah pendaftar aktif.
        const [jumlahRows] = await connection.execute(
            `SELECT COUNT(*) AS jumlah
             FROM pendaftaran_donor
             WHERE id_kegiatan = ?
             AND status_pendaftaran = 'Terdaftar'`,
            [kegiatanId]
        );

        const jumlahPendaftar = Number(jumlahRows[0].jumlah);

        // Kuota 0 dianggap belum dibatasi.
        if (
            Number(kegiatan.kuota) > 0 &&
            jumlahPendaftar >= Number(kegiatan.kuota)
        ) {
            await connection.rollback();

            return res.status(400).json({
                message: 'Maaf, kuota kegiatan donor sudah penuh.'
            });
        }

        // Simpan pendaftaran.
        const [result] = await connection.execute(
            `INSERT INTO pendaftaran_donor
             (id_pendonor, id_kegiatan, konfirmasi_kesehatan)
             VALUES (?, ?, ?)`,
            [idPendonor, kegiatanId, 1]
        );

        await connection.commit();

        res.status(201).json({
            message: 'Pendaftaran kegiatan donor berhasil!',
            id_pendaftaran: result.insertId,
            id_kegiatan: kegiatanId
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error('Error pendaftaran donor:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Kamu sudah terdaftar pada kegiatan ini.'
            });
        }

        res.status(500).json({
            message: 'Gagal menyimpan pendaftaran donor.'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
});

app.get('/api/pendaftaran-donor/saya', authenticateToken, async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT
                pd.id_pendaftaran,
                pd.id_kegiatan,
                pd.tanggal_daftar,
                pd.status_pendaftaran,
                k.nama_kegiatan,
                k.tanggal_kegiatan,
                k.jam_mulai,
                k.jam_selesai,
                k.lokasi,
                k.penyelenggara
            FROM pendaftaran_donor pd
            JOIN pendonor p
                ON pd.id_pendonor = p.id_pendonor
            JOIN kegiatan_donor k
                ON pd.id_kegiatan = k.id_kegiatan
            WHERE p.user_id = ?
            ORDER BY pd.tanggal_daftar DESC
        `, [req.user.id_user]);

        res.json(rows);

    } catch (error) {
        console.error('Error riwayat pendaftaran:', error);
        res.status(500).json({
            message: 'Gagal mengambil riwayat pendaftaran.'
        });
    }
});

app.get('/api/riwayat-donor', authenticateToken, async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT
                r.id_riwayat,
                r.tanggal_donor,
                r.lokasi_donor,
                r.status_verifikasi,
                r.catatan,
                r.id_kegiatan,
                k.nama_kegiatan
            FROM riwayat_donor r
            JOIN pendonor p
                ON r.id_pendonor = p.id_pendonor
            LEFT JOIN kegiatan_donor k
                ON r.id_kegiatan = k.id_kegiatan
            WHERE p.user_id = ?
            ORDER BY r.tanggal_donor DESC
        `, [req.user.id_user]);

        res.json(rows);

    } catch (error) {
        console.error('Error riwayat donor:', error);
        res.status(500).json({
            message: 'Gagal mengambil riwayat donor.'
        });
    }
});

app.get('/api/estimasi-donor', authenticateToken, async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT
                p.id_pendonor,
                p.nama_lengkap,
                MAX(r.tanggal_donor) AS donor_terakhir,
                DATE_ADD(
                    MAX(r.tanggal_donor),
                    INTERVAL 60 DAY
                ) AS bisa_donor_kembali
            FROM pendonor p
            LEFT JOIN riwayat_donor r
                ON p.id_pendonor = r.id_pendonor
                AND r.status_verifikasi = 'Terverifikasi'
            WHERE p.user_id = ?
            GROUP BY p.id_pendonor, p.nama_lengkap
        `, [req.user.id_user]);

        if (rows.length === 0) {
            return res.status(404).json({
                message: 'Profil pendonor belum ditemukan.'
            });
        }

        const data = rows[0];

        if (!data.donor_terakhir) {
            return res.json({
                nama_lengkap: data.nama_lengkap,
                donor_terakhir: null,
                bisa_donor_kembali: null,
                message: 'Belum ada riwayat donor yang terverifikasi.'
            });
        }

        res.json({
            nama_lengkap: data.nama_lengkap,
            donor_terakhir: data.donor_terakhir,
            bisa_donor_kembali: data.bisa_donor_kembali,
            message: 'Tanggal berikut merupakan estimasi. Kelayakan donor tetap perlu mengikuti pemeriksaan kesehatan.'
        });

    } catch (error) {
        console.error('Error estimasi donor:', error);
        res.status(500).json({
            message: 'Gagal menghitung estimasi donor kembali.'
        });
    }
});

app.listen(PORT, () => {
    console.log(
        `Server Campus Blood Emergency berjalan di http://localhost:${PORT}`
    );
});