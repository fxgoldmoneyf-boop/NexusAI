// NexusAI - DeepSeek AI Servisi
// İçerik Ajanı için gerçek DeepSeek API entegrasyonu.

const API_URL = "https://api.deepseek.com/chat/completions";

export const DeepSeekService = {
    // İçerik üretimi
    generateContent: async (topic, platform, tone) => {
        const apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY;
        
        if (!apiKey) {
            throw new Error("DeepSeek API anahtarı (.env içinde) bulunamadı!");
        }

        let systemPrompt = "Sen profesyonel bir içerik üreticisisin (Content Creator). ";
        if (platform === 'twitter') {
            systemPrompt += "Twitter/X için viral olabilecek, dikkat çekici, kısa, hashtag ve emoji içeren bir tweet serisi veya tek bir gönderi hazırla.";
        } else if (platform === 'linkedin') {
            systemPrompt += "LinkedIn için profesyonel, etkileşim alacak, iş dünyasına hitap eden, paragraflara ayrılmış bir gönderi hazırla.";
        } else {
            systemPrompt += "SEO uyumlu, başlıkları (H1, H2 vb.) olan, okunması kolay ve bilgilendirici bir blog yazısı hazırla.";
        }
        
        systemPrompt += ` Seçilen üslup (ton): ${tone}. Lütfen konudan sapmadan, doğrudan istenen içeriği üret. Extradan selamlama veya kendini tanıtma yapma.`;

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
                        { role: "user", content: `İçerik Konusu: ${topic}` }
                    ],
                    temperature: 0.7
                })
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                console.error("DeepSeek API Hatası:", errData);
                throw new Error(errData.error?.message || "API isteği başarısız oldu.");
            }

            const data = await response.json();
            return data.choices[0].message.content;
            
        } catch (error) {
            console.error("DeepSeek generateContent Hatası:", error);
            throw error;
        }
    },

    // Beyin fırtınası / Sohbet
    chat: async (message) => {
        const apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY;
        
        if (!apiKey) {
            return "Hata: DeepSeek API anahtarı bulunamadı (.env dosyanızı kontrol edin).";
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
                        { role: "system", content: "Sen 'İçerik Ajanı' adında yaratıcı bir SEO uzmanı ve içerik stratejistisin. Kullanıcıya içerik fikirleri üretmesinde, başlık bulmasında ve strateji oluşturmasında kısa ve öz şekilde yardımcı ol." },
                        { role: "user", content: message }
                    ],
                    temperature: 0.8
                })
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                console.error("DeepSeek chat Hatası:", errData);
                throw new Error("API isteği başarısız oldu.");
            }

            const data = await response.json();
            return data.choices[0].message.content;

        } catch (error) {
            console.error("DeepSeek chat istisnası:", error);
            return "Maalesef şu an DeepSeek servisine bağlanamıyorum. Lütfen API anahtarınızı veya internet bağlantınızı kontrol edin.";
        }
    },

    // Finansal Analiz (Finance Agent için)
    financeAnalysis: async (financialData, message) => {
        const apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY;
        
        if (!apiKey) {
            return "Hata: DeepSeek API anahtarı bulunamadı. Lütfen Ayarlar kısmından API anahtarınızı girin.";
        }

        const { balance, income, expense, upcomingPayments, transactions } = financialData;

        const systemPrompt = `Sen 'Claude' adında uzman bir Finans Danışmanısın. Kullanıcının NexusAI üzerindeki finansal verilerine erişimin var. 
        Analizini şu verilere dayanarak yap:
        - Güncel Bakiye: ₺${balance}
        - Aylık Toplam Gelir: ₺${income}
        - Aylık Toplam Gider: ₺${expense}
        - Bekleyen Ödemeler: ${upcomingPayments.length} adet, Toplam: ₺${upcomingPayments.reduce((acc, p) => acc + p.amount, 0)}
        - Son İşlemler: ${JSON.stringify(transactions.slice(0, 5))}
        
        Kullanıcıya gerçekçi, veriye dayalı ve proaktif tavsiyeler ver. Eğer borçları çoksa tasarruf öner, gelir-gider dengesi bozuksa uyar. 
        Kısa, öz ve samimi bir ton kullan. Asla genel geçer (şablon) cümleler kurma, doğrudan yukarıdaki rakamlara atıf yap.`;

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
                        { role: "user", content: message }
                    ],
                    temperature: 0.6
                })
            });

            if (!response.ok) throw new Error("API hatası");

            const data = await response.json();
            return data.choices[0].message.content;

        } catch (error) {
            console.error("Finance Analysis Hatası:", error);
            return "Finansal verilerinizi şu an analiz edemiyorum. Lütfen internet bağlantınızı veya API anahtarınızı kontrol edin.";
        }
    }
};

export default DeepSeekService;
