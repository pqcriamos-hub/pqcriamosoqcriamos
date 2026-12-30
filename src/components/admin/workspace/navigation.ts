import {
  LayoutDashboard,
  Mic,
  Users,
  Images,
  HeartHandshake,
  ShieldCheck,
  FileText,
  FolderOpen,
  Settings2,
} from "lucide-react";
export const ADMIN_SECTIONS = [
  {
    id: "dashboard",
    label: "Visão geral",
    group: "Seu espaço",
    icon: LayoutDashboard,
    description: "Acompanhe o acervo e escolha sua próxima tarefa.",
  },
  {
    id: "episodes",
    label: "Episódios",
    group: "Conteúdo",
    icon: Mic,
    description: "Organize episódios, participantes, players e lançamentos.",
  },
  {
    id: "artists",
    label: "Artistas",
    group: "Conteúdo",
    icon: Users,
    description: "Cuide dos perfis, biografias e portfólios dos artistas.",
  },
  {
    id: "acervo",
    label: "Acervo",
    group: "Conteúdo",
    icon: Images,
    description: "Reúna galerias, imagens, vídeos e registros do projeto.",
  },
  {
    id: "pages",
    label: "Páginas do site",
    group: "Conteúdo",
    icon: FileText,
    description: "Edite textos, fotos, links e tags das páginas públicas.",
  },
  {
    id: "apoio",
    label: "Apoio e doações",
    group: "Conteúdo",
    icon: HeartHandshake,
    description: "Atualize frentes de apoio, parceiros e o botão de doação.",
  },
  {
    id: "media",
    label: "Biblioteca de mídias",
    group: "Gestão",
    icon: FolderOpen,
    description: "Encontre arquivos, envie mídias e reutilize seus links.",
  },
  {
    id: "system",
    label: "Diagnóstico e backup",
    group: "Gestão",
    icon: Settings2,
    description: "Revise a integridade do conteúdo e baixe cópias de segurança.",
  },
  {
    id: "access",
    label: "Pessoas e acessos",
    group: "Gestão",
    icon: ShieldCheck,
    description: "Gerencie as permissões das contas editoriais existentes.",
  },
] as const;
export type SectionId = (typeof ADMIN_SECTIONS)[number]["id"];
export function sectionFromHash(isAdmin: boolean): SectionId {
  const id = typeof window === "undefined" ? "dashboard" : location.hash.slice(1);
  return ADMIN_SECTIONS.some((s) => s.id === id && (isAdmin || s.id !== "access"))
    ? (id as SectionId)
    : "dashboard";
}
