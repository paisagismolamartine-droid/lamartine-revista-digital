import { supabase } from "../../lib/supabase";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ReportagemPage({ params }: Props) {
  const { id } = await params;

  const { data: reportagem, error } = await supabase
    .from("reportagens")
    .select("*")
    .eq("id", id)
    .eq("status", "publicado")
    .single();

  if (error || !reportagem) {
    notFound();
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f4f7f5",
      fontFamily: "Arial, sans-serif",
      color: "#263b33",
    }}>
      <header style={{
        background: "#174d43",
        color: "white",
        padding: "25px 8%",
      }}>
        <h2>Lamartine Paisagismo</h2>
        <Link href="/" style={{ color: "white" }}>
          ← Voltar para a revista
        </Link>
      </header>

      <article style={{
        maxWidth: 900,
        margin: "50px auto",
        padding: "30px",
        background: "white",
        borderRadius: 14,
      }}>
        <p style={{ color: "#39836d" }}>
          {reportagem.categoria}
        </p>

        <h1 style={{
          color: "#174d43",
          fontSize: 38,
          lineHeight: 1.2,
        }}>
          {reportagem.titulo}
        </h1>

        {reportagem.resumo && (
          <p style={{
            fontSize: 19,
            color: "#68766f",
            lineHeight: 1.7,
          }}>
            {reportagem.resumo}
          </p>
        )}

        {reportagem.imagem_url && (
          <img
            src={reportagem.imagem_url}
            alt={reportagem.titulo}
            style={{
              width: "100%",
              borderRadius: 12,
              margin: "25px 0",
            }}
          />
        )}

        <div style={{
          fontSize: 17,
          lineHeight: 1.9,
          whiteSpace: "pre-wrap",
        }}>
          {reportagem.conteudo}
        </div>
      </article>
    </main>
  );
}
