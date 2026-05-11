import React, { useState, useEffect, useRef } from 'react';
import {
    ArrowUpRight,
    ArrowDownRight,
    Wallet,
    Plus,
    MessageSquare,
    Bot,
    X,
    Loader2,
    Send,
    Bell,
    CalendarClock,
    AlertCircle,
    Trash2
} from 'lucide-react';
import { AntigravityDB } from '../../services/antigravity';
import { ClaudeService } from '../../services/claude';
import MonthlyChart from './MonthlyChart';

const FinanceDashboard = () => {
    const [balance, setBalance] = useState(0);
    const [income, setIncome] = useState(0);
    const [expense, setExpense] = useState(0);
    
    const [recentTransactions, setRecentTransactions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // Yaklaşan Ödemeler State'i
    const [upcomingPayments, setUpcomingPayments] = useState([]);
    
    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        amount: '',
        type: 'out',
        category: '',
        date: new Date().toISOString().split('T')[0],
        isRecurring: false // Yeni eklendi: Düzenli ödeme mi?
    });

    // Filtreleme State
    const [filterType, setFilterType] = useState('all'); // 'all', 'in', 'out'
    const [filterCategory, setFilterCategory] = useState('all');
    const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);

    // Claude Chat State
    const [chatInput, setChatInput] = useState('');
    const [chatHistory, setChatHistory] = useState([]);
    const [isClaudeThinking, setIsClaudeThinking] = useState(false);
    const chatEndRef = useRef(null);
    const paymentsRef = useRef(null);

    // Ödeme Modalı State'leri
    const [isPayModalOpen, setIsPayModalOpen] = useState(false);
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [payAmount, setPayAmount] = useState('');

    // Ekstre Modalı State
    const [isStatementOpen, setIsStatementOpen] = useState(false);

    // Otomatik kaydırma
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [chatHistory, isClaudeThinking]);

    // Verileri Yükle
    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            const txns = await AntigravityDB.getTransactions('user_1');
            const payments = await AntigravityDB.getUpcomingPayments();
            
            setRecentTransactions(txns);
            setUpcomingPayments(payments);
            
            // Toplamları hesapla
            let totalIncome = 0;
            let totalExpense = 0;
            txns.forEach(t => {
                if(t.type === 'in') totalIncome += t.amount;
                else totalExpense += t.amount;
            });
            
            setIncome(totalIncome);
            setExpense(totalExpense);
            setBalance(totalIncome - totalExpense);

            // Claude Başlangıç Mesajı
            if (txns.length === 0) {
                setChatHistory([{
                    sender: 'claude',
                    text: "Merhaba! Ben senin yapay zeka finans asistanınım. Şu an hiç işlem verin bulunmuyor. Gelir ve giderlerini eklemeye başladığında sana bütçe analizi ve tasarruf önerileri sunabilirim.",
                    type: "normal"
                }]);
            } else {
                setChatHistory([{
                    sender: 'claude',
                    text: "Merhaba! Finansal verilerini inceledim. Sana bütçenle ilgili nasıl yardımcı olabilirim?",
                    type: "suggestion"
                }]);
            }

            setIsLoading(false);
        };
        loadData();
    }, []);

    // Eksik tarihli verileri otomatik düzeltme (Migration)
    useEffect(() => {
        const fixMissingDates = async () => {
            const payments = await AntigravityDB.getUpcomingPayments();
            let changed = false;
            const fixedPayments = payments.map(p => {
                if (p.dueDate === "Gelecek Ay") {
                    changed = true;
                    return {
                        ...p,
                        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('tr-TR'),
                        daysLeft: 30
                    };
                }
                return p;
            });
            if (changed) {
                setUpcomingPayments(fixedPayments);
                await AntigravityDB.savePayments(fixedPayments);
            }
        };
        if (upcomingPayments.length > 0) fixMissingDates();
    }, [upcomingPayments.length]);

    const handleResetData = async () => {
        if (window.confirm("Tüm finans verileriniz sıfırlanacak. Bu işlem geri alınamaz. Emin misiniz?")) {
            await AntigravityDB.resetData();
            window.location.reload(); // Sayfayı yenileyerek temiz state ile başlamasını sağla
        }
    };

    const handleAddTransaction = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        try {
            if (!formData.isRecurring) {
                // Sadece düzenli olmayan (tek seferlik) işlemleri hemen kaydet
                const newTxn = await AntigravityDB.addTransaction({
                    ...formData,
                    amount: parseFloat(formData.amount),
                    date: new Date(formData.date).toLocaleDateString('tr-TR')
                });
                
                setRecentTransactions([newTxn, ...recentTransactions]);
                
                if(formData.type === 'in') {
                    setBalance(b => b + parseFloat(formData.amount));
                    setIncome(i => i + parseFloat(formData.amount));
                } else {
                    setBalance(b => b - parseFloat(formData.amount));
                    setExpense(ex => ex + parseFloat(formData.amount));
                }
            }
            
            // Eğer düzenli ödeme/fatura olarak işaretlendiyse sadece yaklaşan ödemelere ekle
            if (formData.isRecurring) {
                const daysLeft = Math.ceil((new Date(formData.date) - new Date()) / (1000 * 60 * 60 * 24));
                const newPayment = {
                    id: Date.now(),
                    name: formData.name,
                    amount: parseFloat(formData.amount),
                    category: formData.category, // Kategori bilgisini sakla
                    dueDate: new Date(formData.date).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }),
                    daysLeft: daysLeft,
                    type: daysLeft <= 3 ? "urgent" : daysLeft <= 7 ? "warning" : "normal"
                };
                const updatedPayments = [...upcomingPayments, newPayment];
                setUpcomingPayments(updatedPayments);
                await AntigravityDB.savePayments(updatedPayments);
            }
            
            setIsModalOpen(false);
            setFormData({ 
                name: '', 
                amount: '', 
                type: 'out', 
                category: '', 
                date: new Date().toISOString().split('T')[0],
                isRecurring: false 
            });
        } catch (error) {
            console.error("İşlem eklenirken hata:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteTransaction = async (id) => {
        if (window.confirm("Bu işlemi silmek istediğinize emin misiniz?")) {
            await AntigravityDB.deleteTransaction(id);
            setRecentTransactions(prev => prev.filter(t => t.id !== id));
            
            // Bakiyeyi güncelle
            const txn = recentTransactions.find(t => t.id === id);
            if (txn) {
                if (txn.type === 'in') {
                    setBalance(b => b - txn.amount);
                    setIncome(i => i - txn.amount);
                } else {
                    setBalance(b => b + txn.amount);
                    setExpense(e => e - txn.amount);
                }
            }
        }
    };

    const handleDeletePayment = async (id) => {
        if (window.confirm("Bu ödemeyi silmek istediğinize emin misiniz?")) {
            await AntigravityDB.deletePayment(id);
            setUpcomingPayments(prev => prev.filter(p => p.id !== id));
        }
    };

    const handlePayPayment = (payment) => {
        setSelectedPayment(payment);
        setPayAmount(payment.amount.toString());
        setIsPayModalOpen(true);
    };

    const handleConfirmPayment = async (e) => {
        e.preventDefault();
        if (!selectedPayment || !payAmount) return;

        const amountToPay = parseFloat(payAmount);
        try {
            // 1. İşlem olarak ekle
            const newTxn = await AntigravityDB.addTransaction({
                name: selectedPayment.name + " (Ödeme)",
                amount: amountToPay,
                type: 'out',
                category: selectedPayment.category || 'Fatura', // Orijinal kategoriyi kullan
                date: new Date().toLocaleDateString('tr-TR')
            });

            // 2. State'leri güncelle
            setRecentTransactions([newTxn, ...recentTransactions]);
            setBalance(b => b - amountToPay);
            setExpense(e => e + amountToPay);

            // 3. Bekleyenlerden sil veya güncelle
            if (amountToPay >= selectedPayment.amount) {
                // Tamamı ödendi
                await AntigravityDB.deletePayment(selectedPayment.id);
                setUpcomingPayments(prev => prev.filter(p => p.id !== selectedPayment.id));
            } else {
                // Kısmi ödeme
                const remaining = selectedPayment.amount - amountToPay;
                await AntigravityDB.updatePayment(selectedPayment.id, { amount: remaining });
                setUpcomingPayments(prev => prev.map(p => p.id === selectedPayment.id ? { ...p, amount: remaining } : p));
            }
            
            setIsPayModalOpen(false);
            setSelectedPayment(null);
            setPayAmount('');
        } catch (error) {
            console.error("Ödeme yapılırken hata:", error);
        }
    };

    const handleAskClaude = async (e) => {
        e.preventDefault();
        if (!chatInput.trim() || isClaudeThinking) return;

        const userMsg = chatInput.trim();
        setChatInput('');
        setChatHistory(prev => [...prev, { sender: 'user', text: userMsg }]);
        setIsClaudeThinking(true);

        try {
            const financialContext = {
                balance,
                income,
                expense,
                upcomingPayments,
                transactions: recentTransactions
            };
            const response = await ClaudeService.askFinanceQuestion(userMsg, financialContext);
            setChatHistory(prev => [...prev, { sender: 'claude', text: response.text, type: response.type }]);
        } catch (error) {
            setChatHistory(prev => [...prev, { sender: 'claude', text: "Üzgünüm, şu an bağlantı kuramıyorum.", type: "error" }]);
        } finally {
            setIsClaudeThinking(false);
        }
    };

    const urgentPaymentsCount = upcomingPayments.filter(p => p.daysLeft <= 3).length;

    return (
        <div className="space-y-6 animate-in fade-in duration-500 pb-12">
            
            {/* Bildirim Banner'ı (Eğer acil ödeme varsa) */}
            {urgentPaymentsCount > 0 && (
                <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 flex items-center justify-between shadow-[0_0_15px_rgba(244,63,94,0.1)]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-rose-500/20 rounded-full flex items-center justify-center animate-pulse">
                            <Bell className="text-rose-400" size={20} />
                        </div>
                        <div>
                            <h4 className="text-rose-400 font-bold">Yaklaşan Ödemeleriniz Var!</h4>
                            <p className="text-sm text-slate-300">Ödeme günü gelen veya yaklaşan <span className="font-bold text-white">{urgentPaymentsCount} adet</span> faturanız/borcunuz bulunuyor.</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => paymentsRef.current?.scrollIntoView({ behavior: 'smooth' })}
                        className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl transition-colors text-sm shadow-lg shadow-rose-500/20 active:scale-95"
                    >
                        Ödemeleri Gör
                    </button>
                </div>
            )}

            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Finans Ajanı</h2>
                    <p className="text-slate-400">Yapay zeka destekli bütçe yönetimi ve analiz</p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={handleResetData}
                        className="bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700 px-4 py-3 rounded-xl flex items-center gap-2 transition-all active:scale-95"
                        title="Tüm verileri sıfırla"
                    >
                        <Trash2 size={20} />
                        <span className="text-sm font-bold">Sıfırla</span>
                    </button>
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold px-6 py-3 rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
                    >
                        <Plus size={20} />
                        <span>Yeni İşlem</span>
                    </button>
                </div>
            </div>

            {/* Özet Kartları */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 blur-3xl group-hover:bg-cyan-500/20 transition-all"></div>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-700">
                            <Wallet className="text-cyan-400" />
                        </div>
                        <span className="text-slate-400 font-medium text-sm">Toplam Bakiye</span>
                    </div>
                    <div className="text-3xl font-bold text-white tracking-tight">
                        ₺{balance.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                    </div>
                </div>

                <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl group-hover:bg-emerald-500/20 transition-all"></div>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-700">
                            <ArrowUpRight className="text-emerald-400" />
                        </div>
                        <span className="text-slate-400 font-medium text-sm">Aylık Gelir</span>
                    </div>
                    <div className="text-3xl font-bold text-white tracking-tight">
                        ₺{income.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                    </div>
                </div>

                <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 blur-3xl group-hover:bg-rose-500/20 transition-all"></div>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-700">
                            <ArrowDownRight className="text-rose-400" />
                        </div>
                        <span className="text-slate-400 font-medium text-sm">Aylık Gider</span>
                    </div>
                    <div className="text-3xl font-bold text-white tracking-tight">
                        ₺{expense.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                    </div>
                </div>

                <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 blur-3xl group-hover:bg-amber-500/20 transition-all"></div>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-700">
                            <CalendarClock className="text-amber-400" />
                        </div>
                        <span className="text-slate-400 font-medium text-sm">Bekleyen Borç</span>
                    </div>
                    <div className="text-3xl font-bold text-white tracking-tight">
                        ₺{upcomingPayments.reduce((acc, p) => acc + p.amount, 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                    </div>
                </div>
            </div>

            {/* Orta Kısım: Grafik ve AI */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="col-span-1 lg:col-span-2">
                    <MonthlyChart transactions={recentTransactions} />
                </div>

                <div className="col-span-1 bg-gradient-to-b from-slate-800/60 to-slate-900/80 backdrop-blur-md border border-slate-800 rounded-3xl p-6 flex flex-col h-[400px] shadow-xl">
                    <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-700/50">
                        <div className="w-10 h-10 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                            <Bot className="text-cyan-400" size={24} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-white leading-tight">Claude</h3>
                            <span className="text-xs text-emerald-400 font-medium">Çevrimiçi • Finans Uzmanı</span>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto mb-4 space-y-4 pr-2 scrollbar-thin scrollbar-thumb-slate-700">
                        {chatHistory.map((msg, index) => (
                            <div key={index} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                                <div className={`max-w-[85%] rounded-2xl p-3 text-sm leading-relaxed ${
                                    msg.sender === 'user' 
                                    ? 'bg-cyan-500 text-slate-900 font-medium rounded-tr-sm' 
                                    : 'bg-slate-800 border border-slate-700 text-slate-200 rounded-tl-sm'
                                }`}>
                                    {msg.text}
                                </div>
                                {msg.type === 'suggestion' && (
                                    <div className="mt-2 ml-2 bg-cyan-500/10 text-cyan-400 px-2 py-1 rounded text-[10px] font-bold border border-cyan-500/20 uppercase tracking-wider">
                                        💡 Tasarruf Fırsatı
                                    </div>
                                )}
                            </div>
                        ))}
                        
                        {isClaudeThinking && (
                            <div className="flex items-start">
                                <div className="bg-slate-800 border border-slate-700 rounded-2xl rounded-tl-sm p-3 text-sm">
                                    <div className="flex gap-1.5 items-center">
                                        <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce"></div>
                                        <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                                        <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    <form onSubmit={handleAskClaude} className="relative mt-auto">
                        <input
                            type="text"
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            placeholder="Finansal bir soru sor..."
                            className="w-full bg-slate-900/80 border border-slate-700 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all placeholder:text-slate-600"
                        />
                        <button 
                            type="submit"
                            disabled={!chatInput.trim() || isClaudeThinking}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-cyan-500 text-slate-900 rounded-lg hover:bg-cyan-400 transition-colors disabled:opacity-50 disabled:bg-slate-700 disabled:text-slate-400"
                        >
                            <Send size={16} />
                        </button>
                    </form>
                </div>
            </div>

            {/* Alt Kısım: Son İşlemler ve Yaklaşan Ödemeler */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Yaklaşan Ödemeler / Hatırlatıcılar */}
                <div ref={paymentsRef} className="col-span-1 bg-[#1e293b]/40 backdrop-blur-md border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-2">
                            <CalendarClock className="text-amber-400" size={20} />
                            <h3 className="text-xl font-bold text-white">Bekleyen Ödemeler</h3>
                        </div>
                        <div className="bg-amber-400/10 border border-amber-400/20 px-3 py-1 rounded-lg">
                            <span className="text-amber-400 text-xs font-bold">
                                ₺{upcomingPayments.reduce((acc, p) => acc + p.amount, 0).toLocaleString('tr-TR')}
                            </span>
                        </div>
                    </div>
                    <div className="space-y-3 flex-1">
                        {upcomingPayments.map(payment => (
                            <div key={payment.id} className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className={`w-2 h-10 rounded-full ${
                                        payment.type === 'urgent' ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]' : 
                                        payment.type === 'warning' ? 'bg-amber-400' : 'bg-slate-500'
                                    }`}></div>
                                    <div>
                                        <h4 className="font-bold text-slate-200 text-sm">{payment.name}</h4>
                                        <div className={`text-xs font-medium mt-1 flex items-center gap-1 ${
                                            payment.type === 'urgent' ? 'text-rose-400' : 
                                            payment.type === 'warning' ? 'text-amber-400' : 'text-slate-400'
                                        }`}>
                                            {payment.type === 'urgent' && <AlertCircle size={12} />}
                                            <span>{payment.dueDate}</span>
                                            <span className="opacity-60">•</span>
                                            <span>{payment.daysLeft > 0 ? `${payment.daysLeft} gün kaldı` : payment.daysLeft === 0 ? 'Bugün' : 'Gecikti'}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right flex flex-col items-end gap-1">
                                    <div className="font-bold text-white">₺{payment.amount.toLocaleString('tr-TR')}</div>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => handleDeletePayment(payment.id)}
                                            className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                                            title="Sil"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                        <button 
                                            onClick={() => handlePayPayment(payment)}
                                            className="text-[10px] font-bold bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-1 rounded transition-colors uppercase tracking-wider shadow-lg shadow-emerald-500/20"
                                        >
                                            Öde
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {upcomingPayments.length === 0 && (
                            <div className="text-center text-slate-500 text-sm py-8">
                                Yaklaşan ödemeniz bulunmuyor. Harika!
                            </div>
                        )}
                    </div>
                </div>

                {/* Tüm İşlemler */}
                <div className="col-span-1 lg:col-span-2 bg-[#1e293b]/40 backdrop-blur-md border border-slate-800 rounded-3xl p-6 shadow-xl">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-white">Son İşlemler</h3>
                        <div className="flex gap-2 relative">
                            <button 
                                onClick={() => setIsStatementOpen(true)}
                                className="px-3 py-1.5 bg-cyan-500/10 text-cyan-400 rounded-lg text-sm hover:bg-cyan-500/20 transition-colors border border-cyan-500/20 flex items-center gap-2"
                            >
                                <CalendarClock size={14} />
                                <span>Ekstre Al</span>
                            </button>
                            <button 
                                onClick={() => setIsFilterMenuOpen(!isFilterMenuOpen)}
                                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg text-sm hover:text-white transition-colors border border-slate-700 flex items-center gap-2"
                            >
                                <span>Filtrele: {filterType === 'all' && filterCategory === 'all' ? 'Hepsi' : 
                                               filterCategory !== 'all' ? filterCategory :
                                               filterType === 'in' ? 'Gelirler' : 'Giderler'}</span>
                                <Plus size={14} className={isFilterMenuOpen ? 'rotate-45' : ''} />
                            </button>
                            
                            {isFilterMenuOpen && (
                                <div className="absolute right-0 top-full mt-2 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl z-10 overflow-hidden animate-in fade-in slide-in-from-top-2 max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-600">
                                    <div className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-700/50">İşlem Tipi</div>
                                    <button 
                                        onClick={() => { setFilterType('all'); setFilterCategory('all'); setIsFilterMenuOpen(false); }}
                                        className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-700 transition-colors ${filterType === 'all' && filterCategory === 'all' ? 'text-cyan-400 bg-slate-700/50' : 'text-slate-300'}`}
                                    >
                                        Hepsi
                                    </button>
                                    <button 
                                        onClick={() => { setFilterType('in'); setFilterCategory('all'); setIsFilterMenuOpen(false); }}
                                        className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-700 transition-colors ${filterType === 'in' ? 'text-emerald-400 bg-slate-700/50' : 'text-slate-300'}`}
                                    >
                                        Gelirler
                                    </button>
                                    <button 
                                        onClick={() => { setFilterType('out'); setFilterCategory('all'); setIsFilterMenuOpen(false); }}
                                        className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-700 transition-colors ${filterType === 'out' ? 'text-rose-400 bg-slate-700/50' : 'text-slate-300'}`}
                                    >
                                        Giderler
                                    </button>

                                    <div className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-y border-slate-700/50">Kategoriler</div>
                                    {[...new Set(recentTransactions.map(t => t.category).filter(Boolean))].map(cat => (
                                        <button 
                                            key={cat}
                                            onClick={() => { setFilterCategory(cat); setFilterType('all'); setIsFilterMenuOpen(false); }}
                                            className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-700 transition-colors ${filterCategory === cat ? 'text-cyan-400 bg-slate-700/50' : 'text-slate-300'}`}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-700">
                        {isLoading ? (
                            <div className="flex justify-center items-center py-8">
                                <Loader2 className="animate-spin text-cyan-500" size={32} />
                            </div>
                        ) : (
                            recentTransactions
                                .filter(txn => {
                                    const typeMatch = filterType === 'all' ? true : txn.type === filterType;
                                    const catMatch = filterCategory === 'all' ? true : txn.category === filterCategory;
                                    return typeMatch && catMatch;
                                })
                                .map(txn => (
                                <div key={txn.id} className="flex items-center justify-between p-4 bg-slate-800/30 rounded-2xl border border-slate-700/50 hover:bg-slate-800/50 transition-colors group">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 ${txn.type === 'in' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                                            {txn.type === 'in' ? <ArrowUpRight size={24} /> : <ArrowDownRight size={24} />}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-200 text-lg">{txn.name}</h4>
                                            <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 font-medium">
                                                <span className="bg-slate-800 px-2 py-0.5 rounded border border-slate-700">{txn.category}</span>
                                                <span>•</span>
                                                <span>{txn.date}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className={`text-xl font-bold ${txn.type === 'in' ? 'text-emerald-400' : 'text-white'}`}>
                                            {txn.type === 'in' ? '+' : '-'}₺{txn.amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                                        </div>
                                        <button 
                                            onClick={() => handleDeleteTransaction(txn.id)}
                                            className="text-slate-600 hover:text-rose-500 transition-colors p-2 rounded-lg hover:bg-rose-500/10"
                                            title="İşlemi Sil"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

            </div>

            {/* Ödeme Onay Modalı */}
            {isPayModalOpen && selectedPayment && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-md animate-in fade-in duration-200">
                    <div className="bg-slate-800 border border-slate-700 rounded-3xl p-8 w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-white">Ödeme Yap</h3>
                            <button onClick={() => setIsPayModalOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="mb-6 p-4 bg-slate-900/50 rounded-2xl border border-slate-700/50">
                            <div className="text-sm text-slate-400 mb-1">Ödeme Yapılacak:</div>
                            <div className="text-lg font-bold text-white">{selectedPayment.name}</div>
                            <div className="text-2xl font-black text-emerald-400 mt-2">
                                ₺{selectedPayment.amount.toLocaleString('tr-TR')}
                            </div>
                        </div>

                        <form onSubmit={handleConfirmPayment} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2">Ödenecek Tutar (₺)</label>
                                <input 
                                    type="number" 
                                    required
                                    min="0.01"
                                    max={selectedPayment.amount}
                                    step="0.01"
                                    value={payAmount}
                                    onChange={(e) => setPayAmount(e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-5 py-4 text-2xl font-bold text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all text-center"
                                />
                                <p className="text-xs text-slate-500 mt-2 text-center">
                                    {parseFloat(payAmount) < selectedPayment.amount ? 
                                        `Kalan Borç: ₺${(selectedPayment.amount - parseFloat(payAmount || 0)).toLocaleString('tr-TR')}` : 
                                        "Borcun tamamı ödenecek."}
                                </p>
                            </div>

                            <div className="flex gap-3">
                                <button 
                                    type="button"
                                    onClick={() => setIsPayModalOpen(false)}
                                    className="flex-1 px-4 py-4 rounded-2xl border border-slate-700 text-slate-300 hover:bg-slate-700 transition-colors font-bold"
                                >
                                    İptal
                                </button>
                                <button 
                                    type="submit"
                                    className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-900 px-4 py-4 rounded-2xl font-black transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
                                >
                                    Ödemeyi Onayla
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Ekstre (Statement) Modalı */}
            {isStatementOpen && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 md:p-8 bg-slate-900/95 backdrop-blur-xl animate-in fade-in duration-300">
                    <div className="bg-slate-900 border border-slate-700/50 rounded-[2.5rem] w-full max-w-5xl h-[85vh] flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden">
                        
                        {/* Header */}
                        <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-slate-800/20">
                            <div>
                                <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                                    <div className="w-10 h-10 bg-cyan-500 rounded-2xl flex items-center justify-center shadow-lg shadow-cyan-500/20">
                                        <Wallet className="text-slate-900" size={24} />
                                    </div>
                                    Finansal Ekstre
                                </h2>
                                <p className="text-slate-400 mt-1">Tüm gelir ve gider hareketlerinizin detaylı dökümü</p>
                            </div>
                            <button 
                                onClick={() => setIsStatementOpen(false)}
                                className="w-12 h-12 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-2xl flex items-center justify-center transition-all border border-slate-700"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {/* Summary Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-8 bg-slate-800/10">
                            <div className="bg-slate-800/40 border border-slate-700/50 p-4 rounded-2xl">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Toplam Gelir</span>
                                <div className="text-2xl font-black text-emerald-400 mt-1">₺{income.toLocaleString('tr-TR')}</div>
                            </div>
                            <div className="bg-slate-800/40 border border-slate-700/50 p-4 rounded-2xl">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Toplam Gider</span>
                                <div className="text-2xl font-black text-rose-400 mt-1">₺{expense.toLocaleString('tr-TR')}</div>
                            </div>
                            <div className="bg-cyan-500/10 border border-cyan-500/20 p-4 rounded-2xl">
                                <span className="text-xs font-bold text-cyan-500 uppercase tracking-widest">Net Durum</span>
                                <div className="text-2xl font-black text-white mt-1">₺{balance.toLocaleString('tr-TR')}</div>
                            </div>
                        </div>

                        {/* Table */}
                        <div className="flex-1 overflow-y-auto p-8 pt-0 scrollbar-thin scrollbar-thumb-slate-700">
                            <table className="w-full text-left border-separate border-spacing-y-3">
                                <thead className="sticky top-0 bg-slate-900 z-10">
                                    <tr className="text-slate-500 text-xs font-bold uppercase tracking-widest">
                                        <th className="px-6 py-4">Tarih</th>
                                        <th className="px-6 py-4">Açıklama</th>
                                        <th className="px-6 py-4">Kategori</th>
                                        <th className="px-6 py-4 text-right">Tutar</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentTransactions.map((txn, idx) => (
                                        <tr key={txn.id} className="bg-slate-800/30 hover:bg-slate-800/60 transition-colors group">
                                            <td className="px-6 py-5 rounded-l-2xl text-slate-400 font-medium text-sm border-y border-l border-slate-800 group-hover:border-slate-700">
                                                {txn.date}
                                            </td>
                                            <td className="px-6 py-5 font-bold text-white border-y border-slate-800 group-hover:border-slate-700">
                                                {txn.name}
                                            </td>
                                            <td className="px-6 py-5 border-y border-slate-800 group-hover:border-slate-700">
                                                <span className="bg-slate-900/50 text-slate-400 text-[10px] font-black px-2 py-1 rounded-lg border border-slate-700 uppercase tracking-tighter">
                                                    {txn.category}
                                                </span>
                                            </td>
                                            <td className={`px-6 py-5 rounded-r-2xl text-right font-black text-lg border-y border-r border-slate-800 group-hover:border-slate-700 ${txn.type === 'in' ? 'text-emerald-400' : 'text-white'}`}>
                                                {txn.type === 'in' ? '+' : '-'}₺{txn.amount.toLocaleString('tr-TR')}
                                            </td>
                                        </tr>
                                    ))}
                                    {recentTransactions.length === 0 && (
                                        <tr>
                                            <td colSpan="4" className="text-center py-20 text-slate-600 font-medium italic">
                                                Henüz bir işlem kaydı bulunmuyor.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Footer / Actions */}
                        <div className="p-8 border-t border-slate-800 flex justify-end gap-4 bg-slate-800/10">
                            <button 
                                onClick={() => window.print()}
                                className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-all border border-slate-700 flex items-center gap-2"
                            >
                                <Send size={18} className="rotate-90" />
                                Yazdır / PDF
                            </button>
                            <button 
                                onClick={() => setIsStatementOpen(false)}
                                className="px-8 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-900 rounded-xl font-black transition-all shadow-lg shadow-cyan-500/20"
                            >
                                Kapat
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Yeni İşlem Ekleme Modal'ı */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
                    <div className="bg-slate-800 border border-slate-700 rounded-3xl p-6 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-white">Yeni İşlem / Fatura Ekle</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleAddTransaction} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">İşlem Adı</label>
                                <input 
                                    type="text" 
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                                    placeholder="Örn: Market Alışverişi veya İnternet Faturası"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-1">Tutar (₺)</label>
                                    <input 
                                        type="number" 
                                        required
                                        min="0"
                                        step="0.01"
                                        value={formData.amount}
                                        onChange={(e) => setFormData({...formData, amount: e.target.value})}
                                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                                        placeholder="0.00"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-1">Tür</label>
                                    <select 
                                        value={formData.type}
                                        onChange={(e) => setFormData({...formData, type: e.target.value})}
                                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all appearance-none cursor-pointer"
                                    >
                                        <option value="out">Gider (-)</option>
                                        <option value="in">Gelir (+)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-1">Kategori</label>
                                    <input 
                                        type="text" 
                                        required
                                        value={formData.category}
                                        onChange={(e) => setFormData({...formData, category: e.target.value})}
                                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                                        placeholder="Örn: Gıda, Fatura..."
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-1">Tarih</label>
                                    <input 
                                        type="date" 
                                        required
                                        value={formData.date}
                                        onChange={(e) => setFormData({...formData, date: e.target.value})}
                                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all cursor-pointer"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-3 p-3 bg-slate-900/50 border border-slate-700 rounded-xl mt-2">
                                <input 
                                    type="checkbox" 
                                    id="recurring"
                                    checked={formData.isRecurring}
                                    onChange={(e) => setFormData({...formData, isRecurring: e.target.checked})}
                                    className="w-5 h-5 rounded border-slate-600 text-cyan-500 focus:ring-cyan-500 bg-slate-800"
                                />
                                <label htmlFor="recurring" className="text-sm font-medium text-slate-300 cursor-pointer">
                                    Bu düzenli bir fatura/borç (Her ay hatırlat)
                                </label>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button 
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-4 py-3 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-700 transition-colors font-medium"
                                >
                                    İptal
                                </button>
                                <button 
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-slate-900 px-4 py-3 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 shadow-lg shadow-cyan-500/20"
                                >
                                    {isSubmitting ? (
                                        <><Loader2 className="animate-spin" size={20} /> Kaydediliyor...</>
                                    ) : (
                                        "Kaydet"
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FinanceDashboard;
