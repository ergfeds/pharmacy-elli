import { Link } from "react-router-dom";
import PageHero from "@/components/layout/PageHero";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-ink-50">
      <PageHero
        eyebrow="404"
        title="Page not found."
        subtitle="The page you're looking for doesn't exist, was moved, or never existed."
      />
      <div className="flex-1 grid place-items-center p-6 py-16">
        <div className="text-center">
          <div className="font-display text-8xl md:text-9xl font-bold text-brand-redDeep">404</div>
          <Link to="/" className="btn-primary mt-8">Go home</Link>
        </div>
      </div>
    </div>
  );
}
