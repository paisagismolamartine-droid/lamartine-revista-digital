"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function WhatsAppFlutuante() {
  const [telefone, setTelefone] = useState("");

  useEffect(() => {
    async function carregarWhatsApp() {
      const { data } = await supabase
        .from("dados_empresa")
        .select("whatsapp")
        .limit(1)
        .maybeSingle();

      if (data?.whatsapp) {
        const numero = data.whatsapp.replace(/\D/g, "");

        setTelefone(
          numero.startsWith("55") ? numero : `55${numero}`
        );
      }
    }

    carregarWhatsApp();
  }, []);

  if (!telefone) return null;

  const mensagem = encodeURIComponent(
    "Olá! Acessei o site da Lamartine Paisagismo e gostaria de mais informações."
  );

  return (
    <a
      href={`https://wa.me/${telefone}?text=${mensagem}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Fale com a Lamartine pelo WhatsApp"
      title="Fale conosco pelo WhatsApp"
      style={{
        position: "fixed",
        right: "24px",
        bottom: "24px",
        width: "62px",
        height: "62px",
        borderRadius: "50%",
        backgroundColor: "#25D366",
        color: "#ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 4px 18px rgba(0,0,0,0.25)",
        zIndex: 9999,
        textDecoration: "none",
        transition: "transform 0.2s ease",
      }}
    >
      <svg
        width="34"
        height="34"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M20.52 3.48A11.8 11.8 0 0 0 12.1 0C5.55 0 .22 5.33.22 11.88c0 2.1.55 4.15 1.6 5.96L.12 24l6.31-1.66a11.88 11.88 0 0 0 5.67 1.44h.01c6.55 0 11.88-5.33 11.88-11.88 0-3.17-1.23-6.15-3.47-8.42ZM12.1 21.77a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.75.99 1-3.65-.23-.38a9.84 9.84 0 0 1-1.51-5.26c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c-.02 5.45-4.46 9.89-9.92 9.89Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.8-1.49-1.78-1.67-2.08-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.87 1.22 3.07c.15.2 2.1 3.2 5.08 4.48.71.31 1.27.5 1.7.64.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
      </svg>
    </a>
  );
}
