
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type Foto = {
  identificador: string;
  titulo: string;
  imagem_url: string | null;
};

const fotosPadrao = [
  {
    identificador: "abertura",
    titulo: "Foto principal de abertura do site",
  },
  {
    identificador: "editorial",
    titulo: "Foto da seção editorial",
  },
];

export default function FotosPage() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [usuario, setUsuario] = useState<any>(null);
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [arquivos, setArquivos] = useState<Record<string, File | null>>({});
  const [carregando, setCarregando] = useState(false);
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUsuario(data.session?.user || null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUsuario(session?.user || null);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (usuario) carregarFotos();
  }, [usuario]);

  async function carregarFotos() {
    const { data, error } = await supabase
      .from("fotos_home")
      .select("identificador, titulo, imagem_url");

    if (error) {
      setMensagem("Erro ao carregar fotos: " + error.message);
      return;
    }

    const organizadas = fotosPadrao.map((padrao) => {
      const existente = data?.find(
        (foto) => foto.identificador === padrao.identificador
      );

      return existente || {
        ...padrao,
        imagem_url: null,
      };
    });

    setFotos(organizadas);
  }

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setCarregando(true);
    setMensagem("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: senha,
    });

    if (error) {
      setMensagem("Erro ao entrar: " + error.message);
    } else {
      setUsuario(data.user);
    }

    setCarregando(false);
  }

  async function salvarFoto(identificador: string, titulo: string) {
    setCarregando(true);
    setMensagem("");

    const arquivo = arquivos[identificador];
    let imagemUrl =
      fotos.find((foto) => foto.identificador === identificador)?.imagem_url ||
      null;

    if (arquivo) {
      if (!arquivo.type.startsWith("image/")) {
        setMensagem("Selecione um arquivo de imagem.");
        setCarregando(false);
        return;
      }

      if (arquivo.size > 5 * 1024 * 1024) {
        setMensagem("A imagem deve ter no máximo 5 MB.");
        setCarregando(false);
        return;
      }

      const extensao = arquivo.name.split(".").pop() || "jpg";
      const caminho = `home/${identificador}-${crypto.randomUUID()}.${extensao}`;

      const { error: uploadError } = await supabase.storage
        .from("reportagens")
        .upload(caminho, arquivo);

      if (uploadError) {
        setMensagem("Erro ao enviar imagem: " + uploadError.message);
        setCarregando(false);
        return;
      }

      const { data } = supabase.storage
        .from("reportagens")
        .getPublicUrl(caminho);

      imagemUrl = data.publicUrl;
    }

    const { error } = await supabase
      .from("fotos_home")
      .upsert(
        {
          identificador,
          titulo,
          imagem_url: imagemUrl,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "identificador" }
      );

    if (error) {
      setMensagem("Erro ao salvar: " + error.message);
    } else {
      setMensagem("Foto salva com sucesso!");
      setArquivos((anterior) => ({
        ...anterior,
        [identificador]: null,
      }));
      await carregarFotos();
    }

    setCarregando(false);
  }

  async function sair() {
    await supabase.auth.signOut();
    setUsuario(null);
  }

  if (!usuario) {
    return (
      <main style={{
        minHeight: "100vh",
        background: "#f1f5f2",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        fontFamily: "Arial, sans-serif"
      }}>
        <form onSubmit={entrar} style={{
          background: "white",
          padding: 35,
          borderRadius: 16,
          width: "100%",
          maxWidth: 420
        }}>
          <h1 style={{ color: "#174d43" }}>Lamartine Paisagismo</h1>
          <h2>Gerenciar fotos da página inicial</h2>

          <input
            type="email"
            placeholder="E-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={campo}
          />

          <input
            type="password"
            placeholder="Senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
            style={campo}
          />

          <button type="submit" disabled={carregando} style={botao}>
            {carregando ? "Entrando..." : "Entrar"}
          </button>

          {mensagem && <p>{mensagem}</p>}
        </form>
      </main>
    );
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f1f5f2",
      padding: 25,
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{ maxWidth: 1000, margin: "auto" }}>
        <header style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 15
        }}>
          <div>
            <h1 style={{ color: "#174d43" }}>Lamartine Paisagismo</h1>
            <p>Gerenciamento das fotos da página inicial</p>
          </div>

          <button onClick={sair} style={botao}>
            Sair
          </button>
        </header>

        {fotos.map((foto) => (
          <section key={foto.identificador} style={{
            background: "white",
            padding: 25,
            borderRadius: 15,
            marginTop: 25
          }}>
            <h2 style={{ color: "#174d43" }}>{foto.titulo}</h2>

            {foto.imagem_url ? (
              <img
                src={foto.imagem_url}
                alt={foto.titulo}
                style={{
                  width: "100%",
                  maxHeight: 350,
                  objectFit: "cover",
                  borderRadius: 10,
                  marginBottom: 15
                }}
              />
            ) : (
              <p>Nenhuma foto cadastrada ainda.</p>
            )}

            <label style={{ display: "block", marginBottom: 10 }}>
              Escolher nova imagem:
            </label>

            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setArquivos((anterior) => ({
                  ...anterior,
                  [foto.identificador]: e.target.files?.[0] || null
                }))
              }
            />

            {arquivos[foto.identificador] && (
              <p>
                Arquivo selecionado: {arquivos[foto.identificador]?.name}
              </p>
            )}

            <button
              onClick={() =>
                salvarFoto(foto.identificador, foto.titulo)
              }
              disabled={carregando}
              style={{ ...botao, marginTop: 20 }}
            >
              {carregando ? "Salvando..." : "Salvar nova foto"}
            </button>
          </section>
        ))}

        {mensagem && (
          <p style={{
            background: "white",
            padding: 15,
            borderRadius: 10,
            marginTop: 20
          }}>
            {mensagem}
          </p>
        )}

        <p style={{ marginTop: 25, color: "#64756c" }}>
          As imagens devem ter no máximo 5 MB.
        </p>
      </div>
    </main>
  );
}

const campo: React.CSSProperties = {
  width: "100%",
  padding: 13,
  marginTop: 15,
  border: "1px solid #ccd8d0",
  borderRadius: 8,
  boxSizing: "border-box",
};

const botao: React.CSSProperties = {
  background: "#174d43",
  color: "white",
  border: "none",
  padding: "13px 22px",
  borderRadius: 8,
  cursor: "pointer",
};

