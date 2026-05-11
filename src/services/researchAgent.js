// NexusAI - Research Agent Service (DeepSeek AI)

const API_URL = "https://api.deepseek.com/chat/completions";

export const ResearchAgentService = {

    conductResearch: async (topic, analysisType) => {
        const apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY;
        if (!apiKey) throw new Error("DeepSeek API anahtarı (.env içinde) bulunamadı!");

        let systemPrompt = "Sen 'Araştırma Ajanı' adında, son derece analitik, tarafsız ve veri odaklı bir stratejistsin. Raporunu Markdown formatında, profesyonel bir dille ve net başlıklarla hazırla. Türkçe yanıt ver.\n\n";

        switch (analysisType) {
            case 'market':
                systemPrompt += "Kullanıcının verdiği konuda kapsamlı bir PAZAR ANALİZİ yap. Şu başlıkları mutlaka dahil et:\n- ## 🌍 Pazar Genel Bakış\n- ## 👥 Hedef Kitle\n- ## 📊 SWOT Analizi (Tablo formatında)\n- ## 💡 Stratejik Öneriler";
                break;
            case 'competitor':
                systemPrompt += "Kullanıcının verdiği konuda kapsamlı bir RAKİP ANALİZİ yap. Şu başlıkları mutlaka dahil et:\n- ## 🏆 Lider Rakipler\n- ## 💰 Fiyatlandırma Stratejileri\n- ## 🕳️ Pazar Boşlukları (Gap Analysis)\n- ## ⚡ Rekabet Avantajı Önerileri";
                break;
            case 'trend':
                systemPrompt += "Kullanıcının verdiği konudaki GELECEK TRENDLERİNİ analiz et. Şu başlıkları mutlaka dahil et:\n- ## 🚀 Yükselen Trendler\n- ## 🔮 5 Yıllık Tahminler\n- ## 🤖 Teknolojik Değişimler\n- ## 📈 Fırsat Alanları";
                break;
            case 'youtube_trend':
                systemPrompt += `Sen bir YouTube içerik stratejisti ve trend analistisin. Kullanıcının belirttiği niş veya konu için KAPSAMLI BİR YOUTUBE STRATEJİ RAPORU oluştur. Şu başlıkları mutlaka dahil et:\n
- ## 🔥 Şu An Trend Olan Konular (Bu niş için popüler video formatları ve konular)\n
- ## 📊 Rakip Kanal Analizi (Türkiye ve global'de benzer kanallar, abone sayıları, içerik stratejileri)\n
- ## 💡 Niş Seçim Önerisi (Bu alanda kanal kurulabilir mi? Rekabet seviyesi, monetizasyon potansiyeli)\n
- ## 🎬 İlk 10 Video Fikri (Başlık önerileriyle birlikte, SEO uyumlu)\n
- ## #️⃣ Önerilen Hashtag ve Anahtar Kelimeler\n
- ## ⏱️ Yayın Sıklığı ve Format Önerisi (Short, uzun video, live vb.)\n
- ## 💰 Gelir Potansiyeli ve Monetizasyon Yolları`;
                break;
            case 'youtube_niche':
                systemPrompt += `Sen YouTube niş danışmanlığı konusunda uzman bir içerik stratejistisin. Kullanıcının ilgi alanları veya fikrine göre DETAYLI BİR NİŞ ANALİZİ yap. Şu başlıkları mutlaka dahil et:\n
- ## 🎯 Niş Değerlendirmesi (Bu alan uygun mu? Neden?)\n
- ## 🏆 Rekabet Durumu (Dolu mu, boş mu? Zorluk seviyesi: Kolay/Orta/Zor)\n
- ## 💵 Gelir Potansiyeli (CPM tahminleri, sponsorluk fırsatları)\n
- ## 📌 Alt-Niş Önerileri (Ana nişin daha spesifik ve az rekabetli kolları)\n
- ## 🌍 Hedef Kitle Profili\n
- ## 📈 Büyüme Stratejisi (0'dan 1000 abone, 1K'dan 10K abone roadmap'i)\n
- ## ✅ Başarı için Yapılması Gerekenler`;
                break;
            default:
                systemPrompt += "Kullanıcının konusunu genel olarak araştır ve kapsamlı bir rapor hazırla.";
        }

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: "deepseek-chat",
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: `Araştırma Konusu / Niş / Kanal Fikri: "${topic}"` }
                    ],
                    temperature: 0.6,
                    max_tokens: 3000
                })
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.error?.message || `API Hatası: ${response.status}`);
            }

            const data = await response.json();
            return data.choices[0].message.content;

        } catch (error) {
            console.error("Araştırma hatası:", error);
            throw error;
        }
    },

    chat: async (message) => {
        const apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY;
        if (!apiKey) return "Hata: API anahtarı bulunamadı.";

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: "deepseek-chat",
                    messages: [
                        {
                            role: "system",
                            content: "Sen 'Araştırma Ajanı' adında kapsamlı bir strateji ve içerik danışmanısın. Pazar araştırması, YouTube niş analizi, trend takibi, rakip inceleme ve içerik stratejisi konularında kısa, net ve uygulanabilir Türkçe tavsiyeler ver."
                        },
                        { role: "user", content: message }
                    ],
                    temperature: 0.7,
                    max_tokens: 1000
                })
            });

            if (!response.ok) throw new Error("API hatası");
            const data = await response.json();
            return data.choices[0].message.content;

        } catch (error) {
            console.error("Chat hatası:", error);
            return "Şu anda veri kaynaklarına erişemiyorum. Lütfen bağlantınızı kontrol edin.";
        }
    }
};

export default ResearchAgentService;
