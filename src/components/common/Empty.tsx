import Link from "next/link";

export function Empty({ title, href, action }: { title: string; href?: string; action?: string }) {
  return (
    <div className="card p-8 text-center">
      <p className="text-slate-600">{title}</p>
      {href && <Link href={href} className="btn-primary mt-4">{action}</Link>}
    </div>
  );
}
