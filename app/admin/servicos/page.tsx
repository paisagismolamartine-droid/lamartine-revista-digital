
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "../../lib/supabase";

type Servico = {
  id: string;
  titulo: string;
  descricao: string | null;
  imagem_url: string | null;
  status: string | null;
  created_at: string;
};

const vazio = {
  titulo: "",
  descricao: "",
  imagem_url: "",
  status: "rascunho",
};

export default function ServicosAdmin() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [form, setForm] = useState(vazio);
  const [editando, setEditando] = useState<string | null>(null);
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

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
    if (user) carregarServicos();
  }, [user]);

  async function carregarServicos() {
    const { data, error } = await supabase
      .from("servicos")
      .select("id, titulo, descricao, imagem_url, status, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Erro ao carregar serviços: " + error.message);
      return;
    }

    setServicos(data || []);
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

    setEnviando(true);
    setError("");
    setMessage("");

    const extensao = arquivo.name.split(".").pop() || "jpg";
    const caminho = `servicos/${crypto.randomUUID()}.${extensao}`;

    const { error: uploadError } = await supabase.storage
      .from("reportagens")
      .upload(caminho, arquivo);

    if (uploadError) {
      setError("Erro ao enviar imagem: " + uploadError.message);
      setEnviando(false);
      return;
    }

    const { data } = supabase.storage
      .from("reportagens")
      .getPublicUrl(caminho);

    setForm(atual => ({
      ...atual,
      imagem_url: data.publicUrl,
    }));

    setArquivo(null);
    setMessage("Foto enviada com sucesso!");
    setEnviando(false);
  }

  function abrirEdicao(servico: Servico) {
    setEditando(servico.id);

    setForm({
      titulo: servico.titulo || "",
      descricao: servico.descricao || "",
      imagem_url: servico.imagem_url || "",
      status: servico.status || "rascunho",
    });

    setArquivo(null);
    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function novoServico() {
    setEditando(null);
    setForm(vazio);
    setArquivo(null);
    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function salvarServico(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSalvando(true);
    setError("");
    setMessage("");

    let resultado;

    if (editando) {
      resultado = await supabase
        .from("servicos")
        .update(form)
        .eq("id", editando);
    } else {
      resultado = await supabase
        .from("servicos")
        .insert(form);
    }

    if (resultado.error) {
      setError("Erro ao salvar serviço: " + resultado.error.message);
    } else {
      setMessage(
        editando
          ? "Serviço atualizado com sucesso!"
          : "Serviço cadastrado com sucesso!"
      );

      setForm(vazio);
      setEditando(null);
      setArquivo(null);

      await carregarServicos();
    }

    setSalvando(false);
  }

  async function excluirServico(id: string) {
    const confirmar = window.confirm(
      "Tem certeza que deseja excluir este serviço?"
    );

    if (!confirmar) return;

    const { error } = await supabase
      .from("servicos")
      .delete()
      .eq("id", id);

    if (error) {
      setError("Erro ao excluir: " + error.message);
    } else {
      setMessage("Serviço excluído com sucesso!");
      if (editando === id) novoServico();
      await carregarServicos();
    }
  }

  async function sair() {
    await supabase.auth.signOut();
    setUser(null);
  }

  const inputStyle = {
    width: "100%",
    padding: 13,
    border: "1px solid #d6ded9",
    borderRadius: 8,
    marginTop: 7,
    marginBottom: 16,
    fontSize: 15,
    boxSizing: "border-box" as const,
  };

  const buttonStyle = {
    padding: "12px 20px",
    background: "#174d43",
    color: "white",
    border: 0,
    borderRadius: 8,
    cursor: "pointer",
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
        <div style={{
          background: "white",
          padding: 35,
          borderRadius: 16,
          maxWidth: 400,
          width: "100%",
        }}>
          <h1 style={{ color: "#174d43" }}>Lamartine Paisagismo</h1>
          <h2>Acesso administrativo</h2>
          <p>Faça login pelo painel principal.</p>
          <a href="/admin" style={{ color: "#174d43" }}>
            Ir para o login
          </a>
        </div>
      </main>
    );
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f4f7f5",
      padding: 30,
      fontFamily: "Arial, sans-serif",
      color: "#263b33",
    }}>
      <header style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 15,
      }}>
        <div>
          <h1 style={{ color: "#174d43" }}>Lamartine Paisagismo</h1>
          <p>Gerenciamento de serviços</p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <a href="/admin" style={{
            ...buttonStyle,
            textDecoration: "none",
          }}>
            Painel principal
          </a>
          <button onClick={sair} style={buttonStyle}>Sair</button>
        </div>
      </header>

      <section style={{
        background: "white",
        padding: 25,
        borderRadius: 14,
        marginTop: 25,
      }}>
        <h2 style={{ color: "#174d43" }}>
          {editando ? "Editar serviço" : "Cadastrar novo serviço"}
        </h2>

        <form onSubmit={salvarServico}>
          <label>Nome do serviço</label>
          <input
            style={inputStyle}
            value={form.titulo}
            onChange={e => setForm({ ...form, titulo: e.target.value })}
            placeholder="Ex.: Projeto de paisagismo"
            required
          />

          <label>Descrição do serviço</label>
          <textarea
            style={inputStyle}
            rows={5}
            value={form.descricao}
            onChange={e => setForm({ ...form, descricao: e.target.value })}
            placeholder="Descreva o serviço oferecido"
          />

          <label>Foto do serviço</label>
          <input
            style={inputStyle}
            type="file"
            accept="image/*"
            onChange={e => setArquivo(e.target.files?.[0] || null)}
          />

          <button
            type="button"
            onClick={enviarImagem}
            disabled={enviando || !arquivo}
            style={{
              ...buttonStyle,
              opacity: enviando || !arquivo ? 0.6 : 1,
              marginBottom: 18,
            }}
          >
            {enviando ? "Enviando..." : "Enviar foto"}
          </button>

          {form.imagem_url && (
            <div style={{ marginBottom: 20 }}>
              <p>Foto selecionada:</p>
              <img
                src={form.imagem_url}
                alt="Foto do serviço"
                style={{
                  width: "100%",
                  maxWidth: 450,
                  borderRadius: 10,
                }}
              />
            </div>
          )}

          <hr style={{ margin: "25px 0", borderColor: "#e5ebe7" }} />

          <label>Status</label>
          <select
            style={inputStyle}
            value={form.status}
            onChange={e => setForm({ ...form, status: e.target.value })}
          >
            <option value="rascunho">Rascunho</option>
            <option value="publicado">Publicado</option>
          </select>

          {error && <p style={{ color: "#b42318" }}>{error}</p>}
          {message && <p style={{ color: "#21834b" }}>{message}</p>}

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="submit"
              disabled={salvando || enviando}
              style={buttonStyle}
            >
              {salvando
                ? "Salvando..."
                : editando
                  ? "Salvar alterações"
                  : "Cadastrar serviço"}
            </button>

            {editando && (
              <button
                type="button"
                onClick={novoServico}
                style={{ ...buttonStyle, background: "#69766f" }}
              >
                Cancelar edição
              </button>
            )}
          </div>
        </form>
      </section>

      <section style={{
        background: "white",
        padding: 25,
        borderRadius: 14,
        marginTop: 25,
      }}>
        <h2 style={{ color: "#174d43" }}>Serviços cadastrados</h2>

        {servicos.length === 0 && (
          <p>Nenhum serviço cadastrado ainda.</p>
        )}

        {servicos.map(servico => (
          <article key={servico.id} style={{
            padding: 18,
            borderBottom: "1px solid #e5ebe7",
            marginTop: 8,
          }}>
            <h3 style={{ color: "#174d43" }}>{servico.titulo}</h3>

            {servico.imagem_url && (
              <img
                src={servico.imagem_url}
                alt={servico.titulo}
                style={{
                  width: 180,
                  borderRadius: 8,
                }}
              />
            )}

            <p>{servico.descricao}</p>
            <small>Status: {servico.status}</small>

            <div style={{
              display: "flex",
              gap: 10,
              marginTop: 14,
              flexWrap: "wrap",
            }}>
              <button
                type="button"
                onClick={() => abrirEdicao(servico)}
                style={buttonStyle}
              >
                Abrir e editar
              </button>

              <button
                type="button"
                onClick={() => excluirServico(servico.id)}
                style={{ ...buttonStyle, background: "#a33b35" }}
              >
                Excluir
              </button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
