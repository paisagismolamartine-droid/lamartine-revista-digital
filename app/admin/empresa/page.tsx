
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type Empresa = {
  id?: string;
  nome_empresa: string;
  slogan: string;
  logotipo_url: string;
  foto_equipe_url: string;
  historia: string;
  missao: string;
  visao: string;
  valores: string;
  telefone: string;
  whatsapp: string;
  email: string;
  endereco: string;
  cidade: string;
  estado: string;
  instagram: string;
  facebook: string;
  linkedin: string;
};

const vazio: Empresa = {
  nome_empresa: "",
  slogan: "",
  logotipo_url: "",
  foto_equipe_url: "",
  historia: "",
  missao: "",
  visao: "",
  valores: "",
  telefone: "",
  whatsapp: "",
  email: "",
  endereco: "",
  cidade: "",
  estado: "",
  instagram: "",
  facebook: "",
  linkedin: "",
};

export default function EmpresaPage() {
  const [usuario, setUsuario] = useState<any>(null);
  const [emailLogin, setEmailLogin] = useState("");
  const [senha, setSenha] = useState("");
  const [empresa, setEmpresa] = useState<Empresa>(vazio);

  const [arquivoLogo, setArquivoLogo] = useState<File | null>(null);
  const [arquivoEquipe, setArquivoEquipe] = useState<File | null>(null);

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
    if (usuario) carregarEmpresa();
  }, [usuario]);

  async function carregarEmpresa() {
    const { data, error } = await supabase
      .from("dados_empresa")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error) {
      setMensagem("Erro ao carregar dados: " + error.message);
      return;
    }

    if (data) {
      setEmpresa({
        id: data.id,
        nome_empresa: data.nome_empresa || "",
        slogan: data.slogan || "",
        logotipo_url: data.logotipo_url || "",
        foto_equipe_url: data.foto_equipe_url || "",
        historia: data.historia || "",
        missao: data.missao || "",
        visao: data.visao || "",
        valores: data.valores || "",
        telefone: data.telefone || "",
        whatsapp: data.whatsapp || "",
        email: data.email || "",
        endereco: data.endereco || "",
        cidade: data.cidade || "",
        estado: data.estado || "",
        instagram: data.instagram || "",
        facebook: data.facebook || "",
        linkedin: data.linkedin || "",
      });
    }
  }

  async function entrar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCarregando(true);
    setMensagem("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailLogin,
      password: senha,
    });

    if (error) {
      setMensagem("Erro ao entrar: " + error.message);
    } else {
      setUsuario(data.user);
    }

    setCarregando(false);
  }

  function atualizarCampo(campo: keyof Empresa, valor: string) {
    setEmpresa((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));
  }

  async function salvar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCarregando(true);
    setMensagem("");

    let logoUrl = empresa.logotipo_url;
    let fotoEquipeUrl = empresa.foto_equipe_url;

    // Enviar logotipo
    if (arquivoLogo) {
      if (!arquivoLogo.type.startsWith("image/")) {
        setMensagem("Selecione uma imagem válida para o logotipo.");
        setCarregando(false);
        return;
      }

      if (arquivoLogo.size > 5 * 1024 * 1024) {
        setMensagem("O logotipo deve ter no máximo 5 MB.");
        setCarregando(false);
        return;
      }

      const extensao = arquivoLogo.name.split(".").pop() || "png";
      const caminho = `empresa/logo-${crypto.randomUUID()}.${extensao}`;

      const { error: uploadError } = await supabase.storage
        .from("reportagens")
        .upload(caminho, arquivoLogo);

      if (uploadError) {
        setMensagem("Erro ao enviar logotipo: " + uploadError.message);
        setCarregando(false);
        return;
      }

      const { data } = supabase.storage
        .from("reportagens")
        .getPublicUrl(caminho);

      logoUrl = data.publicUrl;
    }

    // Enviar foto da equipe
    if (arquivoEquipe) {
      if (!arquivoEquipe.type.startsWith("image/")) {
        setMensagem("Selecione uma imagem válida para a foto da equipe.");
        setCarregando(false);
        return;
      }

      if (arquivoEquipe.size > 5 * 1024 * 1024) {
        setMensagem("A foto da equipe deve ter no máximo 5 MB.");
        setCarregando(false);
        return;
      }

      const extensao = arquivoEquipe.name.split(".").pop() || "jpg";
      const caminho = `empresa/equipe-${crypto.randomUUID()}.${extensao}`;

      const { error: uploadError } = await supabase.storage
        .from("reportagens")
        .upload(caminho, arquivoEquipe);

      if (uploadError) {
        setMensagem("Erro ao enviar foto da equipe: " + uploadError.message);
        setCarregando(false);
        return;
      }

      const { data } = supabase.storage
        .from("reportagens")
        .getPublicUrl(caminho);

      fotoEquipeUrl = data.publicUrl;
    }

    const dados = {
      nome_empresa: empresa.nome_empresa,
      slogan: empresa.slogan,
      logotipo_url: logoUrl,
      foto_equipe_url: fotoEquipeUrl,
      historia: empresa.historia,
      missao: empresa.missao,
      visao: empresa.visao,
      valores: empresa.valores,
      telefone: empresa.telefone,
      whatsapp: empresa.whatsapp,
      email: empresa.email,
      endereco: empresa.endereco,
      cidade: empresa.cidade,
      estado: empresa.estado,
      instagram: empresa.instagram,
      facebook: empresa.facebook,
      linkedin: empresa.linkedin,
      updated_at: new Date().toISOString(),
    };

    let error;

    if (empresa.id) {
      const resultado = await supabase
        .from("dados_empresa")
        .update(dados)
        .eq("id", empresa.id);

      error = resultado.error;
    } else {
      const resultado = await supabase
        .from("dados_empresa")
        .insert(dados)
        .select()
        .single();

      error = resultado.error;

      if (!error && resultado.data) {
        setEmpresa((anterior) => ({
          ...anterior,
          id: resultado.data.id,
        }));
      }
    }

    if (error) {
      setMensagem("Erro ao salvar: " + error.message);
    } else {
      setEmpresa((anterior) => ({
        ...anterior,
        logotipo_url: logoUrl,
        foto_equipe_url: fotoEquipeUrl,
      }));

      setArquivoLogo(null);
      setArquivoEquipe(null);

      setMensagem("Dados da empresa salvos com sucesso!");
    }

    setCarregando(false);
  }

  async function sair() {
    await supabase.auth.signOut();
    setUsuario(null);
  }

  const campo: React.CSSProperties = {
    width: "100%",
    padding: 12,
    border: "1px solid #ccd8d0",
    borderRadius: 8,
    marginTop: 7,
    marginBottom: 16,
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

  if (!usuario) {
    return (
      <main style={{
        minHeight: "100vh",
        background: "#f1f5f2",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        fontFamily: "Arial, sans-serif",
      }}>
        <form onSubmit={entrar} style={{
          background: "white",
          padding: 35,
          borderRadius: 16,
          width: "100%",
          maxWidth: 420,
        }}>
          <h1 style={{ color: "#174d43" }}>Lamartine Paisagismo</h1>
          <h2>Dados da Empresa</h2>

          <input
            type="email"
            placeholder="E-mail"
            value={emailLogin}
            onChange={(e) => setEmailLogin(e.target.value)}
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
      fontFamily: "Arial, sans-serif",
    }}>
      <div style={{ maxWidth: 950, margin: "auto" }}>
        <header style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 15,
        }}>
          <div>
            <h1 style={{ color: "#174d43" }}>Lamartine Paisagismo</h1>
            <p>Cadastro de informações institucionais</p>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <a href="/admin" style={{
              ...botao,
              textDecoration: "none",
              display: "inline-block",
            }}>
              Voltar ao menu
            </a>

            <button onClick={sair} style={botao}>
              Sair
            </button>
          </div>
        </header>

        <form onSubmit={salvar}>
          <section style={secao}>
            <h2>Identificação da empresa</h2>

            <label>Nome da empresa</label>
            <input
              style={campo}
              value={empresa.nome_empresa}
              onChange={(e) => atualizarCampo("nome_empresa", e.target.value)}
              placeholder="Lamartine Paisagismo"
            />

            <label>Slogan</label>
            <input
              style={campo}
              value={empresa.slogan}
              onChange={(e) => atualizarCampo("slogan", e.target.value)}
              placeholder="Seu slogan institucional"
            />

            <label>Logotipo da empresa</label>

            {empresa.logotipo_url && (
              <p>
                <img
                  src={empresa.logotipo_url}
                  alt="Logotipo da empresa"
                  style={{
                    maxWidth: 180,
                    maxHeight: 120,
                    objectFit: "contain",
                  }}
                />
              </p>
            )}

            <input
              type="file"
              accept="image/*"
              style={campo}
              onChange={(e) => setArquivoLogo(e.target.files?.[0] || null)}
            />

            <hr style={{
              border: 0,
              borderTop: "1px solid #e5ebe7",
              margin: "25px 0",
            }} />

            <h2>Foto da equipe Lamartine</h2>

            <p style={{ color: "#68776f" }}>
              Envie uma foto com os três integrantes da equipe.
              Essa imagem será utilizada na parte superior da página
              Conhecer a Lamartine.
            </p>

            {empresa.foto_equipe_url && (
              <div style={{ marginBottom: 18 }}>
                <p>Foto atual da equipe:</p>
                <img
                  src={empresa.foto_equipe_url}
                  alt="Equipe Lamartine Paisagismo"
                  style={{
                    width: "100%",
                    maxWidth: 550,
                    maxHeight: 350,
                    objectFit: "cover",
                    borderRadius: 12,
                  }}
                />
              </div>
            )}

            <label>Escolher foto dos três integrantes</label>
            <input
              type="file"
              accept="image/*"
              style={campo}
              onChange={(e) => setArquivoEquipe(e.target.files?.[0] || null)}
            />

            {arquivoEquipe && (
              <p style={{ color: "#174d43" }}>
                Foto selecionada: {arquivoEquipe.name}
              </p>
            )}
          </section>

          <section style={secao}>
            <h2>História e identidade</h2>

            <label>História da empresa</label>
            <textarea
              style={{ ...campo, minHeight: 140 }}
              value={empresa.historia}
              onChange={(e) => atualizarCampo("historia", e.target.value)}
              placeholder="Conte a história da empresa..."
            />

            <label>Missão</label>
            <textarea
              style={{ ...campo, minHeight: 90 }}
              value={empresa.missao}
              onChange={(e) => atualizarCampo("missao", e.target.value)}
            />

            <label>Visão</label>
            <textarea
              style={{ ...campo, minHeight: 90 }}
              value={empresa.visao}
              onChange={(e) => atualizarCampo("visao", e.target.value)}
            />

            <label>Valores</label>
            <textarea
              style={{ ...campo, minHeight: 90 }}
              value={empresa.valores}
              onChange={(e) => atualizarCampo("valores", e.target.value)}
            />
          </section>

          <section style={secao}>
            <h2>Contato</h2>

            <label>Telefone</label>
            <input
              style={campo}
              value={empresa.telefone}
              onChange={(e) => atualizarCampo("telefone", e.target.value)}
              placeholder="Telefone comercial"
            />

            <label>WhatsApp</label>
            <input
              style={campo}
              value={empresa.whatsapp}
              onChange={(e) => atualizarCampo("whatsapp", e.target.value)}
              placeholder="Número com DDD"
            />

            <label>E-mail</label>
            <input
              type="email"
              style={campo}
              value={empresa.email}
              onChange={(e) => atualizarCampo("email", e.target.value)}
            />

            <label>Endereço</label>
            <input
              style={campo}
              value={empresa.endereco}
              onChange={(e) => atualizarCampo("endereco", e.target.value)}
            />

            <label>Cidade</label>
            <input
              style={campo}
              value={empresa.cidade}
              onChange={(e) => atualizarCampo("cidade", e.target.value)}
            />

            <label>Estado</label>
            <input
              style={campo}
              value={empresa.estado}
              onChange={(e) => atualizarCampo("estado", e.target.value)}
            />
          </section>

          <section style={secao}>
            <h2>Redes sociais</h2>

            <label>Instagram</label>
            <input
              style={campo}
              value={empresa.instagram}
              onChange={(e) => atualizarCampo("instagram", e.target.value)}
              placeholder="https://instagram.com/..."
            />

            <label>Facebook</label>
            <input
              style={campo}
              value={empresa.facebook}
              onChange={(e) => atualizarCampo("facebook", e.target.value)}
              placeholder="https://facebook.com/..."
            />

            <label>LinkedIn</label>
            <input
              style={campo}
              value={empresa.linkedin}
              onChange={(e) => atualizarCampo("linkedin", e.target.value)}
              placeholder="https://linkedin.com/..."
            />
          </section>

          <button type="submit" disabled={carregando} style={{
            ...botao,
            width: "100%",
            marginTop: 20,
            marginBottom: 30,
            fontSize: 16,
            opacity: carregando ? 0.6 : 1,
          }}>
            {carregando ? "Salvando..." : "SALVAR DADOS DA EMPRESA"}
          </button>
        </form>

        {mensagem && (
          <p style={{
            background: "white",
            padding: 15,
            borderRadius: 10,
            color: mensagem.includes("Erro") ? "#a33b35" : "#174d43",
          }}>
            {mensagem}
          </p>
        )}
      </div>
    </main>
  );
}

const secao: React.CSSProperties = {
  background: "white",
  padding: 25,
  borderRadius: 15,
  marginTop: 25,
  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
};
