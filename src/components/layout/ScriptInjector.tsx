import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

/**
 * Site-wide HTML/JS snippet injector.
 *
 * Reads the `site_scripts` settings row (shape: `{ headHtml?, bodyHtml? }`)
 * and injects the raw markup into `<head>` and end-of-`<body>`. This is how
 * admins drop in third-party live-chat widgets (Tawk.to, Crisp, Intercom,
 * Drift, Tidio, …), analytics, or any custom <script>.
 *
 * Notes
 *  - Setting innerHTML does NOT execute injected <script> tags. We use
 *    `Range.createContextualFragment()` which produces a fragment that the
 *    parser re-evaluates, so scripts run as expected.
 *  - We tag every node we insert with `data-pel-injected` so we can cleanly
 *    remove and re-inject when the snippet is updated, without leaving
 *    orphaned widgets behind.
 *  - We do NOT inject inside the admin panel — admins shouldn't be tracked or
 *    pestered by the customer-facing chat widget while reviewing orders.
 */
export default function ScriptInjector() {
  const { pathname } = useLocation();
  const scripts = useQuery(api.settings.get, { key: "site_scripts" }) as
    | { headHtml?: string; bodyHtml?: string }
    | null
    | undefined;

  const isAdmin = pathname.startsWith("/admin");
  const headHtml = !isAdmin ? scripts?.headHtml ?? "" : "";
  const bodyHtml = !isAdmin ? scripts?.bodyHtml ?? "" : "";

  useEffect(() => {
    if (typeof document === "undefined") return;
    // Always clear previously injected nodes before inserting fresh ones.
    document
      .querySelectorAll("[data-pel-injected]")
      .forEach((n) => n.parentNode?.removeChild(n));

    if (!headHtml && !bodyHtml) return;

    const inject = (html: string, target: HTMLElement) => {
      if (!html.trim()) return;
      const range = document.createRange();
      range.selectNode(target);
      const fragment = range.createContextualFragment(html);
      // Mark each top-level node so we can remove it on update.
      Array.from(fragment.childNodes).forEach((n) => {
        if (n instanceof HTMLElement) n.setAttribute("data-pel-injected", "1");
      });
      target.appendChild(fragment);
    };

    inject(headHtml, document.head);
    inject(bodyHtml, document.body);

    return () => {
      document
        .querySelectorAll("[data-pel-injected]")
        .forEach((n) => n.parentNode?.removeChild(n));
    };
  }, [headHtml, bodyHtml]);

  return null;
}
