import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateProject } from '@/lib/calculations';
import { ProjectInput } from '@/lib/types';

export async function GET(_: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const project = await prisma.project.findUnique({ where: { id }, include: { positions: true } });

  if (!project) {
    return NextResponse.json({ message: 'Projekt nicht gefunden.' }, { status: 404 });
  }

  return NextResponse.json(project);
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = (await request.json()) as ProjectInput;
  const result = calculateProject(body);

  const project = await prisma.project.update({
    where: { id },
    data: {
      title: body.title,
      tenderNumber: body.tenderNumber,
      constructionSite: body.constructionSite,
      serviceTitle: body.serviceTitle,
      bidder: body.bidder,
      useDirectLaborCost: body.useDirectLaborCost,
      directLaborCost: body.directLaborCost,
      hourlyRate: body.hourlyRate,
      totalHours: body.totalHours,
      materialCost: body.materialCost,
      equipmentCost: body.equipmentCost,
      otherCost: body.otherCost,
      subcontractorCost: body.subcontractorCost,
      targetNetTotal: body.targetNetTotal,
      siteOverhead: body.siteOverhead,
      generalOverhead: body.generalOverhead,
      profit: body.profit,
      operatingRisk: body.operatingRisk,
      performanceRisk: body.performanceRisk,
      calculationMode: body.calculationMode,
      notes: body.notes,
      positions: {
        deleteMany: {},
        create: result.positions.map((position) => ({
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
      }
    },
    include: { positions: true }
  });

  return NextResponse.json(project);
}
