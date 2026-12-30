
"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { supabase } from "../lib/supabase";

type Empresa = {
  nome_empresa: string | null;
  slogan: string | null;
  logotipo_url: string | null;
  foto_equipe_url: string | null;
  historia: string | null;
  missao: string | null;
  visao: string | null;
  valores: string | null;
  telefone: string | null;
  whatsapp: string | null;
  email: string | null;
  endereco: string | null;
  cidade: string | null;
  estado: string | null;
  instagram: string | null;
  facebook: string | null;
  linkedin: string | null;
};

export default function SobrePage() {
  const [empresa, setEmpresa] = useState<Empresa | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregarDados() {
      const { data, error } = await supabase
        .from("dados_empresa")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error("Erro ao carregar dados da empresa:", error.message);
      }

      if (data) {
        setEmpresa(data);
      }

      setCarregando(false);
    }

    carregarDados();
  }, []);

  const secao: CSSProperties = {
    maxWidth: 1050,
    margin: "auto",
    padding: "55px 25px",
  };

  const titulo: CSSProperties = {
    color: "#174d43",
    fontSize: 30,
    marginBottom: 18,
  };

  const texto: CSSProperties = {
    color: "#53635b",
    fontSize: 17,
    lineHeight: 1.9,
    whiteSpace: "pre-wrap",
  };

  const linkRede: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#174d43",
    color: "white",
    textDecoration: "none",
    padding: "14px 24px",
    borderRadius: 8,
    fontWeight: "bold",
    fontSize: 16,
  };

  function prepararLink(link: string | null) {
    if (!link) return "";

    const valor = link.trim();

    if (!valor) return "";

    if (valor.startsWith("https://") || valor.startsWith("http://")) {
      return valor;
    }

    return `https://${valor}`;
  }

  if (carregando) {
    return (
      <main style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#f4f7f5",
        color: "#174d43",
        fontFamily: "Arial, sans-serif",
      }}>
        Carregando informações da empresa...
      </main>
    );
  }

  if (!empresa) {
    return (
      <main style={{
        minHeight: "100vh",
        padding: 40,
        textAlign: "center",
        fontFamily: "Arial, sans-serif",
      }}>
        <h1>Conhecer a Lamartine</h1>
        <p>As informações da empresa ainda não estão disponíveis.</p>
        <a href="/" style={{ color: "#174d43" }}>Voltar ao início</a>
      </main>
    );
  }

  const endereco = [
    empresa.endereco,
    empresa.cidade,
    empresa.estado,
  ].filter(Boolean).join(", ");

  const whatsapp = empresa.whatsapp
    ? empresa.whatsapp.replace(/\D/g, "")
    : "";

  const instagramLink = prepararLink(empresa.instagram);
  const facebookLink = prepararLink(empresa.facebook);
  const linkedinLink = prepararLink(empresa.linkedin);

  return (
    <main style={{
      background: "#f4f7f5",
      minHeight: "100vh",
      fontFamily: "Arial, sans-serif",
    }}>
      <header style={{
        background: "#174d43",
        color: "white",
        padding: "18px 25px",
      }}>
        <div style={{
          maxWidth: 1100,
          margin: "auto",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 15,
        }}>
          <a href="/" style={{
            color: "white",
            textDecoration: "none",
            fontWeight: "bold",
          }}>
            {empresa.nome_empresa || "Lamartine Paisagismo"}
          </a>

          <a href="/" style={{
            color: "white",
            textDecoration: "none",
          }}>
            ← Voltar ao início
          </a>
        </div>
      </header>

      <section style={{
        background: "linear-gradient(135deg, #174d43, #287b68)",
        color: "white",
        textAlign: "center",
        padding: "65px 25px 70px",
      }}>
        {empresa.logotipo_url && (
          <img
            src={empresa.logotipo_url}
            alt="Logotipo da empresa"
            style={{
              maxWidth: 190,
              maxHeight: 130,
              objectFit: "contain",
              marginBottom: 25,
            }}
          />
        )}

        <h1 style={{
          fontSize: 42,
          margin: "0 0 18px",
        }}>
          {empresa.nome_empresa || "Lamartine Paisagismo"}
        </h1>

        {empresa.slogan && (
          <p style={{
            fontSize: 20,
            maxWidth: 750,
            margin: "auto",
            lineHeight: 1.6,
          }}>
            {empresa.slogan}
          </p>
        )}

        {empresa.foto_equipe_url && (
          <div style={{
            maxWidth: 950,
            margin: "40px auto 0",
          }}>
            <img
              src={empresa.foto_equipe_url}
              alt="Os três integrantes da equipe Lamartine Paisagismo"
              style={{
                display: "block",
                width: "100%",
                maxHeight: 520,
                objectFit: "cover",
                objectPosition: "center",
                borderRadius: 18,
                boxShadow: "0 12px 35px rgba(0,0,0,0.25)",
              }}
            />
            <p style={{
              fontSize: 15,
              marginTop: 16,
              opacity: 0.95,
            }}>
              As pessoas por trás da Lamartine Paisagismo
            </p>
          </div>
        )}
      </section>

      {empresa.historia && (
        <section style={secao}>
          <h2 style={titulo}>Nossa história</h2>
          <p style={texto}>{empresa.historia}</p>
        </section>
      )}

      {(empresa.missao || empresa.visao || empresa.valores) && (
        <section style={{
          background: "white",
          padding: "55px 25px",
        }}>
          <div style={{
            maxWidth: 1050,
            margin: "auto",
          }}>
            <h2 style={titulo}>Nossa identidade</h2>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 22,
            }}>
              {empresa.missao && (
                <article style={cartao}>
                  <h3>Missão</h3>
                  <p style={texto}>{empresa.missao}</p>
                </article>
              )}

              {empresa.visao && (
                <article style={cartao}>
                  <h3>Visão</h3>
                  <p style={texto}>{empresa.visao}</p>
                </article>
              )}

              {empresa.valores && (
                <article style={cartao}>
                  <h3>Valores</h3>
                  <p style={texto}>{empresa.valores}</p>
                </article>
              )}
            </div>
          </div>
        </section>
      )}

      <section style={secao}>
        <h2 style={titulo}>Entre em contato</h2>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 18,
        }}>
          {empresa.telefone && (
            <p style={texto}>Telefone: {empresa.telefone}</p>
          )}

          {empresa.whatsapp && (
            <p style={texto}>WhatsApp: {empresa.whatsapp}</p>
          )}

          {empresa.email && (
            <p style={texto}>E-mail: {empresa.email}</p>
          )}

          {endereco && (
            <p style={texto}>Endereço: {endereco}</p>
          )}
        </div>

        {whatsapp && (
          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noreferrer"
            style={botao}
          >
            Fale conosco pelo WhatsApp
          </a>
        )}

        {(instagramLink || facebookLink || linkedinLink) && (
          <div style={{ marginTop: 45 }}>
            <h2 style={titulo}>Acompanhe a Lamartine nas redes sociais</h2>

            <p style={{
              ...texto,
              marginBottom: 25,
            }}>
              Conheça nossos projetos, novidades e inspirações.
            </p>

            <div style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 15,
            }}>
              {instagramLink && (
                <a
                  href={instagramLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={linkRede}
                >
                  Instagram ↗
                </a>
              )}

              {facebookLink && (
                <a
                  href={facebookLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={linkRede}
                >
                  Facebook ↗
                </a>
              )}

              {linkedinLink && (
                <a
                  href={linkedinLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={linkRede}
                >
                  LinkedIn ↗
                </a>
              )}
            </div>
          </div>
        )}
      </section>

      <footer style={{
        background: "#123b34",
        color: "white",
        textAlign: "center",
        padding: 25,
      }}>
        © {new Date().getFullYear()} {empresa.nome_empresa || "Lamartine Paisagismo"}
      </footer>
    </main>
  );
}

const cartao: CSSProperties = {
  background: "#f4f7f5",
  padding: 25,
  borderRadius: 14,
};

const botao: CSSProperties = {
  display: "inline-block",
  background: "#174d43",
  color: "white",
  textDecoration: "none",
  padding: "14px 22px",
  borderRadius: 8,
  marginTop: 20,
};
