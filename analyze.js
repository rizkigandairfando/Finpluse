import { GoogleGenAI } from '@google/genai';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { prompt, financialContext, businessProfile, customApiKey } = req.body || {};
    const apiKey = customApiKey || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(400).json({
        error: 'API Key Gemini belum dikonfigurasi. Tambahkan GEMINI_API_KEY di Environment Variables Vercel atau masukkan melalui menu Pengaturan AI di dalam aplikasi.'
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    const systemInstruction = `Anda adalah CFO & Senior Financial Analyst AI berbahasa Indonesia untuk perusahaan "${businessProfile?.name || 'Perusahaan'}" di sektor "${businessProfile?.industry || 'Umum'}".
Tugas Anda adalah memberikan analisis keuangan yang tajam, terstruktur, praktis, dan berbasis angka nyata dari data perusahaan yang diberikan.
Gunakan format poin-poin yang rapi, sertakan rasio keuangan penting (Margin Laba, Rasio Biaya, Burn Rate, Proyeksi Arus Kas), temukan anomali atau pemborosan, serta berikan rekomendasi strategis konkret. Gunakan mata uang Rupiah (Rp) jika tidak disebutkan lain.`;

    const fullPrompt = `${systemInstruction}

=== PROFIL USAHA ===
Nama Usaha: ${businessProfile?.name || '-'}
Bidang/Sektor: ${businessProfile?.industry || '-'}
Target Margin Laba: ${businessProfile?.targetMargin || 20}%
Modal Awal / Kas Tersedia: Rp ${Number(businessProfile?.initialCash || 0).toLocaleString('id-ID')}

=== DATA KEUANGAN PERUSAHAAN ===
${JSON.stringify(financialContext, null, 2)}

=== PERTANYAAN / PERMINTAAN ANALISIS ===
${prompt}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fullPrompt,
    });

    return res.status(200).json({ result: response.text });
  } catch (error) {
    console.error('Gemini API Error:', error);
    return res.status(500).json({
      error: error.message || 'Terjadi kesalahan saat memproses analisis AI.'
    });
  }
}
