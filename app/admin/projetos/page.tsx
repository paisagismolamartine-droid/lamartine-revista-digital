
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "../../lib/supabase";

type Projeto = {
  id: string;
  titulo: string;
  descricao: string | null;
  localizacao: string | null;
  imagem_url: string | null;
  galeria: string[] | null;
  status: string | null;
  created_at: string;
};

const vazio = {
  titulo: "",
  descricao: "",
  localizacao: "",
  imagem_url: "",
  status: "rascunho",
};

export default function ProjetosAdmin() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [projetos, setProjetos] = useState<Projeto[]>([]);
  const [form, setForm] = useState(vazio);
  const [editando, setEditando] = useState<string | null>(null);
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [arquivosGaleria, setArquivosGaleria] = useState<File[]>([]);
  const [galeria, setGaleria] = useState<string[]>([]);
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
    if (user) carregarProjetos();
  }, [user]);

  async function carregarProjetos() {
    const { data, error } = await supabase
      .from("projetos")
      .select("id, titulo, descricao, localizacao, imagem_url, galeria, status, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Erro ao carregar projetos: " + error.message);
      return;
    }

    setProjetos(data || []);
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
    const caminho = `projetos/${crypto.randomUUID()}.${extensao}`;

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
    setMessage("Foto principal enviada com sucesso!");
    setEnviando(false);
  }

  async function enviarGaleria() {
    if (arquivosGaleria.length === 0) {
      setError("Selecione as fotos da galeria.");
      return;
    }

    if (arquivosGaleria.some(file => !file.type.startsWith("image/"))) {
      setError("Todos os arquivos devem ser imagens.");
      return;
    }

    if (arquivosGaleria.some(file => file.size > 5 * 1024 * 1024)) {
      setError("Cada imagem deve ter no máximo 5 MB.");
      return;
    }

    setEnviandoGaleria(true);
    setError("");
    setMessage("");

    const novasImagens: string[] = [];

    for (const arquivo of arquivosGaleria) {
      const extensao = arquivo.name.split(".").pop() || "jpg";
      const caminho = `projetos/galeria/${crypto.randomUUID()}.${extensao}`;

      const { error: uploadError } = await supabase.storage
        .from("reportagens")
        .upload(caminho, arquivo);

      if (uploadError) {
        setError("Erro ao enviar foto: " + uploadError.message);
        setEnviandoGaleria(false);
        return;
      }

      const { data } = supabase.storage
        .from("reportagens")
        .getPublicUrl(caminho);

      novasImagens.push(data.publicUrl);
    }

    setGaleria(atual => [...atual, ...novasImagens]);
    setArquivosGaleria([]);
    setMessage("Fotos da galeria enviadas com sucesso!");
    setEnviandoGaleria(false);
  }

  function removerFotoGaleria(index: number) {
    setGaleria(atual => atual.filter((_, i) => i !== index));
  }

  function abrirEdicao(projeto: Projeto) {
    setEditando(projeto.id);

    setForm({
      titulo: projeto.titulo || "",
      descricao: projeto.descricao || "",
      localizacao: projeto.localizacao || "",
      imagem_url: projeto.imagem_url || "",
      status: projeto.status || "rascunho",
    });

    setGaleria(projeto.galeria || []);
    setArquivo(null);
    setArquivosGaleria([]);
    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function novoProjeto() {
    setEditando(null);
    setForm(vazio);
    setGaleria([]);
    setArquivo(null);
    setArquivosGaleria([]);
    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function salvarProjeto(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSalvando(true);
    setError("");
    setMessage("");

    const dadosProjeto = {
      ...form,
      galeria,
    };

    let resultado;

    if (editando) {
      resultado = await supabase
        .from("projetos")
        .update(dadosProjeto)
        .eq("id", editando);
    } else {
      resultado = await supabase
        .from("projetos")
        .insert(dadosProjeto);
    }

    if (resultado.error) {
      setError("Erro ao salvar projeto: " + resultado.error.message);
    } else {
      setMessage(
        editando
          ? "Projeto atualizado com sucesso!"
          : "Projeto cadastrado com sucesso!"
      );

      setForm(vazio);
      setGaleria([]);
      setEditando(null);
      setArquivo(null);
      setArquivosGaleria([]);

      await carregarProjetos();
    }

    setSalvando(false);
  }

  async function excluirProjeto(id: string) {
    const confirmar = window.confirm(
      "Tem certeza que deseja excluir este projeto?"
    );

    if (!confirmar) return;

    const { error } = await supabase
      .from("projetos")
      .delete()
      .eq("id", id);

    if (error) {
      setError("Erro ao excluir: " + error.message);
    } else {
      setMessage("Projeto excluído com sucesso!");
      if (editando === id) novoProjeto();
      await carregarProjetos();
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
          <p>Gerenciamento de projetos</p>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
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
          {editando ? "Editar projeto" : "Cadastrar novo projeto"}
        </h2>

        <form onSubmit={salvarProjeto}>
          <label>Nome do projeto</label>
          <input
            style={inputStyle}
            value={form.titulo}
            onChange={e => setForm({ ...form, titulo: e.target.value })}
            placeholder="Nome do projeto"
            required
          />

          <label>Descrição</label>
          <textarea
            style={inputStyle}
            rows={5}
            value={form.descricao}
            onChange={e => setForm({ ...form, descricao: e.target.value })}
            placeholder="Descreva o projeto"
          />

          <label>Localização</label>
          <input
            style={inputStyle}
            value={form.localizacao}
            onChange={e => setForm({ ...form, localizacao: e.target.value })}
            placeholder="Cidade ou local do projeto"
          />

          <label>Foto principal do projeto</label>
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
              <p>Foto principal:</p>
              <img
                src={form.imagem_url}
                alt="Foto do projeto"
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
          <p>Selecione várias imagens de uma só vez. Cada foto pode ter até 5 MB.</p>

          <input
            style={inputStyle}
            type="file"
            accept="image/*"
            multiple
            onChange={e =>
              setArquivosGaleria(Array.from(e.target.files || []))
            }
          />

          <p>
            {arquivosGaleria.length} foto(s) selecionada(s).
          </p>

          <button
            type="button"
            onClick={enviarGaleria}
            disabled={enviandoGaleria || arquivosGaleria.length === 0}
            style={{
              ...buttonStyle,
              opacity: enviandoGaleria || arquivosGaleria.length === 0 ? 0.6 : 1,
              marginBottom: 20,
            }}
          >
            {enviandoGaleria ? "Enviando fotos..." : "Enviar fotos da galeria"}
          </button>

          {galeria.length > 0 && (
            <div style={{ marginBottom: 25 }}>
              <p><strong>Fotos da galeria ({galeria.length}):</strong></p>

              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
                gap: 12,
              }}>
                {galeria.map((imagem, index) => (
                  <div key={`${imagem}-${index}`}>
                    <img
                      src={imagem}
                      alt={`Foto ${index + 1}`}
                      style={{
                        width: "100%",
                        height: 120,
                        objectFit: "cover",
                        borderRadius: 8,
                      }}
                    />

                    <button
                      type="button"
                      onClick={() => removerFotoGaleria(index)}
                      style={{
                        ...buttonStyle,
                        width: "100%",
                        marginTop: 5,
                        padding: 8,
                        background: "#a33b35",
                      }}
                    >
                      Remover
                    </button>
                  </div>
                ))}
              </div>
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
            <button type="submit" disabled={salvando || enviando || enviandoGaleria} style={buttonStyle}>
              {salvando
                ? "Salvando..."
                : editando
                  ? "Salvar alterações"
                  : "Cadastrar projeto"}
            </button>

            {editando && (
              <button
                type="button"
                onClick={novoProjeto}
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
        <h2 style={{ color: "#174d43" }}>Projetos cadastrados</h2>

        {projetos.length === 0 && (
          <p>Nenhum projeto cadastrado ainda.</p>
        )}

        {projetos.map(projeto => (
          <article key={projeto.id} style={{
            padding: 18,
            borderBottom: "1px solid #e5ebe7",
            marginTop: 8,
          }}>
            <h3 style={{ color: "#174d43" }}>{projeto.titulo}</h3>

            {projeto.imagem_url && (
              <img
                src={projeto.imagem_url}
                alt={projeto.titulo}
                style={{
                  width: 180,
                  borderRadius: 8,
                }}
              />
            )}

            <p>{projeto.descricao}</p>
            <small>
              {projeto.localizacao || "Localização não informada"} · {projeto.status}
            </small>

            <p>
              {projeto.galeria?.length || 0} foto(s) na galeria
            </p>

            <div style={{
              display: "flex",
              gap: 10,
              marginTop: 14,
              flexWrap: "wrap",
            }}>
              <button
                type="button"
                onClick={() => abrirEdicao(projeto)}
                style={buttonStyle}
              >
                Abrir e editar
              </button>

              <button
                type="button"
                onClick={() => excluirProjeto(projeto.id)}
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
