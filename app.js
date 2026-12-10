(function () {
  'use strict';

  const clone = (obj) => JSON.parse(JSON.stringify(obj));

  const state = {
    view: 'pegawai', // 'pegawai' | 'inactive'
    employees: clone(window.INITIAL_DATA.employees),
    inactiveDocs: clone(window.INITIAL_DATA.inactiveDocs),
    lastGlobalSync: window.INITIAL_DATA.lastGlobalSync,
    syncHistory: clone(window.INITIAL_DATA.syncHistory),

    // Pegawai table state
    selectedEmpIds: new Set(),
    empSearch: '',
    empFilter: { perubahan: 'Semua', status: 'Semua' },
    empFilterDraft: { perubahan: 'Semua', status: 'Semua' },
    empPage: 1,
    empPageSize: 10,
    empCols: {
      jenisKelamin: true,
      pangkat: true,
      jabatan: true,
      unitKerja: true,
      statusSinkron: true,
      status: true
    },

    // Inactive docs table state
    docSearch: '',
    docFilterStatus: 'Semua',
    docFilterStatusDraft: 'Semua',
    docPage: 1,
    docPageSize: 10,
    docCols: {
      pegawai: true,
      keterangan: true,
      status: true
    },

    // Active modal contexts
    activeTambahEmpId: null,
    activeTambahDocId: null,
    activeLengkapiDocId: null,
    lengkapiSelectedEmpIds: [],
    manualSelectedEmpIds: [],
    manualFileName: ''
  };

  // ==================== HELPERS ====================
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  function getPerubahanClass(label) {
    if (label === 'Tanpa Keterangan') return 'tanpa';
    if (label === 'Pangkat & Golongan') return 'pangkat';
    if (label === 'Jabatan') return 'jabatan';
    if (label === 'Unit Kerja') return 'unit';
    if (label.toLowerCase().includes('pensiun')) return 'pensiun';
    return 'mutasi';
  }

  function formatNowShort() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${dd} ${months[d.getMonth()]} ${d.getFullYear()}, ${hh}:${mm}`;
  }

  function showToast(message) {
    const wrap = $('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span>✓</span><span>${esc(message)}</span>`;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  function closeAllDropdowns() {
    document.querySelectorAll('.dropdown-panel.open, .sync-log-dropdown.open').forEach((el) => el.classList.remove('open'));
    const syncBtn = $('sync-status-btn');
    if (syncBtn) syncBtn.classList.remove('open');
  }

  function openModal(id) {
    $(id).classList.add('open');
  }

  function closeModal(id) {
    $(id).classList.remove('open');
  }

  // ==================== NAVIGATION & BREADCRUMB ====================
  function renderBreadcrumb() {
    const bar = $('breadcrumb-bar');
    const homeSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`;
    if (state.view === 'pegawai') {
      bar.innerHTML = `
        ${homeSvg}
        <span>Dashboard</span>
        <span class="breadcrumb-sep">&gt;</span>
        <span>Master Data</span>
        <span class="breadcrumb-sep">&gt;</span>
        <span class="breadcrumb-current">Pegawai</span>
      `;
    } else {
      bar.innerHTML = `
        ${homeSvg}
        <span>Dashboard</span>
        <span class="breadcrumb-sep">&gt;</span>
        <span class="breadcrumb-link" id="bc-master-pegawai">Master Data</span>
        <span class="breadcrumb-sep">&gt;</span>
        <span>Dokumen Kepegawaian</span>
        <span class="breadcrumb-sep">&gt;</span>
        <span class="breadcrumb-current">Inactive</span>
      `;
      const bcLink = $('bc-master-pegawai');
      if (bcLink) bcLink.addEventListener('click', () => switchView('pegawai'));
    }
  }

  function switchView(view) {
    state.view = view;
    closeAllDropdowns();
    $('view-pegawai').style.display = view === 'pegawai' ? 'flex' : 'none';
    $('view-inactive').style.display = view === 'inactive' ? 'flex' : 'none';

    $('nav-pegawai').classList.toggle('active', view === 'pegawai');
    $('nav-inactive').classList.toggle('active', view === 'inactive');
    $('nav-dokumen-toggle').classList.toggle('parent-active', view === 'inactive');

    if (view === 'inactive') {
      $('nav-dokumen-toggle').classList.add('open');
      $('nav-dokumen-sub').classList.remove('collapsed');
    }

    renderBreadcrumb();
    if (view === 'pegawai') renderPegawaiTable();
    else renderDocTable();
  }

  // ==================== VIEW 1: MASTER DATA PEGAWAI ====================
  function getFilteredEmployees() {
    const q = state.empSearch.trim().toLowerCase();
    return state.employees.filter((e) => {
      if (q) {
        const hay = `${e.nama} ${e.nip} ${e.jabatan} ${e.unitKerja} ${e.pangkat} ${e.perubahan} ${e.noSk}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (state.empFilter.perubahan !== 'Semua' && e.perubahan !== state.empFilter.perubahan) return false;
      if (state.empFilter.status !== 'Semua' && e.status !== state.empFilter.status) return false;
      return true;
    });
  }

  function renderSyncBar() {
    $('sync-status-sub').textContent = `Last Update ${state.lastGlobalSync}`;
    $('sync-log-list').innerHTML = state.syncHistory
      .map(
        (h) => `
      <div class="sync-log-item">
        <strong>${esc(h.time)}</strong>
        <span>${esc(h.desc)}</span>
      </div>`
      )
      .join('');

    const count = state.selectedEmpIds.size;
    const syncBtn = $('btn-sync-action');
    syncBtn.textContent = count > 0 ? `Sinkron Terpilih (${count})` : 'Sinkron Semua Data';
  }

  function applyEmpColumnVisibility() {
    document.querySelectorAll('#view-pegawai [data-col]').forEach((el) => {
      const key = el.getAttribute('data-col');
      el.style.display = state.empCols[key] ? '' : 'none';
    });
  }

  function renderPegawaiTable() {
    renderSyncBar();
    const filtered = getFilteredEmployees();
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / state.empPageSize));
    if (state.empPage > totalPages) state.empPage = totalPages;

    const startIdx = (state.empPage - 1) * state.empPageSize;
    const pageRows = filtered.slice(startIdx, startIdx + state.empPageSize);
    const tbody = $('pegawai-tbody');

    if (pageRows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="9" class="empty-state">Tidak ada data pegawai yang sesuai filter / pencarian.</td></tr>`;
    } else {
      tbody.innerHTML = pageRows
        .map((e) => {
          const checked = state.selectedEmpIds.has(e.id);
          const canTambah = e.perubahan === 'Tanpa Keterangan';
          const changeCls = getPerubahanClass(e.perubahan);
          const statusCls = e.status === 'Inactive' ? 'inactive' : 'aktif';
          return `
          <tr class="${checked ? 'row-selected' : ''}">
            <td>
              <input type="checkbox" class="cb-input emp-row-cb" data-emp-id="${e.id}" ${checked ? 'checked' : ''} />
            </td>
            <td>
              <div class="emp-name">${esc(e.nama)}</div>
              <div class="emp-nip">${esc(e.nip)}</div>
            </td>
            <td data-col="jenisKelamin">${esc(e.jenisKelamin)}</td>
            <td data-col="pangkat">${esc(e.pangkat)}</td>
            <td data-col="jabatan"><div class="emp-jabatan">${esc(e.jabatan)}</div></td>
            <td data-col="unitKerja">${esc(e.unitKerja)}</td>
            <td data-col="statusSinkron">
              <div class="sync-cell">
                <div class="sync-meta">Last Update : ${esc(e.lastUpdate)}</div>
                <div class="sync-change-row">
                  <span class="sync-change-label">Perubahan :</span>
                  <span class="badge-change ${changeCls}">${esc(e.perubahan)}</span>
                </div>
                ${e.noSk ? `<div class="sync-sk-text">No. SK : ${esc(e.noSk)}</div>` : ''}
              </div>
            </td>
            <td data-col="status">
              <span class="badge-status ${statusCls}">${esc(e.status)}</span>
            </td>
            <td>
              <div class="emp-actions">
                <div class="riwayat-btn-wrap">
                  <button class="btn-riwayat-icon" data-riwayat-emp="${e.id}" title="Lihat Riwayat Perubahan">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>
                  </button>
                  <div class="riwayat-popover">
                    <div class="riwayat-pop-header">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 2 21 6 17 10"/><path d="M3 6h18"/><polyline points="7 22 3 18 7 14"/><path d="M21 18H3"/></svg>
                      <span>Riwayat Perubahan Pegawai</span>
                    </div>
                    ${getEmpRiwayat(e)
                      .slice(0, 3)
                      .map(
                        (rw, idx) => `
                      <div class="riwayat-pop-item">
                        <span class="riwayat-dot ${idx === 0 ? 'latest' : ''}"></span>
                        <div>
                          <div class="riwayat-pop-time">${esc(rw.time)}</div>
                          <div class="riwayat-pop-desc">${rw.title === 'Data Awal Disinkronkan' ? esc(rw.title) : 'Perubahan: ' + esc(rw.title)}</div>
                        </div>
                      </div>`
                      )
                      .join('')}
                  </div>
                </div>
                ${
                  canTambah
                    ? `<button class="btn-tambah-icon" data-tambah-emp="${e.id}" title="Tambah Data">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                      </button>`
                    : ''
                }
              </div>
            </td>
          </tr>`;
        })
        .join('');
    }

    // Update header select-all checkbox state
    const cbAll = $('cb-select-all');
    const pageIds = pageRows.map((r) => r.id);
    const checkedOnPage = pageIds.filter((id) => state.selectedEmpIds.has(id)).length;
    cbAll.checked = pageIds.length > 0 && checkedOnPage === pageIds.length;
    cbAll.indeterminate = checkedOnPage > 0 && checkedOnPage < pageIds.length;

    applyEmpColumnVisibility();
    renderPagination($('pegawai-pagination'), {
      total,
      page: state.empPage,
      pageSize: state.empPageSize,
      onPage: (p) => {
        state.empPage = p;
        renderPegawaiTable();
      },
      onPageSize: (sz) => {
        state.empPageSize = sz;
        state.empPage = 1;
        renderPegawaiTable();
      }
    });

    // Filter active indicator
    const hasFilter = state.empFilter.perubahan !== 'Semua' || state.empFilter.status !== 'Semua';
    $('pegawai-filter-dot').style.display = hasFilter ? 'block' : 'none';
    $('btn-pegawai-filter').classList.toggle('active', hasFilter);
  }

  // ==================== VIEW 2: DOKUMEN KEPEGAWAIAN > INACTIVE ====================
  function getFilteredDocs() {
    const q = state.docSearch.trim().toLowerCase();
    return state.inactiveDocs.filter((d) => {
      if (state.docFilterStatus !== 'Semua' && d.status !== state.docFilterStatus) return false;
      if (q) {
        const empNames = d.pegawaiIds
          .map((id) => {
            const emp = state.employees.find((e) => e.id === id);
            return emp ? `${emp.nama} ${emp.nip}` : '';
          })
          .join(' ');
        const hay = `${d.noNotaDinas} ${d.perihalShort} ${d.perihalFull} ${d.keterangan} ${empNames}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function applyDocColumnVisibility() {
    document.querySelectorAll('#view-inactive [data-dcol]').forEach((el) => {
      const key = el.getAttribute('data-dcol');
      el.style.display = state.docCols[key] ? '' : 'none';
    });
  }

  function renderDocTable() {
    const filtered = getFilteredDocs();
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / state.docPageSize));
    if (state.docPage > totalPages) state.docPage = totalPages;

    const startIdx = (state.docPage - 1) * state.docPageSize;
    const pageRows = filtered.slice(startIdx, startIdx + state.docPageSize);
    const tbody = $('doc-tbody');

    if (pageRows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="empty-state">Tidak ada dokumen inactive yang sesuai filter / pencarian.</td></tr>`;
    } else {
      tbody.innerHTML = pageRows
        .map((d) => {
          const emps = d.pegawaiIds.map((id) => state.employees.find((e) => e.id === id)).filter(Boolean);
          const isLengkap = d.status === 'Sudah Lengkap';

          let empHtml = `<span class="doc-emp-empty">Belum dilengkapi</span>`;
          if (emps.length > 0) {
            const first = emps[0];
            const extraCount = emps.length - 1;
            const hoverHtml =
              extraCount > 0
                ? `
                <div class="more-emp-wrap">
                  <span class="more-emp-pill">+${extraCount} Pegawai</span>
                  <div class="hover-emp-card">
                    <div class="hover-emp-header">
                      <strong>Daftar Pegawai</strong>
                      <span>${emps.length} Pegawai</span>
                    </div>
                    <div class="hover-emp-divider"></div>
                    ${emps
                      .map(
                        (em) => `
                      <div class="hover-emp-item">
                        <div class="hover-emp-item-name">${esc(em.nama)}</div>
                        <div class="hover-emp-item-nip">${esc(em.nip)}</div>
                      </div>`
                      )
                      .join('')}
                  </div>
                </div>`
                : '';

            empHtml = `
              <div class="doc-emp-row">
                <span class="emp-name">${esc(first.nama)}</span>
                ${hoverHtml}
              </div>
              <div class="emp-nip">${esc(first.nip)}</div>
            `;
          }

          const actionHtml = isLengkap
            ? `
              <div class="doc-actions">
                <button class="btn-doc-icon" data-preview-doc="${d.id}" title="Lihat Berkas">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/></svg>
                </button>
                <button class="btn-doc-icon" data-lengkapi-doc="${d.id}" title="Ubah Kelengkapan Dokumen">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
              </div>`
            : `
              <div class="doc-actions">
                <button class="btn-doc-icon" data-preview-doc="${d.id}" title="Lihat Berkas">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/></svg>
                </button>
                <button class="btn-doc-lengkapi" data-lengkapi-doc="${d.id}">Lengkapi</button>
              </div>`;

          return `
          <tr>
            <td>
              <div class="doc-detail-grid">
                <span class="doc-detail-label">No. Nota Dinas</span><span>:</span><span class="doc-detail-val">${esc(d.noNotaDinas)}</span>
                <span class="doc-detail-label">Perihal</span><span>:</span><span class="doc-detail-val">${esc(d.perihalShort)}</span>
                <span class="doc-detail-label">Tanggal Surat</span><span>:</span><span class="doc-detail-val">${esc(d.tanggalSurat)}</span>
              </div>
            </td>
            <td data-dcol="pegawai">${empHtml}</td>
            <td data-dcol="keterangan">${d.keterangan ? esc(d.keterangan) : '-'}</td>
            <td data-dcol="status">
              <span class="badge-doc-status ${isLengkap ? 'lengkap' : 'belum'}">${esc(d.status)}</span>
            </td>
            <td>${actionHtml}</td>
          </tr>`;
        })
        .join('');
    }

    applyDocColumnVisibility();
    renderPagination($('doc-pagination'), {
      total,
      page: state.docPage,
      pageSize: state.docPageSize,
      onPage: (p) => {
        state.docPage = p;
        renderDocTable();
      },
      onPageSize: (sz) => {
        state.docPageSize = sz;
        state.docPage = 1;
        renderDocTable();
      }
    });

    const hasFilter = state.docFilterStatus !== 'Semua';
    $('doc-filter-dot').style.display = hasFilter ? 'block' : 'none';
    $('btn-doc-filter').classList.toggle('active', hasFilter);
  }

  // ==================== SHARED PAGINATION ====================
  function renderPagination(container, { total, page, pageSize, onPage, onPageSize }) {
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
    const to = Math.min(total, page * pageSize);

    let pagesHtml = '';
    for (let i = 1; i <= totalPages; i++) {
      pagesHtml += `<button class="page-btn ${i === page ? 'active' : ''}" data-pg="${i}">${i}</button>`;
    }

    container.innerHTML = `
      <div class="pagination-left">
        <span>Baris</span>
        <select class="page-size-select">
          <option value="5" ${pageSize === 5 ? 'selected' : ''}>5</option>
          <option value="10" ${pageSize === 10 ? 'selected' : ''}>10</option>
          <option value="20" ${pageSize === 20 ? 'selected' : ''}>20</option>
        </select>
        <span>${from}–${to} dari ${total}</span>
      </div>
      <div class="pagination-controls">
        <button class="page-btn" data-pg="prev" ${page <= 1 ? 'disabled' : ''}>&lt;</button>
        ${pagesHtml}
        <button class="page-btn" data-pg="next" ${page >= totalPages ? 'disabled' : ''}>&gt;</button>
      </div>
    `;

    container.querySelector('.page-size-select').addEventListener('change', (e) => {
      onPageSize(Number(e.target.value));
    });
    container.querySelectorAll('.page-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pg = btn.getAttribute('data-pg');
        if (pg === 'prev' && page > 1) onPage(page - 1);
        else if (pg === 'next' && page < totalPages) onPage(page + 1);
        else if (pg !== 'prev' && pg !== 'next') onPage(Number(pg));
      });
    });
  }

  // ==================== MODAL 1: TAMBAH DATA PEGAWAI ====================
  function openTambahPegawaiModal(empId) {
    const emp = state.employees.find((e) => e.id === empId);
    if (!emp) return;

    // Cari dokumen inactive yang memuat pegawai ini; jika belum ada, fallback ke ND.841 sesuai skenario Figma
    let matchedDoc = state.inactiveDocs.find((d) => d.pegawaiIds.includes(emp.id));
    if (!matchedDoc) {
      matchedDoc = state.inactiveDocs[0];
    }

    state.activeTambahEmpId = emp.id;
    state.activeTambahDocId = matchedDoc.id;

    $('tp-nama').value = emp.nama;
    $('tp-nip').value = emp.nip;
    $('tp-jabatan').value = emp.jabatan;
    $('tp-unit').value = emp.unitKerja;

    $('tp-keterangan').value = matchedDoc.keterangan || matchedDoc.defaultKeterangan || 'Mutasi Keluar Eselon I';
    $('tp-status').value = 'Inactive';
    $('tp-no-nd').textContent = matchedDoc.noNotaDinas;
    $('tp-tgl-nd').textContent = matchedDoc.tanggalLong;
    $('tp-perihal').textContent = matchedDoc.perihalFull;

    $('tp-no-sk').value = emp.id === 'emp-1' ? 'SK.104/MEN-KP/KP.440/XII/2026' : '';
    openModal('modal-tambah-pegawai');
    setTimeout(() => $('tp-no-sk').focus(), 60);
  }

  function handleSaveTambahPegawai() {
    const noSk = $('tp-no-sk').value.trim();
    if (!noSk) {
      $('tp-no-sk').focus();
      showToast('Nomor SK wajib diisi terlebih dahulu');
      return;
    }

    const emp = state.employees.find((e) => e.id === state.activeTambahEmpId);
    const doc = state.inactiveDocs.find((d) => d.id === state.activeTambahDocId);
    if (!emp) return;

    const ket = $('tp-keterangan').value;
    if (!Array.isArray(emp.riwayat)) {
      emp.riwayat = [...getEmpRiwayat(emp)];
    }

    emp.perubahan = ket;
    emp.perubahanType = getPerubahanClass(ket);
    emp.noSk = noSk;
    emp.status = 'Inactive';
    emp.lastUpdate = '07 Des 2026, 09:20';

    emp.riwayat.unshift({
      time: emp.lastUpdate,
      title: ket,
      noSk: noSk,
      statusLabel: 'Inactive'
    });

    // Sinkronkan juga ke Dokumen Inactive jika pegawai belum tercatat di dokumen tersebut
    if (doc && !doc.pegawaiIds.includes(emp.id)) {
      doc.pegawaiIds.push(emp.id);
      if (!doc.keterangan) doc.keterangan = ket;
      doc.status = 'Sudah Lengkap';
    }

    closeModal('modal-tambah-pegawai');
    renderPegawaiTable();
    showToast(`Data ${emp.nama} berhasil disinkronkan & disimpan (Inactive)`);
  }

  // ==================== MODAL 2: LENGKAPI DOKUMEN KEPEGAWAIAN ====================
  function openLengkapiDocModal(docId) {
    const doc = state.inactiveDocs.find((d) => d.id === docId);
    if (!doc) return;

    state.activeLengkapiDocId = doc.id;
    state.lengkapiSelectedEmpIds = [...doc.pegawaiIds];

    $('ld-header-line').textContent = `Nomor Nota Dinas : ${doc.noNotaDinas}   •   Tanggal : ${doc.tanggalLong}`;
    $('ld-perihal-line').textContent = `Perihal : ${doc.perihalFull}`;

    const select = $('ld-keterangan');
    select.innerHTML = window.INITIAL_DATA.keteranganOptions
      .map((opt) => `<option value="${esc(opt)}">${esc(opt)}</option>`)
      .join('');
    select.value = doc.keterangan || doc.defaultKeterangan || window.INITIAL_DATA.keteranganOptions[0];

    $('ld-pegawai-search').value = '';
    $('ld-pegawai-dropdown').classList.remove('open');

    renderLengkapiSelectedList();
    openModal('modal-lengkapi-doc');
  }

  function renderLengkapiSelectedList() {
    const count = state.lengkapiSelectedEmpIds.length;
    $('ld-pegawai-label').innerHTML =
      count > 0
        ? `Pegawai Terpilih (${count} Pegawai) <span class="req">*</span>`
        : `Pilih Pegawai <span class="req">*</span>`;

    const listEl = $('ld-selected-list');
    listEl.innerHTML = state.lengkapiSelectedEmpIds
      .map((id) => {
        const emp = state.employees.find((e) => e.id === id);
        if (!emp) return '';
        return `
        <div class="selected-emp-chip">
          <span>${esc(emp.nama)}  •  ${esc(emp.nip)}  (${esc(emp.unitKerja)})</span>
          <button type="button" class="chip-remove" data-remove-emp="${emp.id}" title="Hapus">✕</button>
        </div>`;
      })
      .join('');

    $('btn-ld-simpan').disabled = count === 0;
  }

  function renderLengkapiDropdown() {
    const q = $('ld-pegawai-search').value.trim().toLowerCase();
    const dd = $('ld-pegawai-dropdown');
    const matches = state.employees.filter((e) => {
      if (!q) return true;
      return `${e.nama} ${e.nip} ${e.unitKerja}`.toLowerCase().includes(q);
    });

    if (matches.length === 0) {
      dd.innerHTML = `<div class="multi-option" style="color:#94a3b8;cursor:default;">Pegawai tidak ditemukan</div>`;
    } else {
      dd.innerHTML = matches
        .slice(0, 12)
        .map((e) => {
          const picked = state.lengkapiSelectedEmpIds.includes(e.id);
          return `
          <div class="multi-option ${picked ? 'picked' : ''}" data-pick-emp="${e.id}">
            <span>${esc(e.nama)} • ${esc(e.nip)} (${esc(e.unitKerja)})</span>
            <span>${picked ? '✓ Dipilih' : '+ Pilih'}</span>
          </div>`;
        })
        .join('');
    }
    dd.classList.add('open');
  }

  function handleSaveLengkapiDoc() {
    const doc = state.inactiveDocs.find((d) => d.id === state.activeLengkapiDocId);
    if (!doc || state.lengkapiSelectedEmpIds.length === 0) return;

    doc.keterangan = $('ld-keterangan').value;
    doc.pegawaiIds = [...state.lengkapiSelectedEmpIds];
    doc.status = 'Sudah Lengkap';

    closeModal('modal-lengkapi-doc');
    renderDocTable();
    showToast(`Dokumen ${doc.noNotaDinas} berhasil dilengkapi (${doc.pegawaiIds.length} Pegawai)`);
  }

  // ==================== MODAL 4: RIWAYAT PERUBAHAN PEGAWAI ====================
  function getEmpRiwayat(emp) {
    if (Array.isArray(emp.riwayat) && emp.riwayat.length > 0) {
      return emp.riwayat;
    }
    return [
      {
        time: emp.lastUpdate,
        title: emp.perubahan,
        noSk: emp.noSk || '',
        statusLabel: emp.perubahan === 'Tanpa Keterangan' || emp.status === 'Inactive' ? emp.status : ''
      }
    ];
  }

  function openRiwayatPegawaiModal(empId) {
    const emp = state.employees.find((e) => e.id === empId);
    if (!emp) return;

    const list = getEmpRiwayat(emp);
    $('rw-nama').textContent = emp.nama;
    $('rw-nip').textContent = `NIP ${emp.nip}`;
    $('rw-list').innerHTML = list
      .map(
        (rw) => `
      <div class="riwayat-item-card">
        <div class="riwayat-item-time">${esc(rw.time)}</div>
        <div class="riwayat-item-title">${esc(rw.title)}</div>
        ${rw.noSk ? `<div class="riwayat-item-sk">No. SK: ${esc(rw.noSk)}</div>` : ''}
        ${rw.statusLabel ? `<div class="riwayat-item-status">Status kepegawaian: ${esc(rw.statusLabel)}</div>` : ''}
      </div>`
      )
      .join('');

    openModal('modal-riwayat-pegawai');
  }

  // ==================== MODAL 3: PREVIEW BERKAS ====================
  function openPreviewBerkas(docId) {
    const doc = state.inactiveDocs.find((d) => d.id === docId);
    if (!doc) return;

    $('pv-filename').textContent = doc.fileName;
    $('pv-no-nd').textContent = `Nomor Nota Dinas: ${doc.noNotaDinas}`;
    const sumberLabel = doc.isManual
      ? 'Input Manual (Dokumen Kepegawaian > Inactive)'
      : 'Menu Korespondensi (Dokumen Kepegawaian > Inactive)';
    $('pv-tgl-sumber').textContent = `Tanggal Nota Dinas: ${doc.tanggalLong}  •  Sumber: ${sumberLabel}`;
    $('pv-perihal').textContent = `${doc.perihalFull}.`;
    const pillEl = document.querySelector('#modal-preview-berkas .pill-crs');
    if (pillEl) {
      pillEl.textContent = doc.isManual ? 'Input Manual' : 'Tervalidasi CRS';
      pillEl.style.background = doc.isManual ? '#dbeafe' : '#dcfce7';
      pillEl.style.color = doc.isManual ? '#1d4ed8' : '#166534';
    }
    openModal('modal-preview-berkas');
  }

  // ==================== MODAL 5: TAMBAH DOKUMEN MANUAL (FIGMA 6016:953) ====================
  function openTambahDokManualModal() {
    state.manualSelectedEmpIds = [];
    state.manualFileName = '';
    $('md-no-nd').value = '';
    $('md-tgl-nd').value = '';
    $('md-perihal').value = '';
    $('md-pegawai-search').value = '';
    $('md-pegawai-dropdown').classList.remove('open');
    $('md-file-input').value = '';
    $('md-file-name').textContent = 'Belum ada berkas yang dipilih';

    const sel = $('md-keterangan');
    sel.innerHTML =
      `<option value="">Pilih keterangan</option>` +
      window.INITIAL_DATA.keteranganOptions
        .map((opt) => `<option value="${esc(opt)}">${esc(opt)}</option>`)
        .join('');
    sel.value = '';

    renderManualSelectedList();
    updateManualSubmitState();
    openModal('modal-tambah-dok-manual');
  }

  function renderManualSelectedList() {
    const count = state.manualSelectedEmpIds.length;
    $('md-pegawai-label').innerHTML =
      count > 0 ? `Pegawai (${count} Pegawai) <span class="req">*</span>` : `Pegawai <span class="req">*</span>`;

    $('md-selected-list').innerHTML = state.manualSelectedEmpIds
      .map((id) => {
        const emp = state.employees.find((e) => e.id === id);
        if (!emp) return '';
        return `
        <div class="selected-emp-chip">
          <span>${esc(emp.nama)}  •  ${esc(emp.nip)}  (${esc(emp.unitKerja)})</span>
          <button type="button" class="chip-remove" data-md-remove-emp="${emp.id}" title="Hapus">✕</button>
        </div>`;
      })
      .join('');
    updateManualSubmitState();
  }

  function renderManualPegawaiDropdown() {
    const q = $('md-pegawai-search').value.trim().toLowerCase();
    const dd = $('md-pegawai-dropdown');
    const matches = state.employees.filter((e) => {
      if (!q) return true;
      return `${e.nama} ${e.nip} ${e.unitKerja}`.toLowerCase().includes(q);
    });

    if (matches.length === 0) {
      dd.innerHTML = `<div class="multi-option" style="color:#94a3b8;cursor:default;">Pegawai tidak ditemukan</div>`;
    } else {
      dd.innerHTML = matches
        .slice(0, 12)
        .map((e) => {
          const picked = state.manualSelectedEmpIds.includes(e.id);
          return `
          <div class="multi-option ${picked ? 'picked' : ''}" data-md-pick-emp="${e.id}">
            <span>${esc(e.nama)} • ${esc(e.nip)}</span>
            <span>${picked ? '✓ Dipilih' : '+ Pilih'}</span>
          </div>`;
        })
        .join('');
    }
    dd.classList.add('open');
  }

  function updateManualSubmitState() {
    const ok =
      $('md-no-nd').value.trim() !== '' &&
      $('md-tgl-nd').value.trim() !== '' &&
      $('md-perihal').value.trim() !== '' &&
      $('md-keterangan').value.trim() !== '' &&
      state.manualSelectedEmpIds.length > 0 &&
      state.manualFileName !== '';
    $('btn-md-simpan').disabled = !ok;
  }

  function handleSaveTambahDokManual() {
    const noNd = $('md-no-nd').value.trim();
    const tglRaw = $('md-tgl-nd').value.trim();
    const perihal = $('md-perihal').value.trim();
    const ket = $('md-keterangan').value.trim();
    if (!noNd || !tglRaw || !perihal || !ket || state.manualSelectedEmpIds.length === 0 || !state.manualFileName) {
      return;
    }

    const parts = tglRaw.split('-');
    const monthsLong = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const tglSurat = parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : tglRaw;
    const tglLong = parts.length === 3 ? `${parseInt(parts[2], 10)} ${monthsLong[parseInt(parts[1], 10) - 1]} ${parts[0]}` : tglRaw;

    state.inactiveDocs.unshift({
      id: 'doc-manual-' + Date.now(),
      noNotaDinas: noNd,
      perihalShort: perihal,
      perihalFull: perihal,
      tanggalSurat: tglSurat,
      tanggalLong: tglLong,
      fileName: state.manualFileName,
      keterangan: ket,
      defaultKeterangan: ket,
      pegawaiIds: [...state.manualSelectedEmpIds],
      status: 'Sudah Lengkap',
      isManual: true
    });

    closeModal('modal-tambah-dok-manual');
    state.docPage = 1;
    renderDocTable();
    showToast(`Dokumen manual ${noNd} berhasil disimpan (${state.manualSelectedEmpIds.length} Pegawai)`);
  }

  // ==================== COLUMN CONFIG CHECKBOXES ====================
  function initColumnToggles() {
    const empColLabels = [
      ['jenisKelamin', 'Jenis Kelamin'],
      ['pangkat', 'Pangkat'],
      ['jabatan', 'Jabatan'],
      ['unitKerja', 'Unit Kerja'],
      ['statusSinkron', 'Status Sinkron'],
      ['status', 'Status Kepegawaian']
    ];
    $('pegawai-cols-list').innerHTML = empColLabels
      .map(
        ([k, lbl]) => `
      <label class="col-check-item">
        <input type="checkbox" class="cb-input" data-toggle-emp-col="${k}" checked />
        <span>${lbl}</span>
      </label>`
      )
      .join('');

    const docColLabels = [
      ['pegawai', 'Pegawai'],
      ['keterangan', 'Keterangan'],
      ['status', 'Status']
    ];
    $('doc-cols-list').innerHTML = docColLabels
      .map(
        ([k, lbl]) => `
      <label class="col-check-item">
        <input type="checkbox" class="cb-input" data-toggle-doc-col="${k}" checked />
        <span>${lbl}</span>
      </label>`
      )
      .join('');
  }

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    // Sidebar navigation
    $('nav-pegawai').addEventListener('click', () => switchView('pegawai'));
    $('nav-inactive').addEventListener('click', () => switchView('inactive'));
    $('nav-dokumen-toggle').addEventListener('click', () => {
      $('nav-dokumen-toggle').classList.toggle('open');
      $('nav-dokumen-sub').classList.toggle('collapsed');
    });
    document.querySelectorAll('[data-dummy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        showToast('Menu ini hanya ilustrasi navigasi pada mockup');
      });
    });

    // Reset Demo
    $('btn-reset-demo').addEventListener('click', () => {
      state.employees = clone(window.INITIAL_DATA.employees);
      state.inactiveDocs = clone(window.INITIAL_DATA.inactiveDocs);
      state.lastGlobalSync = window.INITIAL_DATA.lastGlobalSync;
      state.syncHistory = clone(window.INITIAL_DATA.syncHistory);
      state.selectedEmpIds.clear();
      state.empSearch = '';
      state.docSearch = '';
      $('pegawai-search').value = '';
      $('doc-search').value = '';
      state.empFilter = { perubahan: 'Semua', status: 'Semua' };
      state.empFilterDraft = { perubahan: 'Semua', status: 'Semua' };
      state.docFilterStatus = 'Semua';
      state.docFilterStatusDraft = 'Semua';
      state.empPage = 1;
      state.docPage = 1;
      syncFilterUI();
      if (state.view === 'pegawai') renderPegawaiTable();
      else renderDocTable();
      showToast('State mockup berhasil direset ke kondisi awal');
    });

    // Sync status dropdown
    $('sync-status-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      const dd = $('sync-log-dropdown');
      const isOpen = dd.classList.contains('open');
      closeAllDropdowns();
      if (!isOpen) {
        dd.classList.add('open');
        $('sync-status-btn').classList.add('open');
      }
    });

    // Sinkron Semua Data / Sinkron Terpilih (N)
    $('btn-sync-action').addEventListener('click', () => {
      const btn = $('btn-sync-action');
      const count = state.selectedEmpIds.size;
      const origText = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Menyinkronkan...';
      $('sync-status-title').textContent = 'Sedang Menyinkronkan...';

      setTimeout(() => {
        const nowStr = formatNowShort();
        const targets =
          count > 0
            ? state.employees.filter((e) => state.selectedEmpIds.has(e.id))
            : state.employees;
        targets.forEach((e) => {
          e.lastUpdate = nowStr;
        });

        state.lastGlobalSync = new Date().toLocaleString('en-US', {
          month: '2-digit',
          day: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });
        state.syncHistory.unshift({
          time: nowStr,
          desc:
            count > 0
              ? `Sinkronisasi terpilih (${count} pegawai) oleh pengelola.internal`
              : `Sinkronisasi semua data (${targets.length} pegawai) oleh pengelola.internal`
        });

        $('sync-status-title').textContent = 'Sinkronisasi Selesai';
        btn.disabled = false;
        btn.textContent = origText;
        state.selectedEmpIds.clear();
        renderPegawaiTable();
        showToast('Sinkronisasi data pegawai berhasil dijalankan');
      }, 450);
    });

    // Search inputs
    $('pegawai-search').addEventListener('input', (e) => {
      state.empSearch = e.target.value;
      state.empPage = 1;
      renderPegawaiTable();
    });

    $('doc-search').addEventListener('input', (e) => {
      state.docSearch = e.target.value;
      state.docPage = 1;
      renderDocTable();
    });

    // Select-all & row checkboxes + Tambah Data button delegation
    $('cb-select-all').addEventListener('change', (e) => {
      const filtered = getFilteredEmployees();
      const startIdx = (state.empPage - 1) * state.empPageSize;
      const pageRows = filtered.slice(startIdx, startIdx + state.empPageSize);
      pageRows.forEach((r) => {
        if (e.target.checked) state.selectedEmpIds.add(r.id);
        else state.selectedEmpIds.delete(r.id);
      });
      renderPegawaiTable();
    });

    $('pegawai-tbody').addEventListener('change', (e) => {
      if (e.target.classList.contains('emp-row-cb')) {
        const id = e.target.getAttribute('data-emp-id');
        if (e.target.checked) state.selectedEmpIds.add(id);
        else state.selectedEmpIds.delete(id);
        renderPegawaiTable();
      }
    });

    $('pegawai-tbody').addEventListener('click', (e) => {
      const rwBtn = e.target.closest('[data-riwayat-emp]');
      if (rwBtn) {
        openRiwayatPegawaiModal(rwBtn.getAttribute('data-riwayat-emp'));
        return;
      }
      const btn = e.target.closest('[data-tambah-emp]');
      if (btn && !btn.disabled) {
        openTambahPegawaiModal(btn.getAttribute('data-tambah-emp'));
      }
    });

    // Doc table actions delegation
    $('doc-tbody').addEventListener('click', (e) => {
      const previewBtn = e.target.closest('[data-preview-doc]');
      if (previewBtn) {
        openPreviewBerkas(previewBtn.getAttribute('data-preview-doc'));
        return;
      }
      const lengkapiBtn = e.target.closest('[data-lengkapi-doc]');
      if (lengkapiBtn) {
        openLengkapiDocModal(lengkapiBtn.getAttribute('data-lengkapi-doc'));
      }
    });

    // Pegawai filter & column popovers
    $('btn-pegawai-filter').addEventListener('click', (e) => {
      e.stopPropagation();
      const p = $('panel-pegawai-filter');
      const isOpen = p.classList.contains('open');
      closeAllDropdowns();
      if (!isOpen) {
        state.empFilterDraft = { ...state.empFilter };
        syncFilterUI();
        p.classList.add('open');
      }
    });

    $('btn-pegawai-cols').addEventListener('click', (e) => {
      e.stopPropagation();
      const p = $('panel-pegawai-cols');
      const isOpen = p.classList.contains('open');
      closeAllDropdowns();
      if (!isOpen) p.classList.add('open');
    });

    $('panel-pegawai-filter').addEventListener('click', (e) => {
      e.stopPropagation();
      const opt = e.target.closest('[data-f-perubahan]');
      if (opt) {
        state.empFilterDraft.perubahan = opt.getAttribute('data-f-perubahan');
        syncFilterUI();
        return;
      }
      const pill = e.target.closest('[data-f-status]');
      if (pill) {
        state.empFilterDraft.status = pill.getAttribute('data-f-status');
        syncFilterUI();
      }
    });

    $('btn-pegawai-filter-apply').addEventListener('click', () => {
      state.empFilter = { ...state.empFilterDraft };
      state.empPage = 1;
      closeAllDropdowns();
      renderPegawaiTable();
    });

    $('btn-pegawai-filter-reset').addEventListener('click', () => {
      state.empFilter = { perubahan: 'Semua', status: 'Semua' };
      state.empFilterDraft = { perubahan: 'Semua', status: 'Semua' };
      state.empPage = 1;
      syncFilterUI();
      closeAllDropdowns();
      renderPegawaiTable();
    });

    // Doc filter & column popovers
    $('btn-doc-filter').addEventListener('click', (e) => {
      e.stopPropagation();
      const p = $('panel-doc-filter');
      const isOpen = p.classList.contains('open');
      closeAllDropdowns();
      if (!isOpen) {
        state.docFilterStatusDraft = state.docFilterStatus;
        syncFilterUI();
        p.classList.add('open');
      }
    });

    $('btn-doc-cols').addEventListener('click', (e) => {
      e.stopPropagation();
      const p = $('panel-doc-cols');
      const isOpen = p.classList.contains('open');
      closeAllDropdowns();
      if (!isOpen) p.classList.add('open');
    });

    $('panel-doc-filter').addEventListener('click', (e) => {
      e.stopPropagation();
      const pill = e.target.closest('[data-doc-status]');
      if (pill) {
        state.docFilterStatusDraft = pill.getAttribute('data-doc-status');
        syncFilterUI();
      }
    });

    $('btn-doc-filter-apply').addEventListener('click', () => {
      state.docFilterStatus = state.docFilterStatusDraft;
      state.docPage = 1;
      closeAllDropdowns();
      renderDocTable();
    });

    $('btn-doc-filter-reset').addEventListener('click', () => {
      state.docFilterStatus = 'Semua';
      state.docFilterStatusDraft = 'Semua';
      state.docPage = 1;
      syncFilterUI();
      closeAllDropdowns();
      renderDocTable();
    });

    // Column checkbox toggles
    $('panel-pegawai-cols').addEventListener('click', (e) => e.stopPropagation());
    $('panel-pegawai-cols').addEventListener('change', (e) => {
      const k = e.target.getAttribute('data-toggle-emp-col');
      if (k) {
        state.empCols[k] = e.target.checked;
        applyEmpColumnVisibility();
      }
    });

    $('panel-doc-cols').addEventListener('click', (e) => e.stopPropagation());
    $('panel-doc-cols').addEventListener('change', (e) => {
      const k = e.target.getAttribute('data-toggle-doc-col');
      if (k) {
        state.docCols[k] = e.target.checked;
        applyDocColumnVisibility();
      }
    });

    // Modal 1: Tambah Data Pegawai
    $('tp-lihat-berkas').addEventListener('click', () => {
      if (state.activeTambahDocId) openPreviewBerkas(state.activeTambahDocId);
    });
    $('btn-tp-simpan').addEventListener('click', handleSaveTambahPegawai);

    // Modal 2: Lengkapi Dokumen
    $('ld-lihat-berkas').addEventListener('click', () => {
      if (state.activeLengkapiDocId) openPreviewBerkas(state.activeLengkapiDocId);
    });
    $('ld-pegawai-search').addEventListener('focus', renderLengkapiDropdown);
    $('ld-pegawai-search').addEventListener('input', renderLengkapiDropdown);
    $('ld-pegawai-search').addEventListener('click', (e) => {
      e.stopPropagation();
      renderLengkapiDropdown();
    });

    $('ld-pegawai-dropdown').addEventListener('click', (e) => {
      e.stopPropagation();
      const opt = e.target.closest('[data-pick-emp]');
      if (!opt) return;
      const id = opt.getAttribute('data-pick-emp');
      const idx = state.lengkapiSelectedEmpIds.indexOf(id);
      if (idx >= 0) state.lengkapiSelectedEmpIds.splice(idx, 1);
      else state.lengkapiSelectedEmpIds.push(id);
      renderLengkapiSelectedList();
      renderLengkapiDropdown();
    });

    $('ld-selected-list').addEventListener('click', (e) => {
      const rm = e.target.closest('[data-remove-emp]');
      if (!rm) return;
      const id = rm.getAttribute('data-remove-emp');
      state.lengkapiSelectedEmpIds = state.lengkapiSelectedEmpIds.filter((x) => x !== id);
      renderLengkapiSelectedList();
    });

    $('btn-ld-simpan').addEventListener('click', handleSaveLengkapiDoc);

    // Modal 5: Tambah Dokumen Kepegawaian Manual
    $('btn-tambah-dok-manual').addEventListener('click', openTambahDokManualModal);
    ['md-no-nd', 'md-tgl-nd', 'md-perihal', 'md-keterangan'].forEach((id) => {
      $(id).addEventListener('input', updateManualSubmitState);
      $(id).addEventListener('change', updateManualSubmitState);
    });
    $('md-pegawai-search').addEventListener('focus', renderManualPegawaiDropdown);
    $('md-pegawai-search').addEventListener('input', renderManualPegawaiDropdown);
    $('md-pegawai-search').addEventListener('click', (e) => {
      e.stopPropagation();
      renderManualPegawaiDropdown();
    });
    $('md-pegawai-dropdown').addEventListener('click', (e) => {
      e.stopPropagation();
      const opt = e.target.closest('[data-md-pick-emp]');
      if (!opt) return;
      const id = opt.getAttribute('data-md-pick-emp');
      const idx = state.manualSelectedEmpIds.indexOf(id);
      if (idx >= 0) state.manualSelectedEmpIds.splice(idx, 1);
      else state.manualSelectedEmpIds.push(id);
      renderManualSelectedList();
      renderManualPegawaiDropdown();
    });
    $('md-selected-list').addEventListener('click', (e) => {
      const rm = e.target.closest('[data-md-remove-emp]');
      if (!rm) return;
      const id = rm.getAttribute('data-md-remove-emp');
      state.manualSelectedEmpIds = state.manualSelectedEmpIds.filter((x) => x !== id);
      renderManualSelectedList();
    });
    $('md-btn-pilih-berkas').addEventListener('click', () => $('md-file-input').click());
    $('md-file-input').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      state.manualFileName = file.name;
      $('md-file-name').textContent = `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`;
      updateManualSubmitState();
    });
    $('btn-md-simpan').addEventListener('click', handleSaveTambahDokManual);

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) closeModal(bd.id);
      });
    });

    // Global click to close dropdowns
    document.addEventListener('click', () => {
      closeAllDropdowns();
      $('ld-pegawai-dropdown').classList.remove('open');
      $('md-pegawai-dropdown').classList.remove('open');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllDropdowns();
        if ($('modal-preview-berkas').classList.contains('open')) closeModal('modal-preview-berkas');
        else if ($('modal-riwayat-pegawai').classList.contains('open')) closeModal('modal-riwayat-pegawai');
        else if ($('modal-tambah-dok-manual').classList.contains('open')) closeModal('modal-tambah-dok-manual');
        else if ($('modal-tambah-pegawai').classList.contains('open')) closeModal('modal-tambah-pegawai');
        else if ($('modal-lengkapi-doc').classList.contains('open')) closeModal('modal-lengkapi-doc');
      }
    });
  }

  function syncFilterUI() {
    document.querySelectorAll('[data-f-perubahan]').forEach((el) => {
      el.classList.toggle('selected', el.getAttribute('data-f-perubahan') === state.empFilterDraft.perubahan);
    });
    document.querySelectorAll('[data-f-status]').forEach((el) => {
      el.classList.toggle('selected', el.getAttribute('data-f-status') === state.empFilterDraft.status);
    });
    document.querySelectorAll('[data-doc-status]').forEach((el) => {
      el.classList.toggle('selected', el.getAttribute('data-doc-status') === state.docFilterStatusDraft);
    });
  }

  // ==================== INIT ====================
  initColumnToggles();
  bindEvents();
  switchView('pegawai');
})();
