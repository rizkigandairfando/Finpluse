import React, { useState, useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import {
  TrendingUp, TrendingDown, DollarSign, PieChart as PieIcon, FileSpreadsheet,
  Bot, LogOut, Building2, PlusCircle, Upload, Download, Sparkles,
  LayoutDashboard, Calculator, ShieldCheck, ArrowRight, Settings, CheckCircle2, AlertCircle
} from 'lucide-react';
import { parseExcelFile, downloadSampleExcel, normalizeFinancialRows } from './utils/excelParser';

const INITIAL_DATA = [
  { id: 1, bulan: 'Jan 2026', kategori: 'Penjualan Produk', tipe: 'Pemasukan', jumlah: 145000000, keterangan: 'Penjualan retail & B2B' },
  { id: 2, bulan: 'Jan 2026', kategori: 'HPP / Bahan Baku', tipe: 'Pengeluaran', jumlah: 58000000, keterangan: 'Pembelian stok utama' },
  { id: 3, bulan: 'Jan 2026', kategori: 'Gaji & Operasional', tipe: 'Pengeluaran', jumlah: 32000000, keterangan: 'Gaji tim & sewa kantor' },
  { id: 4, bulan: 'Feb 2026', kategori: 'Penjualan Produk', tipe: 'Pemasukan', jumlah: 162000000, keterangan: 'Kenaikan order Q1' },
  { id: 5, bulan: 'Feb 2026', kategori: 'HPP / Bahan Baku', tipe: 'Pengeluaran', jumlah: 63000000, keterangan: 'Pembelian stok' },
  { id: 6, bulan: 'Feb 2026', kategori: 'Pemasaran Digital', tipe: 'Pengeluaran', jumlah: 18500000, keterangan: 'Iklan Meta & Google' },
  { id: 7, bulan: 'Feb 2026', kategori: 'Gaji & Operasional', tipe: 'Pengeluaran', jumlah: 32000000, keterangan: 'Operasional rutin' },
  { id: 8, bulan: 'Mar 2026', kategori: 'Penjualan Produk', tipe: 'Pemasukan', jumlah: 198000000, keterangan: 'Promo kuartal 1' },
  { id: 9, bulan: 'Mar 2026', kategori: 'HPP / Bahan Baku', tipe: 'Pengeluaran', jumlah: 74000000, keterangan: 'Stok tambahan' },
  { id: 10, bulan: 'Mar 2026', kategori: 'Gaji & Operasional', tipe: 'Pengeluaran', jumlah: 35000000, keterangan: 'Lembur & utilitas' },
  { id: 11, bulan: 'Apr 2026', kategori: 'Penjualan Produk', tipe: 'Pemasukan', jumlah: 184000000, keterangan: 'Penjualan reguler' },
  { id: 12, bulan: 'Apr 2026', kategori: 'HPP / Bahan Baku', tipe: 'Pengeluaran', jumlah: 69000000, keterangan: 'Bahan baku' },
  { id: 13, bulan: 'Apr 2026', kategori: 'Pemasaran Digital', tipe: 'Pengeluaran', jumlah: 21000000, keterangan: 'Kampanye baru' },
  { id: 14, bulan: 'Apr 2026', kategori: 'Gaji & Operasional', tipe: 'Pengeluaran', jumlah: 34000000, keterangan: 'Gaji & listrik' },
];

const COLORS = ['#0f172a', '#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const formatIDR = (val) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0);

export default function App() {
  // Auth & Business Onboarding State
  const [userSession, setUserSession] = useState(null);
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
    businessName: '',
    industry: 'Ritel & Perdagangan',
    initialCash: '250000000',
    targetMargin: '25',
  });

  // Navigation & App State
  const [activeTab, setActiveTab] = useState('beranda');
  const [transactions, setTransactions] = useState(INITIAL_DATA);
  const [excelMeta, setExcelMeta] = useState(null);
  const [uploadError, setUploadError] = useState('');

  // Manual Entry State
  const [newEntry, setNewEntry] = useState({
    bulan: 'Mei 2026',
    kategori: 'Penjualan Produk',
    tipe: 'Pemasukan',
    jumlah: '',
    keterangan: '',
  });

  // Calculator / Ratio Simulator State
  const [simRevenue, setSimRevenue] = useState(200000000);
  const [simFixedCost, setSimFixedCost] = useState(45000000);
  const [simVarCostPct, setSimVarCostPct] = useState(40);

  // AI Assistant State
  const [customApiKey, setCustomApiKey] = useState('');
  const [showApiSettings, setShowApiSettings] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessages, setAiMessages] = useState([
    {
      role: 'assistant',
      text: 'Halo! Saya Asisten CFO AI Anda. Saya siap menganalisis laporan laba rugi, arus kas, efisiensi biaya, maupun file Excel keuangan perusahaan Anda. Silakan pilih pertanyaan cepat di bawah atau ketik pertanyaan Anda sendiri.'
    }
  ]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!loginForm.email || !loginForm.businessName) return;
    setUserSession({
      email: loginForm.email,
      name: loginForm.businessName,
      industry: loginForm.industry,
      initialCash: Number(loginForm.initialCash) || 0,
      targetMargin: Number(loginForm.targetMargin) || 20,
    });
  };

  // Financial Metrics Calculation
  const metrics = useMemo(() => {
    const totalIncome = transactions
      .filter((t) => t.tipe === 'Pemasukan')
      .reduce((acc, cur) => acc + cur.jumlah, 0);
    const totalExpense = transactions
      .filter((t) => t.tipe === 'Pengeluaran')
      .reduce((acc, cur) => acc + cur.jumlah, 0);
    const netProfit = totalIncome - totalExpense;
    const profitMargin = totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : 0;
    const currentCash = (userSession?.initialCash || 0) + netProfit;

    // Monthly grouping
    const monthlyMap = {};
    transactions.forEach((t) => {
      if (!monthlyMap[t.bulan]) {
        monthlyMap[t.bulan] = { bulan: t.bulan, Pemasukan: 0, Pengeluaran: 0, Laba: 0 };
      }
      if (t.tipe === 'Pemasukan') monthlyMap[t.bulan].Pemasukan += t.jumlah;
      else monthlyMap[t.bulan].Pengeluaran += t.jumlah;
      monthlyMap[t.bulan].Laba = monthlyMap[t.bulan].Pemasukan - monthlyMap[t.bulan].Pengeluaran;
    });

    // Expense breakdown by category
    const expenseCatMap = {};
    transactions
      .filter((t) => t.tipe === 'Pengeluaran')
      .forEach((t) => {
        expenseCatMap[t.kategori] = (expenseCatMap[t.kategori] || 0) + t.jumlah;
      });
    const expenseByCategory = Object.entries(expenseCatMap).map(([name, value]) => ({ name, value }));

    // Burn rate & Runway
    const monthCount = Object.keys(monthlyMap).length || 1;
    const avgMonthlyExpense = totalExpense / monthCount;
    const runwayMonths = avgMonthlyExpense > 0 ? (currentCash / avgMonthlyExpense).toFixed(1) : '∞';

    return {
      totalIncome,
      totalExpense,
      netProfit,
      profitMargin,
      currentCash,
      monthlySeries: Object.values(monthlyMap),
      expenseByCategory,
      avgMonthlyExpense,
      runwayMonths,
    };
  }, [transactions, userSession]);

  const handleExcelUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const parsed = await parseExcelFile(file);
      const normalized = normalizeFinancialRows(parsed.rows);
      if (normalized.length === 0) {
        setUploadError('File Excel kosong atau format kolom tidak terbaca. Gunakan template Excel yang disediakan.');
        return;
      }
      setTransactions(normalized);
      setExcelMeta({
        fileName: file.name,
        sheetName: parsed.sheetName,
        rowCount: normalized.length,
        rawSample: parsed.rows.slice(0, 15),
      });
      setActiveTab('dashboard');
    } catch (err) {
      setUploadError('Gagal membaca file Excel: ' + err.message);
    }
  };

  const handleAddTransaction = (e) => {
    e.preventDefault();
    if (!newEntry.jumlah) return;
    setTransactions((prev) => [
      ...prev,
      {
        id: Date.now(),
        bulan: newEntry.bulan,
        kategori: newEntry.kategori,
        tipe: newEntry.tipe,
        jumlah: Number(newEntry.jumlah),
        keterangan: newEntry.keterangan || '-',
      },
    ]);
    setNewEntry({ ...newEntry, jumlah: '', keterangan: '' });
  };

  const askAI = async (customQuery) => {
    const queryText = customQuery || aiPrompt;
    if (!queryText.trim()) return;

    setAiMessages((prev) => [...prev, { role: 'user', text: queryText }]);
    if (!customQuery) setAiPrompt('');
    setAiLoading(true);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: queryText,
          businessProfile: userSession,
          customApiKey: customApiKey.trim() || undefined,
          financialContext: {
            ringkasan: {
              totalPemasukan: metrics.totalIncome,
              totalPengeluaran: metrics.totalExpense,
              labaBersih: metrics.netProfit,
              marginLabaPersen: metrics.profitMargin,
              saldoKasSaatIni: metrics.currentCash,
              rataRataPengeluaranBulanan: metrics.avgMonthlyExpense,
              estimasiRunwayBulan: metrics.runwayMonths,
            },
            trenBulanan: metrics.monthlySeries,
            rincianBiayaPerKategori: metrics.expenseByCategory,
            sumberExcel: excelMeta ? excelMeta.fileName : 'Data Bawaan / Input Manual',
            daftarTransaksiTerbaru: transactions.slice(0, 30),
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setAiMessages((prev) => [
          ...prev,
          { role: 'assistant', text: `⚠️ ${data.error || 'Gagal terhubung ke layanan AI.'}` },
        ]);
      } else {
        setAiMessages((prev) => [...prev, { role: 'assistant', text: data.result }]);
      }
    } catch (err) {
      setAiMessages((prev) => [
        ...prev,
        { role: 'assistant', text: `⚠️ Kesalahan jaringan: ${err.message}` },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  // ==================== VIEW 1: LOGIN & ONBOARDING USAHA ====================
  if (!userSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
        <div className="max-w-5xl w-full grid md:grid-cols-2 bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Left Branding Panel */}
          <div className="bg-slate-900 text-white p-8 md:p-10 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 bg-blue-600/20 border border-blue-500/30 text-blue-300 px-3 py-1 rounded-full text-xs font-semibold mb-6">
                <Sparkles className="w-3.5 h-3.5" /> Platform Intelijen Keuangan v2.0
              </div>
              <h1 className="text-3xl font-bold tracking-tight mb-4">
                FinPulse <span className="text-blue-400">AI</span>
              </h1>
              <p className="text-slate-300 text-sm leading-relaxed mb-8">
                Visualisasikan arus kas perusahaan, unggah laporan Excel secara instan, hitung rasio kesehatan bisnis, dan konsultasikan strategi keuangan langsung bersama AI CFO.
              </p>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Analisis Otomatis File Excel (.xlsx / .csv)</p>
                    <p className="text-slate-400 text-xs">Unggah laporan keuangan perusahaan Anda dan dapatkan grafik & audit AI seketika.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Asisten CFO AI Terintegrasi</p>
                    <p className="text-slate-400 text-xs">Deteksi pemborosan biaya, proyeksi laba, dan rekomendasi keputusan bisnis.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Kalkulator BEP, Margin & Simulasi Kas</p>
                    <p className="text-slate-400 text-xs">Hitung titik impas dan ketahanan kas (runway) usaha secara akurat.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-slate-800 text-xs text-slate-400">
              Siap dideploy di Vercel • Mendukung Google Gemini AI
            </div>
          </div>

          {/* Right Login & Business Setup Form */}
          <div className="p-8 md:p-10">
            <h2 className="text-2xl font-bold text-slate-900 mb-1">Masuk & Profil Usaha</h2>
            <p className="text-sm text-slate-500 mb-6">
              Lengkapi identitas akun dan profil bisnis Anda untuk menyesuaikan parameter analisis AI.
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Perusahaan *</label>
                  <input
                    type="email"
                    required
                    placeholder="ceo@perusahaan.co.id"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kata Sandi *</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Usaha / Perusahaan *</label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Contoh: PT Maju Nusantara Sejahtera"
                    value={loginForm.businessName}
                    onChange={(e) => setLoginForm({ ...loginForm, businessName: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis / Sektor Usaha *</label>
                <select
                  value={loginForm.industry}
                  onChange={(e) => setLoginForm({ ...loginForm, industry: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none bg-white"
                >
                  <option value="Ritel & Perdagangan">Ritel & Perdagangan</option>
                  <option value="Kuliner / F&B">Kuliner / Food & Beverage</option>
                  <option value="Jasa & Konsultan">Jasa & Konsultan</option>
                  <option value="Teknologi & SaaS">Teknologi & SaaS</option>
                  <option value="Manufaktur & Produksi">Manufaktur & Produksi</option>
                  <option value="Konstruksi & Properti">Konstruksi & Properti</option>
                  <option value="Agribisnis & Peternakan">Agribisnis & Peternakan</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Saldo Kas Awal (Rp)</label>
                  <input
                    type="number"
                    value={loginForm.initialCash}
                    onChange={(e) => setLoginForm({ ...loginForm, initialCash: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Target Margin Laba (%)</label>
                  <input
                    type="number"
                    value={loginForm.targetMargin}
                    onChange={(e) => setLoginForm({ ...loginForm, targetMargin: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg text-sm transition flex items-center justify-center gap-2 shadow-md cursor-pointer mt-2"
              >
                Masuk ke Beranda Perusahaan <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ==================== VIEW 2: MAIN APPLICATION ====================
  const bepRevenue = simVarCostPct < 100 ? simFixedCost / (1 - simVarCostPct / 100) : 0;
  const simProfit = simRevenue - simFixedCost - (simRevenue * simVarCostPct) / 100;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
              FP
            </div>
            <div>
              <span className="font-bold text-slate-900 text-base block leading-none">FinPulse AI</span>
              <span className="text-xs text-slate-500">{userSession.name} • {userSession.industry}</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {[
              { id: 'beranda', label: 'Beranda & Fitur', icon: LayoutDashboard },
              { id: 'dashboard', label: 'Visualisasi Grafik', icon: PieIcon },
              { id: 'excel', label: 'Upload Excel & Data', icon: FileSpreadsheet },
              { id: 'kalkulator', label: 'Kalkulator & Rasio', icon: Calculator },
              { id: 'ai', label: 'Konsultan AI', icon: Bot },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowApiSettings(!showApiSettings)}
              title="Pengaturan API Key Gemini"
              className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              onClick={() => setUserSession(null)}
              className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-lg transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Keluar
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="flex md:hidden overflow-x-auto border-t border-slate-100 px-3 py-2 gap-1 bg-white">
          {[
            { id: 'beranda', label: 'Beranda' },
            { id: 'dashboard', label: 'Visualisasi' },
            { id: 'excel', label: 'Upload Excel' },
            { id: 'kalkulator', label: 'Kalkulator' },
            { id: 'ai', label: 'Tanya AI' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                activeTab === tab.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Optional Custom API Key Bar */}
        {showApiSettings && (
          <div className="bg-slate-900 text-white px-4 py-3 text-xs">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Opsional: Masukkan <strong>Gemini API Key</strong> Anda sendiri di sini jika belum disetel di Environment Variables Vercel.
                </span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="password"
                  placeholder="AIzaSy..."
                  value={customApiKey}
                  onChange={(e) => setCustomApiKey(e.target.value)}
                  className="px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-white text-xs w-full sm:w-64 outline-none"
                />
                <button
                  onClick={() => setShowApiSettings(false)}
                  className="bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded font-semibold cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex-1">
        {/* KPI Strip (Always visible) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
              <span>TOTAL PEMASUKAN</span>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-xl font-bold text-slate-900">{formatIDR(metrics.totalIncome)}</div>
            <p className="text-xs text-emerald-600 mt-1">Akumulasi pendapatan tercatat</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
              <span>TOTAL PENGELUARAN</span>
              <TrendingDown className="w-4 h-4 text-rose-600" />
            </div>
            <div className="text-xl font-bold text-slate-900">{formatIDR(metrics.totalExpense)}</div>
            <p className="text-xs text-slate-500 mt-1">Rata-rata {formatIDR(metrics.avgMonthlyExpense)}/bln</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
              <span>LABA BERSIH & MARGIN</span>
              <DollarSign className="w-4 h-4 text-blue-600" />
            </div>
            <div className={`text-xl font-bold ${metrics.netProfit >= 0 ? 'text-blue-600' : 'text-rose-600'}`}>
              {formatIDR(metrics.netProfit)}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Margin: <strong>{metrics.profitMargin}%</strong> (Target: {userSession.targetMargin}%)
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
              <span>SALDO KAS & RUNWAY</span>
              <Building2 className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-xl font-bold text-slate-900">{formatIDR(metrics.currentCash)}</div>
            <p className="text-xs text-indigo-600 mt-1">Ketahanan kas: {metrics.runwayMonths} bulan</p>
          </div>
        </div>

        {/* ==================== TAB: BERANDA & FITUR ==================== */}
        {activeTab === 'beranda' && (
          <div className="space-y-8">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="max-w-2xl">
                <span className="inline-block bg-white/15 text-white text-xs font-semibold px-3 py-1 rounded-full mb-3">
                  Selamat Datang, {userSession.name}
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold mb-2">
                  Pusat Kendali & Analisis Keuangan Perusahaan
                </h1>
                <p className="text-blue-100 text-sm leading-relaxed">
                  Kelola kesehatan finansial sektor <strong>{userSession.industry}</strong> Anda. Unggah file Excel laporan perusahaan untuk langsung dihitung otomatis, atau gunakan Konsultan AI untuk audit keuangan mendalam.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <button
                  onClick={() => setActiveTab('excel')}
                  className="bg-white text-blue-700 hover:bg-blue-50 font-semibold px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-2 shadow cursor-pointer"
                >
                  <Upload className="w-4 h-4" /> Unggah Excel Perusahaan
                </button>
                <button
                  onClick={() => setActiveTab('ai')}
                  className="bg-slate-900/40 hover:bg-slate-900/60 border border-white/20 text-white font-semibold px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
                >
                  <Bot className="w-4 h-4" /> Tanya CFO AI
                </button>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-4">Fitur Utama Platform</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <div
                  onClick={() => setActiveTab('excel')}
                  className="bg-white p-6 rounded-xl border border-slate-200 hover:border-blue-500 hover:shadow-md transition cursor-pointer group"
                >
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 group-hover:scale-105 transition">
                    <FileSpreadsheet className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-900 mb-1.5">Analisis Otomatis Excel</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    Sudah punya pembukuan di Excel (.xlsx / .xls / .csv)? Unggah langsung dan sistem otomatis menghitung total laba, rasio biaya, serta membuat grafiknya.
                  </p>
                  <span className="text-xs font-semibold text-blue-600 flex items-center gap-1">
                    Buka Fitur Excel <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div
                  onClick={() => setActiveTab('dashboard')}
                  className="bg-white p-6 rounded-xl border border-slate-200 hover:border-blue-500 hover:shadow-md transition cursor-pointer group"
                >
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-105 transition">
                    <PieIcon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-900 mb-1.5">Visualisasi Arus Kas</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    Grafik interaktif perbandingan pemasukan vs pengeluaran bulanan, tren laba bersih, serta proporsi pos biaya terbesar perusahaan.
                  </p>
                  <span className="text-xs font-semibold text-blue-600 flex items-center gap-1">
                    Lihat Dashboard Grafik <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div
                  onClick={() => setActiveTab('ai')}
                  className="bg-white p-6 rounded-xl border border-slate-200 hover:border-blue-500 hover:shadow-md transition cursor-pointer group"
                >
                  <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4 group-hover:scale-105 transition">
                    <Bot className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-900 mb-1.5">Asisten CFO AI Langsung</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    AI membaca seluruh angka keuangan usaha Anda dan memberikan evaluasi kesehatan finansial, deteksi pemborosan, dan strategi ekspansi.
                  </p>
                  <span className="text-xs font-semibold text-blue-600 flex items-center gap-1">
                    Mulai Konsultasi AI <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div
                  onClick={() => setActiveTab('kalkulator')}
                  className="bg-white p-6 rounded-xl border border-slate-200 hover:border-blue-500 hover:shadow-md transition cursor-pointer group"
                >
                  <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4 group-hover:scale-105 transition">
                    <Calculator className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-900 mb-1.5">Kalkulator BEP & Simulasi</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    Simulasikan target omzet, titik impas (Break-Even Point), biaya tetap, dan biaya variabel sebelum mengambil keputusan bisnis.
                  </p>
                  <span className="text-xs font-semibold text-blue-600 flex items-center gap-1">
                    Hitung Simulasi <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB: VISUALISASI GRAFIK ==================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Visualisasi & Performa Keuangan</h2>
                <p className="text-xs text-slate-500">
                  Sumber data: {excelMeta ? `File Excel "${excelMeta.fileName}" (${excelMeta.rowCount} baris)` : 'Data Simulasi & Input Manual'}
                </p>
              </div>
              <button
                onClick={() => {
                  setActiveTab('ai');
                  askAI('Berikan audit lengkap performa keuangan perusahaan saya berdasarkan grafik pemasukan, pengeluaran, dan margin laba saat ini.');
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 w-fit cursor-pointer"
              >
                <Sparkles className="w-4 h-4" /> Analisis Grafik Ini dengan AI
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Bar Chart Pemasukan vs Pengeluaran */}
              <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-800 text-sm mb-4">Perbandingan Pemasukan vs Pengeluaran</h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={metrics.monthlySeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="bulan" tick={{ fontSize: 12 }} />
                      <YAxis tickFormatter={(v) => `${(v / 1000000).toFixed(0)}jt`} tick={{ fontSize: 12 }} />
                      <Tooltip formatter={(v) => formatIDR(v)} />
                      <Legend />
                      <Bar dataKey="Pemasukan" fill="#2563eb" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Pengeluaran" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Pie Chart Proporsi Pengeluaran */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-800 text-sm mb-4">Struktur Biaya per Kategori</h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={metrics.expenseByCategory}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                      >
                        {metrics.expenseByCategory.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => formatIDR(v)} />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Area Chart Tren Laba Bersih */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-800 text-sm mb-4">Tren Laba Bersih Bulanan</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metrics.monthlySeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="bulan" tick={{ fontSize: 12 }} />
                    <YAxis tickFormatter={(v) => `${(v / 1000000).toFixed(0)}jt`} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(v) => formatIDR(v)} />
                    <Area type="monotone" dataKey="Laba" stroke="#10b981" fill="#10b981" fillOpacity={0.15} strokeWidth={2.5} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB: UPLOAD EXCEL & DATA ==================== */}
        {activeTab === 'excel' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Upload Box */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 mb-1">Impor File Excel Keuangan Perusahaan</h2>
                <p className="text-xs text-slate-500 mb-5">
                  Unggah file <strong>.xlsx</strong>, <strong>.xls</strong>, atau <strong>.csv</strong> milik perusahaan Anda. Sistem akan otomatis membaca kolom Bulan, Kategori, Tipe (Pemasukan/Pengeluaran), dan Jumlah.
                </p>

                <label className="border-2 border-dashed border-blue-300 hover:border-blue-500 bg-blue-50/50 rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition">
                  <Upload className="w-10 h-10 text-blue-600 mb-3" />
                  <span className="text-sm font-bold text-slate-800">Klik untuk memilih file Excel perusahaan</span>
                  <span className="text-xs text-slate-500 mt-1">Mendukung .xlsx, .xls, .csv (Maks 10MB)</span>
                  <input type="file" accept=".xlsx,.xls,.csv" onChange={handleExcelUpload} className="hidden" />
                </label>

                {uploadError && (
                  <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" /> {uploadError}
                  </div>
                )}

                {excelMeta && (
                  <div className="mt-4 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center justify-between">
                    <div>
                      <strong>Berhasil dimuat:</strong> {excelMeta.fileName} ({excelMeta.rowCount} baris transaksi)
                    </div>
                    <button
                      onClick={() => {
                        setActiveTab('ai');
                        askAI(`Saya baru saja mengunggah file Excel "${excelMeta.fileName}". Tolong analisis seluruh data di dalamnya, hitung rasio keuangannya, dan beri saran perbaikan.`);
                      }}
                      className="bg-emerald-600 text-white px-3 py-1.5 rounded font-semibold cursor-pointer"
                    >
                      Analisis Excel dengan AI
                    </button>
                  </div>
                )}

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500">Belum punya format standar?</span>
                  <button
                    onClick={downloadSampleExcel}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> Unduh Template Excel (.xlsx)
                  </button>
                </div>
              </div>

              {/* Manual Transaction Entry */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 mb-1">Tambah Transaksi Manual</h2>
                <p className="text-xs text-slate-500 mb-5">
                  Tambahkan catatan pemasukan atau pengeluaran baru secara langsung ke tabel analisis.
                </p>

                <form onSubmit={handleAddTransaction} className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Bulan / Periode</label>
                      <input
                        type="text"
                        required
                        value={newEntry.bulan}
                        onChange={(e) => setNewEntry({ ...newEntry, bulan: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Tipe Arus Kas</label>
                      <select
                        value={newEntry.tipe}
                        onChange={(e) => setNewEntry({ ...newEntry, tipe: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white outline-none"
                      >
                        <option value="Pemasukan">Pemasukan</option>
                        <option value="Pengeluaran">Pengeluaran</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori / Pos</label>
                      <input
                        type="text"
                        required
                        placeholder="Contoh: Penjualan / Gaji"
                        value={newEntry.kategori}
                        onChange={(e) => setNewEntry({ ...newEntry, kategori: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Nominal (Rp)</label>
                      <input
                        type="number"
                        required
                        placeholder="15000000"
                        value={newEntry.jumlah}
                        onChange={(e) => setNewEntry({ ...newEntry, jumlah: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Keterangan</label>
                    <input
                      type="text"
                      placeholder="Catatan singkat transaksi"
                      value={newEntry.keterangan}
                      onChange={(e) => setNewEntry({ ...newEntry, keterangan: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4" /> Tambahkan ke Laporan
                  </button>
                </form>
              </div>
            </div>

            {/* Data Table Preview */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm">Rincian Data Keuangan ({transactions.length} Transaksi)</h3>
              </div>
              <div className="overflow-x-auto max-h-96">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 sticky top-0">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Periode</th>
                      <th className="py-3 px-4 font-semibold">Kategori</th>
                      <th className="py-3 px-4 font-semibold">Tipe</th>
                      <th className="py-3 px-4 font-semibold text-right">Nominal</th>
                      <th className="py-3 px-4 font-semibold">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transactions.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-4 font-medium text-slate-800">{row.bulan}</td>
                        <td className="py-2.5 px-4 text-slate-600">{row.kategori}</td>
                        <td className="py-2.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full font-semibold ${
                              row.tipe === 'Pemasukan'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {row.tipe}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-right font-semibold text-slate-900">{formatIDR(row.jumlah)}</td>
                        <td className="py-2.5 px-4 text-slate-500">{row.keterangan}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB: KALKULATOR & RASIO ==================== */}
        {activeTab === 'kalkulator' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Simulator Titik Impas (BEP) & Proyeksi Laba</h2>
                <p className="text-xs text-slate-500">Uji skenario perubahan omzet dan efisiensi biaya perusahaan Anda.</p>
              </div>

              <div>
                <label className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Target Omzet Bulanan</span>
                  <span className="text-blue-600">{formatIDR(simRevenue)}</span>
                </label>
                <input
                  type="range"
                  min="10000000"
                  max="1000000000"
                  step="5000000"
                  value={simRevenue}
                  onChange={(e) => setSimRevenue(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Biaya Tetap Bulanan (Gaji, Sewa, Utilitas)</span>
                  <span className="text-blue-600">{formatIDR(simFixedCost)}</span>
                </label>
                <input
                  type="range"
                  min="5000000"
                  max="500000000"
                  step="2500000"
                  value={simFixedCost}
                  onChange={(e) => setSimFixedCost(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Rasio Biaya Variabel / HPP (%)</span>
                  <span className="text-blue-600">{simVarCostPct}%</span>
                </label>
                <input
                  type="range"
                  min="5"
                  max="90"
                  step="1"
                  value={simVarCostPct}
                  onChange={(e) => setSimVarCostPct(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            <div className="bg-slate-900 text-white p-6 rounded-xl shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-6">
                  Hasil Simulasi Finansial
                </h3>
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
                    <span className="text-xs text-slate-400 block">Omzet Minimal Titik Impas (BEP)</span>
                    <span className="text-2xl font-bold text-amber-400">{formatIDR(bepRevenue)}</span>
                    <span className="text-xs text-slate-400 block mt-1">
                      Minimal omzet bulanan agar perusahaan tidak rugi.
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
                    <span className="text-xs text-slate-400 block">Estimasi Laba Operasional</span>
                    <span className={`text-2xl font-bold ${simProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {formatIDR(simProfit)}
                    </span>
                    <span className="text-xs text-slate-400 block mt-1">
                      Margin proyeksi: {simRevenue > 0 ? ((simProfit / simRevenue) * 100).toFixed(1) : 0}%
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setActiveTab('ai');
                  askAI(`Saya mensimulasikan target omzet ${formatIDR(simRevenue)} dengan biaya tetap ${formatIDR(simFixedCost)} dan biaya variabel ${simVarCostPct}%. BEP saya di ${formatIDR(bepRevenue)}. Bagaimana strategi mencapai target ini dengan aman?`);
                }}
                className="mt-6 w-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <Bot className="w-4 h-4" /> Konsultasikan Skenario Ini ke AI
              </button>
            </div>
          </div>
        )}

        {/* ==================== TAB: KONSULTAN AI ==================== */}
        {activeTab === 'ai' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[620px]">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-bold text-sm">Asisten CFO & Analis Keuangan AI</h2>
                  <p className="text-xs text-slate-400">Terhubung langsung dengan data keuangan {userSession.name}</p>
                </div>
              </div>
              <button
                onClick={() => setShowApiSettings(!showApiSettings)}
                className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-slate-200 cursor-pointer"
              >
                {customApiKey ? 'API Key Kustom Aktif' : 'Atur API Key'}
              </button>
            </div>

            {/* Quick Prompts */}
            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex gap-2 overflow-x-auto">
              {[
                'Analisis kesehatan keuangan & margin laba saat ini',
                'Pos pengeluaran mana yang paling boros dan harus ditekan?',
                'Buatkan proyeksi arus kas 3 bulan ke depan',
                'Rekomendasi strategi meningkatkan profitabilitas bisnis',
              ].map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => askAI(q)}
                  disabled={aiLoading}
                  className="text-xs bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 px-3 py-1.5 rounded-full whitespace-nowrap transition cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Chat History */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {aiMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-3xl rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-800 border border-slate-200'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {aiLoading && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 text-slate-600 rounded-2xl px-4 py-3 text-xs animate-pulse">
                    Sedang menganalisis laporan keuangan & rasio perusahaan...
                  </div>
                </div>
              )}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                askAI();
              }}
              className="p-4 border-t border-slate-200 bg-white flex gap-3"
            >
              <input
                type="text"
                placeholder="Tanyakan apa saja tentang laporan keuangan atau file Excel Anda..."
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                disabled={aiLoading}
                className="flex-1 px-4 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none"
              />
              <button
                type="submit"
                disabled={aiLoading || !aiPrompt.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition cursor-pointer"
              >
                Kirim
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
