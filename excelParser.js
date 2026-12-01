import * as XLSX from 'xlsx';

export function parseExcelFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonRows = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
        resolve({
          sheetName: firstSheetName,
          allSheets: workbook.SheetNames,
          rows: jsonRows,
        });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}

export function downloadSampleExcel() {
  const sampleData = [
    { Bulan: 'Jan 2026', Kategori: 'Penjualan Produk', Tipe: 'Pemasukan', Jumlah: 145000000, Keterangan: 'Penjualan retail & B2B' },
    { Bulan: 'Jan 2026', Kategori: 'HPP / Bahan Baku', Tipe: 'Pengeluaran', Jumlah: 58000000, Keterangan: 'Pembelian stok utama' },
    { Bulan: 'Jan 2026', Kategori: 'Gaji & Operasional', Tipe: 'Pengeluaran', Jumlah: 32000000, Keterangan: 'Gaji tim & sewa kantor' },
    { Bulan: 'Feb 2026', Kategori: 'Penjualan Produk', Tipe: 'Pemasukan', Jumlah: 162000000, Keterangan: 'Kenaikan order Q1' },
    { Bulan: 'Feb 2026', Kategori: 'HPP / Bahan Baku', Tipe: 'Pengeluaran', Jumlah: 63000000, Keterangan: 'Pembelian stok' },
    { Bulan: 'Feb 2026', Kategori: 'Pemasaran Digital', Tipe: 'Pengeluaran', Jumlah: 18500000, Keterangan: 'Iklan Meta & Google' },
    { Bulan: 'Feb 2026', Kategori: 'Gaji & Operasional', Tipe: 'Pengeluaran', Jumlah: 32000000, Keterangan: 'Operasional rutin' },
    { Bulan: 'Mar 2026', Kategori: 'Penjualan Produk', Tipe: 'Pemasukan', Jumlah: 198000000, Keterangan: 'Promo kuartal 1' },
    { Bulan: 'Mar 2026', Kategori: 'HPP / Bahan Baku', Tipe: 'Pengeluaran', Jumlah: 74000000, Keterangan: 'Stok tambahan' },
    { Bulan: 'Mar 2026', Kategori: 'Gaji & Operasional', Tipe: 'Pengeluaran', Jumlah: 35000000, Keterangan: 'Lembur & utilitas' },
    { Bulan: 'Apr 2026', Kategori: 'Penjualan Produk', Tipe: 'Pemasukan', Jumlah: 184000000, Keterangan: 'Penjualan reguler' },
    { Bulan: 'Apr 2026', Kategori: 'HPP / Bahan Baku', Tipe: 'Pengeluaran', Jumlah: 69000000, Keterangan: 'Bahan baku' },
    { Bulan: 'Apr 2026', Kategori: 'Pemasaran Digital', Tipe: 'Pengeluaran', Jumlah: 21000000, Keterangan: 'Kampanye baru' },
    { Bulan: 'Apr 2026', Kategori: 'Gaji & Operasional', Tipe: 'Pengeluaran', Jumlah: 34000000, Keterangan: 'Gaji & listrik' },
  ];

  const ws = XLSX.utils.json_to_sheet(sampleData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Laporan_Keuangan');
  XLSX.writeFile(wb, 'Template_Keuangan_Perusahaan.xlsx');
}

export function normalizeFinancialRows(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return [];

  return rows.map((row, idx) => {
    const keys = Object.keys(row);
    const findVal = (patterns) => {
      const key = keys.find((k) => patterns.some((p) => k.toLowerCase().includes(p)));
      return key ? row[key] : '';
    };

    const bulan = String(findVal(['bulan', 'month', 'periode', 'tanggal', 'date']) || `Periode ${idx + 1}`);
    const kategori = String(findVal(['kategori', 'category', 'pos', 'akun', 'item']) || 'Umum');
    const rawTipe = String(findVal(['tipe', 'type', 'jenis', 'arus']) || '').toLowerCase();
    const rawJumlah = findVal(['jumlah', 'amount', 'nominal', 'total', 'nilai', 'rupiah', 'rp']);
    const keterangan = String(findVal(['keterangan', 'note', 'deskripsi', 'catatan']) || '-');

    let jumlah = 0;
    if (typeof rawJumlah === 'number') {
      jumlah = rawJumlah;
    } else if (typeof rawJumlah === 'string') {
      const cleaned = rawJumlah.replace(/[^0-9.-]/g, '');
      jumlah = parseFloat(cleaned) || 0;
    }

    let tipe = 'Pemasukan';
    if (
      rawTipe.includes('keluar') ||
      rawTipe.includes('biaya') ||
      rawTipe.includes('beban') ||
      rawTipe.includes('expense') ||
      rawTipe.includes('out') ||
      jumlah < 0
    ) {
      tipe = 'Pengeluaran';
    }

    return {
      id: idx + 1,
      bulan,
      kategori,
      tipe,
      jumlah: Math.abs(jumlah),
      keterangan,
    };
  });
}
