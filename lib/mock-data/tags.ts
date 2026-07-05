import { Tag } from "@/lib/types";

export const tags: Tag[] = [
  // Tipo de entrega
  { id: "tag-carrossel", label: "Carrossel", category: "tipo", color: "#3F4A73" },
  { id: "tag-story", label: "Story", category: "tipo", color: "#4F7A64" },
  { id: "tag-legenda", label: "Legenda", category: "tipo", color: "#8E5B4C" },
  { id: "tag-criativo", label: "Criativo", category: "tipo", color: "#6B5B95" },
  { id: "tag-landing", label: "Landing Page", category: "tipo", color: "#3B6E8F" },
  { id: "tag-site", label: "Site", category: "tipo", color: "#3B6E8F" },
  { id: "tag-identidade", label: "Identidade Visual", category: "tipo", color: "#B08947" },
  { id: "tag-roteiro", label: "Roteiro", category: "tipo", color: "#4F7A64" },
  { id: "tag-newsletter", label: "Newsletter", category: "tipo", color: "#3F4A73" },
  { id: "tag-apresentacao", label: "Apresentação", category: "tipo", color: "#8E5B4C" },
  { id: "tag-comunicado", label: "Comunicado", category: "tipo", color: "#B08947" },
  { id: "tag-campanha", label: "Campanha", category: "tipo", color: "#6B5B95" },
  { id: "tag-institucional", label: "Institucional", category: "tipo", color: "#3F4A73" },

  // Urgência
  { id: "tag-urgente", label: "Urgente", category: "urgencia", color: "#B23B3B" },
  { id: "tag-prioridade", label: "Prioridade", category: "urgencia", color: "#B07A2E" },

  // Canal
  { id: "tag-instagram", label: "Instagram", category: "canal", color: "#B0507A" },
  { id: "tag-whatsapp", label: "WhatsApp", category: "canal", color: "#4F7A64" },
  { id: "tag-tv", label: "TV Interna", category: "canal", color: "#6B5B95" },
  { id: "tag-linkedin", label: "LinkedIn", category: "canal", color: "#3B6E8F" },

  // Pilar / metodologia COCA
  { id: "tag-coca-captura", label: "Captura", category: "coca", color: "#3B6E8F" },
  { id: "tag-coca-oferta", label: "Oferta", category: "coca", color: "#B07A2E" },
  { id: "tag-coca-conversao", label: "Conversão", category: "coca", color: "#4F7A64" },
  { id: "tag-coca-retencao", label: "Retenção", category: "coca", color: "#6B5B95" },
];

export const tagById = (id: string) => tags.find((t) => t.id === id);
