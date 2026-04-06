import { PositionInput, ProjectInput } from '@/lib/types';

export const round2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

export function calculatePosition(position: PositionInput): PositionInput {
  const unitPrice = round2(
    position.unitPrice || position.labor + position.material + position.equipment + position.other
  );

  return {
    ...position,
    unitPrice,
    lineTotal: round2(unitPrice * position.quantity)
  };
}

export function calculateProject(project: ProjectInput) {
  const laborCost = project.useDirectLaborCost
    ? round2(project.directLaborCost)
    : round2(project.hourlyRate * project.totalHours);

  const sum2 = round2(
    laborCost +
      project.materialCost +
      project.equipmentCost +
      project.otherCost +
      project.subcontractorCost
  );

  const manualSum3 = round2(
    project.siteOverhead +
      project.generalOverhead +
      project.profit +
      project.operatingRisk +
      project.performanceRisk
  );

  const autoSum3 = round2(project.targetNetTotal - sum2);
  const sum3 = project.calculationMode === 'TARGET_SUM' ? autoSum3 : manualSum3;

  const offerNetTotal =
    project.calculationMode === 'TARGET_SUM'
      ? round2(project.targetNetTotal)
      : round2(sum2 + sum3);

  const surchargePercent = sum2 > 0 ? round2((sum3 / sum2) * 100) : 0;

  let siteOverhead = round2(project.siteOverhead);
  let generalOverhead = round2(project.generalOverhead);
  let profit = round2(project.profit);
  let operatingRisk = round2(project.operatingRisk);
  let performanceRisk = round2(project.performanceRisk);

  if (project.calculationMode === 'TARGET_SUM') {
    siteOverhead = round2(sum3 * 0.36);
    generalOverhead = round2(sum3 * 0.295);
    profit = round2(sum3 * 0.249);
    operatingRisk = round2(sum3 * 0.048);
    performanceRisk = round2(sum3 - siteOverhead - generalOverhead - profit - operatingRisk);
  }

  const riskAndProfit = round2(profit + operatingRisk + performanceRisk);
  const siteOverheadPercent = sum2 > 0 ? round2((siteOverhead / sum2) * 100) : 0;
  const generalOverheadPercent = sum2 > 0 ? round2((generalOverhead / sum2) * 100) : 0;
  const riskAndProfitPercent = sum2 > 0 ? round2((riskAndProfit / sum2) * 100) : 0;

  const positions = project.positions.map(calculatePosition);
  const positionsTotal = round2(positions.reduce((acc, item) => acc + item.lineTotal, 0));
  const discrepancy = round2(offerNetTotal - positionsTotal);

  return {
    laborCost,
    sum2,
    sum3,
    offerNetTotal,
    surchargePercent,
    positions,
    positionsTotal,
    discrepancy,
    manualSum3,
    siteOverhead,
    generalOverhead,
    profit,
    operatingRisk,
    performanceRisk,
    riskAndProfit,
    siteOverheadPercent,
    generalOverheadPercent,
    riskAndProfitPercent,
    warnings: buildWarnings({
      project,
      laborCost,
      sum2,
      sum3,
      offerNetTotal,
      positionsTotal,
      discrepancy
    })
  };
}

function buildWarnings(args: {
  project: ProjectInput;
  laborCost: number;
  sum2: number;
  sum3: number;
  offerNetTotal: number;
  positionsTotal: number;
  discrepancy: number;
}) {
  const { project, laborCost, sum2, sum3, offerNetTotal, positionsTotal, discrepancy } = args;
  const warnings: string[] = [];

  if (!project.title.trim()) warnings.push('Projektname fehlt.');
  if (!project.serviceTitle.trim()) warnings.push('Leistung / Gewerk fehlt.');
  if (project.useDirectLaborCost && project.directLaborCost < 0) {
    warnings.push('Direkte Lohnkosten dürfen nicht negativ sein.');
  }
  if (!project.useDirectLaborCost && project.hourlyRate <= 0) {
    warnings.push('Der Verrechnungslohn muss größer als 0 sein.');
  }
  if (!project.useDirectLaborCost && project.totalHours < 0) {
    warnings.push('Gesamtstunden dürfen nicht negativ sein.');
  }
  if (laborCost === 0) warnings.push('Lohnkosten ergeben 0 €, bitte Eingaben prüfen.');
  if (sum2 <= 0) warnings.push('Summe 2 ist 0 € oder negativ.');
  if (project.calculationMode === 'TARGET_SUM' && sum3 < 0) {
    warnings.push('Die Zielsumme liegt unter Summe 2. Bitte Zielsumme oder Kosten erhöhen/korrigieren.');
  }
  if (offerNetTotal <= 0) warnings.push('Die Angebotssumme netto ist 0 € oder negativ.');
  if (positionsTotal <= 0) warnings.push('Es wurden noch keine Einheitspreise oder Mengen kalkuliert.');
  if (Math.abs(discrepancy) > 0.01) {
    warnings.push(
      `Die Positionssumme weicht um ${discrepancy.toFixed(2)} € von der Angebotssumme netto ab.`
    );
  }
  if (project.positions.some((position) => !position.code.trim() || !position.shortText.trim())) {
    warnings.push('Mindestens eine LV-Position ist unvollständig bezeichnet.');
  }
  if (project.positions.some((position) => position.quantity <= 0)) {
    warnings.push('Mindestens eine LV-Position hat Menge 0 oder kleiner.');
  }

  return warnings;
}
