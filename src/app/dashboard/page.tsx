'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

type Transaction = {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
};

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // DARK MODE STATE 🌙
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Form State
  const [type, setType] = useState<'income'|'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser');
    const storedName = localStorage.getItem('currentUserName');
    
    // Controlliamo se aveva salvato la Dark Mode in precedenza
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
    }
    
    if (!currentUser) {
      router.push('/');
      return;
    }
    
    setUser(currentUser);
    setUserName(storedName || currentUser.split('@')[0]); 
    
    const storedData = localStorage.getItem(`data_${currentUser}`);
    if (storedData) {
      setTransactions(JSON.parse(storedData));
    }
  }, [router]);

  // Funzione per cambiare tema
  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
  };

  const saveTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !category) return;

    const newTx: Transaction = {
      id: Date.now().toString(),
      type,
      amount: parseFloat(amount),
      category,
      description,
      date: new Date().toISOString(),
    };

    const updated = [newTx, ...transactions];
    setTransactions(updated);
    localStorage.setItem(`data_${user}`, JSON.stringify(updated));
    
    setShowAddForm(false);
    setAmount(''); setCategory(''); setDescription('');
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('currentUserName');
    router.push('/');
  };

  const exportToCSV = () => {
    const headers = "Data,Tipo,Categoria,Importo,Nota\n";
    const rows = transactions.map(t => 
      `${new Date(t.date).toLocaleDateString()},${t.type === 'income' ? 'Entrata' : 'Uscita'},${t.category},${t.amount},${t.description || ''}`
    ).join("\n");
    
    const csvContent = "data:text/csv;charset=utf-8," + headers + rows;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Le_Mie_Finanze_FinSaaS.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const balance = totalIncome - totalExpense;

  const expensesByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc: any, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});
  
  const categoryData = Object.entries(expensesByCategory)
    .map(([name, value]) => ({ name, value: value as number }))
    .sort((a, b) => b.value - a.value);

  let aiMessage = "Tutto tranquillo! Continua a tracciare le tue spese per avere un quadro chiaro.";
  let aiIcon = "💡";
  if (totalExpense > totalIncome && totalIncome > 0) {
    aiMessage = "Attenzione: questo mese stai spendendo più di quanto hai incassato. Frena un po' le uscite!";
    aiIcon = "⚠️";
  } else if (totalIncome === 0 && totalExpense === 0) {
    aiMessage = "Benvenuto! Aggiungi la tua prima transazione dal tasto '+' qui sotto.";
    aiIcon = "👋";
  } else if (balance > 1000) {
    aiMessage = "Fantastico! Stai risparmiando alla grande. Ottima gestione delle finanze!";
    aiIcon = "🎉";
  }

  const GOAL_AMOUNT = 2000;
  const goalProgress = Math.min(Math.max((balance / GOAL_AMOUNT) * 100, 0), 100);

  if (!user) return null;

  return (
    <div className={`min-h-screen pb-20 transition-colors duration-300 ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-black'}`}>
      
      {/* Header */}
      <header className={`p-6 pb-24 rounded-b-3xl shadow-lg transition-colors duration-300 ${isDarkMode ? 'bg-[#05081c]' : 'bg-[#0B123A]'} text-white`}>
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">Ciao, {userName}! 👋</h2>
            <span className="text-xs bg-white/20 text-white px-2 py-1 rounded-full mt-1 inline-block">Pro Level</span>
          </div>
          <div className="flex items-center gap-4">
            {/* TASTO DARK MODE */}
            <button onClick={toggleTheme} className="text-2xl hover:scale-110 transition-transform">
              {isDarkMode ? '☀️' : '🌙'}
            </button>
            <button onClick={handleLogout} className="text-sm text-gray-300 hover:text-white">Esci</button>
          </div>
        </div>
      </header>

      <div className="px-4 -mt-16 space-y-4">
        
        {/* Le 3 Card Principali */}
        <div className="grid grid-cols-1 gap-4">
          <div className={`rounded-2xl p-6 shadow-xl border text-center transition-colors duration-300 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
            <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Saldo Attuale</p>
            <h1 className={`text-4xl font-extrabold mt-2 ${isDarkMode ? 'text-white' : 'text-[#0B123A]'}`}>€{balance.toFixed(2)}</h1>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className={`rounded-2xl p-4 shadow-md border flex flex-col justify-center items-center transition-colors duration-300 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-600 text-xs">↓</div>
                <p className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Entrate</p>
              </div>
              <p className="text-xl font-bold text-green-500">+€{totalIncome.toFixed(2)}</p>
            </div>
            
            <div className={`rounded-2xl p-4 shadow-md border flex flex-col justify-center items-center transition-colors duration-300 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-xs">↑</div>
                <p className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Uscite</p>
              </div>
              <p className="text-xl font-bold text-red-500">-€{totalExpense.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Consigliere AI */}
        <div className={`rounded-2xl p-4 border shadow-sm flex gap-3 items-start transition-colors duration-300 ${isDarkMode ? 'bg-indigo-900/30 border-indigo-500/30' : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100'}`}>
          <div className="text-2xl">{aiIcon}</div>
          <div>
            <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${isDarkMode ? 'text-indigo-300' : 'text-indigo-800'}`}>FinSaaS AI Insights</p>
            <p className={`text-sm font-medium leading-tight ${isDarkMode ? 'text-indigo-100' : 'text-indigo-900'}`}>{aiMessage}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Obiettivo di Risparmio */}
          <div className={`rounded-2xl p-5 shadow-sm border transition-colors duration-300 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
            <div className="flex justify-between items-end mb-2">
              <div>
                <p className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-[#0B123A]'}`}>Vacanza Estiva</p>
                <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-400'}`}>Obiettivo: €{GOAL_AMOUNT}</p>
              </div>
              <p className="text-sm font-bold text-blue-500">{goalProgress.toFixed(0)}%</p>
            </div>
            <div className={`w-full rounded-full h-3 overflow-hidden ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
              <div 
                className="bg-blue-500 h-3 rounded-full transition-all duration-1000 ease-out" 
                style={{ width: `${goalProgress}%` }}
              ></div>
            </div>
          </div>

          {/* Grafico Spese Categorie */}
          <div className={`rounded-2xl p-5 shadow-sm border transition-colors duration-300 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
            <p className={`text-sm font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-[#0B123A]'}`}>Analisi Uscite</p>
            {categoryData.length === 0 ? (
              <p className="text-xs text-gray-400 italic">Ancora nessuna spesa registrata.</p>
            ) : (
              <div className="space-y-3">
                {categoryData.slice(0, 3).map((cat, index) => (
                  <div key={index}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className={`font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{cat.name}</span>
                      <span className={`${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>€{cat.value.toFixed(2)}</span>
                    </div>
                    <div className={`w-full rounded-full h-2 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                      <div 
                        className="bg-red-400 h-2 rounded-full" 
                        style={{ width: `${Math.min((cat.value / totalExpense) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Main Content */}
      <main className="p-4 mt-2">
        <div className="flex justify-between items-center mb-4">
          <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-[#0B123A]'}`}>Transazioni</h3>
          <div className="flex gap-2">
            <button 
              onClick={exportToCSV}
              className={`border px-3 py-2 rounded-lg text-xs font-bold shadow-sm flex items-center gap-1 transition-colors ${isDarkMode ? 'bg-gray-800 border-gray-700 text-white hover:bg-gray-700' : 'bg-white border-gray-200 text-[#0B123A] hover:bg-gray-50'}`}
            >
              📥 CSV
            </button>
            <button 
              onClick={() => setShowAddForm(!showAddForm)}
              className={`text-white w-9 h-9 rounded-lg flex items-center justify-center text-xl shadow-md transition-transform active:scale-95 ${isDarkMode ? 'bg-blue-600' : 'bg-[#0B123A]'}`}
            >
              {showAddForm ? '×' : '+'}
            </button>
          </div>
        </div>

        {/* Add Transaction Form */}
        {showAddForm && (
          <div className={`p-4 rounded-2xl shadow-sm border mb-6 transition-colors duration-300 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
            <form onSubmit={saveTransaction} className="space-y-4">
              <div className="flex gap-2">
                <button type="button" onClick={() => setType('expense')} className={`flex-1 py-2 rounded-lg text-sm font-semibold ${type === 'expense' ? 'bg-red-100 text-red-600' : (isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-500')}`}>Uscita</button>
                <button type="button" onClick={() => setType('income')} className={`flex-1 py-2 rounded-lg text-sm font-semibold ${type === 'income' ? 'bg-green-100 text-green-600' : (isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-500')}`}>Entrata</button>
              </div>
              <input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Importo (es. 50.00)" required className={`w-full p-3 rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-200 text-black'}`} />
              <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Categoria (es. Spesa, Stipendio)" required className={`w-full p-3 rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-200 text-black'}`} />
              <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Nota (opzionale)" className={`w-full p-3 rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-200 text-black'}`} />
              <button type="submit" className={`w-full text-white py-3 rounded-lg font-semibold ${isDarkMode ? 'bg-blue-600 hover:bg-blue-700' : 'bg-[#0B123A] hover:bg-opacity-90'}`}>Salva Transazione</button>
            </form>
          </div>
        )}

        {/* Transaction List */}
        <div className="space-y-3">
          {transactions.length === 0 ? (
            <div className={`text-center py-10 rounded-2xl border border-dashed ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-300'}`}>
              <p className={`mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-400'}`}>Nessuna transazione</p>
              <button onClick={() => setShowAddForm(true)} className={`font-bold text-sm underline ${isDarkMode ? 'text-blue-400' : 'text-[#0B123A]'}`}>Aggiungi la prima</button>
            </div>
          ) : (
            transactions.map((tx) => (
              <div key={tx.id} className={`p-4 rounded-2xl shadow-sm border flex justify-between items-center transition-colors duration-300 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'income' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    {tx.type === 'income' ? '↓' : '↑'}
                  </div>
                  <div>
                    <p className={`font-semibold leading-tight ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>{tx.category}</p>
                    <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-400'}`}>{tx.description || 'Nessuna nota'} • {new Date(tx.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <p className={`font-bold ${tx.type === 'income' ? 'text-green-500' : (isDarkMode ? 'text-gray-200' : 'text-gray-800')}`}>
                  {tx.type === 'income' ? '+' : '-'}€{tx.amount.toFixed(2)}
                </p>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}