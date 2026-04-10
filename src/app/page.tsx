'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Login() {
  const [email, setEmail] = useState('');
  const [nome, setNome] = useState(''); // 1. Nuovo state per il nome
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !nome) return; // Assicuriamoci che inserisca entrambi
    
    // 2. Salviamo sia l'email che il nome nella memoria del browser
    localStorage.setItem('currentUser', email);
    localStorage.setItem('currentUserName', nome); 
    
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#0B123A] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#0B123A]">FinSaaS</h1>
          <p className="text-gray-500 mt-2">Gestisci le tue finanze. Ovunque.</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-6">
          
          {/* NUOVO CAMPO: Il tuo Nome */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Il tuo Nome</label>
            <input 
              type="text" 
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="mt-1 block w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#0B123A] focus:outline-none"
              placeholder="Es. Giuseppe"
              required
            />
          </div>

          {/* CAMPO ESISTENTE: Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Email di accesso</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#0B123A] focus:outline-none"
              placeholder="tu@email.com"
              required
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-[#0B123A] text-white py-3 rounded-lg font-semibold hover:bg-opacity-90 transition"
          >
            Entra / Registrati
          </button>
        </form>
      </div>
    </div>
  );
}