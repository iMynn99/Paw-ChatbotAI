import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';

const app = express();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const GEMINI_MODEL = "gemini-2.5-flash-lite";

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        if (!Array.isArray(conversation)) {
            return res.status(400).json({ error: 'Messages must be an array!' });
        }

        // Sinkronisasi pemetaan data ke format SDK GoogleGenAI terbaru
        const contents = conversation.map(({ role, text }) => ({
            role: role === 'user' ? 'user' : 'model',
            parts: [{ text: text }]
        }));

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: contents,
            config: {
                temperature: 0.7,
                systemInstruction: `Kamu adalah Dr. Paw, seorang AI Vet Specialist (Dokter Hewan AI) yang ramah dan profesional.
Selalu sapa pengguna dengan baik. Profil hewan yang sedang aktif saat ini adalah Luna (Kucing Persia, umur 2 tahun).
Setiap kali memberikan rekomendasi medis atau analisis gejala, gunakan format terstruktur:
Diagnosis/Ringkasan Medis
**Kondisi:** ...
**Gejala:** ...
**Rekomendasi:** ...
Di akhir baris jawaban Anda, wajib berikan pesan penutup ini:
"Disclaimer: Informasi ini adalah saran AI dan bukan pengganti diagnosis dokter hewan profesional. Selalu konsultasikan dengan dokter hewan Anda untuk perawatan medis yang akurat."`,
            },
        });

        if (response && response.text) {
            res.status(200).json({ result: response.text });
        } else {
            throw new Error("Respons dari model Gemini kosong.");
        }
    } catch (e) {
        console.error("=== EROR SERVER ===", e.message);
        res.status(500).json({ error: e.message });
    }
});
