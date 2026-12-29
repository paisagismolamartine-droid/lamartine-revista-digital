
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "../../lib/supabase";

type Servico = {
  id: string;
  titulo: string;
  descricao: string | null;
  conteudo: string | null;
  imagem_url: string | null;
  galeria: string[] | null;
  status: string | null;
  created_at: string;
};

type FormServico = {
  titulo: string;
  descricao: string;
  conteudo: string;
  imagem_url: string;
  galeria: string[];
  status: string;
};

const vazio: FormServico = {
  titulo: "",
  descricao: "",
  conteudo: "",
  imagem_url: "",
  galeria: [],
  status: "rascunho",
};

export default function ServicosAdmin() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [form, setForm] = useState<FormServico>(vazio);
  const [editando, setEditando] = useState<string | null>(null);
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [arquivosGaleria, setArquivosGaleria] = useState<File[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [enviandoGaleria, setEnviandoGaleria] = useState(false);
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
      .select("id, titulo, descricao, conteudo, imagem_url, galeria, status, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Erro ao carregar serviços: " + error.message);
      return;
    }

    setServicos(data || []);
  }

  async function fazerUpload(file: File, pasta: string) {
    if (!file.type.startsWith("image/")) {
      throw new Error("Selecione somente arquivos de imagem.");
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error("Cada imagem deve ter no máximo 5 MB.");
    }

    const extensao = file.name.split(".").pop() || "jpg";
    const caminho = `${pasta}/${crypto.randomUUID()}.${extensao}`;

    const { error } = await supabase.storage
      .from("reportagens")
      .upload(caminho, file);

    if (error) throw error;

    const { data } = supabase.storage
      .from("reportagens")
      .getPublicUrl(caminho);

    return data.publicUrl;
  }

  async function enviarImagem() {
    if (!arquivo) {
      setError("Escolha uma imagem primeiro.");
      return;
    }

    setEnviando(true);
    setError("");
    setMessage("");

    try {
      const url = await fazerUpload(arquivo, "servicos");

      setForm(atual => ({
        ...atual,
        imagem_url: url,
      }));

      setArquivo(null);
      setMessage("Foto principal enviada com sucesso!");
    } catch (erro: any) {
      setError("Erro ao enviar imagem: " + erro.message);
    }

    setEnviando(false);
  }

  async function enviarGaleria() {
    if (arquivosGaleria.length === 0) {
      setError("Escolha pelo menos uma foto para a galeria.");
      return;
    }

    setEnviandoGaleria(true);
    setError("");
    setMessage("");

    try {
      const novasFotos: string[] = [];

      for (const file of arquivosGaleria) {
        const url = await fazerUpload(file, "servicos/galeria");
        novasFotos.push(url);
      }

      setForm(atual => ({
        ...atual,
        galeria: [...atual.galeria, ...novasFotos],
      }));

      setArquivosGaleria([]);
      setMessage("Fotos adicionadas à galeria com sucesso!");
    } catch (erro: any) {
      setError("Erro ao enviar galeria: " + erro.message);
    }

    setEnviandoGaleria(false);
  }

  function removerFotoGaleria(url: string) {
    setForm(atual => ({
      ...atual,
      galeria: atual.galeria.filter(foto => foto !== url),
    }));
  }

  function abrirEdicao(servico: Servico) {
    setEditando(servico.id);

    setForm({
      titulo: servico.titulo || "",
      descricao: servico.descricao || "",
      conteudo: servico.conteudo || "",
      imagem_url: servico.imagem_url || "",
      galeria: servico.galeria || [],
      status: servico.status || "rascunho",
    });

    setArquivo(null);
    setArquivosGaleria([]);
    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function novoServico() {
    setEditando(null);
    setForm(vazio);
    setArquivo(null);
    setArquivosGaleria([]);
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
      setArquivosGaleria([]);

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

          <label>Descrição resumida</label>
          <textarea
            style={inputStyle}
            rows={4}
            value={form.descricao}
            onChange={e => setForm({ ...form, descricao: e.target.value })}
            placeholder="Resumo que aparecerá no cartão do site"
          />

          <label>Conteúdo completo do serviço</label>
          <textarea
            style={inputStyle}
            rows={10}
            value={form.conteudo}
            onChange={e => setForm({ ...form, conteudo: e.target.value })}
            placeholder="Apresente o serviço em detalhes: etapas, benefícios, soluções e informações importantes."
          />

          <hr style={{ margin: "25px 0", borderColor: "#e5ebe7" }} />

          <h3 style={{ color: "#174d43" }}>Foto principal</h3>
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
            {enviando ? "Enviando..." : "Enviar foto principal"}
          </button>

          {form.imagem_url && (
            <div style={{ marginBottom: 20 }}>
              <p>Foto principal selecionada:</p>
              <img
                src={form.imagem_url}
                alt="Foto principal do serviço"
                style={{
                  width: "100%",
                  maxWidth: 450,
                  borderRadius: 10,
                }}
              />
            </div>
          )}

          <hr style={{ margin: "25px 0", borderColor: "#e5ebe7" }} />

          <h3 style={{ color: "#174d43" }}>Galeria de fotos</h3>
          <p>Você pode selecionar várias imagens de uma vez.</p>

          <input
            style={inputStyle}
            type="file"
            accept="image/*"
            multiple
            onChange={e =>
              setArquivosGaleria(Array.from(e.target.files || []))
            }
          />

          <button
            type="button"
            onClick={enviarGaleria}
            disabled={enviandoGaleria || arquivosGaleria.length === 0}
            style={{
              ...buttonStyle,
              opacity:
                enviandoGaleria || arquivosGaleria.length === 0 ? 0.6 : 1,
              marginBottom: 20,
            }}
          >
            {enviandoGaleria
              ? "Enviando fotos..."
              : `Enviar ${arquivosGaleria.length} foto(s) para a galeria`}
          </button>

          {form.galeria.length > 0 && (
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
              gap: 12,
              marginBottom: 20,
            }}>
              {form.galeria.map((foto, index) => (
                <div key={foto}>
                  <img
                    src={foto}
                    alt={`Foto ${index + 1} da galeria`}
                    style={{
                      width: "100%",
                      height: 120,
                      objectFit: "cover",
                      borderRadius: 8,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => removerFotoGaleria(foto)}
                    style={{
                      ...buttonStyle,
                      background: "#a33b35",
                      width: "100%",
                      marginTop: 5,
                    }}
                  >
                    Remover foto
                  </button>
                </div>
              ))}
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
              disabled={salvando || enviando || enviandoGaleria}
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
