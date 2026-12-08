import { getPortfolio } from "@/content/load";
import { sectionHref } from "@/lib/routes";

export default function NotFound() {
  return (
    <main id="main-content" className="mx-auto flex min-h-svh max-w-3xl flex-col justify-center px-6 py-16">
      <p className="font-mono text-primary">404</p>
      <h1 className="mt-4 text-4xl font-bold">Page not found</h1>
      <p className="mt-4">This portfolio does not contain the requested page.</p>
      <a className="mt-8 w-fit font-semibold underline" href={sectionHref(getPortfolio().owner.slug, "home")}>
        Return to portfolio
      </a>
    </main>
  );
}
