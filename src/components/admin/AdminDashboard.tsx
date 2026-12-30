import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, RefreshCw, CalendarDays, Mic, Users, Images, FileText } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchDiagnosticRows,
  editorValue,
  healthChecks,
  findLegacyBase64,
  moduleMetrics,
} from "@/lib/admin-diagnostics";
import { isPublicLive, isScheduledFuture } from "@/lib/release-schedule";
import { AdminLoadError } from "./workspace/AdminLoadError";
import type { SectionId } from "./workspace/navigation";
interface Item {
  id?: string;
  title?: string;
  name?: string;
  published?: boolean;
  publishAt?: string;
}
export function AdminDashboard({ onNavigate }: { onNavigate: (section: SectionId) => void }) {
  const { data, isPending, isError, refetch, isFetching } = useQuery({
    queryKey: ["admin", "diagnostic-rows"],
    queryFn: fetchDiagnosticRows,
  });
  const rows = data ?? [];
  const collections = useMemo(
    () =>
      [
        { id: "episodes" as const, key: "episodes", label: "Episódios", icon: Mic },
        { id: "artists" as const, key: "artists", label: "Artistas", icon: Users },
        { id: "acervo" as const, key: "gallery-cards", label: "Galerias", icon: Images },
      ].map((c) => ({
        ...c,
        items: (Array.isArray(editorValue(rows, c.key)) ? editorValue(rows, c.key) : []) as Item[],
      })),
    [rows],
  );
  const upcoming = collections
    .flatMap((c) =>
      c.items
        .filter((i) => i.published !== false && isScheduledFuture(i))
        .map((i) => ({ ...i, section: c.id, label: c.label })),
    )
    .sort((a, b) => Date.parse(a.publishAt!) - Date.parse(b.publishAt!));
  const drafts = collections.reduce(
    (n, c) => n + c.items.filter((i) => i.published === false).length,
    0,
  );
  const issues = useMemo(
    () => healthChecks(rows, findLegacyBase64(rows)).filter((c) => c.level !== "ok"),
    [rows],
  );
  if (isError) return <AdminLoadError retry={() => void refetch()} />;
  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Seu acervo em um só lugar. O que vamos cuidar hoje?
        </p>
        <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
          <RefreshCw aria-hidden="true" />
          {isFetching ? "Atualizando…" : "Atualizar visão geral"}
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {collections.map((c) => (
          <Card key={c.id}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-sm font-medium">
                {c.label}
                <c.icon aria-hidden="true" className="size-4 text-muted-foreground" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isPending ? (
                <Skeleton className="h-12 w-16" />
              ) : (
                <p className="admin-metric">{c.items.length}</p>
              )}
              <p className="mt-3 text-xs text-muted-foreground">
                {c.items.filter((i) => isPublicLive(i)).length} no ar ·{" "}
                {c.items.filter((i) => i.published !== false && isScheduledFuture(i)).length}{" "}
                programados
              </p>
              <Button variant="link" className="mt-2 px-0" onClick={() => onNavigate(c.id)}>
                Gerenciar {c.label.toLowerCase()}
                <ArrowRight aria-hidden="true" />
              </Button>
            </CardContent>
          </Card>
        ))}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between text-sm font-medium">
              Em preparação
              <FileText aria-hidden="true" className="size-4 text-muted-foreground" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isPending ? (
              <Skeleton className="h-12 w-16" />
            ) : (
              <p className="admin-metric">{drafts}</p>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              Rascunhos de episódios, artistas e galerias
            </p>
            <p className="mt-4 text-xs text-muted-foreground">
              Disponíveis apenas para a equipe editorial.
            </p>
          </CardContent>
        </Card>
      </div>
      <section aria-labelledby="quick-actions">
        <h2 id="quick-actions" className="mb-4 text-base font-semibold">
          Atalhos de edição
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              id: "episodes" as const,
              label: "Preparar um episódio",
              detail: "Áudio, vídeo e participantes",
              icon: Mic,
            },
            {
              id: "artists" as const,
              label: "Cuidar dos artistas",
              detail: "Perfis, biografias e portfólios",
              icon: Users,
            },
            {
              id: "media" as const,
              label: "Organizar arquivos",
              detail: "Biblioteca e envio de mídias",
              icon: Images,
            },
            {
              id: "pages" as const,
              label: "Atualizar o site",
              detail: "Textos, fotos e links",
              icon: FileText,
            },
          ].map((a) => (
            <button
              key={a.id}
              type="button"
              className="admin-shortcut"
              onClick={() => onNavigate(a.id)}
            >
              <a.icon aria-hidden="true" className="size-5 shrink-0 text-primary" />
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{a.label}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{a.detail}</span>
              </span>
            </button>
          ))}
        </div>
      </section>
      <div className="grid items-start gap-5 xl:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarDays aria-hidden="true" className="size-4" />
              Próximos lançamentos
            </CardTitle>
            <CardDescription>Conteúdos publicados com data de exibição futura.</CardDescription>
          </CardHeader>
          <CardContent>
            {isPending ? (
              <Skeleton className="h-28 w-full" />
            ) : upcoming.length ? (
              <ul className="flex flex-col divide-y divide-border">
                {upcoming.slice(0, 5).map((i, index) => (
                  <li
                    key={`${i.section}-${i.id}-${index}`}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{i.title || i.name || "Sem título"}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {new Date(i.publishAt!).toLocaleString("pt-BR")} · {i.label}
                      </p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => onNavigate(i.section)}>
                      Revisar
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-6">
                <p className="font-medium">Nenhum lançamento programado</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Você pode definir a data de exibição ao editar um episódio, artista ou item do
                  acervo.
                </p>
                <Button variant="outline" className="mt-4" onClick={() => onNavigate("episodes")}>
                  Ver episódios
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revisão editorial</CardTitle>
            <CardDescription>Vínculos e pendências que merecem sua atenção.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {isPending ? (
              <Skeleton className="h-28 w-full" />
            ) : (
              <>
                <Badge variant="secondary" className="w-fit">
                  {issues.length} verificações para revisar
                </Badge>
                <p className="text-sm text-muted-foreground">
                  Confira vínculos entre episódios e artistas, mídias e a integridade dos conteúdos
                  antes dos próximos lançamentos.
                </p>
                <Button variant="outline" onClick={() => onNavigate("system")}>
                  Abrir diagnóstico
                  <ArrowRight aria-hidden="true" />
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Conteúdo do projeto</CardTitle>
          <CardDescription>
            Resumo dos módulos editoriais, incluindo frentes de apoio e parceiros.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {!isPending &&
              moduleMetrics(rows).map((m) => (
                <div
                  key={m.label}
                  className="flex justify-between gap-3 border-b border-border py-3 text-sm"
                >
                  <span>{m.label}</span>
                  <span className="font-semibold tabular-nums">{m.total}</span>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
