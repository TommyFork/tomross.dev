import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <h1>Page not found</h1>
      <div className="bio">
        <p>
          There&rsquo;s nothing here. <Link href="/">Go home</Link>
        </p>
      </div>
    </main>
  );
}
