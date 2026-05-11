import React, { useState } from "react";
import FinanceDashboard from './components/Finance/FinanceDashboard';
import ContentDashboard from './components/Content/ContentDashboard';
import CodeDashboard from './components/Code/CodeDashboard';
import ResearchDashboard from './components/Research/ResearchDashboard';
import {
    LayoutDashboard,
    Wallet,
    PenTool,
    Search,
    Code2,
    Settings,
    ChevronRight,
    TrendingUp,
    MessageSquare,
    Zap
} from "lucide-react";

const App = () => {
    const [activeTab, setActiveTab] = useState("dashboard");

    const agents = [
        { id: "finance", name: "Finans Ajanı", icon: Wallet, color: "from-emerald-400 to-cyan-500", desc: "Gelir-gider takibi ve bütçe analizi" },
        { id: "content", name: "İçerik Ajanı", icon: PenTool, color: "from-purple-500 to-pink-500", desc: "Sosyal medya içerik üretimi ve SEO" },
        { id: "research", name: "Araştırma Ajanı", icon: Search, color: "from-amber-400 to-orange-500", desc: "Pazar analizi ve trend takibi" },
        { id: "code", name: "Kod Ajanı", icon: Code2, color: "from-blue-500 to-indigo-600", desc: "Teknik danışmanlık ve kod yardımı" },
    ];

    return (
        <div className="min-h-screen bg-[#0f172a] text-slate-200 flex font-sans selection:bg-cyan-500/30">
            {/* Sidebar */}
            <aside className="w-64 bg-[#1e293b]/50 backdrop-blur-xl border-r border-slate-800 flex flex-col hidden md:flex">
                <div className="p-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/20">
                            <Zap className="text-white w-6 h-6 fill-current" />
                        </div>
                        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight">NexusAI</h1>
                    </div>
                </div>

                <nav className="flex-1 px-4 space-y-2 mt-4">
                    <button
                        onClick={() => setActiveTab("dashboard")}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${activeTab === "dashboard" ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.1)]" : "hover:bg-slate-800 text-slate-400"}`}
                    >
                        <LayoutDashboard size={20} />
                        <span className="font-medium">Panel</span>
                    </button>

                    <div className="pt-4 pb-2 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Ajanlar</div>

                    {agents.map((agent) => (
                        <button
                            key={agent.id}
                            onClick={() => setActiveTab(agent.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${activeTab === agent.id ? "bg-slate-800 text-white border border-slate-700" : "hover:bg-slate-800 text-slate-400"}`}
                        >
                            <agent.icon size={20} />
                            <span className="font-medium">{agent.name}</span>
                        </button>
                    ))}
                </nav>

                <div className="p-4 border-t border-slate-800">
                    <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-800 text-slate-400 transition-colors">
                        <Settings size={20} />
                        <span className="font-medium">Ayarlar</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-4 md:p-8">
                <header className="flex justify-between items-center mb-8">
                    <div>
                        <h2 className="text-3xl font-bold text-white mb-1">Merhaba! 👋</h2>
                        <p className="text-slate-400">Bugün hangi ajanla çalışmak istersin?</p>
                    </div>
                    <div className="flex gap-4">
                        <div className="bg-slate-800/50 p-2 rounded-full border border-slate-700">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-500 border-2 border-slate-700 shadow-xl"></div>
                        </div>
                    </div>
                </header>

                {activeTab === "dashboard" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {agents.map((agent) => (
                            <div
                                key={agent.id}
                                onClick={() => setActiveTab(agent.id)}
                                className="group relative bg-[#1e293b]/40 backdrop-blur-md border border-slate-800 p-6 rounded-3xl hover:border-slate-600 transition-all duration-500 cursor-pointer overflow-hidden shadow-2xl"
                            >
                                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${agent.color} opacity-0 group-hover:opacity-10 blur-3xl transition-opacity duration-500`}></div>

                                <div className={`w-14 h-14 bg-gradient-to-br ${agent.color} rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-500`}>
                                    <agent.icon size={28} className="text-white" />
                                </div>

                                <h3 className="text-xl font-bold text-white mb-2">{agent.name}</h3>
                                <p className="text-slate-400 text-sm leading-relaxed mb-6">{agent.desc}</p>

                                <div className="flex items-center text-cyan-400 text-sm font-bold group-hover:gap-2 transition-all">
                                    Başlat <ChevronRight size={16} />
                                </div>
                            </div>
                        ))}

                        <div className="col-span-1 md:col-span-2 lg:col-span-3 bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-800 p-8 rounded-[2.5rem] shadow-2xl flex flex-col justify-between">
                            <div>
                                <div className="flex items-center gap-2 mb-4">
                                    <TrendingUp className="text-cyan-400" size={20} />
                                    <span className="text-cyan-400 font-bold uppercase tracking-widest text-xs">Haftalık Bakış</span>
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-4">AI Performans Analizi</h3>
                                <p className="text-slate-400 leading-relaxed max-w-md">
                                    Ajanların bu hafta toplam 42 görev tamamladı. En aktif ajanınız %35 ile İçerik Ajanı oldu.
                                </p>
                            </div>
                            <div className="mt-8 flex gap-4">
                                <button
                                    onClick={() => setActiveTab("research")}
                                    className="bg-cyan-500 hover:bg-cyan-400 text-[#0f172a] font-bold px-8 py-3 rounded-2xl transition-all shadow-lg shadow-cyan-500/20 active:scale-95"
                                >
                                    Raporu Görüntüle →
                                </button>
                            </div>
                        </div>

                        <div className="col-span-1 bg-[#1e293b]/40 backdrop-blur-md border border-slate-800 p-6 rounded-[2.5rem] flex flex-col items-center justify-center text-center">
                            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4 border border-slate-700">
                                <MessageSquare className="text-slate-400" />
                            </div>
                            <h4 className="font-bold text-white mb-2">Destek</h4>
                            <p className="text-slate-400 text-sm mb-4">Bir sorunuz mu var?</p>
                            <button onClick={() => setActiveTab("content")} className="text-cyan-400 font-bold text-sm hover:underline">Sohbeti Başlat →</button>
                        </div>
                    </div>
                )}

                {/* FİNANS AJANI EKRANI */}
                {activeTab === "finance" && (
                    <FinanceDashboard />
                )}

                {/* İÇERİK AJANI EKRANI */}
                {activeTab === "content" && (
                    <ContentDashboard />
                )}

                {/* KOD AJANI EKRANI */}
                {activeTab === "code" && (
                    <CodeDashboard />
                )}

                {/* ARAŞTIRMA AJANI EKRANI */}
                {activeTab === "research" && (
                    <ResearchDashboard />
                )}

                {/* DİĞER YAPIM AŞAMASINDAKİ SAYFALAR */}
                {activeTab !== "dashboard" && activeTab !== "finance" && activeTab !== "content" && activeTab !== "code" && activeTab !== "research" && (
                    <div className="bg-[#1e293b]/40 backdrop-blur-md border border-slate-800 rounded-3xl p-12 text-center min-h-[500px] flex flex-col items-center justify-center">
                        <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mb-6 animate-pulse">
                            <Zap className="text-cyan-500 w-12 h-12" />
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-4 uppercase tracking-tighter">
                            {agents.find(a => a.id === activeTab)?.name} Modülü
                        </h2>
                        <p className="text-slate-400 max-w-md mx-auto mb-8">
                            Bu modül şu an yapım aşamasında. Antigravity ve AI entegrasyonu için hazır durumda!
                        </p>
                        <button
                            onClick={() => setActiveTab("dashboard")}
                            className="text-slate-400 hover:text-white transition-colors"
                        >
                            ← Panele Geri Dön
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
};

export default App;
