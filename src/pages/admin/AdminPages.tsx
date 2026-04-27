import { Link } from "react-router-dom";
import { useMutation, useQuery } from "convex/react";
import { Plus, FileText, Pencil, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { api } from "../../../convex/_generated/api";
import { formatDate } from "@/lib/utils";

const KEY_TO_PUBLIC_PATH: Record<string, string | null> = {
  home: "/",
  about: "/about",
  contact: "/contact",
};

export default function AdminPages() {
  const pages = useQuery(api.pages.list);
  const remove = useMutation(api.pages.remove);

  async function onDelete(id: string, title: string) {
    if (!confirm(`Delete page "${title}"? This cannot be undone.`)) return;
    try {
      await remove({ id: id as any });
      toast.success("Page deleted");
    } catch (e: any) {
      toast.error(e.message ?? "Failed to delete");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl">Pages.</h1>
          <p className="text-ink-500 mt-1 text-sm">
            Manage hero images, copy, and content sections for every public
            page on the site.
          </p>
        </div>
        <Link to="/admin/pages/new" className="btn-primary">
          <Plus size={16} /> New page
        </Link>
      </div>

      {pages === undefined && (
        <div className="text-ink-500">Loading…</div>
      )}

      {pages && pages.length === 0 && (
        <div className="card p-10 text-center">
          <FileText className="mx-auto text-ink-400" />
          <h3 className="mt-4 font-display">No pages yet.</h3>
          <p className="mt-2 text-ink-500 text-sm">
            Run <code className="bg-ink-100 px-1.5 py-0.5 rounded">npx convex run seed:pages</code> to
            create default home/about/contact, or add your first page.
          </p>
          <Link to="/admin/pages/new" className="btn-primary mt-6 inline-flex">
            <Plus size={16} /> Create first page
          </Link>
        </div>
      )}

      {pages && pages.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {pages.map((p: any) => {
            const publicPath = KEY_TO_PUBLIC_PATH[p.key];
            return (
              <div key={p._id} className="card p-0 overflow-hidden flex flex-col">
                <div
                  className="h-36 relative bg-ink-900"
                  style={
                    p.heroImage
                      ? {
                          backgroundImage: `url(${p.heroImage})`,
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                        }
                      : { backgroundColor: p.heroBgColor ?? "#4A1620" }
                  }
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-900/70 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <div className="text-[10px] uppercase tracking-wider opacity-80">
                      /{p.key}
                    </div>
                    <div className="font-display text-xl truncate">{p.title}</div>
                  </div>
                  <div className="absolute top-3 right-3">
                    <span
                      className={
                        "px-2 py-0.5 rounded-full text-[10px] font-medium " +
                        (p.isPublished
                          ? "bg-brand-red text-ink-900"
                          : "bg-ink-700 text-white")
                      }
                    >
                      {p.isPublished ? "Published" : "Draft"}
                    </span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <div className="text-xs text-ink-500 mb-3">
                    Updated {formatDate(p.updatedAt)}
                  </div>
                  {p.heroHeadline && (
                    <div className="text-sm text-ink-900 line-clamp-2 mb-3">
                      {p.heroHeadline}
                    </div>
                  )}

                  <div className="mt-auto flex items-center gap-2">
                    <Link
                      to={`/admin/pages/${p._id}`}
                      className="btn-ghost text-xs"
                    >
                      <Pencil size={14} /> Edit
                    </Link>
                    {publicPath && (
                      <Link
                        to={publicPath}
                        target="_blank"
                        className="btn-ghost text-xs"
                      >
                        <ExternalLink size={14} /> View
                      </Link>
                    )}
                    <button
                      onClick={() => onDelete(p._id, p.title)}
                      className="btn-ghost text-xs text-brand-coral hover:text-brand-coral ml-auto"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
