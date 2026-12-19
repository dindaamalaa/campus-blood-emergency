-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 19, 2026 at 12:44 PM
-- Server version: 8.0.30
-- PHP Version: 8.1.10

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `campus_blood_emergency`
--

-- --------------------------------------------------------

--
-- Table structure for table `kategori_p3k`
--

CREATE TABLE `kategori_p3k` (
  `id_kategori` int NOT NULL,
  `nama_kategori` varchar(100) NOT NULL,
  `deskripsi` text
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `kategori_p3k`
--

INSERT INTO `kategori_p3k` (`id_kategori`, `nama_kategori`, `deskripsi`) VALUES
(4, 'Situasi Umum', 'Panduan pertolongan pertama untuk kondisi umum yang sering terjadi.'),
(5, 'Cedera', 'Panduan menangani luka dan cedera.'),
(6, 'Kondisi Darurat', 'Panduan menghadapi kondisi yang membutuhkan pertolongan medis segera.');

-- --------------------------------------------------------

--
-- Table structure for table `kegiatan_donor`
--

CREATE TABLE `kegiatan_donor` (
  `id_kegiatan` int NOT NULL,
  `nama_kegiatan` varchar(150) NOT NULL,
  `tanggal_kegiatan` date NOT NULL,
  `jam_mulai` time NOT NULL,
  `jam_selesai` time NOT NULL,
  `lokasi` varchar(200) NOT NULL,
  `penyelenggara` varchar(150) NOT NULL,
  `kuota` int UNSIGNED NOT NULL DEFAULT '0',
  `deskripsi` text,
  `status_kegiatan` enum('Dibuka','Selesai','Dibatalkan') NOT NULL DEFAULT 'Dibuka',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `kegiatan_donor`
--

INSERT INTO `kegiatan_donor` (`id_kegiatan`, `nama_kegiatan`, `tanggal_kegiatan`, `jam_mulai`, `jam_selesai`, `lokasi`, `penyelenggara`, `kuota`, `deskripsi`, `status_kegiatan`, `created_at`) VALUES
(1, 'Donor Darah Aula Utama Rektorat', '2026-12-19', '09:00:00', '14:00:00', 'Aula Utama Rektorat', 'PMI Kota', 100, 'Pastikan kondisi tubuh sehat dan cukup istirahat sebelum datang ke lokasi.', 'Dibuka', '2026-12-19 12:35:17');

-- --------------------------------------------------------

--
-- Table structure for table `kontak_darurat`
--

CREATE TABLE `kontak_darurat` (
  `id_kontak` int NOT NULL,
  `nama_kontak` varchar(100) NOT NULL,
  `jenis_kontak` varchar(50) NOT NULL,
  `nomor_telepon` varchar(20) DEFAULT NULL,
  `keterangan` text,
  `jam_operasional` varchar(50) DEFAULT NULL,
  `status_aktif` tinyint(1) DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `kontak_darurat`
--

INSERT INTO `kontak_darurat` (`id_kontak`, `nama_kontak`, `jenis_kontak`, `nomor_telepon`, `keterangan`, `jam_operasional`, `status_aktif`) VALUES
(6, 'ORMAWA KSR UMK', 'KSR', '085640402611', 'Kontak relawan KSR Universitas Muria Kudus.', 'Senin-Jumat, sampai pukul 16.00 WIB', 1),
(7, 'Petugas PMI Kudus', 'PMI', '(0291) 437078', 'Kontak petugas PMI Kabupaten Kudus.', 'Senin-Minggu, 07.30-20.30 WIB', 1),
(8, 'Petugas PMI Kudus', 'PMI', '(0291) 445689', 'Nomor alternatif petugas PMI Kabupaten Kudus.', 'Senin-Minggu, 07.30-20.30 WIB', 1),
(9, 'Security UMK', 'Keamanan Kampus', '081337690204', 'Hubungi petugas keamanan untuk keadaan darurat di lingkungan UMK.', 'Senin-Jumat, 24 Jam', 1),
(10, 'Ambulans', 'Ambulans', '119', 'Layanan bantuan medis dan ambulans.', 'Sesuai ketersediaan layanan', 1),
(11, 'Layanan Darurat Terpadu', 'Darurat', '112', 'Layanan darurat terpadu. Ketersediaan bergantung pada wilayah.', 'Sesuai ketersediaan layanan', 1),
(12, 'Rumah Sakit / IGD Terdekat', 'Rumah Sakit', '(0811)2899119', 'Segera kunjungi IGD rumah sakit terdekat untuk kondisi darurat.', '24 Jam', 1);

-- --------------------------------------------------------

--
-- Table structure for table `langkah_p3k`
--

CREATE TABLE `langkah_p3k` (
  `id_langkah` int NOT NULL,
  `id_panduan` int NOT NULL,
  `urutan` int NOT NULL,
  `judul_langkah` varchar(150) DEFAULT NULL,
  `deskripsi_langkah` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `langkah_p3k`
--

INSERT INTO `langkah_p3k` (`id_langkah`, `id_panduan`, `urutan`, `judul_langkah`, `deskripsi_langkah`) VALUES
(1, 1, 1, 'Pastikan Keamanan', 'Pastikan area sekitar aman sebelum mendekati korban.'),
(2, 1, 2, 'Periksa Kesadaran', 'Panggil korban dan tepuk bahunya perlahan untuk memeriksa respons.'),
(3, 1, 3, 'Periksa Pernapasan', 'Periksa apakah korban masih bernapas secara normal.'),
(4, 1, 4, 'Berikan Pertolongan', 'Jika korban bernapas normal dan tidak dicurigai mengalami cedera, baringkan dengan posisi aman. Segera cari bantuan medis jika tidak kunjung sadar.'),
(5, 2, 1, 'Istirahat', 'Bantu korban beristirahat di tempat yang nyaman dan sejuk.'),
(6, 2, 2, 'Cukupi Cairan', 'Berikan air minum jika korban sadar dan mampu menelan.'),
(7, 2, 3, 'Kompres', 'Gunakan kain basah bersuhu sejuk untuk membantu memberikan kenyamanan.'),
(8, 2, 4, 'Pantau Kondisi', 'Pantau kondisi korban dan segera cari bantuan medis jika muncul tanda bahaya.'),
(9, 3, 1, 'Gunakan Pelindung', 'Cuci tangan dan gunakan sarung tangan jika tersedia sebelum menangani luka.'),
(10, 3, 2, 'Tekan Bagian Luka', 'Tekan luka menggunakan kasa atau kain bersih untuk membantu menghentikan pendarahan.'),
(11, 3, 3, 'Bersihkan Luka', 'Setelah pendarahan terkendali, bersihkan luka ringan menggunakan air bersih.'),
(12, 3, 4, 'Tutup Luka', 'Tutup luka menggunakan kasa atau perban steril. Cari bantuan medis jika pendarahan berat atau tidak berhenti.'),
(13, 4, 1, 'Kenali Gejala', 'Waspadai sesak napas, pembengkakan lidah atau tenggorokan, dan penurunan kesadaran.'),
(14, 4, 2, 'Hubungi Bantuan', 'Segera hubungi layanan darurat atau petugas medis.'),
(15, 4, 3, 'Gunakan Epinefrin', 'Bantu korban menggunakan autoinjektor epinefrin miliknya jika tersedia dan ikuti petunjuk penggunaannya.'),
(16, 4, 4, 'Pantau Korban', 'Pantau pernapasan dan kesadaran korban sampai bantuan medis tiba.'),
(17, 5, 1, 'Periksa Respons', 'Pastikan lingkungan aman, kemudian periksa respons korban.'),
(18, 5, 2, 'Hubungi Layanan Darurat', 'Jika korban tidak merespons dan tidak bernapas normal, segera minta bantuan darurat.'),
(19, 5, 3, 'Siapkan AED', 'Minta orang lain mengambil AED (alat kejut jantung otomatis) jika tersedia.'),
(20, 5, 4, 'Lakukan CPR', 'Mulai CPR sesuai pelatihan yang dimiliki dan ikuti instruksi petugas darurat.');

-- --------------------------------------------------------

--
-- Table structure for table `panduan_p3k`
--

CREATE TABLE `panduan_p3k` (
  `id_panduan` int NOT NULL,
  `id_kategori` int NOT NULL,
  `judul_panduan` varchar(150) NOT NULL,
  `deskripsi` text,
  `tingkat_kondisi` varchar(30) DEFAULT NULL,
  `status_aktif` tinyint(1) DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `panduan_p3k`
--

INSERT INTO `panduan_p3k` (`id_panduan`, `id_kategori`, `judul_panduan`, `deskripsi`, `tingkat_kondisi`, `status_aktif`) VALUES
(1, 4, 'Penanganan Orang Pingsan', 'Panduan memberikan pertolongan pertama kepada seseorang yang kehilangan kesadaran.', 'Sedang', 1),
(2, 4, 'Penanganan Demam Tinggi', 'Panduan awal membantu seseorang yang mengalami demam tinggi.', 'Sedang', 1),
(3, 5, 'Luka dan Pendarahan', 'Panduan memberikan pertolongan pertama pada luka dan pendarahan.', 'Sedang', 1),
(4, 6, 'Reaksi Alergi Berat', 'Panduan mengenali dan menangani reaksi alergi berat.', 'Darurat', 1),
(5, 6, 'Henti Napas dan Jantung', 'Panduan pertolongan pertama ketika seseorang tidak merespons dan tidak bernapas normal.', 'Darurat', 1);

-- --------------------------------------------------------

--
-- Table structure for table `pendaftaran_donor`
--

CREATE TABLE `pendaftaran_donor` (
  `id_pendaftaran` int NOT NULL,
  `id_pendonor` int NOT NULL,
  `id_kegiatan` int NOT NULL,
  `konfirmasi_kesehatan` tinyint(1) NOT NULL DEFAULT '0',
  `status_pendaftaran` enum('Terdaftar','Dibatalkan') NOT NULL DEFAULT 'Terdaftar',
  `tanggal_daftar` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `pendaftaran_donor`
--

INSERT INTO `pendaftaran_donor` (`id_pendaftaran`, `id_pendonor`, `id_kegiatan`, `konfirmasi_kesehatan`, `status_pendaftaran`, `tanggal_daftar`) VALUES
(1, 6, 1, 1, 'Terdaftar', '2026-12-19 12:41:42');

-- --------------------------------------------------------

--
-- Table structure for table `pendonor`
--

CREATE TABLE `pendonor` (
  `id_pendonor` int NOT NULL,
  `user_id` int NOT NULL,
  `nama_lengkap` varchar(100) NOT NULL,
  `nim_id_civitas` varchar(30) NOT NULL,
  `no_telepon` varchar(20) NOT NULL,
  `fakultas_unit` varchar(100) NOT NULL,
  `golongan_darah` enum('A','B','AB','O','Belum Tahu') NOT NULL DEFAULT 'Belum Tahu',
  `bersedia_donor` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `update_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `pendonor`
--

INSERT INTO `pendonor` (`id_pendonor`, `user_id`, `nama_lengkap`, `nim_id_civitas`, `no_telepon`, `fakultas_unit`, `golongan_darah`, `bersedia_donor`, `created_at`, `update_at`) VALUES
(3, 3, 'DINDA PUTRI NIRMALA', '202551056', '08895416694', 'Fakultas Teknik', 'Belum Tahu', 1, '2026-11-26 06:03:26', '2026-11-26 06:03:26'),
(4, 4, 'BRIANNA ARABELLA', '203051001', '089765432', 'Fakultas Teknik', 'A', 0, '2026-11-26 06:06:22', '2026-11-26 06:06:22'),
(6, 5, 'Dinda', '202551208', '08895416694', 'Teknik', 'Belum Tahu', 1, '2026-12-16 02:22:35', '2026-12-17 15:31:04');

-- --------------------------------------------------------

--
-- Table structure for table `riwayat_donor`
--

CREATE TABLE `riwayat_donor` (
  `id_riwayat` int NOT NULL,
  `id_pendonor` int NOT NULL,
  `id_kegiatan` int DEFAULT NULL,
  `id_pendaftaran` int DEFAULT NULL,
  `tanggal_donor` date NOT NULL,
  `lokasi_donor` varchar(200) NOT NULL,
  `status_verifikasi` enum('Menunggu','Terverifikasi','Ditolak') NOT NULL DEFAULT 'Menunggu',
  `catatan` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `tips_p3k`
--

CREATE TABLE `tips_p3k` (
  `id_tips` int NOT NULL,
  `id_panduan` int DEFAULT NULL,
  `judul_tips` varchar(150) NOT NULL,
  `isi_tips` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `tips_p3k`
--

INSERT INTO `tips_p3k` (`id_tips`, `id_panduan`, `judul_tips`, `isi_tips`) VALUES
(1, NULL, 'Tetap Tenang', 'Jangan panik ketika menghadapi keadaan darurat agar dapat memberikan pertolongan dengan tepat.'),
(2, NULL, 'Pastikan Keamanan', 'Pastikan lokasi kejadian aman sebelum mendekati atau membantu korban.'),
(3, NULL, 'Gunakan Peralatan Bersih', 'Gunakan kasa, perban, dan perlengkapan P3K yang bersih untuk mengurangi risiko infeksi.'),
(4, NULL, 'Jangan Memaksakan Pertolongan', 'Jangan memindahkan korban yang dicurigai mengalami cedera serius kecuali lokasi membahayakan.'),
(5, NULL, 'Hubungi Petugas Medis', 'Segera hubungi petugas medis jika kondisi korban serius atau membutuhkan penanganan lebih lanjut.');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id_user` int NOT NULL,
  `email_kampus` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id_user`, `email_kampus`, `password`, `created_at`) VALUES
(3, '202551056@std.umk.ac.id', '$2a$10$HZbgypi1Qup.nLwfTKFNMOLHQZXoJA.60NKgivBiI/VhCBijpse5m', '2026-11-26 06:02:44'),
(4, '203051001@std.umk.ac.id', '$2a$10$Dyaiw2MKDQ7pwVLrDgK6s.TVfNVOdVZAXj8E5BBAcxyuP2TX.b2OK', '2026-11-26 06:05:34'),
(5, 'dindaputri@gmail.com', '$2a$10$13H3tBXKEKxN49Ez9AsZouhz5bxfrbts3vl5j5achOjsLSqQTAalq', '2026-12-16 02:21:54');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `kategori_p3k`
--
ALTER TABLE `kategori_p3k`
  ADD PRIMARY KEY (`id_kategori`),
  ADD UNIQUE KEY `nama_kategori` (`nama_kategori`);

--
-- Indexes for table `kegiatan_donor`
--
ALTER TABLE `kegiatan_donor`
  ADD PRIMARY KEY (`id_kegiatan`);

--
-- Indexes for table `kontak_darurat`
--
ALTER TABLE `kontak_darurat`
  ADD PRIMARY KEY (`id_kontak`);

--
-- Indexes for table `langkah_p3k`
--
ALTER TABLE `langkah_p3k`
  ADD PRIMARY KEY (`id_langkah`),
  ADD KEY `id_panduan` (`id_panduan`);

--
-- Indexes for table `panduan_p3k`
--
ALTER TABLE `panduan_p3k`
  ADD PRIMARY KEY (`id_panduan`),
  ADD KEY `id_kategori` (`id_kategori`);

--
-- Indexes for table `pendaftaran_donor`
--
ALTER TABLE `pendaftaran_donor`
  ADD PRIMARY KEY (`id_pendaftaran`),
  ADD UNIQUE KEY `unik_pendaftaran` (`id_pendonor`,`id_kegiatan`),
  ADD KEY `fk_pendaftaran_kegiatan` (`id_kegiatan`);

--
-- Indexes for table `pendonor`
--
ALTER TABLE `pendonor`
  ADD PRIMARY KEY (`id_pendonor`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD UNIQUE KEY `nim_id_civitas` (`nim_id_civitas`);

--
-- Indexes for table `riwayat_donor`
--
ALTER TABLE `riwayat_donor`
  ADD PRIMARY KEY (`id_riwayat`),
  ADD UNIQUE KEY `unik_riwayat_pendaftaran` (`id_pendaftaran`),
  ADD KEY `fk_riwayat_pendonor` (`id_pendonor`),
  ADD KEY `fk_riwayat_kegiatan` (`id_kegiatan`);

--
-- Indexes for table `tips_p3k`
--
ALTER TABLE `tips_p3k`
  ADD PRIMARY KEY (`id_tips`),
  ADD KEY `id_panduan` (`id_panduan`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id_user`),
  ADD UNIQUE KEY `email_kampus` (`email_kampus`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `kategori_p3k`
--
ALTER TABLE `kategori_p3k`
  MODIFY `id_kategori` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `kegiatan_donor`
--
ALTER TABLE `kegiatan_donor`
  MODIFY `id_kegiatan` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `kontak_darurat`
--
ALTER TABLE `kontak_darurat`
  MODIFY `id_kontak` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `langkah_p3k`
--
ALTER TABLE `langkah_p3k`
  MODIFY `id_langkah` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `panduan_p3k`
--
ALTER TABLE `panduan_p3k`
  MODIFY `id_panduan` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `pendaftaran_donor`
--
ALTER TABLE `pendaftaran_donor`
  MODIFY `id_pendaftaran` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `pendonor`
--
ALTER TABLE `pendonor`
  MODIFY `id_pendonor` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `riwayat_donor`
--
ALTER TABLE `riwayat_donor`
  MODIFY `id_riwayat` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `tips_p3k`
--
ALTER TABLE `tips_p3k`
  MODIFY `id_tips` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id_user` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `langkah_p3k`
--
ALTER TABLE `langkah_p3k`
  ADD CONSTRAINT `langkah_p3k_ibfk_1` FOREIGN KEY (`id_panduan`) REFERENCES `panduan_p3k` (`id_panduan`) ON DELETE CASCADE;

--
-- Constraints for table `panduan_p3k`
--
ALTER TABLE `panduan_p3k`
  ADD CONSTRAINT `panduan_p3k_ibfk_1` FOREIGN KEY (`id_kategori`) REFERENCES `kategori_p3k` (`id_kategori`);

--
-- Constraints for table `pendaftaran_donor`
--
ALTER TABLE `pendaftaran_donor`
  ADD CONSTRAINT `fk_pendaftaran_kegiatan` FOREIGN KEY (`id_kegiatan`) REFERENCES `kegiatan_donor` (`id_kegiatan`),
  ADD CONSTRAINT `fk_pendaftaran_pendonor` FOREIGN KEY (`id_pendonor`) REFERENCES `pendonor` (`id_pendonor`);

--
-- Constraints for table `pendonor`
--
ALTER TABLE `pendonor`
  ADD CONSTRAINT `pendonor_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id_user`) ON DELETE CASCADE;

--
-- Constraints for table `riwayat_donor`
--
ALTER TABLE `riwayat_donor`
  ADD CONSTRAINT `fk_riwayat_kegiatan` FOREIGN KEY (`id_kegiatan`) REFERENCES `kegiatan_donor` (`id_kegiatan`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_riwayat_pendaftaran` FOREIGN KEY (`id_pendaftaran`) REFERENCES `pendaftaran_donor` (`id_pendaftaran`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_riwayat_pendonor` FOREIGN KEY (`id_pendonor`) REFERENCES `pendonor` (`id_pendonor`);

--
-- Constraints for table `tips_p3k`
--
ALTER TABLE `tips_p3k`
  ADD CONSTRAINT `tips_p3k_ibfk_1` FOREIGN KEY (`id_panduan`) REFERENCES `panduan_p3k` (`id_panduan`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
