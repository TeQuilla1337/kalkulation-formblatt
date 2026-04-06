'use client';

import { useMemo, useState } from 'react';
import { calculateProject } from '@/lib/calculations';
import { PositionInput, ProjectInput } from '@/lib/types';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const emptyPosition = (): PositionInput => ({
  code: '',
  shortText: '',
  quantity: 0,
  unit: 'St',
  timeFactor: 0,
  labor: 0,
  material: 0,
  equipment: 0,
  other: 0,
  unitPrice: 0,
  lineTotal: 0
});

export const emptyProject: ProjectInput = {
  title: '',
  tenderNumber: '',
  constructionSite: '',
  serviceTitle: '',
  bidder: '',
  useDirectLaborCost: true,
  directLaborCost: 0,
  hourlyRate: 59,
  totalHours: 0,
  materialCost: 0,
  equipmentCost: 0,
  otherCost: 0,
  subcontractorCost: 0,
  targetNetTotal: 0,
  siteOverhead: 0,
  generalOverhead: 0,
  profit: 0,
  operatingRisk: 0,
  performanceRisk: 0,
  calculationMode: 'TARGET_SUM',
  notes: '',
  positions: [emptyPosition()]
};

function numberValue(value: string) {
  const normalized = value.replace(',', '.');
  const numeric = Number(normalized);
  return Number.isFinite(numeric) ? numeric : 0;
}

