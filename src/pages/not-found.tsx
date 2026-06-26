import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground mb-4">Error 404</p>
      <h1 className="font-serif text-5xl md:text-7xl font-bold mb-4 text-gray-900">Page Not Found</h1>
      <p className="text-gray-500 text-base md:text-lg mb-10 max-w-md">
        The page you're looking for doesn't exist or has been moved. Let's get you back to something beautiful.
      </p>
      <div className="flex flex-col sm:flex-row gap-4">
        <Link
          href="/"
          className="inline-block bg-primary text-white px-8 py-3 text-xs font-semibold uppercase tracking-widest hover:bg-gray-800 transition-colors"
        >
          Back to Home
        </Link>
        <Link
          href="/shop"
          className="inline-block border border-gray-300 text-gray-700 px-8 py-3 text-xs font-semibold uppercase tracking-widest hover:border-black hover:text-black transition-colors"
        >
          Browse Collection
        </Link>
      </div>
    </div>
  );
}
