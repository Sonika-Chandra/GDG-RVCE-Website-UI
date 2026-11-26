import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page pb-4">
      <div className="glass mx-auto max-w-xl rounded-[32px] p-10 text-center">
        <h1 className="font-display text-4xl font-bold">This bubble popped</h1>
        <p className="mt-3 text-muted">The page you are looking for does not exist.</p>
        <Link href="/" className="btn btn-blue mt-6">
          Back to home
        </Link>
      </div>
    </div>
  );
}
