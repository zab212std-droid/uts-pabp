"use client";
import { useEffect, useState } from "react";

export default function App() {
  // === STATE AUTH ===
  const [token, setToken] = useState("");
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // === STATE CRUD ===
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState({ id: "", title: "", author: "", year: "" });
  const [isEditing, setIsEditing] = useState(false);

  // Cek token saat web pertama dibuka
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      setToken(savedToken);
      fetchBooks(savedToken);
    }
  }, []);

  // === FUNGSI AUTH ===
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = isLoginMode ? "/api/auth/login" : "/api/auth/register";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();

    if (res.ok) {
      if (isLoginMode) {
        localStorage.setItem("token", data.token);
        setToken(data.token);
        fetchBooks(data.token);
      } else {
        alert("Akun berhasil dibuat! Silakan login.");
        setIsLoginMode(true);
      }
    } else {
      alert(data.error || "Terjadi kesalahan");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken("");
    setBooks([]);
  };

  // === FUNGSI CRUD ===
  const fetchBooks = async (jwt: string) => {
    const res = await fetch("/api/books", { headers: { Authorization: `Bearer ${jwt}` } });
    if (res.ok) {
      setBooks(await res.json());
    } else {
      handleLogout(); // Kalau token expired, paksa logout
    }
  };

  const handleCRUDSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = isEditing ? "PUT" : "POST";
    const endpoint = isEditing ? `/api/books/${form.id}` : "/api/books";

    await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(form),
    });

    setForm({ id: "", title: "", author: "", year: "" });
    setIsEditing(false);
    fetchBooks(token);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin hapus buku ini?")) return;
    await fetch(`/api/books/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    fetchBooks(token);
  };

  // ==========================================
  // RENDER UI (Tampilan)
  // ==========================================

  // 1. TAMPILAN LOGIN / REGISTER (Kalau belum ada token)
  if (!token) {
    return (
      <div className="flex h-screen items-center justify-center bg-white">
        <form onSubmit={handleAuth} className="w-96 p-0">
          <h2 className="text-2xl font-semibold mb-8 text-center text-gray-900">
            {isLoginMode ? "Login Perpustakaan" : "Daftar Akun Baru"}
          </h2>
          <input type="email" placeholder="Email" required onChange={(e) => setEmail(e.target.value)} className="w-full border border-gray-300 p-3 mb-4 bg-white text-gray-900 placeholder-gray-500" />
          <input type="password" placeholder="Password" required onChange={(e) => setPassword(e.target.value)} className="w-full border border-gray-300 p-3 mb-6 bg-white text-gray-900 placeholder-gray-500" />
          <button type="submit" className="w-full bg-gray-900 text-white px-4 py-3 mb-6 font-medium hover:bg-black transition-colors">
            {isLoginMode ? "Masuk" : "Daftar Sekarang"}
          </button>
          <p className="text-center text-sm text-gray-600">
            {isLoginMode ? "Belum punya akun? " : "Sudah punya akun? "}
            <button type="button" onClick={() => setIsLoginMode(!isLoginMode)} className="text-gray-900 font-medium underline ml-1 hover:no-underline">
              {isLoginMode ? "Daftar di sini" : "Login di sini"}
            </button>
          </p>
        </form>
      </div>
    );
  }

  // 2. TAMPILAN DASHBOARD CRUD (Kalau udah login)
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-10 pb-6 border-b border-gray-200">
          <h1 className="text-3xl font-semibold text-gray-900">Perpustakaan</h1>
          <button onClick={handleLogout} className="text-gray-600 hover:text-gray-900 font-medium px-4 py-2 border border-gray-300 hover:border-gray-900 transition-colors">Logout</button>
        </div>

        {/* Form Create & Update */}
        <form onSubmit={handleCRUDSubmit} className="mb-10 pb-8 border-b border-gray-200">
          <div className="flex gap-3 items-end flex-wrap">
            <div className="flex-1 min-w-48">
              <label className="block text-sm font-medium text-gray-700 mb-2">Judul Buku</label>
              <input type="text" placeholder="Masukkan judul" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full border border-gray-300 p-3 bg-white text-gray-900 placeholder-gray-500" />
            </div>
            <div className="flex-1 min-w-48">
              <label className="block text-sm font-medium text-gray-700 mb-2">Penulis</label>
              <input type="text" placeholder="Masukkan penulis" required value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} className="w-full border border-gray-300 p-3 bg-white text-gray-900 placeholder-gray-500" />
            </div>
            <div className="w-24">
              <label className="block text-sm font-medium text-gray-700 mb-2">Tahun</label>
              <input type="number" placeholder="2024" required value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} className="w-full border border-gray-300 p-3 bg-white text-gray-900 placeholder-gray-500" />
            </div>
            <button type="submit" className={`px-6 py-3 font-medium transition-colors ${
              isEditing 
                ? 'bg-gray-900 text-white hover:bg-black' 
                : 'bg-gray-900 text-white hover:bg-black'
            }`}>
              {isEditing ? "Update" : "Tambah"}
            </button>
            {isEditing && (
               <button type="button" onClick={() => { setIsEditing(false); setForm({ id: "", title: "", author: "", year: "" }); }} className="px-6 py-3 font-medium text-gray-700 border border-gray-300 hover:bg-gray-50 transition-colors">Batal</button>
            )}
          </div>
        </form>

        {/* Daftar Buku */}
        <div>
          {books.length === 0 ? (
             <p className="py-12 text-center text-gray-400">Belum ada buku. Silakan tambah data.</p>
          ) : (
            <div className="space-y-3">
              {books.map((book: any) => (
                <div key={book.id} className="flex justify-between items-start p-4 border border-gray-200 hover:border-gray-400 hover:bg-gray-50 transition-colors group">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 text-lg">{book.title}</p>
                    <p className="text-sm text-gray-500 mt-1">{book.author} • {book.year}</p>
                  </div>
                  <div className="flex gap-2 ml-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => { setForm(book); setIsEditing(true); }} className="px-3 py-1 text-sm font-medium text-gray-700 border border-gray-300 hover:bg-gray-100 transition-colors">Edit</button>
                    <button onClick={() => handleDelete(book.id)} className="px-3 py-1 text-sm font-medium text-red-600 border border-red-200 hover:bg-red-50 transition-colors">Hapus</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}