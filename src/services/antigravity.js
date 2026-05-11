// NexusAI - Antigravity Bağlantı Servisi
// Yerel depolama (LocalStorage) kullanarak verileri kalıcı hale getirir.

export const AntigravityDB = {
    // Veritabanı test bağlantısı
    connect: async () => {
        console.log("Antigravity: Veritabanına bağlanılıyor...");
        return { status: "success", message: "Bağlantı başarılı" };
    },

    // Finans - İşlem Ekleme
    addTransaction: async (data) => {
        const transactions = JSON.parse(localStorage.getItem('nexusai_transactions') || '[]');
        const newTxn = { id: "txn_" + Date.now(), ...data };
        const updated = [newTxn, ...transactions];
        localStorage.setItem('nexusai_transactions', JSON.stringify(updated));
        
        await new Promise(resolve => setTimeout(resolve, 500));
        return newTxn;
    },

    // Finans - İşlem Silme
    deleteTransaction: async (id) => {
        const transactions = JSON.parse(localStorage.getItem('nexusai_transactions') || '[]');
        const updated = transactions.filter(t => t.id !== id);
        localStorage.setItem('nexusai_transactions', JSON.stringify(updated));
        await new Promise(resolve => setTimeout(resolve, 300));
        return true;
    },

    // Finans - İşlemleri Getirme
    getTransactions: async (userId) => {
        let transactionsStr = localStorage.getItem('nexusai_transactions');
        
        if (transactionsStr === null) {
            return [];
        }
        
        await new Promise(resolve => setTimeout(resolve, 300));
        return JSON.parse(transactionsStr);
    },

    // Finans - Bekleyen Ödemeleri Getirme
    getUpcomingPayments: async () => {
        const paymentsStr = localStorage.getItem('nexusai_payments');
        // Anahtar yoksa boş dizi döndür (hiç varsayılan oluşturma)
        if (paymentsStr === null) {
            return [];
        }
        return JSON.parse(paymentsStr);
    },

    // Finans - Ödeme Ekleme/Güncelleme
    savePayments: async (payments) => {
        localStorage.setItem('nexusai_payments', JSON.stringify(payments));
    },

    // Finans - Ödeme Silme
    deletePayment: async (id) => {
        const payments = JSON.parse(localStorage.getItem('nexusai_payments') || '[]');
        const updated = payments.filter(p => p.id !== id);
        localStorage.setItem('nexusai_payments', JSON.stringify(updated));
        await new Promise(resolve => setTimeout(resolve, 300));
        return true;
    },

    // Finans - Ödeme Güncelleme
    updatePayment: async (id, newData) => {
        const payments = JSON.parse(localStorage.getItem('nexusai_payments') || '[]');
        const updated = payments.map(p => p.id === id ? { ...p, ...newData } : p);
        localStorage.setItem('nexusai_payments', JSON.stringify(updated));
        await new Promise(resolve => setTimeout(resolve, 300));
        return true;
    },

    // Verileri Sıfırlama
    resetData: async () => {
        // Tarayıcıdaki tüm verileri tamamen ve kesin olarak sil (Hard Reset)
        localStorage.clear();
        await new Promise(resolve => setTimeout(resolve, 500));
        return { status: "success" };
    }
};

export default AntigravityDB;
