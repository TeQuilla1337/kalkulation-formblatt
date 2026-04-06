import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { calculateProject } from '@/lib/calculations';
import { ProjectInput } from '@/lib/types';

export default async function HomePage() {
  const projects = await prisma.project.findMany({
    include: { positions: true },
    orderBy: { updatedAt: 'desc' }
  });

  return (
    <div className="grid">
      <section className="card">
        <div className="actions" style={{ justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ marginTop: 0 }}>Projekte</h2>
            <p className="small">Hier siehst du deine Kalkulationen und den aktuellen Summenabgleich.</p>
          </div>
          <Link href="/projects/new">
            <button>Neues Projekt</button>
          </Link>
        </div>

        <div className="project-list">
          {projects.length === 0 ? (
            <p className="small">Noch kein Projekt vorhanden.</p>
          ) : (
            projects.map((project) => {
              const data: ProjectInput = {
                ...project,
                tenderNumber: project.tenderNumber ?? '',
                constructionSite: project.constructionSite ?? '',
                serviceTitle: project.serviceTitle ?? '',
                bidder: project.bidder ?? '',
                notes: project.notes ?? '',
                positions: project.positions
              } as ProjectInput;
              const result = calculateProject(data);

              return (
                <div className="project-row" key={project.id}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{project.title}</div>
                    <div className="small">
                      {project.serviceTitle || 'ohne Gewerk'} · Netto {result.offerNetTotal.toFixed(2)} € ·
                      Positionssumme {result.positionsTotal.toFixed(2)} €
                    </div>
                  </div>
                  <div className="actions">
                    <span className={`alert ${Math.abs(result.discrepancy) < 0.01 ? 'ok' : 'warn'}`}>
                      Abweichung {result.discrepancy.toFixed(2)} €
                    </span>
                    <Link href={`/projects/${project.id}`}>Öffnen</Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
