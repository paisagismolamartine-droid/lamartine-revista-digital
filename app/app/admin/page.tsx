export default function AdminPage() {
  return (
    <main style={{
      minHeight: "100vh",
      background: "#f4f7f5",
      padding: "40px",
      fontFamily: "Arial, sans-serif"
    }}>
      <h1 style={{ color: "#174d43" }}>
        Lamartine Paisagismo
      </h1>

      <h2>Painel Administrativo</h2>

      <p>Gerencie o conteúdo da sua revista digital.</p>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "20px",
        marginTop: "35px"
      }}>
        {[
          "Reportagens",
          "Projetos",
          "Galeria de Fotos",
          "Categorias",
          "Serviços",
          "Páginas da Revista"
        ].map((item) => (
          <div key={item} style={{
            background: "white",
            padding: "30px",
            borderRadius: "12px",
            boxShadow: "0 3px 15px #00000010"
          }}>
            <h3 style={{ color: "#174d43" }}>{item}</h3>
            <p>Gerenciar {item.toLowerCase()}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
