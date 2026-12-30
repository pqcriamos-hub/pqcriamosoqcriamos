import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { ExternalLink, LogOut, Menu, Search, ArrowRight, PenLine } from "lucide-react";
import { cn } from "@/lib/utils";
import { EditingProvider, useEditingState } from "./workspace/EditingContext";
import { ADMIN_SECTIONS, sectionFromHash, type SectionId } from "./workspace/navigation";
import { useAdminTheme } from "./workspace/useAdminTheme";
import "./workspace/admin.css";
const AdminDashboard = lazy(() =>
  import("./AdminDashboard").then((m) => ({ default: m.AdminDashboard })),
);
const SystemAdmin = lazy(() => import("./SystemAdmin").then((m) => ({ default: m.SystemAdmin })));
const EpisodesAdmin = lazy(() =>
  import("./EpisodesAdmin").then((m) => ({ default: m.EpisodesAdmin })),
);
const ArtistsAdmin = lazy(() =>
  import("./ArtistsAdmin").then((m) => ({ default: m.ArtistsAdmin })),
);
const AcervoAdmin = lazy(() => import("./AcervoAdmin").then((m) => ({ default: m.AcervoAdmin })));
const ApoioAdmin = lazy(() => import("./ApoioAdmin").then((m) => ({ default: m.ApoioAdmin })));
const PagesAdmin = lazy(() => import("./PagesAdmin").then((m) => ({ default: m.PagesAdmin })));
const MediaLibrary = lazy(() =>
  import("./MediaLibrary").then((m) => ({ default: m.MediaLibrary })),
);
const AccessAdmin = lazy(() => import("./AccessAdmin").then((m) => ({ default: m.AccessAdmin })));
interface Props {
  email: string;
  userId: string;
  isAdmin: boolean;
  onSignOut: () => void;
}
export function AdminShell(props: Props) {
  return (
    <EditingProvider>
      <Workspace {...props} />
    </EditingProvider>
  );
}
function Workspace({ email, userId, isAdmin, onSignOut }: Props) {
  useAdminTheme();
  const [active, setActive] = useState<SectionId>(() => sectionFromHash(isAdmin));
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [pending, setPending] = useState<SectionId | "signout" | null>(null);
  const { dirty, busy } = useEditingState();
  const heading = useRef<HTMLHeadingElement>(null);
  const section = ADMIN_SECTIONS.find((s) => s.id === active)!;
  const nav = ADMIN_SECTIONS.filter(
    (s) =>
      (isAdmin || s.id !== "access") &&
      s.label.toLocaleLowerCase("pt-BR").includes(query.toLocaleLowerCase("pt-BR")),
  );
  function commit(target: SectionId | "signout") {
    setPending(null);
    if (target === "signout") {
      onSignOut();
      return;
    }
    history.pushState(null, "", `#${target}`);
    setActive(target);
    setMenuOpen(false);
  }
  function navigate(target: SectionId | "signout") {
    if (target === active) {
      setMenuOpen(false);
      return;
    }
    if (dirty || busy) {
      setPending(target);
      return;
    }
    commit(target);
  }
  useEffect(() => {
    const back = () => {
      const target = sectionFromHash(isAdmin);
      if (target === active) return;
      if (dirty || busy) {
        history.pushState(null, "", `#${active}`);
        setPending(target);
      } else {
        setActive(target);
        setMenuOpen(false);
      }
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [active, isAdmin, dirty, busy]);
  useEffect(() => {
    heading.current?.focus();
  }, [active]);
  const navigation = (
    <>
      <div className="admin-brand">
        <span className="admin-monogram" aria-hidden="true">
          PQ
          <br />
          OQ
        </span>
        <div>
          <p className="font-semibold">PQOQ Criamos</p>
          <p className="text-xs text-muted-foreground">Espaço editorial</p>
        </div>
      </div>
      <div className="relative mx-4 mb-4">
        <Search className="absolute left-3 top-3 size-4 text-muted-foreground" aria-hidden="true" />
        <Input
          aria-label="Encontrar seção do painel"
          placeholder="Encontrar seção…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9"
        />
      </div>
      <nav aria-label="Navegação editorial" className="admin-nav">
        {["Seu espaço", "Conteúdo", "Gestão"].map((group) => {
          const items = nav.filter((s) => s.group === group);
          return items.length ? (
            <div key={group}>
              <p className="admin-nav-group">{group}</p>
              {items.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={active === item.id ? "page" : undefined}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    navigate(item.id);
                  }}
                  className={cn("admin-nav-item", active === item.id && "is-active")}
                >
                  <item.icon aria-hidden="true" className="size-[18px]" />
                  <span>{item.label}</span>
                  {active === item.id && (
                    <ArrowRight aria-hidden="true" className="ml-auto size-3.5" />
                  )}
                </a>
              ))}
            </div>
          ) : null;
        })}
        {!nav.length && (
          <p className="p-4 text-sm text-muted-foreground">
            Nenhuma seção encontrada. Tente outro nome.
          </p>
        )}
      </nav>
      <div className="admin-profile">
        <Badge variant="outline">{isAdmin ? "Administrador" : "Editor"}</Badge>
        <p className="my-3 truncate text-xs text-muted-foreground" title={email}>
          {email}
        </p>
        <Button
          variant="ghost"
          className="w-full justify-start"
          onClick={() => navigate("signout")}
        >
          <LogOut aria-hidden="true" />
          Sair da conta
        </Button>
      </div>
    </>
  );
  return (
    <div className="admin-workspace">
      <a
        href="#admin-main"
        className="admin-skip"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById("admin-main");
          main?.focus();
          main?.scrollIntoView({ block: "start" });
        }}
      >
        Pular para o conteúdo
      </a>
      <aside className="admin-sidebar">{navigation}</aside>
      <div className="min-w-0 flex-1">
        <header className="admin-topbar">
          <div className="flex min-w-0 items-center gap-3">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="md:hidden"
                  aria-label="Abrir navegação"
                >
                  <Menu aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="flex flex-col gap-0 overflow-y-auto p-0">
                <SheetHeader className="sr-only">
                  <SheetTitle>Navegação do painel</SheetTitle>
                  <SheetDescription>Escolha uma seção do espaço editorial.</SheetDescription>
                </SheetHeader>
                {navigation}
              </SheetContent>
            </Sheet>
            <p className="truncate text-sm text-muted-foreground">
              Espaço editorial{" "}
              <span aria-hidden="true" className="mx-2">
                /
              </span>
              <span className="text-foreground">{section.label}</span>
            </p>
          </div>
          <Button variant="outline" asChild>
            <a href="/" target="_blank" rel="noopener noreferrer">
              <ExternalLink aria-hidden="true" />
              Ver site<span className="sr-only"> (abre em outra aba)</span>
            </a>
          </Button>
        </header>
        <main id="admin-main" tabIndex={-1} className="admin-main">
          <div className="admin-page-heading">
            <div>
              <p className="admin-eyebrow">
                {section.group === "Seu espaço" ? "PQOQ · CRIAÇÃO E MEMÓRIA" : section.group}
              </p>
              <h1 ref={heading} tabIndex={-1}>
                {section.label}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{section.description}</p>
            </div>
            <Badge
              variant={dirty ? "default" : "secondary"}
              className="max-w-full gap-2"
              role="status"
            >
              <PenLine aria-hidden="true" className="size-3" />
              {busy
                ? "Operação em andamento"
                : dirty
                  ? "Alterações não salvas"
                  : "Espaço editorial"}
            </Badge>
          </div>
          <Suspense
            fallback={
              <div aria-label="Carregando seção" role="status" className="grid gap-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-72 w-full" />
              </div>
            }
          >
            {active === "dashboard" && <AdminDashboard onNavigate={navigate} />}
            {active === "system" && (
              <SystemAdmin email={email} isAdmin={isAdmin} onNavigate={navigate} />
            )}
            {active === "episodes" && <EpisodesAdmin />}
            {active === "artists" && <ArtistsAdmin />}
            {active === "acervo" && <AcervoAdmin />}
            {active === "pages" && <PagesAdmin />}
            {active === "apoio" && <ApoioAdmin />}
            {active === "media" && <MediaLibrary />}
            {active === "access" && isAdmin && (
              <AccessAdmin
                currentUserId={userId}
                email={email}
                isAdmin={isAdmin}
                onSignOut={() => navigate("signout")}
              />
            )}
          </Suspense>
          <footer className="admin-footer">
            PQOQ · Acervo, processos criativos e memória cultural
          </footer>
        </main>
      </div>
      <AlertDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {busy ? "Aguarde a operação terminar" : "Sair sem salvar as alterações?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {busy
                ? "Um salvamento ou envio ainda está em andamento. Aguarde antes de sair desta seção."
                : "As alterações desta seção ainda não foram salvas. Continue editando para salvá-las ou descarte para seguir."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Continuar editando</AlertDialogCancel>
            <AlertDialogAction disabled={busy} onClick={() => pending && commit(pending)}>
              Descartar e continuar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
