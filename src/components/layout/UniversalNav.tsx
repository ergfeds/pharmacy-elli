import { useLocation } from "react-router-dom";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import Navbar from "./Navbar";

/**
 * One navbar for every page.
 * - On /medication/:slug it goes *transparent* and floats over the hero photo,
 *   using the product's accent color and name in the brand pill.
 * - Everywhere else it renders normally in the document flow.
 */
export default function UniversalNav() {
  const { pathname } = useLocation();

  // Match /medication/:slug (captures slug)
  const productMatch = pathname.match(/^\/medication\/([^/]+)/);
  const slug = productMatch?.[1];

  // Only fire the query when we actually have a slug
  const product = useQuery(api.products.getBySlug, slug ? { slug } : "skip");

  // Every page renders a dark hero band (product hero, home hero, or PageHero)
  // so the navbar is always transparent over it. On a product page it picks
  // up the product's name + accent color from Convex.
  return (
    <div className="text-white">
      <Navbar
        transparent
        productName={slug ? product?.name : undefined}
        productGeneric={slug ? product?.generic : undefined}
        accent={slug ? product?.accentColor ?? "#FCA5A5" : "#FCA5A5"}
      />
    </div>
  );
}
