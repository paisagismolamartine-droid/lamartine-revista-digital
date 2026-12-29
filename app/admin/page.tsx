
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";

type Reportagem = {
  id: string;
  titulo: string;
  resumo: string | null;
  conteudo?: string | null;
  imagem_url?: string | null;
  categoria: string | null;
  status: string | null;
  created_at: string;
};

const vazio = {
  titulo: "",
  resumo: "",
  conteudo: "",
  imagem_url: "",
  categoria: "Paisagismo",
  status: "rascunho",
};

export default function AdminPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [reportagens, setReportagens] = useState<Reportagem[]>([]);
  const [form, setForm] = useState(vazio);
  const [editando, setEditando] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [enviandoImagem, setEnviandoImagem] = useState(false);
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [tela, setTela] = useState<"menu" | "reportagens">("menu");

  async function carregarReportagens() {
    const { data, error } = await supabase
      .from("reportagens")
      .select("id, titulo, resumo, conteudo, imagem_url, categoria, status, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Erro ao carregar: " + error.message);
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
      (_event, session) => setUser(session?.user ?? null)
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
      setTela("menu");
    }

    setLoading(false);
  }

  async function sair() {
    await supabase.auth.signOut();
    setUser(null);
    setTela("menu");
  }

  async function enviarImagem() {
    if (!arquivo) {
      setError("Escolha uma imagem primeiro.");
      return;
    }

    if (!arquivo.type.startsWith("image/")) {
      setError("Selecione um arquivo de imagem.");
      return;
    }

    if (arquivo.size > 5 * 1024 * 1024) {
      setError("A imagem deve ter no máximo 5 MB.");
      return;
    }

    setEnviandoImagem(true);
    setError("");
    setMessage("");

    const extensao = arquivo.name.split(".").pop() || "jpg";
    const nomeArquivo = `${crypto.randomUUID()}.${extensao}`;

    const { error: uploadError } = await supabase.storage
      .from("reportagens")
      .upload(nomeArquivo, arquivo);

    if (uploadError) {
      setError("Erro ao enviar imagem: " + uploadError.message);
      setEnviandoImagem(false);
      return;
    }

    const { data } = supabase.storage
      .from("reportagens")
      .getPublicUrl(nomeArquivo);

    setForm((atual) => ({
      ...atual,
      imagem_url: data.publicUrl,
    }));

    setMessage("Imagem enviada com sucesso!");
    setArquivo(null);
    setEnviandoImagem(false);
  }

  function abrirEdicao(item: Reportagem) {
    setEditando(item.id);
    setForm({
      titulo: item.titulo || "",
      resumo: item.resumo || "",
      conteudo: item.conteudo || "",
      imagem_url: item.imagem_url || "",
      categoria: item.categoria || "Paisagismo",
      status: item.status || "rascunho",
    });
    setArquivo(null);
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function novaReportagem() {
    setEditando(null);
    setForm(vazio);
    setArquivo(null);
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function salvarReportagem(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    let resultado;

    if (editando) {
      resultado = await supabase
        .from("reportagens")
        .update(form)
        .eq("id", editando);
    } else {
      resultado = await supabase
        .from("reportagens")
        .insert(form);
    }

    if (resultado.error) {
      setError("Erro ao salvar: " + resultado.error.message);
    } else {
      setMessage(
        editando
          ? "Reportagem atualizada com sucesso!"
          : "Reportagem cadastrada com sucesso!"
      );
      setEditando(null);
      setForm(vazio);
      setArquivo(null);
      await carregarReportagens();
    }

    setSaving(false);
  }

  async function excluirReportagem(id: string) {
    const confirmar = window.confirm(
      "Tem certeza que deseja excluir esta reportagem?"
    );

    if (!confirmar) return;

    const { error } = await supabase
      .from("reportagens")
      .delete()
      .eq("id", id);

    if (error) {
      setError("Erro ao excluir: " + error.message);
    } else {
      setMessage("Reportagem excluída com sucesso!");
      if (editando === id) novaReportagem();
      await carregarReportagens();
    }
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

  const buttonStyle = {
    padding: "12px 20px",
    background: "#174d43",
    color: "white",
    border: 0,
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 15,
  };

  const menuCard = {
    display: "flex",
    flexDirection: "column" as const,
    gap: 10,
    padding: 25,
    background: "white",
    border: "1px solid #e0e8e2",
    borderRadius: 14,
    textDecoration: "none",
    color: "#174d43",
    minHeight: 145,
    justifyContent: "center",
    boxShadow: "0 3px 12px rgba(23,77,67,0.05)",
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
        fontFamily: "Arial, sans-serif",
      }}>
        <form onSubmit={entrar} style={{
          background: "white",
          padding: 35,
          borderRadius: 16,
          width: "100%",
          maxWidth: 400,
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

          <button type="submit" style={{ ...buttonStyle, width: "100%" }}>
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
      padding: 25,
      fontFamily: "Arial, sans-serif",
      color: "#263b33",
    }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <header style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 15,
          marginBottom: 30,
        }}>
          <div>
            <h1 style={{ color: "#174d43", marginBottom: 5 }}>
              LAMARTINE PAISAGISMO
            </h1>
            <p style={{ margin: 0 }}>Painel Administrativo</p>
          </div>

          <button onClick={sair} style={{
            ...buttonStyle,
            background: "#69766f",
          }}>
            Sair
          </button>
        </header>

        {tela === "menu" ? (
          <section>
            <div style={{
              background: "#174d43",
              color: "white",
              padding: 30,
              borderRadius: 16,
              marginBottom: 25,
            }}>
              <p style={{ margin: "0 0 8px", opacity: 0.8 }}>
                ÁREA DE GESTÃO
              </p>
              <h2 style={{ margin: "0 0 10px", fontSize: 28 }}>
                Bem-vindo ao painel!
              </h2>
              <p style={{ margin: 0 }}>
                Escolha abaixo o que deseja administrar no site.
              </p>
            </div>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 18,
            }}>
              <button
                onClick={() => {
                  setTela("reportagens");
                  novaReportagem();
                }}
                style={{ ...menuCard, textAlign: "left", cursor: "pointer" }}
              >
                <span style={{ fontSize: 32 }}>📰</span>
                <strong style={{ fontSize: 19 }}>Reportagens</strong>
                <span style={{ color: "#68776f", fontSize: 14 }}>
                  Criar, editar, publicar e excluir reportagens.
                </span>
                <strong>ACESSAR ↗</strong>
              </button>

              <a href="/admin/projetos" style={menuCard}>
                <span style={{ fontSize: 32 }}>🌿</span>
                <strong style={{ fontSize: 19 }}>Projetos</strong>
                <span style={{ color: "#68776f", fontSize: 14 }}>
                  Cadastrar e administrar projetos do portfólio.
                </span>
                <strong>ACESSAR ↗</strong>
              </a>

              <a href="/admin/servicos" style={menuCard}>
                <span style={{ fontSize: 32 }}>🏡</span>
                <strong style={{ fontSize: 19 }}>Serviços</strong>
                <span style={{ color: "#68776f", fontSize: 14 }}>
                  Gerenciar serviços oferecidos pela empresa.
                </span>
                <strong>ACESSAR ↗</strong>
              </a>

              <a href="/admin/fotos" style={menuCard}>
                <span style={{ fontSize: 32 }}>🖼️</span>
                <strong style={{ fontSize: 19 }}>Fotos da página inicial</strong>
                <span style={{ color: "#68776f", fontSize: 14 }}>
                  Trocar as imagens de abertura e editorial.
                </span>
                <strong>ACESSAR ↗</strong>
              </a>
            </div>

            <div style={{
              marginTop: 25,
              padding: 22,
              background: "white",
              borderRadius: 14,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 15,
            }}>
              <div>
                <strong style={{ color: "#174d43" }}>Site público</strong>
                <p style={{ margin: "5px 0 0", color: "#68776f" }}>
                  Visualize a revista digital como os visitantes.
                </p>
              </div>
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                style={{
                  ...buttonStyle,
                  textDecoration: "none",
                  display: "inline-block",
                }}
              >
                Ver site ↗
              </a>
            </div>
          </section>
        ) : (
          <section style={{
            background: "white",
            padding: 25,
            borderRadius: 14,
          }}>
            <button
              onClick={() => {
                setTela("menu");
                setError("");
                setMessage("");
              }}
              style={{
                ...buttonStyle,
                background: "#69766f",
                marginBottom: 20,
              }}
            >
              ← Voltar ao menu principal
            </button>

            <h2 style={{ color: "#174d43" }}>
              {editando ? "Editar reportagem" : "Nova reportagem"}
            </h2>

            <form onSubmit={salvarReportagem}>
              <label>Título da reportagem</label>
              <input
                style={inputStyle}
                value={form.titulo}
                onChange={e => setForm({ ...form, titulo: e.target.value })}
                required
                placeholder="Digite o título"
              />

              <label>Resumo</label>
              <textarea
                style={inputStyle}
                value={form.resumo}
                onChange={e => setForm({ ...form, resumo: e.target.value })}
                rows={3}
                placeholder="Resumo da reportagem"
              />

              <label>Conteúdo completo</label>
              <textarea
                style={inputStyle}
                value={form.conteudo}
                onChange={e => setForm({ ...form, conteudo: e.target.value })}
                rows={10}
                placeholder="Escreva a reportagem..."
              />

              <label>Imagem da reportagem</label>
              <input
                style={inputStyle}
                type="file"
                accept="image/*"
                onChange={e => setArquivo(e.target.files?.[0] || null)}
              />

              <button
                type="button"
                onClick={enviarImagem}
                disabled={enviandoImagem || !arquivo}
                style={{
                  ...buttonStyle,
                  opacity: enviandoImagem || !arquivo ? 0.6 : 1,
                  marginBottom: 18,
                }}
              >
                {enviandoImagem ? "Enviando imagem..." : "Enviar imagem"}
              </button>

              {form.imagem_url && (
                <div style={{ marginBottom: 20 }}>
                  <p>Imagem selecionada:</p>
                  <img
                    src={form.imagem_url}
                    alt="Imagem da reportagem"
                    style={{
                      width: "100%",
                      maxWidth: 450,
                      borderRadius: 10,
                    }}
                  />
                </div>
              )}

              <label>Categoria</label>
              <select
                style={inputStyle}
                value={form.categoria}
                onChange={e => setForm({ ...form, categoria: e.target.value })}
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
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value })}
              >
                <option value="rascunho">Rascunho</option>
                <option value="publicado">Publicado</option>
              </select>

              {error && <p style={{ color: "red" }}>{error}</p>}
              {message && <p style={{ color: "green" }}>{message}</p>}

              <div style={{
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
              }}>
                <button type="submit" disabled={saving} style={buttonStyle}>
                  {saving
                    ? "Salvando..."
                    : editando
                      ? "Salvar alterações"
                      : "Salvar reportagem"}
                </button>

                {editando && (
                  <button
                    type="button"
                    onClick={novaReportagem}
                    style={{ ...buttonStyle, background: "#69766f" }}
                  >
                    Cancelar edição
                  </button>
                )}
              </div>
            </form>

            <hr style={{
              border: 0,
              borderTop: "1px solid #e5ebe7",
              margin: "30px 0",
            }} />

            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 10,
            }}>
              <h2 style={{ color: "#174d43" }}>
                Reportagens cadastradas
              </h2>
              <button onClick={novaReportagem} style={buttonStyle}>
                + Nova reportagem
              </button>
            </div>

            {reportagens.length === 0 && (
              <p>Nenhuma reportagem cadastrada ainda.</p>
            )}

            {reportagens.map(item => (
              <article key={item.id} style={{
                padding: 18,
                borderBottom: "1px solid #e5ebe7",
                marginTop: 8,
              }}>
                <h3 style={{ color: "#174d43" }}>{item.titulo}</h3>

                {item.imagem_url && (
                  <img
                    src={item.imagem_url}
                    alt={item.titulo}
                    style={{ width: 150, borderRadius: 8 }}
                  />
                )}

                <p>{item.resumo}</p>
                <small>{item.categoria} · {item.status}</small>

                <div style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                  marginTop: 14,
                }}>
                  <button
                    type="button"
                    onClick={() => abrirEdicao(item)}
                    style={buttonStyle}
                  >
                    Abrir e editar
                  </button>

                  <button
                    type="button"
                    onClick={() => excluirReportagem(item.id)}
                    style={{ ...buttonStyle, background: "#a33b35" }}
                  >
                    Excluir
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}

