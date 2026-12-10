// Data awal Master Data Pegawai & Dokumen Kepegawaian (Submenu Inactive)
// Sesuai persis dengan Figma: Update Master Data Pegawai & Dokumen Kepegawaian (08/12/2026)

window.INITIAL_DATA = {
  lastGlobalSync: '11/30/2026, 11:00:00 PM',
  syncHistory: [
    { time: '30 Nov 2026, 23:00', desc: 'Sinkronisasi otomatis SIMPEG (20 pegawai diproses)' },
    { time: '28 Nov 2026, 09:15', desc: 'Sinkronisasi manual oleh pengelola.internal' },
    { time: '25 Nov 2026, 14:40', desc: 'Sinkronisasi otomatis SIMPEG (20 pegawai diproses)' }
  ],
  keteranganOptions: [
    'Mutasi Keluar Eselon I',
    'Pensiun Batas Usia',
    'Pensiun Janda/Duda/Anak',
    'Pemberhentian Dengan Hormat',
    'Meninggal Dunia',
    'Tugas Belajar'
  ],
  employees: [
    {
      id: 'emp-1',
      nama: 'HASTIATIN INDAH YANI',
      nip: '198304262023219027',
      jenisKelamin: 'Perempuan',
      pangkat: 'N/A',
      jabatan: 'PENGAWAS PERIKANAN AHLI PERTAMA',
      unitKerja: 'Pangkalan PSDKP Kelas I',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Tanpa Keterangan',
      perubahanType: 'tanpa',
      noSk: '',
      status: 'Aktif',
      riwayat: [
        { time: '28 Nov 2026, 09:15', title: 'Tanpa Keterangan', noSk: '', statusLabel: 'Aktif' }
      ]
    },
    {
      id: 'emp-2',
      nama: 'RAHMAN HAKIM PURNAMA',
      nip: '198908162008011029',
      jenisKelamin: 'Laki-laki',
      pangkat: 'Pembina',
      jabatan: 'PENGAWAS PERIKANAN AHLI MADYA',
      unitKerja: 'Pangkalan PSDKP Kelas I',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Pangkat & Golongan',
      perubahanType: 'pangkat',
      noSk: '',
      status: 'Aktif',
      riwayat: [
        { time: '28 Nov 2026, 09:15', title: 'Pangkat & Golongan', noSk: '', statusLabel: '' },
        { time: '15 Okt 2026, 14:20', title: 'Unit Kerja', noSk: '', statusLabel: '' },
        { time: '01 Sep 2026, 10:00', title: 'Data Awal Disinkronkan', noSk: '', statusLabel: '' }
      ]
    },
    {
      id: 'emp-3',
      nama: 'BUDI SANTOSO',
      nip: '198605122011011008',
      jenisKelamin: 'Laki-laki',
      pangkat: 'Penata',
      jabatan: 'PENGAWAS PERIKANAN MUDA',
      unitKerja: 'Pangkalan PSDKP Kelas II',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Jabatan',
      perubahanType: 'jabatan',
      noSk: '',
      status: 'Aktif'
    },
    {
      id: 'emp-4',
      nama: 'DEWI KARTIKA SARI',
      nip: '199103242015032004',
      jenisKelamin: 'Perempuan',
      pangkat: 'Penata Muda Tingkat I',
      jabatan: 'PENGAWAS PERIKANAN PERTAMA',
      unitKerja: 'Stasiun PSDKP Cilacap',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Unit Kerja',
      perubahanType: 'unit',
      noSk: '',
      status: 'Aktif'
    },
    {
      id: 'emp-5',
      nama: 'RADIUS DWI SUSENO',
      nip: '197907152025212033',
      jenisKelamin: 'Laki-laki',
      pangkat: 'Penata Muda Tingkat I',
      jabatan: 'ASISTEN PENGAWAS PERIKANAN MAHIR',
      unitKerja: 'Pangkalan PSDKP Kelas II',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Pensiun Batas Usia',
      perubahanType: 'pensiun',
      noSk: '',
      status: 'Inactive',
      riwayat: [
        { time: '28 Nov 2026, 09:15', title: 'Pensiun Batas Usia', noSk: '', statusLabel: 'Inactive' }
      ]
    },
    {
      id: 'emp-6',
      nama: 'SITI NURHALIZA PUTRI',
      nip: '198811032014022001',
      jenisKelamin: 'Perempuan',
      pangkat: 'Penata',
      jabatan: 'PENGAWAS PERIKANAN AHLI MUDA',
      unitKerja: 'Stasiun PSDKP Belawan',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Tanpa Keterangan',
      perubahanType: 'tanpa',
      noSk: '',
      status: 'Aktif',
      riwayat: [
        { time: '28 Nov 2026, 09:15', title: 'Tanpa Keterangan', noSk: '', statusLabel: 'Aktif' }
      ]
    },
    {
      id: 'emp-7',
      nama: 'AGUS DARMAWAN',
      nip: '196812011994031005',
      jenisKelamin: 'Laki-laki',
      pangkat: 'Pembina Tingkat I',
      jabatan: 'PENGAWAS PERIKANAN AHLI MADYA',
      unitKerja: 'Pangkalan PSDKP Bitung',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Pensiun Batas Usia',
      perubahanType: 'pensiun',
      noSk: '',
      status: 'Inactive',
      riwayat: [
        { time: '28 Nov 2026, 09:15', title: 'Pensiun Batas Usia', noSk: '', statusLabel: 'Inactive' }
      ]
    },
    {
      id: 'emp-8',
      nama: 'SUTRISNO WIBOWO',
      nip: '196811201993031002',
      jenisKelamin: 'Laki-laki',
      pangkat: 'Pembina',
      jabatan: 'PENGAWAS PERIKANAN AHLI MADYA',
      unitKerja: 'Pangkalan PSDKP Benoa',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Pensiun Batas Usia',
      perubahanType: 'pensiun',
      noSk: '',
      status: 'Inactive',
      riwayat: [
        { time: '28 Nov 2026, 09:15', title: 'Pensiun Batas Usia', noSk: '', statusLabel: 'Inactive' }
      ]
    },
    {
      id: 'emp-9',
      nama: 'BAMBANG SUTRISNO',
      nip: '197205141998031004',
      jenisKelamin: 'Laki-laki',
      pangkat: 'Penata Tingkat I',
      jabatan: 'ASISTEN PENGAWAS PERIKANAN PENYELIA',
      unitKerja: 'Stasiun PSDKP Pontianak',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Pensiun Batas Usia',
      perubahanType: 'pensiun',
      noSk: '',
      status: 'Inactive',
      riwayat: [
        { time: '28 Nov 2026, 09:15', title: 'Pensiun Batas Usia', noSk: '', statusLabel: 'Inactive' }
      ]
    },
    {
      id: 'emp-10',
      nama: 'HENDRA WIJAYA',
      nip: '198502192010121003',
      jenisKelamin: 'Laki-laki',
      pangkat: 'Penata',
      jabatan: 'PENGAWAS PERIKANAN AHLI MUDA',
      unitKerja: 'Pangkalan PSDKP Jakarta',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Jabatan',
      perubahanType: 'jabatan',
      noSk: '',
      status: 'Aktif'
    },
    {
      id: 'emp-11',
      nama: 'RINA KUSUMAWATI',
      nip: '199007142015032007',
      jenisKelamin: 'Perempuan',
      pangkat: 'Penata Muda Tingkat I',
      jabatan: 'ANALIS KEPEGAWAIAN AHLI PERTAMA',
      unitKerja: 'Sekretariat Ditjen PSDKP',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Pangkat & Golongan',
      perubahanType: 'pangkat',
      noSk: '',
      status: 'Aktif',
      riwayat: [
        { time: '28 Nov 2026, 09:15', title: 'Pangkat & Golongan', noSk: '', statusLabel: '' },
        { time: '15 Okt 2026, 14:20', title: 'Unit Kerja', noSk: '', statusLabel: '' },
        { time: '01 Sep 2026, 10:00', title: 'Data Awal Disinkronkan', noSk: '', statusLabel: '' }
      ]
    },
    {
      id: 'emp-12',
      nama: 'FAJAR NUGROHO',
      nip: '198709222012121002',
      jenisKelamin: 'Laki-laki',
      pangkat: 'Penata',
      jabatan: 'PENGAWAS PERIKANAN AHLI MUDA',
      unitKerja: 'Stasiun PSDKP Ambon',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Unit Kerja',
      perubahanType: 'unit',
      noSk: '',
      status: 'Aktif'
    },
    {
      id: 'emp-13',
      nama: 'LESTARI HANDAYANI',
      nip: '199204112018012005',
      jenisKelamin: 'Perempuan',
      pangkat: 'Penata Muda',
      jabatan: 'PENGAWAS PERIKANAN AHLI PERTAMA',
      unitKerja: 'Stasiun PSDKP Kupang',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Tanpa Keterangan',
      perubahanType: 'tanpa',
      noSk: '',
      status: 'Aktif',
      riwayat: [
        { time: '28 Nov 2026, 09:15', title: 'Tanpa Keterangan', noSk: '', statusLabel: 'Aktif' }
      ]
    },
    {
      id: 'emp-14',
      nama: 'DEDI KURNIAWAN',
      nip: '198406052009121004',
      jenisKelamin: 'Laki-laki',
      pangkat: 'Penata Tingkat I',
      jabatan: 'NAKHODA KAPAL PENGAWAS',
      unitKerja: 'Pangkalan PSDKP Batam',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Jabatan',
      perubahanType: 'jabatan',
      noSk: '',
      status: 'Aktif'
    },
    {
      id: 'emp-15',
      nama: 'YULIANA PRATIWI',
      nip: '199312182019022003',
      jenisKelamin: 'Perempuan',
      pangkat: 'Penata Muda',
      jabatan: 'PENGAWAS PERIKANAN AHLI PERTAMA',
      unitKerja: 'Stasiun PSDKP Tarakan',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Unit Kerja',
      perubahanType: 'unit',
      noSk: '',
      status: 'Aktif'
    },
    {
      id: 'emp-16',
      nama: 'ARIF BUDIMAN',
      nip: '198201302008011006',
      jenisKelamin: 'Laki-laki',
      pangkat: 'Pembina',
      jabatan: 'PENGAWAS PERIKANAN AHLI MADYA',
      unitKerja: 'Direktorat Pengawasan Sumber Daya Perikanan',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Pangkat & Golongan',
      perubahanType: 'pangkat',
      noSk: '',
      status: 'Aktif',
      riwayat: [
        { time: '28 Nov 2026, 09:15', title: 'Pangkat & Golongan', noSk: '', statusLabel: '' },
        { time: '15 Okt 2026, 14:20', title: 'Unit Kerja', noSk: '', statusLabel: '' },
        { time: '01 Sep 2026, 10:00', title: 'Data Awal Disinkronkan', noSk: '', statusLabel: '' }
      ]
    },
    {
      id: 'emp-17',
      nama: 'NURUL HIDAYAH',
      nip: '199408252020122011',
      jenisKelamin: 'Perempuan',
      pangkat: 'Penata Muda',
      jabatan: 'PRANATA KOMPUTER AHLI PERTAMA',
      unitKerja: 'Sekretariat Ditjen PSDKP',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Jabatan',
      perubahanType: 'jabatan',
      noSk: '',
      status: 'Aktif'
    },
    {
      id: 'emp-18',
      nama: 'EKO PRASETYO',
      nip: '198103152006041009',
      jenisKelamin: 'Laki-laki',
      pangkat: 'Penata Tingkat I',
      jabatan: 'ASISTEN PENGAWAS PERIKANAN PENYELIA',
      unitKerja: 'Pangkalan PSDKP Lampulo',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Unit Kerja',
      perubahanType: 'unit',
      noSk: '',
      status: 'Aktif'
    },
    {
      id: 'emp-19',
      nama: 'MAYA SARI DEWI',
      nip: '198910092014022004',
      jenisKelamin: 'Perempuan',
      pangkat: 'Penata',
      jabatan: 'PENGAWAS PERIKANAN AHLI MUDA',
      unitKerja: 'Stasiun PSDKP Biak',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Pangkat & Golongan',
      perubahanType: 'pangkat',
      noSk: '',
      status: 'Aktif',
      riwayat: [
        { time: '28 Nov 2026, 09:15', title: 'Pangkat & Golongan', noSk: '', statusLabel: '' },
        { time: '15 Okt 2026, 14:20', title: 'Unit Kerja', noSk: '', statusLabel: '' },
        { time: '01 Sep 2026, 10:00', title: 'Data Awal Disinkronkan', noSk: '', statusLabel: '' }
      ]
    },
    {
      id: 'emp-20',
      nama: 'IRFAN HAKIM',
      nip: '198705172011011007',
      jenisKelamin: 'Laki-laki',
      pangkat: 'Penata',
      jabatan: 'PENGAWAS PERIKANAN AHLI MUDA',
      unitKerja: 'Pangkalan PSDKP Tual',
      lastUpdate: '28 Nov 2026, 09:15',
      perubahan: 'Jabatan',
      perubahanType: 'jabatan',
      noSk: '',
      status: 'Aktif'
    }
  ],
  inactiveDocs: [
    {
      id: 'doc-1',
      noNotaDinas: 'ND.841/DJPSDKP.1/KP.440/XI/2026',
      perihalShort: 'Nota Dinas Usulan Mutasi Keluar Eselon I KKP',
      perihalFull: 'Nota Dinas Usulan Mutasi Keluar Antar Unit Eselon I Kementerian Kelautan dan Perikanan',
      tanggalSurat: '15-11-2026',
      tanggalLong: '15 November 2026',
      fileName: 'ND_841_DJPSDKP_KP440_XI_2026_Mutasi_Keluar_Eselon_I.pdf',
      keterangan: '',
      defaultKeterangan: 'Mutasi Keluar Eselon I',
      pegawaiIds: [],
      status: 'Belum Lengkap'
    },
    {
      id: 'doc-2',
      noNotaDinas: 'ND.882/DJPSDKP.1/KP.410/XI/2026',
      perihalShort: 'Nota Dinas Usulan Pemberhentian BUP PSDKP',
      perihalFull: 'Nota Dinas Usulan Pemberhentian Batas Usia Pensiun (BUP) Pegawai Ditjen PSDKP',
      tanggalSurat: '01-12-2026',
      tanggalLong: '01 Desember 2026',
      fileName: 'ND_882_DJPSDKP_KP410_XI_2026_Pemberhentian_BUP.pdf',
      keterangan: 'Pensiun Batas Usia',
      defaultKeterangan: 'Pensiun Batas Usia',
      pegawaiIds: ['emp-5', 'emp-7', 'emp-8'],
      status: 'Sudah Lengkap'
    },
    {
      id: 'doc-3',
      noNotaDinas: 'ND.794/DJPSDKP.1/KP.410/X/2026',
      perihalShort: 'Nota Dinas Usulan Pensiun Janda/Duda/Anak',
      perihalFull: 'Nota Dinas Usulan Pensiun Janda/Duda/Anak Pegawai Ditjen PSDKP',
      tanggalSurat: '01-11-2026',
      tanggalLong: '01 November 2026',
      fileName: 'ND_794_DJPSDKP_KP410_X_2026_Pensiun_Janda_Duda.pdf',
      keterangan: 'Pensiun Janda/Duda/Anak',
      defaultKeterangan: 'Pensiun Janda/Duda/Anak',
      pegawaiIds: ['emp-9'],
      status: 'Sudah Lengkap'
    },
    {
      id: 'doc-4',
      noNotaDinas: 'ND.612/DJPSDKP.1/KP.420/X/2026',
      perihalShort: 'Nota Dinas Usulan Pemberhentian Pegawai',
      perihalFull: 'Nota Dinas Usulan Pemberhentian Dengan Hormat Atas Permintaan Sendiri Pegawai PSDKP',
      tanggalSurat: '20-10-2026',
      tanggalLong: '20 Oktober 2026',
      fileName: 'ND_612_DJPSDKP_KP420_X_2026_Pemberhentian_Pegawai.pdf',
      keterangan: '',
      defaultKeterangan: 'Pemberhentian Dengan Hormat',
      pegawaiIds: [],
      status: 'Belum Lengkap'
    }
  ]
};
