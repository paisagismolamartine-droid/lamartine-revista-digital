
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

type Projeto = {
  id: string;
  titulo: string;
  descricao: string | null;
  localizacao: string | null;
  imagem_url: string | null;
  galeria: string[] | null;
};

export default function ProjetoPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [projeto, setProjeto] = useState<Projeto | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);
  const [imagemAmpliada, setImagemAmpliada] = useState<string | null>(null);

  useEffect(() => {
    async function carregarProjeto() {
      const { data, error } = await supabase
        .from("projetos")
        .select("id, titulo, descricao, localizacao, imagem_url, galeria")
        .eq("id", id)
        .eq("status", "publicado")
        .single();

      if (error || !data) {
        setErro(true);
      } else {
        setProjeto({
          ...data,
          galeria: Array.isArray(data.galeria)
            ? data.galeria.filter(
                (imagem: unknown): imagem is string =>
                  typeof imagem === "string"
              )
            : [],
        });
      }

      setCarregando(false);
    }

    if (id) carregarProjeto();
  }, [id]);

  if (carregando) {
    return (
      <main style={pagina}>
        <p style={{ textAlign: "center", padding: 80 }}>
          Carregando projeto...
        </p>
      </main>
    );
  }

  if (erro || !projeto) {
    return (
      <main style={pagina}>
        <div style={{ textAlign: "center", padding: 80 }}>
          <h1>Projeto não encontrado</h1>
          <Link href="/" style={linkVoltar}>
            Voltar para a revista
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main style={pagina}>
      <header style={cabecalho}>
        <div style={containerCabecalho}>
          <Link href="/" style={marca}>
            <span style={{ fontSize: 23, fontWeight: 700, letterSpacing: 3 }}>
              LAMARTINE
            </span>
            <span style={{ fontSize: 11, letterSpacing: 5 }}>
              PAISAGISMO
            </span>
          </Link>

          <Link href="/" style={linkVoltar}>
            ← Voltar para a revista
          </Link>
        </div>
      </header>

      <article style={artigo}>
        <div style={introducao}>
          <span style={etiqueta}>PORTFÓLIO LAMARTINE</span>

          <h1 style={titulo}>
            {projeto.titulo}
          </h1>

          {projeto.localizacao && (
            <p style={localizacao}>
              <span>⌖</span> {projeto.localizacao}
            </p>
          )}
        </div>

        {projeto.imagem_url && (
          <div style={imagemPrincipal}>
            <button
              type="button"
              onClick={() => setImagemAmpliada(projeto.imagem_url)}
              style={botaoImagem}
              aria-label="Ampliar foto principal"
            >
              <img
                src={projeto.imagem_url}
                alt={projeto.titulo}
                style={fotoPrincipal}
              />
              <span style={dicaAmpliar}>CLIQUE PARA AMPLIAR ↗</span>
            </button>
          </div>
        )}

        {projeto.descricao && (
          <section style={descricao}>
            <span style={etiqueta}>SOBRE O PROJETO</span>
            <p style={textoDescricao}>
              {projeto.descricao}
            </p>
          </section>
        )}

        {projeto.galeria && projeto.galeria.length > 0 && (
          <section style={secaoGaleria}>
            <div style={cabecalhoGaleria}>
              <div>
                <span style={etiqueta}>DETALHES E PERSPECTIVAS</span>
                <h2 style={tituloGaleria}>Galeria do projeto</h2>
              </div>
              <span style={contador}>
                {projeto.galeria.length} imagens
              </span>
            </div>

            <div style={gradeGaleria}>
              {projeto.galeria.map((imagem, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setImagemAmpliada(imagem)}
                  style={botaoGaleria}
                  aria-label={`Ampliar imagem ${index + 1}`}
                >
                  <img
                    src={imagem}
                    alt={`${projeto.titulo} - imagem ${index + 1}`}
                    style={fotoGaleria}
                  />
                  <span style={numeroImagem}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        <div style={rodapeArtigo}>
          <Link href="/" style={linkVoltar}>
            ← Conheça outros projetos
          </Link>
        </div>
      </article>

      {imagemAmpliada && (
        <div
          onClick={() => setImagemAmpliada(null)}
          style={fundoAmpliacao}
        >
          <button
            type="button"
            onClick={() => setImagemAmpliada(null)}
            style={botaoFechar}
            aria-label="Fechar imagem ampliada"
          >
            ×
          </button>

          <img
            src={imagemAmpliada}
            alt="Imagem ampliada do projeto"
            onClick={(e) => e.stopPropagation()}
            style={fotoAmpliada}
          />

          <p style={textoFechar}>
            Clique fora da imagem ou no × para fechar
          </p>
        </div>
      )}
    </main>
  );
}

const pagina: React.CSSProperties = {
  minHeight: "100vh",
  background: "#f4f7f5",
  fontFamily: "Arial, sans-serif",
  color: "#263b33",
};

const cabecalho: React.CSSProperties = {
  background: "#174d43",
  color: "white",
  padding: "22px 6%",
};

const containerCabecalho: React.CSSProperties = {
  maxWidth: 1200,
  margin: "auto",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  flexWrap: "wrap",
  gap: 20,
};

const marca: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  color: "white",
  textDecoration: "none",
};

const linkVoltar: React.CSSProperties = {
  color: "#39836d",
  textDecoration: "none",
  fontWeight: 600,
};

const artigo: React.CSSProperties = {
  maxWidth: 1150,
  margin: "45px auto",
  padding: "0 25px 50px",
};

const introducao: React.CSSProperties = {
  padding: "25px 0 30px",
};

const etiqueta: React.CSSProperties = {
  color: "#39836d",
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: 2,
};

const titulo: React.CSSProperties = {
  color: "#174d43",
  fontSize: "clamp(32px, 5vw, 54px)",
  lineHeight: 1.15,
  margin: "18px 0",
};

const localizacao: React.CSSProperties = {
  color: "#68766f",
  fontSize: 16,
};

const imagemPrincipal: React.CSSProperties = {
  width: "100%",
  overflow: "hidden",
  borderRadius: 14,
  background: "#e5ece7",
};

const botaoImagem: React.CSSProperties = {
  display: "block",
  position: "relative",
  width: "100%",
  padding: 0,
  border: 0,
  background: "transparent",
  cursor: "zoom-in",
};

const fotoPrincipal: React.CSSProperties = {
  display: "block",
  width: "100%",
  maxHeight: 650,
  objectFit: "cover",
};

const dicaAmpliar: React.CSSProperties = {
  position: "absolute",
  bottom: 18,
  right: 18,
  background: "rgba(23,77,67,0.9)",
  color: "white",
  padding: "10px 14px",
  borderRadius: 5,
  fontSize: 11,
  letterSpacing: 1,
};

const descricao: React.CSSProperties = {
  maxWidth: 850,
  margin: "55px auto",
  lineHeight: 1.9,
};

const textoDescricao: React.CSSProperties = {
  fontSize: 18,
  color: "#52645b",
  whiteSpace: "pre-wrap",
  lineHeight: 1.9,
  marginTop: 18,
};

const secaoGaleria: React.CSSProperties = {
  marginTop: 65,
};

const cabecalhoGaleria: React.CSSProperties = {
  display: "flex",
  alignItems: "end",
  justifyContent: "space-between",
  flexWrap: "wrap",
  gap: 15,
  marginBottom: 25,
};

const tituloGaleria: React.CSSProperties = {
  color: "#174d43",
  fontSize: 30,
  margin: "12px 0 0",
};

const contador: React.CSSProperties = {
  color: "#68766f",
  fontSize: 13,
};

const gradeGaleria: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
  gap: 18,
};

const botaoGaleria: React.CSSProperties = {
  position: "relative",
  padding: 0,
  border: 0,
  borderRadius: 10,
  overflow: "hidden",
  cursor: "zoom-in",
  background: "#e5ece7",
};

const fotoGaleria: React.CSSProperties = {
  display: "block",
  width: "100%",
  height: 260,
  objectFit: "cover",
  transition: "transform 0.3s ease",
};

const numeroImagem: React.CSSProperties = {
  position: "absolute",
  bottom: 12,
  left: 12,
  background: "rgba(23,77,67,0.9)",
  color: "white",
  padding: "7px 11px",
  borderRadius: 4,
  fontSize: 12,
};

const rodapeArtigo: React.CSSProperties = {
  borderTop: "1px solid #dce5df",
  marginTop: 60,
  paddingTop: 25,
};

const fundoAmpliacao: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  zIndex: 1000,
  background: "rgba(8,20,15,0.94)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 25,
  cursor: "zoom-out",
};

const fotoAmpliada: React.CSSProperties = {
  maxWidth: "100%",
  maxHeight: "85vh",
  objectFit: "contain",
  borderRadius: 8,
  cursor: "default",
};

const botaoFechar: React.CSSProperties = {
  position: "absolute",
  top: 20,
  right: 25,
  color: "white",
  background: "transparent",
  border: 0,
  fontSize: 42,
  cursor: "pointer",
};

const textoFechar: React.CSSProperties = {
  position: "absolute",
  bottom: 12,
  color: "white",
  fontSize: 12,
};
