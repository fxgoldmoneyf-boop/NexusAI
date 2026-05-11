import React, { useState, useEffect, useRef } from 'react';
import {
    Code2,
    Terminal,
    Cpu,
    Play,
    CheckCircle2,
    Bot,
    Send,
    Loader2,
    Bug,
    Zap,
    Copy,
    AlertTriangle,
    Info,
    Braces
} from 'lucide-react';
import { CodeAgentService } from '../../services/codeAgent';

const CodeDashboard = () => {
    // Metrics
    const metrics = {
        linesOptimized: 12450,
        bugsFixed: 84,
        healthScore: 92
    };

    // Form State
    const [codeSnippet, setCodeSnippet] = useState('');
    
    // Analysis State
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState(null);
    const [isCopied, setIsCopied] = useState(false);

    // Chat State
    const [chatInput, setChatInput] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const [chatHistory, setChatHistory] = useState([
        {
            sender: 'ai',
            text: "Merhaba! Ben Antigravity Kod Ajanı. Sistem mimarisi, refactoring, hata ayıklama veya kod yazma konusunda sana nasıl yardımcı olabilirim?"
        }
    ]);
    const chatEndRef = useRef(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [chatHistory, isThinking]);

    const handleAnalyze = async (e) => {
        e.preventDefault();
        if (!codeSnippet.trim()) return;
        
        setIsAnalyzing(true);
        setAnalysisResult(null);
        
        try {
            const result = await CodeAgentService.analyzeCode(codeSnippet);
            setAnalysisResult(result);
        } catch (error) {
            console.error("Kod analizi sırasında hata oluştu", error);
        } finally {
            setIsAnalyzing(false);
            setIsCopied(false);
        }
    };

    const handleCopy = () => {
        if (analysisResult?.optimizedCode) {
            navigator.clipboard.writeText(analysisResult.optimizedCode);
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
            const response = await CodeAgentService.chat(msg);
            setChatHistory(prev => [...prev, { sender: 'ai', text: response }]);
        } catch (error) {
            setChatHistory(prev => [...prev, { sender: 'ai', text: "Sistem hatası: Ajan ile bağlantı kurulamadı." }]);
        } finally {
            setIsThinking(false);
        }
    };

    const getIssueIcon = (type) => {
        switch(type) {
            case 'error': return <Bug size={16} className="text-red-400" />;
            case 'warning': return <AlertTriangle size={16} className="text-amber-400" />;
            case 'info': return <Info size={16} className="text-blue-400" />;
            default: return <Code2 size={16} />;
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500 pb-12">
            
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Kod Ajanı</h2>
                    <p className="text-slate-400">Antigravity AI destekli teknik danışmanlık, code review ve optimizasyon</p>
                </div>
                <div className="bg-blue-500/20 text-blue-400 border border-blue-500/30 px-4 py-2 rounded-xl flex items-center gap-2 font-bold shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                    <Cpu size={18} />
                    Antigravity Engine Aktif
                </div>
            </div>

            {/* Özet Kartları */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl group-hover:bg-blue-500/20 transition-all"></div>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-700">
                            <Braces className="text-blue-400" />
                        </div>
                        <span className="text-slate-400 font-medium">Optimize Edilen Satır</span>
                    </div>
                    <div className="text-4xl font-bold text-white tracking-tight">{metrics.linesOptimized.toLocaleString()}</div>
                </div>

                <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-3xl group-hover:bg-indigo-500/20 transition-all"></div>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-700">
                            <Bug className="text-indigo-400" />
                        </div>
                        <span className="text-slate-400 font-medium">Çözülen Hata</span>
                    </div>
                    <div className="text-3xl font-bold text-white tracking-tight">{metrics.bugsFixed}</div>
                </div>

                <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl group-hover:bg-emerald-500/20 transition-all"></div>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-700">
                            <CheckCircle2 className="text-emerald-400" />
                        </div>
                        <span className="text-slate-400 font-medium">Proje Sağlık Skoru</span>
                    </div>
                    <div className="text-3xl font-bold text-white tracking-tight">%{metrics.healthScore}</div>
                </div>
            </div>

            {/* Main Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Sol: Code Analyzer */}
                <div className="col-span-1 lg:col-span-2 space-y-6">
                    <div className="bg-[#1e293b]/40 backdrop-blur-md border border-slate-800 rounded-3xl p-6 shadow-xl">
                        <div className="flex items-center gap-2 mb-6">
                            <Zap className="text-blue-400" size={24} />
                            <h3 className="text-xl font-bold text-white">Akıllı Kod Analizi</h3>
                        </div>

                        <form onSubmit={handleAnalyze} className="space-y-4">
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="text-sm font-medium text-slate-400">İncelenecek Kodu Yapıştırın</label>
                                    <span className="text-xs text-slate-500 font-mono">JS, TS, Python, React</span>
                                </div>
                                <div className="relative group">
                                    <div className="absolute top-3 left-3 text-slate-500">
                                        <Terminal size={18} />
                                    </div>
                                    <textarea 
                                        required
                                        value={codeSnippet}
                                        onChange={(e) => setCodeSnippet(e.target.value)}
                                        placeholder="function calculateTotal(items) {&#10;  var total = 0;&#10;  // ...&#10;}"
                                        className="w-full bg-[#0f172a] border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-slate-300 font-mono text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all min-h-[200px] scrollbar-thin scrollbar-thumb-slate-700"
                                        spellCheck="false"
                                    />
                                </div>
                            </div>

                            <button 
                                type="submit"
                                disabled={isAnalyzing || !codeSnippet.trim()}
                                className="w-full mt-4 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white px-4 py-4 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 shadow-lg shadow-blue-500/25 active:scale-[0.98]"
                            >
                                {isAnalyzing ? (
                                    <><Loader2 className="animate-spin" size={20} /> Antigravity Analiz Ediyor...</>
                                ) : (
                                    <><Play size={20} className="fill-current" /> Code Review Başlat</>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Sonuç Alanı */}
                    {analysisResult && (
                        <div className="bg-[#1e293b]/40 backdrop-blur-md border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                            
                            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                    <Code2 size={18} className="text-blue-400"/> Analiz Raporu
                                </h3>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-slate-400">Kalite Skoru:</span>
                                    <span className={`font-bold text-lg ${analysisResult.score > 80 ? 'text-emerald-400' : analysisResult.score > 60 ? 'text-amber-400' : 'text-red-400'}`}>
                                        {analysisResult.score}/100
                                    </span>
                                </div>
                            </div>

                            {/* Issues List */}
                            {analysisResult.issues && analysisResult.issues.length > 0 && (
                                <div className="space-y-3">
                                    <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Tespit Edilen Bulgular</h4>
                                    <div className="space-y-2">
                                        {analysisResult.issues.map((issue, idx) => (
                                            <div key={idx} className="flex items-start gap-3 bg-slate-900/50 p-3 rounded-xl border border-slate-800/50">
                                                <div className="mt-0.5">{getIssueIcon(issue.type)}</div>
                                                <div>
                                                    <span className="text-xs font-mono text-slate-500 mb-1 block">Satır: {issue.line}</span>
                                                    <p className="text-sm text-slate-300">{issue.message}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Optimized Code */}
                            {analysisResult.optimizedCode && (
                                <div className="space-y-3 pt-2">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Optimize Edilmiş Kod</h4>
                                        <button 
                                            onClick={handleCopy}
                                            className="flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg transition-colors border border-slate-700"
                                        >
                                            {isCopied ? <><CheckCircle2 size={14} className="text-emerald-400"/> Kopyalandı</> : <><Copy size={14} /> Kodu Kopyala</>}
                                        </button>
                                    </div>
                                    <div className="bg-[#0f172a] p-4 rounded-xl border border-slate-700/50 overflow-x-auto">
                                        <pre className="text-sm font-mono text-emerald-400/90 leading-relaxed">
                                            <code>{analysisResult.optimizedCode}</code>
                                        </pre>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Sağ: Asistan Sohbeti */}
                <div className="col-span-1 flex flex-col gap-6">
                    
                    {/* Sohbet */}
                    <div className="bg-gradient-to-b from-slate-800/60 to-slate-900/80 backdrop-blur-md border border-slate-800 rounded-3xl p-6 flex flex-col h-[600px] lg:h-full shadow-xl">
                        <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-700/50">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                                <Bot className="text-white" size={24} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-white leading-tight">Mühendis Ajan</h3>
                                <span className="text-xs text-blue-400 font-medium">Antigravity Core</span>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto mb-4 space-y-4 pr-2 scrollbar-thin scrollbar-thumb-slate-700">
                            {chatHistory.map((msg, index) => (
                                <div key={index} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                                    <div className={`max-w-[85%] rounded-2xl p-3 text-sm leading-relaxed ${
                                        msg.sender === 'user' 
                                        ? 'bg-blue-600 text-white font-medium rounded-tr-sm' 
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
                                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></div>
                                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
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
                                placeholder="Mimari soru sor veya hata logunu yapıştır..."
                                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-600"
                            />
                            <button 
                                type="submit"
                                disabled={!chatInput.trim() || isThinking}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors disabled:opacity-50 disabled:bg-slate-700 disabled:text-slate-400"
                            >
                                <Send size={16} />
                            </button>
                        </form>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default CodeDashboard;
