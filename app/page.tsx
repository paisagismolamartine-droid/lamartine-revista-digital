
"use client";

import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";

type Reportagem = {
  id: string;
  titulo: string;
  resumo: string | null;
  conteudo: string | null;
  categoria: string | null;
  created_at: string;
};

const projects = [
  {
    category: "Paisagismo residencial",
    title: "A natureza como protagonista dos espaços",
    description: "A integração entre arquitetura, vegetação e bem-estar.",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1100",
  },
  {
    category: "Arquitetura e paisagismo",
    title: "O verde que transforma a arquitetura",
    description: "Como os jardins ampliam a experiência dos ambientes.",
    image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1100",
  },
  {
    category: "Jardins e natureza",
    title: "A beleza das composições tropicais",
    description: "Texturas, volumes e diferentes tonalidades de verde.",
    image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=1100",
  },
];

export default function Home() {
  const [reportagens, setReportagens] = useState<Reportagem[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregarReportagens() {
      const { data, error } = await supabase
        .from("reportagens")
        .select("id, titulo, resumo, conteudo, categoria, created_at")
        .eq("status", "publicado")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Erro ao carregar reportagens:", error.message);
      } else {
        setReportagens(data || []);
      }

      setCarregando(false);
    }

    carregarReportagens();
  }, []);

  return (
    <main>
      <header className="header">
        <div className="container header-inner">
          <a href="/" className="brand">
            <span className="brand-name">LAMARTINE</span>
            <span className="brand-subtitle">PAISAGISMO</span>
          </a>

          <nav className="navigation">
            <a href="/">Início</a>
            <a href="#empresa">A Empresa</a>
            <a href="#projetos">Projetos</a>
            <a href="#reportagens">Reportagens</a>
            <a href="#paisagismo">Paisagismo</a>
            <a href="#contato">Contato</a>
          </nav>

          <a href="#contato" className="header-contact">
            Fale conosco ↗
          </a>
        </div>
      </header>

      <section className="hero">
        <div className="hero-image" />
        <div className="hero-overlay" />
        <div className="container hero-content">
          <span className="hero-label">
            REVISTA DIGITAL · PAISAGISMO E NATUREZA
          </span>
          <h1 className="editorial-title">
            A natureza transforma.
            <br />
            O paisagismo inspira.
          </h1>
          <p>
            Um olhar sobre arquitetura, paisagismo e a beleza de
            integrar a natureza aos espaços.
          </p>
          <a href="#projetos" className="hero-button">
            EXPLORE NOSSO UNIVERSO ↗
          </a>
        </div>
        <span className="hero-number">01 / REVISTA LAMARTINE</span>
      </section>

      <section className="intro container" id="empresa">
        <div>
          <span className="eyebrow">NOSSA ESSÊNCIA</span>
          <h2 className="editorial-title">
            Mais que jardins,
            <br />
            experiências com a natureza.
          </h2>
        </div>
        <div className="intro-text">
          <p>
            A Lamartine Paisagismo apresenta um universo dedicado
            à arquitetura da paisagem, aos projetos, à vegetação
            e à integração entre ambientes construídos e natureza.
          </p>
          <a href="#contato" className="text-link">
            CONHEÇA A LAMARTINE ↗
          </a>
        </div>
      </section>

      <section className="projects-section" id="projetos">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">PORTFÓLIO EDITORIAL</span>
              <h2 className="editorial-title">Paisagismo em destaque</h2>
            </div>
            <span className="section-note">PROJETOS & INSPIRAÇÕES</span>
          </div>

          <div className="project-grid">
            {projects.map((project, index) => (
              <article className="project-card" key={project.title}>
                <div className="project-image">
                  <img src={project.image} alt={project.title} />
                  <span className="project-index">0{index + 1}</span>
                </div>
                <span className="eyebrow">{project.category}</span>
                <h3 className="editorial-title">{project.title}</h3>
                <p>{project.description}</p>
              </article>
            ))}
          </div>

          <p className="portfolio-note">
            Imagens ilustrativas. Projetos executados serão apresentados
            nesta seção após o cadastramento no portfólio oficial.
          </p>
        </div>
      </section>

      <section className="editorial-section" id="reportagens">
        <div className="container editorial-layout">
          <div className="editorial-cover">
            <img
              src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200"
              alt="Jardim tropical e vegetação ornamental"
            />
          </div>
          <div className="editorial-copy">
            <span className="eyebrow">CONHECIMENTO & INSPIRAÇÃO</span>
            <h2 className="editorial-title">
              O universo do paisagismo, em todas as suas formas.
            </h2>
            <p>
              Reportagens, informações sobre espécies vegetais,
              tendências, técnicas e conteúdos dedicados à
              arquitetura da paisagem.
            </p>
            <a href="#paisagismo" className="text-link">
              EXPLORE AS REPORTAGENS ↗
            </a>
          </div>
        </div>
      </section>

      <section className="articles-section container" id="paisagismo">
        <div className="section-heading">
          <div>
            <span className="eyebrow">REVISTA LAMARTINE</span>
            <h2 className="editorial-title">
              Ideias que cultivam conhecimento
            </h2>
          </div>
        </div>

        <div className="article-list">
          {carregando ? (
            <p>Carregando reportagens...</p>
          ) : reportagens.length > 0 ? (
            reportagens.map((reportagem, index) => (
              <a
                href={`/reportagens/${reportagem.id}`}
                className="article-item"
                key={reportagem.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  textDecoration: "none",
                  color: "inherit",
                  cursor: "pointer",
                }}
              >
                <span className="article-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div style={{ flex: 1 }}>
                  {reportagem.categoria && (
                    <span className="eyebrow">
                      {reportagem.categoria}
                    </span>
                  )}

                  <h3 className="editorial-title">
                    {reportagem.titulo}
                  </h3>

                  {reportagem.resumo && <p>{reportagem.resumo}</p>}
                </div>

                <span className="article-arrow">↗</span>
              </a>
            ))
          ) : (
            <p>
              Em breve, novas reportagens sobre paisagismo,
              arquitetura, jardins e natureza.
            </p>
          )}
        </div>
      </section>

      <section className="services-section">
        <div className="container services-inner">
          <span className="eyebrow">LAMARTINE PAISAGISMO</span>
          <h2 className="editorial-title">
            A paisagem como parte
            <br />
            da identidade de cada espaço.
          </h2>
          <p>
            Conheça a empresa, sua atuação e seus serviços.
          </p>
          <a href="#contato" className="hero-button">
            ENTRE EM CONTATO ↗
          </a>
        </div>
      </section>

      <footer className="footer" id="contato">
        <div className="container footer-content">
          <div>
            <a href="/" className="brand footer-brand">
              <span className="brand-name">LAMARTINE</span>
              <span className="brand-subtitle">PAISAGISMO</span>
            </a>
            <p>
              Revista digital de paisagismo, arquitetura,
              jardins e natureza.
            </p>
          </div>

          <div className="footer-links">
            <span className="eyebrow">NAVEGAÇÃO</span>
            <a href="#empresa">A Empresa</a>
            <a href="#projetos">Projetos</a>
            <a href="#reportagens">Reportagens</a>
            <a href="#paisagismo">Paisagismo</a>
          </div>

          <div className="footer-links">
            <span className="eyebrow">CONTATO</span>
            <p>Informações oficiais em atualização.</p>
          </div>
        </div>

        <div className="container footer-bottom">
          © {new Date().getFullYear()} Lamartine Paisagismo.
          Todos os direitos reservados.
        </div>
      </footer>
    </main>
  );
}
