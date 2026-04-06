export type CalculationMode = 'TARGET_SUM' | 'MANUAL_OVERHEAD';

export type PositionInput = {
  id?: string;
  code: string;
  shortText: string;
  quantity: number;
  unit: string;
  timeFactor: number;
  labor: number;
  material: number;
  equipment: number;
  other: number;
  unitPrice: number;
  lineTotal: number;
};

export type ProjectInput = {
  id?: string;
  title: string;
  tenderNumber: string;
  constructionSite: string;
  serviceTitle: string;
  bidder: string;
  useDirectLaborCost: boolean;
  directLaborCost: number;
  hourlyRate: number;
  totalHours: number;
  materialCost: number;
  equipmentCost: number;
  otherCost: number;
  subcontractorCost: number;
  targetNetTotal: number;
  siteOverhead: number;
  generalOverhead: number;
  profit: number;
  operatingRisk: number;
  performanceRisk: number;
  calculationMode: CalculationMode;
  notes: string;
  positions: PositionInput[];
};
