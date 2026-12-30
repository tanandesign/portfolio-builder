import Link from "next/link";

export default function NotFound() {
  return (
    <main className="case-page">
      <h1 className="serif">This page is not here.</h1>
      <p>
        <Link href="/">Back to the portfolio</Link>
      </p>
    </main>
  );
}
