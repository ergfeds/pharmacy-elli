import { Link } from "react-router-dom";
import { useQuery } from "convex/react";
import { ShieldCheck, Truck, Stethoscope } from "lucide-react";
import { LillyMark } from "@/components/brand/LillyMark";
import { api } from "../../../convex/_generated/api";

export default function Footer() {
  const products = useQuery(api.products.list, { activeOnly: true });
  const medicationLinks =
    products?.slice(0, 6).map((p) => ({ to: `/medication/${p.slug}`, label: p.name })) ??
    [
      { to: "/medication/zepbound", label: "Zepbound" },
      { to: "/medication/tirzepatide", label: "Tirzepatide" },
      { to: "/medication/foundayo", label: "Foundayo" },
    ];

  return (
    <footer className="bg-ink-900 text-ink-100">
      <div className="container-x py-16">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <LillyMark className="h-7 w-auto text-brand-red" />
              <span className="font-display text-xl font-bold">
                Pharmacy <span className="text-brand-red">Eli Lilly</span>
              </span>
            </div>
            <p className="mt-4 max-w-md text-ink-300">
              Licensed pharmacist-reviewed metabolic health, weight management, and prescription medications
              delivered with discretion and care.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-3 max-w-sm">
              {[
                { icon: ShieldCheck, t: "Pharmacist-reviewed" },
                { icon: Truck, t: "Discreet delivery" },
                { icon: Stethoscope, t: "Clinical oversight" },
              ].map(({ icon: I, t }) => (
                <div key={t} className="rounded-2xl bg-ink-800 p-3 text-center">
                  <I size={18} className="mx-auto text-brand-red" />
                  <div className="mt-2 text-[11px] text-ink-300 leading-tight">{t}</div>
                </div>
              ))}
            </div>
          </div>

          <FooterCol title="Medications" links={medicationLinks} />

          <FooterCol title="Company" links={[
            { to: "/", label: "Home" },
          ]} />
        </div>

        <div className="mt-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pt-8 border-t border-ink-800 text-xs text-ink-400">
          <p>© {new Date().getFullYear()} Pharmacy Eli Lilly. For informational purposes; not medical advice.</p>
          <p>Consult a licensed clinician before use.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { to: string; label: string }[] }) {
  return (
    <div>
      <h4 className="text-sm font-semibold uppercase tracking-wider text-ink-300">{title}</h4>
      <ul className="mt-4 space-y-2">
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="text-ink-100 hover:text-brand-red transition-colors">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
