import React, { useState, useEffect, useRef } from 'react';
import {
    PenTool,
    Wand2,
    Share2,
    Sparkles,
    BarChart3,
    FileText,
    Copy,
    CheckCircle2,
    Bot,
    Send,
    Loader2,
    AlignLeft
} from 'lucide-react';
import { DeepSeekService } from '../../services/deepseek';

const ContentDashboard = () => {
    // Metrics
    const metrics = {
        generatedCount: 142,
        activeCampaigns: 3,
        seoAvg: 94
    };

    // Form State
    const [topic, setTopic] = useState('');
    const [platform, setPlatform] = useState('twitter');
    const [tone, setTone] = useState('professional');
    
    // Generation State
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedContent, setGeneratedContent] = useState('');
    const [isCopied, setIsCopied] = useState(false);

    // Chat State
    const [chatInput, setChatInput] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const [chatHistory, setChatHistory] = useState([
        {
            sender: 'ai',
            text: "Merhaba! Ben İçerik Ajanı. DeepSeek altyapısını kullanarak senin için harika içerikler üretebilirim. Nereden başlayalım?"
        }
    ]);
    const chatEndRef = useRef(null);

    // History State
    const [historyList, setHistoryList] = useState([
        { id: 1, title: 'Yapay Zeka Geleceği', platform: 'linkedin', date: 'Bugün', score: 98 },
        { id: 2, title: 'Yeni Ürün Lansmanı', platform: 'twitter', date: 'Dün', score: 95 },
        { id: 3, title: '2026 Trendleri', platform: 'blog', date: '3 gün önce', score: 88 }
    ]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [chatHistory, isThinking]);

    const handleGenerate = async (e) => {
        e.preventDefault();
        if (!topic.trim()) return;
        
        setIsGenerating(true);
        setGeneratedContent('');
        
        try {
            const result = await DeepSeekService.generateContent(topic, platform, tone);
            setGeneratedContent(result);
            
            // Add to history
            setHistoryList([{
                id: Date.now(),
                title: topic.substring(0, 30) + (topic.length > 30 ? '...' : ''),
                platform: platform,
                date: 'Az Önce',
                score: Math.floor(Math.random() * (100 - 85 + 1) + 85) // Random score between 85-100
            }, ...historyList.slice(0, 4)]);
            
        } catch (error) {
            console.error("İçerik üretilirken hata oluştu", error);
            setGeneratedContent(`❌ Hata Oluştu: ${error.message}\nLütfen API anahtarınızı veya bağlantınızı kontrol edin.`);
        } finally {
            setIsGenerating(false);
            setIsCopied(false);
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(generatedContent);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    const handleChat = async (e) => {
        e.preventDefault();
        if (!chatInput.trim() || isThinking) return;

        const msg = chatInput.trim();
        setChatInput('');
        setChatHistory(prev => [...prev, { sender: 'user', text: msg }]);
        setIsThinking(true);

        try {
            const response = await DeepSeekService.chat(msg);
            setChatHistory(prev => [...prev, { sender: 'ai', text: response }]);
        } catch (error) {
            setChatHistory(prev => [...prev, { sender: 'ai', text: "Bağlantı hatası oluştu." }]);
        } finally {
            setIsThinking(false);
        }
    };

    const getPlatformIcon = (plat) => {
        switch(plat) {
            case 'twitter': return <Share2 size={16} />;
            case 'linkedin': return <BarChart3 size={16} />;
            case 'blog': return <FileText size={16} />;
            default: return <PenTool size={16} />;
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500 pb-12">
            
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">İçerik Ajanı</h2>
                    <p className="text-slate-400">DeepSeek destekli SEO uyumlu içerik ve metin üretimi</p>
                </div>
                <div className="bg-purple-500/20 text-purple-400 border border-purple-500/30 px-4 py-2 rounded-xl flex items-center gap-2 font-bold shadow-[0_0_15px_rgba(168,85,247,0.2)]">
                    <Sparkles size={18} />
                    DeepSeek V3 Aktif
                </div>
            </div>

            {/* Özet Kartları */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-3xl group-hover:bg-purple-500/20 transition-all"></div>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-700">
                            <PenTool className="text-purple-400" />
                        </div>
                        <span className="text-slate-400 font-medium">Üretilen İçerik</span>
                    </div>
                    <div className="text-4xl font-bold text-white tracking-tight">{metrics.generatedCount}</div>
                </div>

                <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/10 blur-3xl group-hover:bg-pink-500/20 transition-all"></div>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-700">
                            <Share2 className="text-pink-400" />
                        </div>
                        <span className="text-slate-400 font-medium">Aktif Kampanya</span>
                    </div>
                    <div className="text-3xl font-bold text-white tracking-tight">{metrics.activeCampaigns}</div>
                </div>

                <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl group-hover:bg-emerald-500/20 transition-all"></div>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-700">
                            <BarChart3 className="text-emerald-400" />
                        </div>
                        <span className="text-slate-400 font-medium">Ortalama SEO Skoru</span>
                    </div>
                    <div className="text-3xl font-bold text-white tracking-tight">%{metrics.seoAvg}</div>
                </div>
            </div>

            {/* Main Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Sol: Generator */}
                <div className="col-span-1 lg:col-span-2 space-y-6">
                    <div className="bg-[#1e293b]/40 backdrop-blur-md border border-slate-800 rounded-3xl p-6 shadow-xl">
                        <div className="flex items-center gap-2 mb-6">
                            <Wand2 className="text-purple-400" size={24} />
                            <h3 className="text-xl font-bold text-white">Yeni İçerik Üret</h3>
                        </div>

                        <form onSubmit={handleGenerate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2">Konu veya Anahtar Kelimeler</label>
                                <input 
                                    type="text" 
                                    required
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    placeholder="Örn: Yapay zekanın e-ticarete etkileri..."
                                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-2">Platform</label>
                                    <select 
                                        value={platform}
                                        onChange={(e) => setPlatform(e.target.value)}
                                        className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all appearance-none cursor-pointer"
                                    >
                                        <option value="twitter">Twitter / X</option>
                                        <option value="linkedin">LinkedIn</option>
                                        <option value="blog">Blog Yazısı</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-2">Ses / Ton</label>
                                    <select 
                                        value={tone}
                                        onChange={(e) => setTone(e.target.value)}
                                        className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all appearance-none cursor-pointer"
                                    >
                                        <option value="professional">Profesyonel</option>
                                        <option value="witty">Eğlenceli / Esprili</option>
                                        <option value="academic">Akademik / Bilgilendirici</option>
                                    </select>
                                </div>
                            </div>

                            <button 
                                type="submit"
                                disabled={isGenerating || !topic.trim()}
                                className="w-full mt-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 text-white px-4 py-4 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 shadow-lg shadow-purple-500/25 active:scale-[0.98]"
                            >
                                {isGenerating ? (
                                    <><Loader2 className="animate-spin" size={20} /> DeepSeek Üretiyor...</>
                                ) : (
                                    <><Sparkles size={20} /> Oluştur</>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Sonuç Alanı */}
                    <div className="bg-[#1e293b]/40 backdrop-blur-md border border-slate-800 rounded-3xl p-6 shadow-xl min-h-[200px] flex flex-col">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <AlignLeft size={18} className="text-purple-400"/> Çıktı
                            </h3>
                            {generatedContent && (
                                <button 
                                    onClick={handleCopy}
                                    className="flex items-center gap-1.5 text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg transition-colors border border-slate-700"
                                >
                                    {isCopied ? <><CheckCircle2 size={14} className="text-emerald-400"/> Kopyalandı</> : <><Copy size={14} /> Kopyala</>}
                                </button>
                            )}
                        </div>
                        
                        <div className="flex-1 bg-slate-900/50 border border-slate-800 rounded-2xl p-4 text-slate-300 whitespace-pre-wrap leading-relaxed font-medium">
                            {generatedContent ? (
                                generatedContent
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-slate-500 italic text-sm py-12">
                                    <Sparkles size={32} className="mb-3 opacity-20" />
                                    Yeni bir içerik üretmek için formu doldurun...
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Sağ: Asistan Sohbeti & Geçmiş */}
                <div className="col-span-1 flex flex-col gap-6">
                    
                    {/* Sohbet */}
                    <div className="bg-gradient-to-b from-slate-800/60 to-slate-900/80 backdrop-blur-md border border-slate-800 rounded-3xl p-6 flex flex-col h-[400px] shadow-xl">
                        <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-700/50">
                            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
                                <Bot className="text-white" size={24} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-white leading-tight">DeepSeek Asistan</h3>
                                <span className="text-xs text-purple-400 font-medium">Fikir & Optimizasyon</span>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto mb-4 space-y-4 pr-2 scrollbar-thin scrollbar-thumb-slate-700">
                            {chatHistory.map((msg, index) => (
                                <div key={index} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                                    <div className={`max-w-[85%] rounded-2xl p-3 text-sm leading-relaxed ${
                                        msg.sender === 'user' 
                                        ? 'bg-purple-500 text-white font-medium rounded-tr-sm' 
                                        : 'bg-slate-800 border border-slate-700 text-slate-200 rounded-tl-sm'
                                    }`}>
                                        {msg.text}
                                    </div>
                                </div>
                            ))}
                            {isThinking && (
                                <div className="flex items-start">
                                    <div className="bg-slate-800 border border-slate-700 rounded-2xl rounded-tl-sm p-3 text-sm">
                                        <div className="flex gap-1.5 items-center">
                                            <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce"></div>
                                            <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                                            <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={chatEndRef} />
                        </div>

                        <form onSubmit={handleChat} className="relative mt-auto">
                            <input
                                type="text"
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                placeholder="Bir fikir veya başlık sor..."
                                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all placeholder:text-slate-600"
                            />
                            <button 
                                type="submit"
                                disabled={!chatInput.trim() || isThinking}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-purple-500 text-white rounded-lg hover:bg-purple-400 transition-colors disabled:opacity-50 disabled:bg-slate-700 disabled:text-slate-400"
                            >
                                <Send size={16} />
                            </button>
                        </form>
                    </div>

                    {/* Geçmiş */}
                    <div className="bg-[#1e293b]/40 backdrop-blur-md border border-slate-800 rounded-3xl p-6 shadow-xl flex-1 flex flex-col">
                        <h3 className="text-lg font-bold text-white mb-4">Son Üretilenler</h3>
                        <div className="space-y-3 flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-700">
                            {historyList.map(item => (
                                <div key={item.id} className="bg-slate-800/40 hover:bg-slate-800/60 transition-colors border border-slate-700/50 rounded-2xl p-3 flex items-center justify-between group cursor-pointer">
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <div className="w-8 h-8 rounded-lg bg-slate-700/50 flex items-center justify-center text-slate-400 group-hover:text-purple-400 group-hover:bg-purple-500/10 transition-colors shrink-0">
                                            {getPlatformIcon(item.platform)}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold text-slate-200 truncate">{item.title}</p>
                                            <p className="text-xs text-slate-500">{item.date}</p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end shrink-0">
                                        <span className="text-xs font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded border border-emerald-400/20">
                                            %{item.score}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ContentDashboard;
