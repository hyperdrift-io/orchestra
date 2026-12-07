import Link from 'next/link';

export default function FrenchNotFound() {
  return <main className="pilot-fr pilot-privacy">
    <title>Page introuvable — Hyperdrift</title>
    <h1>Page introuvable</h1>
    <p>Aucune page ne correspond à cette adresse.</p>
    <p><Link href="/fr/traction">Découvrir Traction →</Link></p>
  </main>;
}
