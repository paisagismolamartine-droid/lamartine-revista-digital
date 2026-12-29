
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "../../lib/supabase";

type Servico = {
  id: string;
  titulo: string;
  descricao: string | null;
  conteudo: string | null;
  imagem_url: string | null;
  galeria: string[] | null;
};

export default function ServicoPage() {
  const params = useParams();
  const id = params.id as string;

  const [servico, setServico] = useState<Servico | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [fotoAberta, setFotoAberta] = useState<string | null>(null);

  useEffect(() => {
    async function carregarServico() {
      const { data, error } = await supabase
        .from("servicos")
        .select("id, titulo, descricao, conteudo, imagem_url, galeria")
        .eq("id", id)
        .eq("status", "publicado")
        .single();

      if (error || !data) {
        setErro("Este serviço não foi encontrado ou não está publicado.");
      } else {
        setServico(data);
      }

      setCarregando(false);
    }

    if (id) carregarServico();
  }, [id]);

  if (carregando) {
    return (
      <main style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        color: "#174d43",
        fontFamily: "Arial, sans-serif",
      }}>
        Carregando serviço...
      </main>
    );
  }

  if (erro || !servico) {
    return (
      <main style={{
        minHeight: "100vh",
        padding: 40,
        textAlign: "center",
        fontFamily: "Arial, sans-serif",
      }}>
        <h1 style={{ color: "#174d43" }}>Serviço não encontrado</h1>
        <p>{erro}</p>
        <a href="/#servicos" style={{ color: "#174d43" }}>
          ← Voltar aos serviços
        </a>
      </main>
    );
  }

  const fotos = [
    ...(servico.imagem_url ? [servico.imagem_url] : []),
    ...(servico.galeria || []),
  ];

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f7f9f7",
      color: "#263b33",
      fontFamily: "Arial, sans-serif",
    }}>
      <header style={{
        padding: "22px 7%",
        background: "#fff",
        borderBottom: "1px solid #e5ebe7",
      }}>
        <a href="/" style={{
          color: "#174d43",
          textDecoration: "none",
          fontWeight: "bold",
          letterSpacing: 2,
        }}>
          LAMARTINE
          <br />
          PAISAGISMO
        </a>
      </header>

      <section style={{
        maxWidth: 1100,
        margin: "0 auto",
        padding: "55px 24px",
      }}>
        <a href="/#servicos" style={{
          color: "#527266",
          textDecoration: "none",
        }}>
          ← Voltar aos serviços
        </a>

        <p style={{
          color: "#628275",
          letterSpacing: 3,
          fontSize: 12,
          marginTop: 35,
        }}>
          LAMARTINE PAISAGISMO · NOSSOS SERVIÇOS
        </p>

        <h1 style={{
          color: "#174d43",
          fontSize: "clamp(32px, 5vw, 54px)",
          lineHeight: 1.15,
          marginBottom: 20,
        }}>
          {servico.titulo}
        </h1>

        {servico.descricao && (
          <p style={{
            fontSize: 19,
            lineHeight: 1.8,
            maxWidth: 800,
            color: "#60736a",
          }}>
            {servico.descricao}
          </p>
        )}

        {servico.imagem_url && (
          <img
            src={servico.imagem_url}
            alt={servico.titulo}
            onClick={() => setFotoAberta(servico.imagem_url)}
            style={{
              width: "100%",
              maxHeight: 580,
              objectFit: "cover",
              borderRadius: 14,
              marginTop: 35,
              cursor: "pointer",
            }}
          />
        )}

        {servico.conteudo && (
          <article style={{
            maxWidth: 850,
            margin: "55px auto",
            fontSize: 17,
            lineHeight: 2,
            whiteSpace: "pre-wrap",
          }}>
            {servico.conteudo}
          </article>
        )}

        {fotos.length > 0 && (
          <section style={{ marginTop: 65 }}>
            <h2 style={{
              color: "#174d43",
              fontSize: 30,
              marginBottom: 25,
            }}>
              Galeria de imagens
            </h2>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 18,
            }}>
              {fotos.map((foto, index) => (
                <img
                  key={`${foto}-${index}`}
                  src={foto}
                  alt={`${servico.titulo} - imagem ${index + 1}`}
                  onClick={() => setFotoAberta(foto)}
                  style={{
                    width: "100%",
                    height: 240,
                    objectFit: "cover",
                    borderRadius: 12,
                    cursor: "pointer",
                  }}
                />
              ))}
            </div>
          </section>
        )}

        <div style={{
          marginTop: 65,
          padding: 35,
          background: "#e8f0ea",
          borderRadius: 14,
          textAlign: "center",
        }}>
          <h2 style={{ color: "#174d43" }}>
            Vamos conversar sobre seu projeto?
          </h2>
          <p>
            Entre em contato com a Lamartine Paisagismo.
          </p>
          <a href="/#contato" style={{
            display: "inline-block",
            padding: "14px 25px",
            background: "#174d43",
            color: "#fff",
            borderRadius: 8,
            textDecoration: "none",
            marginTop: 12,
          }}>
            Fale conosco ↗
          </a>
        </div>
      </section>

      {fotoAberta && (
        <div
          onClick={() => setFotoAberta(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.92)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 25,
            zIndex: 1000,
            cursor: "zoom-out",
          }}
        >
          <button
            onClick={() => setFotoAberta(null)}
            style={{
              position: "absolute",
              top: 20,
              right: 25,
              color: "white",
              background: "transparent",
              border: 0,
              fontSize: 38,
              cursor: "pointer",
            }}
          >
            ×
          </button>

          <img
            src={fotoAberta}
            alt="Imagem ampliada"
            onClick={e => e.stopPropagation()}
            style={{
              maxWidth: "100%",
              maxHeight: "90vh",
              objectFit: "contain",
            }}
          />
        </div>
      )}
    </main>
  );
}

