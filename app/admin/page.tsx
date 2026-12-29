"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const { data: listener } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
      });

    return () => listener.subscription.unsubscribe();
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("E-mail ou senha incorretos.");
    } else {
      setUser(data.user);
    }

    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  if (loading) {
    return <main style={{ padding: 40 }}>Carregando...</main>;
  }

  if (!user) {
    return (
      <main style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#edf3ef",
        padding: 20,
        fontFamily: "Arial, sans-serif"
      }}>
        <form onSubmit={handleLogin} style={{
          background: "white",
          padding: 40,
          borderRadius: 16,
          width: "100%",
          maxWidth: 400,
          boxShadow: "0 5px 25px #00000012"
        }}>
          <h1 style={{ color: "#174d43" }}>
            Lamartine Paisagismo
          </h1>

          <h2>Área Administrativa</h2>
          <p>Entre com seu e-mail e senha.</p>

          <input
            type="email"
            placeholder="Seu e-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: "100%",
              padding: 14,
              marginBottom: 15,
              border: "1px solid #ccc",
              borderRadius: 8
            }}
          />

          <input
            type="password"
            placeholder="Sua senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              width: "100%",
              padding: 14,
              marginBottom: 15,
              border: "1px solid #ccc",
              borderRadius: 8
            }}
          />

          {error && (
            <p style={{ color: "red" }}>{error}</p>
          )}

          <button type="submit" style={{
            width: "100%",
            padding: 15,
            background: "#174d43",
            color: "white",
            border: 0,
            borderRadius: 8,
            cursor: "pointer"
          }}>
            Entrar no painel
          </button>
        </form>
      </main>
    );
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f4f7f5",
      padding: 40,
      fontFamily: "Arial, sans-serif"
    }}>
      <button onClick={handleLogout} style={{
        float: "right",
        padding: 12,
        background: "#174d43",
        color: "white",
        border: 0,
        borderRadius: 8,
        cursor: "pointer"
      }}>
        Sair
      </button>

      <h1 style={{ color: "#174d43" }}>
        Lamartine Paisagismo
      </h1>

      <h2>Painel Administrativo</h2>
      <p>Bem-vindo, {user.email}</p>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: 20,
        marginTop: 35
      }}>
        {[
          "Reportagens",
          "Projetos",
          "Galeria de Fotos",
          "Categorias",
          "Serviços",
          "Páginas da Revista"
        ].map((item) => (
          <div key={item} style={{
            background: "white",
            padding: 30,
            borderRadius: 12,
            boxShadow: "0 3px 15px #00000010"
          }}>
            <h3 style={{ color: "#174d43" }}>{item}</h3>
            <p>Área de gerenciamento</p>
          </div>
        ))}
      </div>
    </main>
  );
}
