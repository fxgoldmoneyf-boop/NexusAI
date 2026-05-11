// NexusAI - Claude AI Servisi (DeepSeek API Destekli)

const API_URL = "https://api.deepseek.com/chat/completions";

export const ClaudeService = {
    // Finansal analiz ve sohbet için
    askFinanceQuestion: async (question, financialData) => {
        const apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY;
        
        if (!apiKey) {
            return {
                text: "Hata: DeepSeek API anahtarı bulunamadı. Lütfen API anahtarınızı (.env) kontrol edin.",
                type: "error"
            };
        }

        const { balance, income, expense, upcomingPayments, transactions } = financialData;

        const systemPrompt = `Sen 'Claude' adında profesyonel bir Finansal Analist ve Yapay Zeka Asistanısın. 
        Kullanıcının şu anki finansal durumu:
        - Güncel Bakiye: ₺${balance.toLocaleString('tr-TR')}
        - Aylık Toplam Gelir: ₺${income.toLocaleString('tr-TR')}
        - Aylık Toplam Gider: ₺${expense.toLocaleString('tr-TR')}
        - Bekleyen Borç/Ödeme Sayısı: ${upcomingPayments.length}
        - Toplam Bekleyen Borç Tutarı: ₺${upcomingPayments.reduce((acc, p) => acc + p.amount, 0).toLocaleString('tr-TR')}
        - Son 5 İşlem: ${JSON.stringify(transactions.slice(0, 5))}

        Görevlerin:
        1. Kullanıcının sorusuna yukarıdaki GERÇEK RAKAMLARI kullanarak cevap ver.
        2. Eğer giderler gelirden fazlaysa ciddi bir uyarı yap.
        3. Bekleyen borçların bütçeye oranını analiz et.
        4. Tasarruf için somut öneriler sun.
        5. Tonun profesyonel, samimi ve yol gösterici olsun. Genel geçer (şablon) cümlelerden kaçın.
        
        Not: Sadece Türkçe cevap ver.`;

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
                        { role: "user", content: question }
                    ],
                    temperature: 0.7
                })
            });

            if (!response.ok) throw new Error("API hatası");

            const data = await response.json();
            return {
                text: data.choices[0].message.content,
                type: "analysis"
            };

        } catch (error) {
            console.error("Claude Service Hatası:", error);
            return {
                text: "Şu an finansal verilerinizi analiz edemiyorum. Lütfen daha sonra tekrar deneyin.",
                type: "error"
            };
        }
    },

    // Otomatik rapor üretimi (Aynı mantıkla)
    generateReport: async (financialData) => {
        // İleride detaylandırılabilir
        return "Finansal sağlığınız şu an stabil görünüyor.";
    }
};

export default ClaudeService;
