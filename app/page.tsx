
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

type Projeto = {
  id: string;
  titulo: string;
  descricao: string | null;
  localizacao: string | null;
  imagem_url: string | null;
};

type Servico = {
  id: string;
  titulo: string;
  descricao: string | null;
  imagem_url: string | null;
};

type FotoHome = {
  identificador: string;
  imagem_url: string | null;
};

type DadosEmpresa = {
  nome_empresa: string | null;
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

function prepararLink(url: string | null) {
  if (!url) return "";
  return url.startsWith("http") ? url : `https://${url}`;
}

export default function Home() {
  const [reportagens, setReportagens] = useState<Reportagem[]>([]);
  const [projetos, setProjetos] = useState<Projeto[]>([]);
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [fotoAbertura, setFotoAbertura] = useState<string | null>(null);
  const [fotoEditorial, setFotoEditorial] = useState<string | null>(null);
  const [empresa, setEmpresa] = useState<DadosEmpresa | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [carregandoProjetos, setCarregandoProjetos] = useState(true);
  const [carregandoServicos, setCarregandoServicos] = useState(true);

  useEffect(() => {
    async function carregarFotosHome() {
      const { data, error } = await supabase
        .from("fotos_home")
        .select("identificador, imagem_url");

      if (error) {
        console.error("Erro ao carregar fotos:", error.message);
        return;
      }

      const abertura = data?.find(
        (foto: FotoHome) => foto.identificador === "abertura"
      );

      const editorial = data?.find(
        (foto: FotoHome) => foto.identificador === "editorial"
      );

      setFotoAbertura(abertura?.imagem_url || null);
      setFotoEditorial(editorial?.imagem_url || null);
    }

    async function carregarEmpresa() {
      const { data, error } = await supabase
        .from("dados_empresa")
        .select(
          "nome_empresa, telefone, whatsapp, email, endereco, cidade, estado, instagram, facebook, linkedin"
        )
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error("Erro ao carregar dados da empresa:", error.message);
      } else {
        setEmpresa(data);
      }
    }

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

    async function carregarProjetos() {
      const { data, error } = await supabase
        .from("projetos")
        .select("id, titulo, descricao, localizacao, imagem_url")
        .eq("status", "publicado")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Erro ao carregar projetos:", error.message);
      } else {
        setProjetos(data || []);
      }

      setCarregandoProjetos(false);
    }

    async function carregarServicos() {
      const { data, error } = await supabase
        .from("servicos")
        .select("id, titulo, descricao, imagem_url")
        .eq("status", "publicado")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Erro ao carregar serviços:", error.message);
      } else {
        setServicos(data || []);
      }

      setCarregandoServicos(false);
    }

    carregarFotosHome();
    carregarEmpresa();
    carregarReportagens();
    carregarProjetos();
    carregarServicos();
  }, []);

  const telefoneLink = empresa?.telefone?.replace(/\D/g, "") || "";
  const whatsappNumero = empresa?.whatsapp?.replace(/\D/g, "") || "";
  const whatsappCompleto = whatsappNumero
    ? whatsappNumero.startsWith("55")
      ? whatsappNumero
      : `55${whatsappNumero}`
    : "";

  const enderecoCompleto = [
    empresa?.endereco,
    empresa?.cidade,
    empresa?.estado,
  ]
    .filter(Boolean)
    .join(" - ");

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
            <a href="/sobre">Conhecer a Lamartine</a>
            <a href="#projetos">Projetos</a>
            <a href="#servicos">Serviços</a>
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
        <div
          className="hero-image"
          style={
            fotoAbertura
              ? {
                  backgroundImage: `url("${fotoAbertura}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }
              : undefined
          }
        />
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

          <a href="/sobre" className="text-link">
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
            {carregandoProjetos ? (
              <p>Carregando projetos...</p>
            ) : projetos.length > 0 ? (
              projetos.map((project, index) => (
                <a
                  href={`/projetos/${project.id}`}
                  className="project-card"
                  key={project.id}
                >
                  <div className="project-image">
                    {project.imagem_url ? (
                      <img src={project.imagem_url} alt={project.titulo} />
                    ) : (
                      <div className="image-placeholder">
                        Projeto Lamartine
                      </div>
                    )}

                    <span className="project-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {project.localizacao && (
                    <span className="eyebrow">{project.localizacao}</span>
                  )}

                  <h3 className="editorial-title">{project.titulo}</h3>

                  {project.descricao && <p>{project.descricao}</p>}

                  <span className="text-link">VER PROJETO ↗</span>
                </a>
              ))
            ) : (
              <p>Novos projetos serão apresentados em breve.</p>
            )}
          </div>

          <p className="portfolio-note">
            Projetos apresentados conforme publicação no portfólio oficial
            da Lamartine Paisagismo.
          </p>
        </div>
      </section>

      <section
        className="projects-section"
        id="servicos"
        style={{ background: "#edf3ef" }}
      >
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">O QUE FAZEMOS</span>
              <h2 className="editorial-title">Nossos serviços</h2>
            </div>
            <span className="section-note">SOLUÇÕES EM PAISAGISMO</span>
          </div>

          <div className="project-grid">
            {carregandoServicos ? (
              <p>Carregando serviços...</p>
            ) : servicos.length > 0 ? (
              servicos.map((servico, index) => (
                <a
                  href={`/servicos/${servico.id}`}
                  className="project-card"
                  key={servico.id}
                >
                  <div className="project-image">
                    {servico.imagem_url ? (
                      <img src={servico.imagem_url} alt={servico.titulo} />
                    ) : (
                      <div className="image-placeholder">
                        Lamartine Paisagismo
                      </div>
                    )}

                    <span className="project-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3 className="editorial-title">{servico.titulo}</h3>

                  {servico.descricao && <p>{servico.descricao}</p>}

                  <span className="text-link">CONHEÇA ESTE SERVIÇO ↗</span>
                </a>
              ))
            ) : (
              <p>Nossos serviços serão apresentados em breve.</p>
            )}
          </div>
        </div>
      </section>

      <section className="editorial-section" id="reportagens">
        <div className="container editorial-layout">
          <div className="editorial-cover">
            <img
              src={
                fotoEditorial ||
                "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200"
              }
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
              >
                <span className="article-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="article-content">
                  {reportagem.categoria && (
                    <span className="eyebrow">{reportagem.categoria}</span>
                  )}

                  <h3 className="editorial-title">{reportagem.titulo}</h3>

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
            Conheça a empresa, sua história, sua atuação e seus serviços.
          </p>
          <a href="/sobre" className="hero-button">
            CONHECER A LAMARTINE ↗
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
            {empresa?.nome_empresa && <p>{empresa.nome_empresa}</p>}
          </div>

          <div className="footer-links">
            <span className="eyebrow">NAVEGAÇÃO</span>
            <a href="/">Início</a>
            <a href="/sobre">Conhecer a Lamartine</a>
            <a href="#projetos">Projetos</a>
            <a href="#servicos">Serviços</a>
            <a href="#reportagens">Reportagens</a>
            <a href="#paisagismo">Paisagismo</a>
          </div>

          <div className="footer-links">
            <span className="eyebrow">FALE CONOSCO</span>

            {empresa?.telefone && (
              <a href={`tel:${telefoneLink}`}>
                Telefone: {empresa.telefone}
              </a>
            )}

            {empresa?.whatsapp && whatsappCompleto && (
              <a
                href={`https://wa.me/${whatsappCompleto}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp: {empresa.whatsapp}
              </a>
            )}

            {empresa?.email && (
              <a href={`mailto:${empresa.email}`}>
                E-mail: {empresa.email}
              </a>
            )}

            {enderecoCompleto && (
              <p>Endereço: {enderecoCompleto}</p>
            )}

            {empresa?.instagram && (
              <a
                href={prepararLink(empresa.instagram)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram ↗
              </a>
            )}

            {empresa?.facebook && (
              <a
                href={prepararLink(empresa.facebook)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Facebook ↗
              </a>
            )}

            {empresa?.linkedin && (
              <a
                href={prepararLink(empresa.linkedin)}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn ↗
              </a>
            )}

            {!empresa?.telefone &&
              !empresa?.whatsapp &&
              !empresa?.email &&
              !enderecoCompleto && (
                <p>Entre em contato com a Lamartine Paisagismo.</p>
              )}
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
