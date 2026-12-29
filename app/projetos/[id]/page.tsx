
import { supabase } from "../../lib/supabase";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ProjetoPage({ params }: Props) {
  const { id } = await params;

  const { data: projeto, error } = await supabase
    .from("projetos")
    .select("id, titulo, descricao, localizacao, imagem_url, galeria")
    .eq("id", id)
    .eq("status", "publicado")
    .single();

  if (error || !projeto) {
    notFound();
  }

  const galeria = Array.isArray(projeto.galeria)
    ? projeto.galeria.filter(
        (imagem): imagem is string => typeof imagem === "string"
      )
    : [];

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f4f7f5",
        fontFamily: "Arial, sans-serif",
        color: "#263b33",
      }}
    >
      <header
        style={{
          background: "#174d43",
          color: "white",
          padding: "25px 8%",
        }}
      >
        <h2 style={{ margin: "0 0 12px" }}>
          LAMARTINE PAISAGISMO
        </h2>

        <Link href="/" style={{ color: "white" }}>
          ← Voltar para a revista
        </Link>
      </header>

      <article
        style={{
          maxWidth: 1100,
          margin: "50px auto",
          padding: "30px",
          background: "white",
          borderRadius: 14,
        }}
      >
        <span style={{ color: "#39836d", fontSize: 13 }}>
          PORTFÓLIO LAMARTINE
        </span>

        <h1
          style={{
            color: "#174d43",
            fontSize: 38,
            lineHeight: 1.2,
            marginTop: 15,
          }}
        >
          {projeto.titulo}
        </h1>

        {projeto.localizacao && (
          <p style={{ color: "#68766f" }}>
            {projeto.localizacao}
          </p>
        )}

        {projeto.imagem_url && (
          <img
            src={projeto.imagem_url}
            alt={projeto.titulo}
            style={{
              width: "100%",
              maxHeight: 600,
              objectFit: "cover",
              borderRadius: 12,
              margin: "25px 0",
            }}
          />
        )}

        {projeto.descricao && (
          <div
            style={{
              fontSize: 18,
              lineHeight: 1.9,
              whiteSpace: "pre-wrap",
              marginTop: 25,
            }}
          >
            {projeto.descricao}
          </div>
        )}

        {galeria.length > 0 && (
          <section style={{ marginTop: 45 }}>
            <h2 style={{ color: "#174d43" }}>
              Galeria do projeto
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 18,
              }}
            >
              {galeria.map((imagem, index) => (
                <img
                  key={index}
                  src={imagem}
                  alt={`${projeto.titulo} - imagem ${index + 1}`}
                  style={{
                    width: "100%",
                    height: 240,
                    objectFit: "cover",
                    borderRadius: 10,
                  }}
                />
              ))}
            </div>
          </section>
        )}
      </article>
    </main>
  );
}
