import React, { useState, useEffect, useRef } from 'react';
import {
    Search,
    Globe,
    LineChart,
    Target,
    PieChart,
    BookOpen,
    Bot,
    Send,
    Loader2,
    Copy,
    CheckCircle2,
    AlignLeft,
    Youtube,
    TrendingUp,
    Lightbulb,
    BarChart3
} from 'lucide-react';
import { ResearchAgentService } from '../../services/researchAgent';

// Markdown renderer (basit)
const MarkdownBlock = ({ content }) => {
    const lines = content.split('\n');
    return (
        <div className="space-y-1">
            {lines.map((line, i) => {
                if (line.startsWith('## ')) {
                    return <h2 key={i} className="text-lg font-bold text-amber-400 mt-5 mb-2 border-b border-amber-400/20 pb-1">{line.replace('## ', '')}</h2>;
                } else if (line.startsWith('### ')) {
                    return <h3 key={i} className="text-base font-semibold text-white mt-3 mb-1">{line.replace('### ', '')}</h3>;
                } else if (line.startsWith('- ') || line.startsWith('* ')) {
                    return <p key={i} className="text-slate-300 text-sm pl-3 flex gap-2"><span className="text-amber-500 mt-1 shrink-0">•</span><span>{line.replace(/^[-*] /, '')}</span></p>;
                } else if (line.startsWith('**') && line.endsWith('**')) {
                    return <p key={i} className="font-bold text-white text-sm">{line.replace(/\*\*/g, '')}</p>;
                } else if (line.trim() === '') {
                    return <div key={i} className="h-1" />;
                } else {
                    // inline bold handling
                    const parts = line.split(/\*\*(.*?)\*\*/g);
                    return (
                        <p key={i} className="text-slate-300 text-sm leading-relaxed">
                            {parts.map((part, j) => j % 2 === 1 ? <strong key={j} className="text-white">{part}</strong> : part)}
                        </p>
                    );
                }
            })}
        </div>
    );
};

const ANALYSIS_TYPES = [
    { value: 'market',         label: 'Pazar & SWOT Analizi',       icon: BarChart3,   color: 'amber',   desc: 'Pazar büyüklüğü, hedef kitle' },
    { value: 'competitor',     label: 'Rakip Analizi',               icon: Target,      color: 'orange',  desc: 'Rakipler, boşluklar, fiyatlar' },
    { value: 'trend',          label: 'Trend & Gelecek Tahmini',     icon: TrendingUp,  color: 'rose',    desc: 'Yükselen trendler, 5 yıl tahmini' },
    { value: 'youtube_trend',  label: 'YouTube Trend Araştırması',   icon: Youtube,     color: 'red',     desc: 'Trend videolar, rakip kanallar' },
    { value: 'youtube_niche',  label: 'YouTube Niş Analizi',         icon: Lightbulb,   color: 'yellow',  desc: 'Niş seçimi, büyüme roadmap' },
];

