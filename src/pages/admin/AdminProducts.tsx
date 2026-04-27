import { useQuery, useMutation } from "convex/react";
import { Link } from "react-router-dom";
import { Plus, ExternalLink, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "../../../convex/_generated/api";

export default function AdminProducts() {
  const products = useQuery(api.products.list, {});
  const remove = useMutation(api.products.remove);

  async function onDelete(id: string, name: string) {
    if (!confirm(`Delete "${name}" and all its dosages?`)) return;
    await remove({ id: id as any });
    toast.success("Product deleted");
  }

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <span className="chip">Catalog</span>
          <h1 className="mt-2 font-display text-3xl md:text-4xl font-bold">Products</h1>
        </div>
        <Link to="/admin/products/new" className="btn-primary"><Plus size={16} /> New medication</Link>
      </div>

      <div className="mt-8 card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-ink-50 text-ink-500">
            <tr>
              <th className="text-left px-5 py-3 font-medium">Name</th>
              <th className="text-left px-5 py-3 font-medium">Slug</th>
              <th className="text-left px-5 py-3 font-medium">Type</th>
              <th className="text-left px-5 py-3 font-medium">Rx</th>
              <th className="text-left px-5 py-3 font-medium">Dosages</th>
              <th className="text-left px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {(products ?? []).map((p: any) => (
              <tr key={p._id} className="border-t border-ink-100 hover:bg-ink-50/50">
                <td className="px-5 py-3 font-medium text-ink-900">{p.name}</td>
                <td className="px-5 py-3 text-ink-500 font-mono">/{p.slug}</td>
                <td className="px-5 py-3 capitalize">{p.type}</td>
                <td className="px-5 py-3">{p.requiresPrescription ? "Required" : "Optional"}</td>
                <td className="px-5 py-3">—</td>
                <td className="px-5 py-3">
                  <span className={"rounded-full px-2 py-0.5 text-xs " + (p.isActive ? "bg-brand-red/20 text-brand-redDeep" : "bg-ink-100 text-ink-500")}>
                    {p.isActive ? "Active" : "Draft"}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2 justify-end">
                    <Link to={`/medication/${p.slug}`} target="_blank" className="p-2 rounded-lg hover:bg-ink-100" title="View">
                      <ExternalLink size={16} />
                    </Link>
                    <Link to={`/admin/products/${p._id}`} className="p-2 rounded-lg hover:bg-ink-100" title="Edit">
                      <Pencil size={16} />
                    </Link>
                    <button onClick={() => onDelete(p._id, p.name)} className="p-2 rounded-lg hover:bg-brand-coral/10 text-brand-coral" title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {products && products.length === 0 && (
              <tr><td colSpan={7} className="py-12 text-center text-ink-500">No products yet. <Link to="/admin/products/new" className="underline">Create one</Link>.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
