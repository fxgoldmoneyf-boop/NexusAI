// NexusAI - Code Agent Service (Antigravity AI / DeepSeek Powered)

const API_URL = "https://api.deepseek.com/chat/completions";

export const CodeAgentService = {
    // Kod analizi
    analyzeCode: async (code) => {
        const apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY;
        if (!apiKey) {
            throw new Error("DeepSeek API anahtarı (.env içinde) bulunamadı!");
        }

        const systemPrompt = `Sen kıdemli bir yazılım mimarı ve kod inceleme (code review) asistanısın. 
Kullanıcının gönderdiği kodu incele ve mutlaka aşağıdaki JSON formatında, sadece ve sadece geçerli bir JSON objesi döndür (Markdown backtick kullanma veya dışarıda metin bırakma):
{
  "issues": [
    { "line": 5, "type": "error", "message": "Hata açıklaması" },
    { "line": 12, "type": "warning", "message": "Uyarı açıklaması" },
    { "line": 24, "type": "info", "message": "Bilgi/Öneri" }
  ],
  "score": 85,
  "optimizedCode": "Optimize edilmiş tam kod"
}
Eğer bir satır numarası tam belli değilse tahmini bir satır ver. type alanı sadece 'error', 'warning' veya 'info' olabilir. score 0 ile 100 arasında olmalıdır.`;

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
                        { role: "user", content: `İncelenecek Kod:\n\n${code}` }
                    ],
                    temperature: 0.1, // Analiz için düşük yaratıcılık
                    response_format: { type: "json_object" }
                })
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.error?.message || "Kod analiz servisiyle bağlantı kurulamadı.");
            }
            
            const data = await response.json();
            const content = data.choices[0].message.content;
            
            try {
                // Olası markdown formatlarını (```json ... ```) temizle
                let jsonStr = content.trim();
                if (jsonStr.startsWith("```json")) jsonStr = jsonStr.substring(7);
                if (jsonStr.startsWith("```")) jsonStr = jsonStr.substring(3);
                if (jsonStr.endsWith("```")) jsonStr = jsonStr.substring(0, jsonStr.length - 3);
                
                return JSON.parse(jsonStr.trim());
            } catch (e) {
                console.error("JSON Parse error:", e, content);
                return {
                    issues: [{ line: 1, type: "error", message: "Yapay zeka geçerli bir JSON çıktısı üretemedi." }],
                    score: 0,
                    optimizedCode: code
                };
            }
            
        } catch (error) {
            console.error("Analiz hatası:", error);
            throw error;
        }
    },

    // Teknik Sohbet
    chat: async (message) => {
        const apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY;
        if (!apiKey) return "Hata: API anahtarı (.env dosyasında) eksik.";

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
                        { role: "system", content: "Sen 'Mühendis Ajan' (Code Agent) adında kıdemli bir yazılım geliştiricisisin. Kodlama hatalarını çözer, mimari tavsiyeler verir ve best-practice'leri aktarırsın. Kullanıcının teknik sorularına, bot kodlamasına (trading bot vs.) ve algoritma mantıklarına doğrudan, çözüm odaklı ve net bir Türkçe ile yanıt ver." },
                        { role: "user", content: message }
                    ],
                    temperature: 0.5
                })
            });

            if (!response.ok) {
                throw new Error("API hatası");
            }
            
            const data = await response.json();
            return data.choices[0].message.content;

        } catch (error) {
            return "Şu anda sunucularla bağlantı kurulamıyor. Lütfen daha sonra tekrar deneyin.";
        }
    }
};

export default CodeAgentService;
