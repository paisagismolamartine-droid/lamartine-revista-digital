
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";

type Reportagem = {
  id: string;
  titulo: string;
  resumo: string | null;
  categoria: string | null;
  status: string | null;
  created_at: string;
};

export default function AdminPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [reportagens, setReportagens] = useState<Reportagem[]>([]);
  const [titulo, setTitulo] = useState("");
  const [resumo, setResumo] = useState("");
  const [conteudo, setConteudo] = useState("");
  const [categoria, setCategoria] = useState("Paisagismo");
  const [status, setStatus] = useState("rascunho");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function carregarReportagens() {
    const { data, error } = await supabase
      .from("reportagens")
      .select("id, titulo, resumo, categoria, status, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Não foi possível carregar as reportagens: " + error.message);
      return;
    }

    setReportagens(data || []);
  }

  useEffect(() => {
    async function iniciar() {
      const { data } = await supabase.auth.getSession();
      setUser(data.session?.user ?? null);
      setLoading(false);
    }

    iniciar();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) carregarReportagens();
  }, [user]);

  async function entrar(e: FormEvent<HTMLFormElement>) {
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

  async function sair() {
    await supabase.auth.signOut();
    setUser(null);
  }

  async function salvarReportagem(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const { error } = await supabase.from("reportagens").insert({
      titulo,
      resumo,
      conteudo,
      categoria,
      status,
    });

    if (error) {
      setError("Erro ao salvar: " + error.message);
    } else {
      setMessage("Reportagem salva com sucesso!");
      setTitulo("");
      setResumo("");
      setConteudo("");
      setCategoria("Paisagismo");
      setStatus("rascunho");
      await carregarReportagens();
    }

    setSaving(false);
  }

  const inputStyle = {
    width: "100%",
    padding: "13px",
    border: "1px solid #d6ded9",
    borderRadius: "8px",
    marginTop: "7px",
    marginBottom: "16px",
    fontSize: "15px",
    boxSizing: "border-box" as const,
  };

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
        <form onSubmit={entrar} style={{
          background: "white",
          padding: 35,
          borderRadius: 16,
          width: "100%",
          maxWidth: 400
        }}>
          <h1 style={{ color: "#174d43" }}>Lamartine Paisagismo</h1>
          <h2>Área Administrativa</h2>
          <p>Entre com seu e-mail e senha.</p>

          <input
            style={inputStyle}
            type="email"
            placeholder="Seu e-mail"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <input
            style={inputStyle}
            type="password"
            placeholder="Sua senha"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          {error && <p style={{ color: "red" }}>{error}</p>}

          <button style={{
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
      padding: "30px",
      fontFamily: "Arial, sans-serif",
      color: "#263b33"
    }}>
      <header style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 15
      }}>
        <div>
          <h1 style={{ color: "#174d43" }}>Lamartine Paisagismo</h1>
          <p>Painel Administrativo</p>
        </div>
        <button onClick={sair} style={{
          padding: "12px 22px",
          background: "#174d43",
          color: "white",
          border: 0,
          borderRadius: 8,
          cursor: "pointer"
        }}>
          Sair
        </button>
      </header>

      <section style={{
        background: "white",
        padding: 25,
        borderRadius: 14,
        marginTop: 25
      }}>
        <h2 style={{ color: "#174d43" }}>Nova reportagem</h2>
        <p>Cadastre o conteúdo editorial da revista.</p>

        <form onSubmit={salvarReportagem}>
          <label>Título da reportagem</label>
          <input
            style={inputStyle}
            value={titulo}
            onChange={e => setTitulo(e.target.value)}
            required
            placeholder="Digite o título"
          />

          <label>Resumo</label>
          <textarea
            style={inputStyle}
            value={resumo}
            onChange={e => setResumo(e.target.value)}
            rows={3}
            placeholder="Resumo da reportagem"
          />

          <label>Conteúdo completo</label>
          <textarea
            style={inputStyle}
            value={conteudo}
            onChange={e => setConteudo(e.target.value)}
            rows={8}
            placeholder="Escreva a reportagem..."
          />

          <label>Categoria</label>
          <select
            style={inputStyle}
            value={categoria}
            onChange={e => setCategoria(e.target.value)}
          >
            <option>Paisagismo</option>
            <option>Jardinagem</option>
            <option>Projetos</option>
            <option>Plantas e Espécies</option>
            <option>Arquitetura e Paisagismo</option>
            <option>Mercado e Tendências</option>
          </select>

          <label>Status</label>
          <select
            style={inputStyle}
            value={status}
            onChange={e => setStatus(e.target.value)}
          >
            <option value="rascunho">Rascunho</option>
            <option value="publicado">Publicado</option>
          </select>

          {error && <p style={{ color: "red" }}>{error}</p>}
          {message && <p style={{ color: "green" }}>{message}</p>}

          <button
            type="submit"
            disabled={saving}
            style={{
              padding: "14px 25px",
              background: "#174d43",
              color: "white",
              border: 0,
              borderRadius: 8,
              cursor: "pointer"
            }}
          >
            {saving ? "Salvando..." : "Salvar reportagem"}
          </button>
        </form>
      </section>

      <section style={{
        background: "white",
        padding: 25,
        borderRadius: 14,
        marginTop: 25
      }}>
        <h2 style={{ color: "#174d43" }}>Reportagens cadastradas</h2>

        {reportagens.length === 0 && (
          <p>Nenhuma reportagem cadastrada ainda.</p>
        )}

        {reportagens.map(item => (
          <article key={item.id} style={{
            padding: 16,
            borderBottom: "1px solid #e5ebe7"
          }}>
            <h3>{item.titulo}</h3>
            <p>{item.resumo}</p>
            <small>
              {item.categoria} · {item.status}
            </small>
          </article>
        ))}
      </section>
    </main>
  );
}
