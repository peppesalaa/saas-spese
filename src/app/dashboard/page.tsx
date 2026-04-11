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

// Nuovo tipo per gli Abbonamenti
type Subscription = {
  id: string;
  name: string;
  cost: number;
};

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // DARK MODE STATE
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // GOAL STATE (OBIETTIVO)
  const [goalName, setGoalName] = useState('Vacanza Estiva');
  const [goalAmount, setGoalAmount] = useState(2000);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [tempGoalName, setTempGoalName] = useState('');
  const [tempGoalAmount, setTempGoalAmount] = useState('');
  
  // FILTRO MENSILE STATE
  const [filterMonth, setFilterMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  // ABBONAMENTI STATE 💳
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [showSubForm, setShowSubForm] = useState(false);
  const [subName, setSubName] = useState('');
  const [subCost, setSubCost] = useState('');

  // Form State Transazioni
  const [type, setType] = useState<'income'|'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser');
    const storedName = localStorage.getItem('currentUserName');
    
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') setIsDarkMode(true);
    
    if (!currentUser) {
      router.push('/');
      return;
    }
    
    setUser(currentUser);
    setUserName(storedName || currentUser.split('@')[0]); 
    
    const storedData = localStorage.getItem(`data_${currentUser}`);
    if (storedData) setTransactions(JSON.parse(storedData));

    // Carica Abbonamenti
    const storedSubs = localStorage.getItem(`subs_${currentUser}`);
    if (storedSubs) setSubscriptions(JSON.parse(storedSubs));

    const savedGoalName = localStorage.getItem(`goalName_${currentUser}`);
    const savedGoalAmount = localStorage.getItem(`goalAmount_${currentUser}`);
    if (savedGoalName) setGoalName(savedGoalName);
    if (savedGoalAmount) setGoalAmount(parseFloat(savedGoalAmount));

  }, [router]);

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

  // Funzione per eliminare una transazione 🗑️
  const deleteTransaction = (id: string) => {
    const updated = transactions.filter(t => t.id !== id);
    setTransactions(updated);
    localStorage.setItem(`data_${user}`, JSON.stringify(updated));
  };

  // Funzioni per gli Abbonamenti
  const saveSubscription = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName || !subCost) return;

    const newSub: Subscription = {
      id: Date.now().toString(),
      name: subName,
      cost: parseFloat(subCost)
    };

    const updated = [...subscriptions, newSub];
    setSubscriptions(updated);
    localStorage.setItem(`subs_${user}`, JSON.stringify(updated));
    
    setShowSubForm(false);
    setSubName(''); setSubCost('');
  };

  const deleteSubscription = (id: string) => {
    const updated = subscriptions.filter(s => s.id !== id);
    setSubscriptions(updated);
    localStorage.setItem(`subs_${user}`, JSON.stringify(updated));
  };

  const saveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempGoalName || !tempGoalAmount) return;
    
    setGoalName(tempGoalName);
    setGoalAmount(parseFloat(tempGoalAmount));
    
    localStorage.setItem(`goalName_${user}`, tempGoalName);
    localStorage.setItem(`goalAmount_${user}`, tempGoalAmount);
    
    setShowGoalForm(false);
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

  // Calcoli
  const overallIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const overallExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const overallBalance = overallIncome - overallExpense;

  const filteredTransactions = transactions.filter(t => t.date.startsWith(filterMonth));
  const monthlyIncome = filteredTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const monthlyExpense = filteredTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  
  // Calcolo Costo Annuo Abbonamenti
  const annualSubCost = subscriptions.reduce((acc, s) => acc + s.cost, 0) * 12;

  const expensesByCategory = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc: any, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});
  
  const categoryData = Object.entries(expensesByCategory)
    .map(([name, value]) => ({ name, value: value as number }))
    .sort((a, b) => b.value - a.value);

  let aiMessage = "Nessuna spesa questo mese. Ottimo momento per risparmiare!";
  let aiIcon = "💡";
  if (monthlyExpense > monthlyIncome && monthlyIncome > 0) {
    aiMessage = "Attenzione: questo mese stai spendendo più di quanto hai incassato. Frena un po' le uscite!";
    aiIcon = "⚠️";
  } else if (monthlyIncome === 0 && monthlyExpense === 0 && transactions.length === 0) {
    aiMessage = "Benvenuto! Aggiungi la tua prima transazione dal tasto '+' qui sotto.";
    aiIcon = "👋";
  } else if (overallBalance >= goalAmount && goalAmount > 0) {
    aiMessage = `Incredibile! Hai raggiunto il tuo obiettivo: ${goalName}! 🎉🎉`;
    aiIcon = "🏆";
  } else if (monthlyIncome > monthlyExpense * 2 && monthlyExpense > 0) {
    aiMessage = "Fantastico! Questo mese stai risparmiando tantissimo. Ottima gestione!";
    aiIcon = "🚀";
  }

  const goalProgress = goalAmount > 0 ? Math.min(Math.max((overallBalance / goalAmount) * 100, 0), 100) : 0;

  if (!user) return null;

  return (
    <div className={`min-h-screen pb-20 transition-colors duration-300 ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-black'}`}>
      
      <header className={`p-6 pb-24 rounded-b-3xl shadow-lg transition-colors duration-300 ${isDarkMode ? 'bg-[#05081c]' : 'bg-[#0B123A]'} text-white`}>
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold">Ciao, {userName}! 👋</h2>
            
            <div className="mt-3 flex items-center gap-2">
              <span className={`text-xs font-semibold ${isDarkMode ? 'text-gray-400' : 'text-blue-200'}`}>MESE:</span>
              <input 
                type="month" 
                value={filterMonth}
                onChange={(e) => setFilterMonth(e.target.value)}
                className={`px-3 py-1.5 rounded-lg text-sm font-bold outline-none cursor-pointer border ${isDarkMode ? 'bg-gray-800 text-white border-gray-700' : 'bg-white/10 text-white border-white/20'}`}
              />
            </div>
            
          </div>
          <div className="flex items-center gap-4 mt-1">
            <button onClick={toggleTheme} className="text-2xl hover:scale-110 transition-transform">
              {isDarkMode ? '☀️' : '🌙'}
            </button>
            <button onClick={handleLogout} className="text-sm text-gray-300 hover:text-white">Esci</button>
          </div>
        </div>
      </header>

      <div className="px-4 -mt-16 space-y-4">
        
        <div className="grid grid-cols-1 gap-4">
          <div className={`rounded-2xl p-6 shadow-xl border text-center transition-colors duration-300 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
            <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Saldo Totale</p>
            <h1 className={`text-4xl font-extrabold mt-2 ${isDarkMode ? 'text-white' : 'text-[#0B123A]'}`}>€{overallBalance.toFixed(2)}</h1>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className={`rounded-2xl p-4 shadow-md border flex flex-col justify-center items-center transition-colors duration-300 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-600 text-xs">↓</div>
                <p className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Entrate (Mese)</p>
              </div>
              <p className="text-xl font-bold text-green-500">+€{monthlyIncome.toFixed(2)}</p>
            </div>
            
            <div className={`rounded-2xl p-4 shadow-md border flex flex-col justify-center items-center transition-colors duration-300 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-xs">↑</div>
                <p className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Uscite (Mese)</p>
              </div>
              <p className="text-xl font-bold text-red-500">-€{monthlyExpense.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className={`rounded-2xl p-4 border shadow-sm flex gap-3 items-start transition-colors duration-300 ${isDarkMode ? 'bg-indigo-900/30 border-indigo-500/30' : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100'}`}>
          <div className="text-2xl">{aiIcon}</div>
          <div>
            <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${isDarkMode ? 'text-indigo-300' : 'text-indigo-800'}`}>FinSaaS AI Insights</p>
            <p className={`text-sm font-medium leading-tight ${isDarkMode ? 'text-indigo-100' : 'text-indigo-900'}`}>{aiMessage}</p>
          </div>
        </div>

        {/* SEZIONE ABBONAMENTI 💳 */}
        <div className={`rounded-2xl p-5 shadow-sm border transition-colors duration-300 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <div className="flex justify-between items-center mb-4">
            <div>
              <p className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-[#0B123A]'}`}>Spese Fisse e Abbonamenti</p>
              <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Proiezione annua: <span className="font-bold text-red-500">€{annualSubCost.toFixed(2)}</span></p>
            </div>
            <button 
              onClick={() => setShowSubForm(!showSubForm)}
              className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-colors ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-[#0B123A]'}`}
            >
              {showSubForm ? 'Annulla' : '+ Aggiungi'}
            </button>
          </div>

          {showSubForm && (
            <form onSubmit={saveSubscription} className="flex gap-2 mb-4">
              <input type="text" value={subName} onChange={(e) => setSubName(e.target.value)} placeholder="Es. Netflix" required className={`flex-1 p-2 text-sm rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-200 text-black'}`} />
              <input type="number" step="0.01" value={subCost} onChange={(e) => setSubCost(e.target.value)} placeholder="€/mese" required className={`w-24 p-2 text-sm rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-200 text-black'}`} />
              <button type="submit" className="bg-blue-500 text-white text-sm font-bold px-3 rounded-lg hover:bg-blue-600">Salva</button>
            </form>
          )}

          <div className="space-y-2">
            {subscriptions.length === 0 ? (
              <p className="text-xs text-gray-400 italic">Nessun abbonamento inserito.</p>
            ) : (
              subscriptions.map((sub) => (
                <div key={sub.id} className={`flex justify-between items-center p-2 rounded-lg border ${isDarkMode ? 'bg-gray-700/50 border-gray-600' : 'bg-gray-50 border-gray-100'}`}>
                  <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{sub.name}</span>
                  <div className="flex items-center gap-3">
                    <span className={`text-sm font-bold ${isDarkMode ? 'text-gray-300' : 'text-gray-800'}`}>€{sub.cost.toFixed(2)}/m</span>
                    <button onClick={() => deleteSubscription(sub.id)} className="text-red-400 hover:text-red-600 hover:scale-110 transition-transform" title="Elimina">🗑️</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={`rounded-2xl p-5 shadow-sm border transition-colors duration-300 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
            {!showGoalForm ? (
              <>
                <div className="flex justify-between items-end mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-[#0B123A]'}`}>{goalName}</p>
                      <button 
                        onClick={() => { setTempGoalName(goalName); setTempGoalAmount(goalAmount.toString()); setShowGoalForm(true); }} 
                        className="text-xs hover:scale-110 transition-transform"
                        title="Modifica Obiettivo"
                      >
                        ✏️
                      </button>
                    </div>
                    <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-400'}`}>Obiettivo: €{goalAmount}</p>
                  </div>
                  <p className="text-sm font-bold text-blue-500">{goalProgress.toFixed(0)}%</p>
                </div>
                <div className={`w-full rounded-full h-3 overflow-hidden ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                  <div 
                    className="bg-blue-500 h-3 rounded-full transition-all duration-1000 ease-out" 
                    style={{ width: `${goalProgress}%` }}
                  ></div>
                </div>
              </>
            ) : (
              <form onSubmit={saveGoal} className="space-y-3">
                <input type="text" value={tempGoalName} onChange={(e) => setTempGoalName(e.target.value)} placeholder="Es. Macchina Nuova" required className={`w-full p-2 text-sm rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-200 text-black'}`} />
                <input type="number" value={tempGoalAmount} onChange={(e) => setTempGoalAmount(e.target.value)} placeholder="Importo (es. 15000)" required className={`w-full p-2 text-sm rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-200 text-black'}`} />
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 bg-blue-500 text-white text-xs font-bold py-2 rounded-lg hover:bg-blue-600">Salva</button>
                  <button type="button" onClick={() => setShowGoalForm(false)} className={`flex-1 text-xs font-bold py-2 rounded-lg ${isDarkMode ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>Annulla</button>
                </div>
              </form>
            )}
          </div>

          <div className={`rounded-2xl p-5 shadow-sm border transition-colors duration-300 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
            <p className={`text-sm font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-[#0B123A]'}`}>Analisi Uscite del Mese</p>
            {categoryData.length === 0 ? (
              <p className="text-xs text-gray-400 italic">Nessuna spesa nel mese selezionato.</p>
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
                        style={{ width: `${Math.min((cat.value / monthlyExpense) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      <main className="p-4 mt-2">
        <div className="flex justify-between items-center mb-4">
          <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-[#0B123A]'}`}>Transazioni di {filterMonth}</h3>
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

        <div className="space-y-3">
          {filteredTransactions.length === 0 ? (
            <div className={`text-center py-10 rounded-2xl border border-dashed ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-300'}`}>
              <p className={`mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-400'}`}>Nessuna transazione in questo mese</p>
              <button onClick={() => setShowAddForm(true)} className={`font-bold text-sm underline ${isDarkMode ? 'text-blue-400' : 'text-[#0B123A]'}`}>Aggiungi una transazione</button>
            </div>
          ) : (
            filteredTransactions.map((tx) => (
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
                <div className="flex items-center gap-4">
                  <p className={`font-bold ${tx.type === 'income' ? 'text-green-500' : (isDarkMode ? 'text-gray-200' : 'text-gray-800')}`}>
                    {tx.type === 'income' ? '+' : '-'}€{tx.amount.toFixed(2)}
                  </p>
                  {/* TASTO ELIMINA 🗑️ */}
                  <button onClick={() => deleteTransaction(tx.id)} className="text-gray-400 hover:text-red-500 hover:scale-110 transition-all" title="Elimina Transazione">
                    🗑️
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}