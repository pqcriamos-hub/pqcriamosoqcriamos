import { useState } from "react";
import { genId, uploadAdminMedia, type ArtistPortfolioItem, type ArtistAlbumMedia } from "@/lib/admin-content";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

function move<T>(items: T[], index: number, delta: number): T[] {
  const next = [...items];
  const target = index + delta;
  if (target < 0 || target >= items.length) return items;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function ArtistAlbumsEditor({ artistId, items, onChange, disabled, onBusy }: {
  artistId: string; items: ArtistPortfolioItem[]; onChange: (items: ArtistPortfolioItem[]) => void; disabled: boolean; onBusy: (busy: boolean) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const locked = disabled || busy;
  const patch = (id: string, value: Partial<ArtistPortfolioItem>) => onChange(items.map(item => item.id === id ? { ...item, ...value } : item));
  const mediaPatch = (album: ArtistPortfolioItem, id: string, value: Partial<ArtistAlbumMedia>) => patch(album.id, { media: (album.media || []).map(m => m.id === id ? { ...m, ...value } : m) });
  async function upload(album: ArtistPortfolioItem, files: File[]) {
    setBusy(true); onBusy(true); setError("");
    const added: ArtistAlbumMedia[] = [];
    try {
      for (const [index, file] of files.entries()) {
        setStatus(`Enviando ${index + 1} de ${files.length}…`);
        const { url } = await uploadAdminMedia(file, `artists/${artistId}/albums/${album.id}`);
        added.push({ id: genId("photo"), ...(file.type.startsWith("video/") ? { video: url } : { image: url }), alt: "", caption: "", credit: "", published: true });
      }
    } catch (err) { setError(err instanceof Error ? err.message : "Falha ao enviar. Tente novamente os arquivos restantes."); }
    finally {
      if (added.length) patch(album.id, { media: [...(album.media || []), ...added] });
      setBusy(false); onBusy(false); setStatus(added.length ? `${added.length} arquivo(s) enviado(s). Salve o artista para publicar as alterações.` : "");
    }
  }
  return <fieldset disabled={locked} className="min-w-0 space-y-4 rounded-md border p-4">
    <legend className="px-1 text-sm font-semibold">Álbuns do portfólio</legend>
    <p className="text-sm text-muted-foreground">Agrupe registros do mesmo evento, publicação ou processo. A primeira foto publicada será a capa se você não escolher outra. Salvar o artista confirma as alterações; cancelar descarta a edição. Arquivos enviados permanecem na biblioteca.</p>
    <Button type="button" variant="outline" onClick={() => onChange([...items, { id: genId("album"), type: "album", title: "Novo álbum", caption: "", media: [], published: false }])}>Criar álbum</Button>
    <p role="status" className="text-sm">{status}</p>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {!items.some(i => i.type === "album") && <p className="text-sm">Nenhum álbum. As obras avulsas continuam disponíveis abaixo.</p>}
    {items.map((album, index) => album.type !== "album" ? null : <details key={album.id} className="rounded border p-3" open>
      <summary className="cursor-pointer font-semibold">{album.title || "Álbum sem título"} · {album.media?.length || 0} arquivos</summary>
      <div className="mt-3 space-y-3">
        <label className="block text-sm">Título do álbum<Input value={album.title || ""} onChange={e => patch(album.id, { title: e.target.value })} /></label>
        <label className="block text-sm">Descrição<Textarea value={album.caption || ""} onChange={e => patch(album.id, { caption: e.target.value })} /></label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">Data ou ano (opcional)<Input value={album.date || ""} onChange={e => patch(album.id, { date: e.target.value })} /></label>
          <label className="text-sm">Local (opcional)<Input value={album.location || ""} onChange={e => patch(album.id, { location: e.target.value })} /></label>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={album.published !== false} onChange={e => patch(album.id, { published: e.target.checked })} /> Publicar álbum</label>
        <label className="block text-sm">Adicionar fotos e vídeos (vários arquivos)<Input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm" onChange={e => { const files = Array.from(e.target.files || []); e.target.value = ""; if (files.length) void upload(album, files); }} /></label>
        {(album.media || []).map((m, mi) => <div key={m.id} className="space-y-2 rounded border p-3">
          {m.image ? <img src={m.image} alt={m.alt || "Prévia da foto"} className="h-28 w-full object-contain" /> : m.video ? <video src={m.video} controls preload="metadata" className="max-h-40 w-full" /> : null}
          <label className="block text-sm">Descrição da imagem (acessibilidade)<Input value={m.alt || ""} onChange={e => mediaPatch(album, m.id, { alt: e.target.value })} /></label>
          <label className="block text-sm">Legenda<Textarea value={m.caption || ""} onChange={e => mediaPatch(album, m.id, { caption: e.target.value })} /></label>
          <label className="block text-sm">Crédito<Input value={m.credit || ""} onChange={e => mediaPatch(album, m.id, { credit: e.target.value })} /></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={m.published !== false} onChange={e => mediaPatch(album, m.id, { published: e.target.checked })} /> Publicar arquivo</label>
          <div className="flex flex-wrap gap-2">
            {m.image && <Button type="button" variant="outline" size="sm" onClick={() => patch(album.id, { coverId: m.id })}>{album.coverId === m.id ? "Capa selecionada" : "Usar como capa"}</Button>}
            <Button type="button" variant="outline" size="sm" disabled={locked || mi === 0} onClick={() => patch(album.id, { media: move(album.media || [], mi, -1) })}>Foto anterior</Button>
            <Button type="button" variant="outline" size="sm" disabled={locked || mi === (album.media?.length || 0) - 1} onClick={() => patch(album.id, { media: move(album.media || [], mi, 1) })}>Foto seguinte</Button>
            <Button type="button" variant="destructive" size="sm" onClick={() => { if (window.confirm("Retirar este arquivo do álbum? O original será preservado.")) patch(album.id, { media: (album.media || []).filter(x => x.id !== m.id), coverId: album.coverId === m.id ? undefined : album.coverId }); }}>Retirar arquivo</Button>
          </div>
        </div>)}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" disabled={locked || index === 0} onClick={() => onChange(move(items, index, -1))}>Mover álbum para cima</Button>
          <Button type="button" variant="outline" size="sm" disabled={locked || index === items.length - 1} onClick={() => onChange(move(items, index, 1))}>Mover álbum para baixo</Button>
          <Button type="button" variant="destructive" size="sm" onClick={() => { if (window.confirm("Remover este álbum do portfólio? Os arquivos originais serão preservados.")) onChange(items.filter(i => i.id !== album.id)); }}>Remover álbum</Button>
        </div>
      </div>
    </details>)}
  </fieldset>;
}

