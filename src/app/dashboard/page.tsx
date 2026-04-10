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
  const [userName, setUserName] = useState<string>(''); // Nuovo state per il nome
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Form State
  const [type, setType] = useState<'income'|'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser');
    const storedName = localStorage.getItem('currentUserName'); // Recuperiamo il nome
    
    if (!currentUser) {
      router.push('/');
      return;
    }
    
    setUser(currentUser);
    // Se c'è un nome salvato usiamo quello, altrimenti usiamo un pezzo dell'email come salvagente
    setUserName(storedName || currentUser.split('@')[0]); 
    
    const storedData = localStorage.getItem(`data_${currentUser}`);
    if (storedData) {
      setTransactions(JSON.parse(storedData));
    }
  }, [router]);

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
    
    // Reset form
    setShowAddForm(false);
    setAmount(''); setCategory(''); setDescription('');
  };

  const handleLogout = () => {
    // Quando esce, puliamo tutta la memoria
    localStorage.removeItem('currentUser');
    localStorage.removeItem('currentUserName');
    router.push('/');
  };

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const balance = totalIncome - totalExpense;

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      
      {/* Header Scuro Modificato */}
      <header className="bg-[#0B123A] text-white p-6 pb-24 rounded-b-3xl shadow-lg">
        <div className="flex justify-between items-center">
          <div>
            {/* Qui ora usiamo il userName */}
            <h2 className="text-2xl font-bold">Ciao, {userName}! 👋</h2>
            <span className="text-xs bg-white/20 text-white px-2 py-1 rounded-full mt-1 inline-block">Piano: Free</span>
          </div>
          <button onClick={handleLogout} className="text-sm text-gray-300 hover:text-white">Esci</button>
        </div>
      </header>

      {/* Le 3 Card Professionali (Sovrapposte all'header) */}
      <div className="px-4 -mt-16">
        <div className="grid grid-cols-1 gap-4">
          
          {/* Card 1: Saldo Totale Grande */}
          <div className="bg-white rounded-2xl p-6 shadow-xl border border-gray-100 text-center">
            <p className="text-sm text-gray-500 font-medium">Saldo Attuale</p>
            <h1 className="text-4xl font-extrabold text-[#0B123A] mt-2">€{balance.toFixed(2)}</h1>
          </div>
          
          {/* Griglia per Entrate e Uscite affiancate */}
          <div className="grid grid-cols-2 gap-4">
            
            {/* Card 2: Entrate */}
            <div className="bg-white rounded-2xl p-4 shadow-md border border-gray-100 flex flex-col justify-center items-center">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-600 text-xs">↓</div>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Entrate</p>
              </div>
              <p className="text-xl font-bold text-green-500">+€{totalIncome.toFixed(2)}</p>
            </div>
            
            {/* Card 3: Uscite */}
            <div className="bg-white rounded-2xl p-4 shadow-md border border-gray-100 flex flex-col justify-center items-center">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-xs">↑</div>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Uscite</p>
              </div>
              <p className="text-xl font-bold text-red-500">-€{totalExpense.toFixed(2)}</p>
            </div>

          </div>
        </div>
      </div>

      {/* Main Content (Lista transazioni invariata) */}
      <main className="p-4 mt-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-[#0B123A]">Ultime Transazioni</h3>
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-[#0B123A] text-white w-10 h-10 rounded-full flex items-center justify-center text-2xl shadow-md transition-transform active:scale-95"
          >
            {showAddForm ? '×' : '+'}
          </button>
        </div>

        {/* Add Transaction Form */}
        {showAddForm && (
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 transition-all">
            <form onSubmit={saveTransaction} className="space-y-4">
              <div className="flex gap-2">
                <button type="button" onClick={() => setType('expense')} className={`flex-1 py-2 rounded-lg text-sm font-semibold ${type === 'expense' ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'}`}>Uscita</button>
                <button type="button" onClick={() => setType('income')} className={`flex-1 py-2 rounded-lg text-sm font-semibold ${type === 'income' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>Entrata</button>
              </div>
              <input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Importo (es. 50.00)" required className="w-full p-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#0B123A] outline-none" />
              <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Categoria (es. Spesa, Stipendio)" required className="w-full p-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#0B123A] outline-none" />
              <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Nota (opzionale)" className="w-full p-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#0B123A] outline-none" />
              <button type="submit" className="w-full bg-[#0B123A] text-white py-3 rounded-lg font-semibold">Salva Transazione</button>
            </form>
          </div>
        )}

        {/* Transaction List */}
        <div className="space-y-3">
          {transactions.length === 0 ? (
            <p className="text-center text-gray-400 py-10">Nessuna transazione. Aggiungine una!</p>
          ) : (
            transactions.map((tx) => (
              <div key={tx.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'income' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    {tx.type === 'income' ? '↓' : '↑'}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{tx.category}</p>
                    <p className="text-xs text-gray-400">{tx.description || 'Nessuna nota'} • {new Date(tx.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <p className={`font-bold ${tx.type === 'income' ? 'text-green-500' : 'text-gray-800'}`}>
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