export function ProjectEditor({ initialValue, projectId }: { initialValue?: ProjectInput; projectId?: string }) {
  const [form, setForm] = useState<ProjectInput>(initialValue ?? emptyProject);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string>('');
  const router = useRouter();

  const result = useMemo(() => calculateProject(form), [form]);

  function patch<K extends keyof ProjectInput>(key: K, value: ProjectInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function patchPosition(index: number, key: keyof PositionInput, value: string) {
    setForm((current) => {
      const positions = [...current.positions];
      const currentPosition = { ...positions[index] };
      const isNumeric = ['quantity', 'timeFactor', 'labor', 'material', 'equipment', 'other', 'unitPrice'].includes(key);
      (currentPosition as PositionInput)[key] = (isNumeric ? numberValue(value) : value) as never;
      positions[index] = currentPosition;
      return { ...current, positions };
    });
  }

  function addPosition() {
    setForm((current) => ({ ...current, positions: [...current.positions, emptyPosition()] }));
  }

  function removePosition(index: number) {
    setForm((current) => ({
      ...current,
      positions: current.positions.filter((_, idx) => idx !== index)
    }));
  }

  async function handleSubmit() {
    setSaving(true);
    setMessage('');

    const url = projectId ? `/api/projects/${projectId}` : '/api/projects';
    const method = projectId ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, positions: result.positions })
    });

    setSaving(false);

    if (!response.ok) {
      setMessage('Speichern fehlgeschlagen.');
      return;
    }

    const saved = await response.json();
    setMessage('Projekt gespeichert.');
    router.push(`/projects/${saved.id}`);
    router.refresh();
  }

  return (
    <div className="grid">
      <section className="card grid grid-2">
        <div className="grid">
          <h2 style={{ margin: 0 }}>Projektstamm</h2>
          <label>Projektname
            <input value={form.title} onChange={(e) => patch('title', e.target.value)} />
          </label>
          <label>Vergabenummer
            <input value={form.tenderNumber} onChange={(e) => patch('tenderNumber', e.target.value)} />
          </label>
          <label>Baumaßnahme / Baustelle
            <input value={form.constructionSite} onChange={(e) => patch('constructionSite', e.target.value)} />
          </label>
          <label>Leistung / Gewerk
            <input value={form.serviceTitle} onChange={(e) => patch('serviceTitle', e.target.value)} />
          </label>
          <label>Bieter
            <input value={form.bidder} onChange={(e) => patch('bidder', e.target.value)} />
          </label>
        </div>

        <div className="grid">
          <h2 style={{ margin: 0 }}>Automatische Kalkulation</h2>
          <label>Kalkulationsmodus
            <select value={form.calculationMode} onChange={(e) => patch('calculationMode', e.target.value as ProjectInput['calculationMode'])}>
              <option value="TARGET_SUM">Zielsumme vorgeben</option>
              <option value="MANUAL_OVERHEAD">Zuschläge manuell verteilen</option>
            </select>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              checked={form.useDirectLaborCost}
              onChange={(e) => patch('useDirectLaborCost', e.target.checked)}
            />
            Arbeitslohn direkt als Betrag eingeben
          </label>
          <label>Notizen
            <textarea value={form.notes} onChange={(e) => patch('notes', e.target.value)} />
          </label>
        </div>
      </section>

      <section className="card grid grid-4">
        <label>Zielsumme netto
          <input value={form.targetNetTotal} onChange={(e) => patch('targetNetTotal', numberValue(e.target.value))} />
        </label>
        <label>Arbeitslohn
          <input
            value={form.useDirectLaborCost ? form.directLaborCost : result.laborCost}
            onChange={(e) => patch('directLaborCost', numberValue(e.target.value))}
            disabled={!form.useDirectLaborCost}
          />
        </label>
        <label>Maschinenkosten
          <input value={form.equipmentCost} onChange={(e) => patch('equipmentCost', numberValue(e.target.value))} />
        </label>
        <label>Materialkosten
          <input value={form.materialCost} onChange={(e) => patch('materialCost', numberValue(e.target.value))} />
        </label>

        {!form.useDirectLaborCost ? (
          <>
            <label>1.6 Verrechnungslohn VL €/h
              <input value={form.hourlyRate} onChange={(e) => patch('hourlyRate', numberValue(e.target.value))} />
            </label>
            <label>Gesamtstunden
              <input value={form.totalHours} onChange={(e) => patch('totalHours', numberValue(e.target.value))} />
            </label>
          </>
        ) : null}

        <label>Sonstige Kosten
          <input value={form.otherCost} onChange={(e) => patch('otherCost', numberValue(e.target.value))} />
        </label>
        <label>Nachunternehmerleistungen
          <input value={form.subcontractorCost} onChange={(e) => patch('subcontractorCost', numberValue(e.target.value))} />
        </label>
        <label>3.1 Baustellengemeinkosten
          <input value={form.siteOverhead} onChange={(e) => patch('siteOverhead', numberValue(e.target.value))} disabled={form.calculationMode === 'TARGET_SUM'} />
        </label>
        <label>3.2 Allgemeine Geschäftskosten
          <input value={form.generalOverhead} onChange={(e) => patch('generalOverhead', numberValue(e.target.value))} disabled={form.calculationMode === 'TARGET_SUM'} />
        </label>
        <label>3.3.1 Gewinn
          <input value={form.profit} onChange={(e) => patch('profit', numberValue(e.target.value))} disabled={form.calculationMode === 'TARGET_SUM'} />
        </label>
        <label>3.3.2 Betriebsbezogenes Wagnis
          <input value={form.operatingRisk} onChange={(e) => patch('operatingRisk', numberValue(e.target.value))} disabled={form.calculationMode === 'TARGET_SUM'} />
        </label>
        <label>3.3.3 Leistungsbezogenes Wagnis
          <input value={form.performanceRisk} onChange={(e) => patch('performanceRisk', numberValue(e.target.value))} disabled={form.calculationMode === 'TARGET_SUM'} />
        </label>
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Berechnete Werte</h2>
        <div className="kpi">
          <div className="card metric"><span>Arbeitslohn 2.1</span><strong>{result.laborCost.toFixed(2)} €</strong></div>
          <div className="card metric"><span>Summe 2</span><strong>{result.sum2.toFixed(2)} €</strong></div>
          <div className="card metric"><span>Summe 3</span><strong>{result.sum3.toFixed(2)} €</strong></div>
          <div className="card metric"><span>Angebotssumme netto</span><strong>{result.offerNetTotal.toFixed(2)} €</strong></div>
        </div>
        <div className="kpi" style={{ marginTop: 16 }}>
          <div className="card metric"><span>Gesamtzuschlag</span><strong>{result.surchargePercent.toFixed(2)} %</strong></div>
          <div className="card metric"><span>Positionssumme</span><strong>{result.positionsTotal.toFixed(2)} €</strong></div>
          <div className="card metric"><span>Abweichung</span><strong>{result.discrepancy.toFixed(2)} €</strong></div>
          <div className="card metric"><span>Manuelle Summe 3</span><strong>{result.manualSum3.toFixed(2)} €</strong></div>
        </div>
        <div className="kpi" style={{ marginTop: 16 }}>
          <div className="card metric"><span>3.1 BGK</span><strong>{result.siteOverhead.toFixed(2)} €</strong></div>
          <div className="card metric"><span>3.2 AGK</span><strong>{result.generalOverhead.toFixed(2)} €</strong></div>
          <div className="card metric"><span>3.3 Wagnis + Gewinn</span><strong>{result.riskAndProfit.toFixed(2)} €</strong></div>
          <div className="card metric"><span>Auto-Zuschlagssatz</span><strong>{result.surchargePercent.toFixed(2)} %</strong></div>
        </div>
      </section>

      <section className="card">
        <div className="actions" style={{ justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ margin: 0 }}>Formblatt 223 / LV-Positionen</h2>
            <p className="small">Einheitspreis wird aus Lohn + Stoff + Geräte + Sonstiges übernommen, sofern kein EP manuell vorgegeben ist.</p>
          </div>
          <button type="button" className="ghost" onClick={addPosition}>Position hinzufügen</button>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>OZ</th>
                <th>Kurztext</th>
                <th>Menge</th>
                <th>Einheit</th>
                <th>Zeitansatz</th>
                <th>Lohn</th>
                <th>Stoff</th>
                <th>Geräte</th>
                <th>Sonstiges</th>
                <th>EP</th>
                <th>Gesamt</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {form.positions.map((position, index) => {
                const calculated = result.positions[index];
                return (
                  <tr key={index}>
                    <td><input value={position.code} onChange={(e) => patchPosition(index, 'code', e.target.value)} /></td>
                    <td><input value={position.shortText} onChange={(e) => patchPosition(index, 'shortText', e.target.value)} /></td>
                    <td><input value={position.quantity} onChange={(e) => patchPosition(index, 'quantity', e.target.value)} /></td>
                    <td><input value={position.unit} onChange={(e) => patchPosition(index, 'unit', e.target.value)} /></td>
                    <td><input value={position.timeFactor} onChange={(e) => patchPosition(index, 'timeFactor', e.target.value)} /></td>
                    <td><input value={position.labor} onChange={(e) => patchPosition(index, 'labor', e.target.value)} /></td>
                    <td><input value={position.material} onChange={(e) => patchPosition(index, 'material', e.target.value)} /></td>
                    <td><input value={position.equipment} onChange={(e) => patchPosition(index, 'equipment', e.target.value)} /></td>
                    <td><input value={position.other} onChange={(e) => patchPosition(index, 'other', e.target.value)} /></td>
                    <td><input value={position.unitPrice} onChange={(e) => patchPosition(index, 'unitPrice', e.target.value)} /></td>
                    <td>{calculated?.lineTotal.toFixed(2) ?? '0.00'} €</td>
                    <td><button type="button" className="danger" onClick={() => removePosition(index)} disabled={form.positions.length === 1}>X</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-2">
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Prüfhinweise</h2>
          {result.warnings.length === 0 ? (
            <div className="alert ok">Keine Warnungen. Die Summen wirken stimmig.</div>
          ) : (
            <div className="grid">
              {result.warnings.map((warning, index) => (
                <div className="alert warn" key={index}>{warning}</div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 style={{ marginTop: 0 }}>Aktionen</h2>
          <div className="actions">
            <button type="button" onClick={handleSubmit} disabled={saving}>{saving ? 'Speichert...' : 'Speichern'}</button>
            {projectId ? (
              <Link href={`/projects/${projectId}/print`}><button type="button" className="secondary">Druckansicht / PDF</button></Link>
            ) : (
              <button type="button" className="secondary" onClick={handleSubmit} disabled={saving}>Erst speichern, dann drucken</button>
            )}
          </div>
          <p className="small">Die Druckansicht füllt Formblatt 221, 222 und 223 automatisch aus den gespeicherten Projektdaten.</p>
          {message ? <p className="small">{message}</p> : null}
        </div>
      </section>
    </div>
  );
}
