import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { ProjectInput } from '@/lib/types';
import { PrintView } from '@/components/print-view';
import { PrintButton } from '@/components/print-actions';

export default async function ProjectPrintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id }, include: { positions: true } });

  if (!project) notFound();

  const initialValue: ProjectInput = {
    id: project.id,
    title: project.title,
    tenderNumber: project.tenderNumber ?? '',
    constructionSite: project.constructionSite ?? '',
    serviceTitle: project.serviceTitle ?? '',
    bidder: project.bidder ?? '',
    useDirectLaborCost: project.useDirectLaborCost,
    directLaborCost: project.directLaborCost,
    hourlyRate: project.hourlyRate,
    totalHours: project.totalHours,
    materialCost: project.materialCost,
    equipmentCost: project.equipmentCost,
    otherCost: project.otherCost,
    subcontractorCost: project.subcontractorCost,
    targetNetTotal: project.targetNetTotal,
    siteOverhead: project.siteOverhead,
    generalOverhead: project.generalOverhead,
    profit: project.profit,
    operatingRisk: project.operatingRisk,
    performanceRisk: project.performanceRisk,
    calculationMode: project.calculationMode as ProjectInput['calculationMode'],
    notes: project.notes ?? '',
    positions: project.positions.map((position) => ({
      id: position.id,
      code: position.code,
      shortText: position.shortText,
      quantity: position.quantity,
      unit: position.unit,
      timeFactor: position.timeFactor,
      labor: position.labor,
      material: position.material,
      equipment: position.equipment,
      other: position.other,
      unitPrice: position.unitPrice,
      lineTotal: position.lineTotal
    }))
  };

  return (
    <div className="grid">
      <section className="card print-toolbar no-print">
        <div>
          <h2 style={{ margin: '0 0 6px' }}>Druckansicht / PDF</h2>
          <p className="small" style={{ margin: 0 }}>
            Die Formblätter 221, 222 und 223 werden aus den gespeicherten Projektdaten automatisch befüllt.
          </p>
        </div>
        <div className="actions">
          <Link href={`/projects/${project.id}`}><button className="ghost">Zurück zum Projekt</button></Link>
          <PrintButton />
        </div>
      </section>
      <PrintView project={initialValue} />
    </div>
  );
}