const colorMap = {
    amber:  { bg: 'bg-amber-500/10',  border: 'border-amber-500/30',  text: 'text-amber-400',  ring: 'ring-amber-500/40',  active: 'bg-amber-500/20 border-amber-500/50' },
    orange: { bg: 'bg-orange-500/10', border: 'border-orange-500/30', text: 'text-orange-400', ring: 'ring-orange-500/40', active: 'bg-orange-500/20 border-orange-500/50' },
    rose:   { bg: 'bg-rose-500/10',   border: 'border-rose-500/30',   text: 'text-rose-400',   ring: 'ring-rose-500/40',   active: 'bg-rose-500/20 border-rose-500/50' },
    red:    { bg: 'bg-red-500/10',    border: 'border-red-500/30',    text: 'text-red-400',    ring: 'ring-red-500/40',    active: 'bg-red-500/20 border-red-500/50' },
    yellow: { bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', text: 'text-yellow-400', ring: 'ring-yellow-500/40', active: 'bg-yellow-500/20 border-yellow-500/50' },
};

const ResearchDashboard = () => {
    const [topic, setTopic] = useState('');
    const [analysisType, setAnalysisType] = useState('market');
    const [isResearching, setIsResearching] = useState(false);
    const [researchResult, setResearchResult] = useState('');
    const [isCopied, setIsCopied] = useState(false);
    const [reportCount, setReportCount] = useState(42);

    const [chatInput, setChatInput] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const [chatHistory, setChatHistory] = useState([
        {
            sender: 'ai',
            text: "Merhaba! Ben Araştırma Ajanı. Pazar analizi, rakip takibi ve YouTube niş stratejisi konularında sana yardımcı olabilirim. Bugün neyi araştıralım?"
        }
    ]);
    const chatEndRef = useRef(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [chatHistory, isThinking]);

    const selectedType = ANALYSIS_TYPES.find(t => t.value === analysisType);
    const colors = colorMap[selectedType?.color || 'amber'];
    const isYoutube = analysisType === 'youtube_trend' || analysisType === 'youtube_niche';

    const handleResearch = async (e) => {
        e.preventDefault();
        if (!topic.trim()) return;
        setIsResearching(true);
        setResearchResult('');
        try {
            const result = await ResearchAgentService.conductResearch(topic, analysisType);
            setResearchResult(result);
            setReportCount(prev => prev + 1);
        } catch (error) {
            setResearchResult(`❌ Hata: ${error.message}\n\nLütfen API anahtarınızı ve internet bağlantınızı kontrol edin.`);
        } finally {
            setIsResearching(false);
            setIsCopied(false);
        }
    };

    const handleCopy = () => {
        if (researchResult) {
            navigator.clipboard.writeText(researchResult);
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        }
    };

    const handleChat = async (e) => {
        e.preventDefault();
        if (!chatInput.trim() || isThinking) return;
        const msg = chatInput.trim();
        setChatInput('');
        setChatHistory(prev => [...prev, { sender: 'user', text: msg }]);
        setIsThinking(true);
        try {
            const response = await ResearchAgentService.chat(msg);
            setChatHistory(prev => [...prev, { sender: 'ai', text: response }]);
        } catch {
            setChatHistory(prev => [...prev, { sender: 'ai', text: "Bağlantı hatası oluştu." }]);
        } finally {
            setIsThinking(false);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500 pb-12">

            {/* Header */}
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Araştırma Ajanı</h2>
                    <p className="text-slate-400">Pazar analizi, rakip takibi, YouTube niş & trend araştırması</p>
                </div>
                <div className="bg-amber-500/20 text-amber-400 border border-amber-500/30 px-4 py-2 rounded-xl flex items-center gap-2 font-bold shadow-[0_0_15px_rgba(245,158,11,0.2)]">
                    <Globe size={18} />
                    Data Oracle Aktif
                </div>
            </div>

            {/* Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Oluşturulan Rapor', value: reportCount, icon: BookOpen, color: 'text-amber-400', glow: 'bg-amber-500/10' },
                    { label: 'İncelenen Pazar',   value: 18,          icon: Target,   color: 'text-orange-400', glow: 'bg-orange-500/10' },
                    { label: 'Veri Güvenilirliği',value: '%98',        icon: PieChart, color: 'text-emerald-400', glow: 'bg-emerald-500/10' },
                ].map((m, i) => (
                    <div key={i} className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 p-6 rounded-3xl relative overflow-hidden group">
                        <div className={`absolute top-0 right-0 w-32 h-32 ${m.glow} blur-3xl group-hover:opacity-150 transition-all`}></div>
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-700">
                                <m.icon className={m.color} size={22} />
                            </div>
                            <span className="text-slate-400 font-medium">{m.label}</span>
                        </div>
                        <div className="text-4xl font-bold text-white tracking-tight">{m.value}</div>
                    </div>
                ))}
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Sol: Form + Sonuç */}
                <div className="col-span-1 lg:col-span-2 space-y-6">

                    {/* Form Kartı */}
                    <div className="bg-[#1e293b]/40 backdrop-blur-md border border-slate-800 rounded-3xl p-6 shadow-xl">
                        <div className="flex items-center gap-2 mb-6">
                            <Search className="text-amber-400" size={24} />
                            <h3 className="text-xl font-bold text-white">Yeni Araştırma Başlat</h3>
                        </div>

                        <form onSubmit={handleResearch} className="space-y-5">
                            {/* Analiz Tipi Seçici - Kart Grid */}
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-3">Analiz Tipi</label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {ANALYSIS_TYPES.map((type) => {
                                        const c = colorMap[type.color];
                                        const isActive = analysisType === type.value;
                                        return (
                                            <button
                                                key={type.value}
                                                type="button"
                                                onClick={() => setAnalysisType(type.value)}
                                                className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all duration-200 ${
                                                    isActive
                                                        ? `${c.active} ${c.text} shadow-lg`
                                                        : 'border-slate-700/50 bg-slate-900/40 text-slate-400 hover:bg-slate-800/60 hover:text-white'
                                                }`}
                                            >
                                                <type.icon size={18} className={isActive ? c.text : 'text-slate-500'} />
                                                <div>
                                                    <p className="text-sm font-semibold leading-tight">{type.label}</p>
                                                    <p className={`text-xs mt-0.5 ${isActive ? 'opacity-80' : 'text-slate-500'}`}>{type.desc}</p>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Konu Girişi */}
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2">
                                    {isYoutube ? '🎬 Niş / Kanal Fikri / Konu' : 'Sektör, Şirket veya Trend'}
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    placeholder={
                                        analysisType === 'youtube_trend'  ? 'Örn: Yapay zeka araçları, Kripto para, Kişisel gelişim...' :
                                        analysisType === 'youtube_niche'  ? 'Örn: Teknoloji yorumları, Vlog, Yemek kanalı, Finans...' :
                                        analysisType === 'competitor'     ? 'Örn: Shopify rakipleri, Türk e-ticaret platformları...' :
                                        'Örn: Elektrikli araç pazarı, B2B SaaS trendleri...'
                                    }
                                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isResearching || !topic.trim()}
                                className={`w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white px-4 py-4 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 shadow-lg shadow-amber-500/20 active:scale-[0.98]`}
                            >
                                {isResearching ? (
                                    <><Loader2 className="animate-spin" size={20} /> Analiz Yapılıyor...</>
                                ) : (
                                    <>
                                        {isYoutube ? <Youtube size={20} /> : <LineChart size={20} />}
                                        {isYoutube ? 'YouTube Araştırması Başlat' : 'Analizi Başlat'}
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Sonuç Alanı */}
                    <div className="bg-[#1e293b]/40 backdrop-blur-md border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col min-h-[300px]">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <AlignLeft size={18} className="text-amber-400" /> Araştırma Raporu
                            </h3>
                            {researchResult && (
                                <button
                                    onClick={handleCopy}
                                    className="flex items-center gap-1.5 text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg transition-colors border border-slate-700"
                                >
                                    {isCopied
                                        ? <><CheckCircle2 size={14} className="text-emerald-400" /> Kopyalandı</>
                                        : <><Copy size={14} /> Raporu Kopyala</>}
                                </button>
                            )}
                        </div>

                        <div className="flex-1 bg-slate-900/50 border border-slate-800 rounded-2xl p-5 overflow-y-auto max-h-[650px] scrollbar-thin scrollbar-thumb-slate-700">
                            {isResearching ? (
                                <div className="h-full flex flex-col items-center justify-center gap-4 py-16">
                                    <div className="w-16 h-16 rounded-full border-4 border-amber-500/20 border-t-amber-500 animate-spin" />
                                    <p className="text-slate-400 text-sm animate-pulse">Veriler derleniyor, analiz yapılıyor...</p>
                                </div>
                            ) : researchResult ? (
                                <MarkdownBlock content={researchResult} />
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-slate-500 italic text-sm py-16">
                                    <Globe size={48} className="mb-4 opacity-20" />
                                    Bir analiz tipi seçin ve araştırma konusunu girin.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Sağ: Chat */}
                <div className="col-span-1">
                    <div className="bg-gradient-to-b from-slate-800/60 to-slate-900/80 backdrop-blur-md border border-slate-800 rounded-3xl p-6 flex flex-col h-full min-h-[600px] shadow-xl">
                        <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-700/50">
                            <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/20">
                                <Bot className="text-white" size={22} />
                            </div>
                            <div>
                                <h3 className="text-base font-bold text-white leading-tight">Araştırma Asistanı</h3>
                                <span className="text-xs text-amber-400 font-medium">Hızlı Yanıt · YT Stratejisti</span>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto mb-4 space-y-3 pr-1 scrollbar-thin scrollbar-thumb-slate-700">
                            {chatHistory.map((msg, i) => (
                                <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[88%] rounded-2xl px-3 py-2.5 text-sm leading-relaxed ${
                                        msg.sender === 'user'
                                            ? 'bg-amber-600 text-white font-medium rounded-tr-sm'
                                            : 'bg-slate-800 border border-slate-700 text-slate-200 rounded-tl-sm'
                                    }`}>
                                        {msg.text}
                                    </div>
                                </div>
                            ))}
                            {isThinking && (
                                <div className="flex justify-start">
                                    <div className="bg-slate-800 border border-slate-700 rounded-2xl rounded-tl-sm px-3 py-2.5">
                                        <div className="flex gap-1.5">
                                            {[0, 0.15, 0.3].map((d, i) => (
                                                <div key={i} className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: `${d}s` }} />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={chatEndRef} />
                        </div>

                        {/* Hızlı sorular */}
                        <div className="mb-3 flex flex-wrap gap-1.5">
                            {['YouTube niş öner', 'Trend konular neler?', 'Rakip nasıl analiz edilir?'].map(q => (
                                <button
                                    key={q}
                                    onClick={() => setChatInput(q)}
                                    className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-amber-400 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors"
                                >
                                    {q}
                                </button>
                            ))}
                        </div>

                        <form onSubmit={handleChat} className="relative">
                            <input
                                type="text"
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                placeholder="Bir niş öner, trend sor..."
                                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all placeholder:text-slate-600"
                            />
                            <button
                                type="submit"
                                disabled={!chatInput.trim() || isThinking}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-amber-500 text-white rounded-lg hover:bg-amber-400 transition-colors disabled:opacity-40 disabled:bg-slate-700"
                            >
                                <Send size={15} />
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResearchDashboard;
