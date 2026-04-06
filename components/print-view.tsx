import { calculateProject, round2 } from '@/lib/calculations';
import { ProjectInput } from '@/lib/types';

function money(value: number) {
  return new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

function percent(value: number) {
  return new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

function intOrMoney(value: number) {
  if (Number.isInteger(value)) return new Intl.NumberFormat('de-DE').format(value);
  return money(value);
}

function MetaHeader({
  number,
  title,
  project,
  suffix
}: {
  number: string;
  title: string;
  project: ProjectInput;
  suffix: string;
}) {
  return (
    <div className="vhb-head">
      <div className="vhb-head-top">
        <div className="vhb-head-number">{number}</div>
        <div className="vhb-head-suffix">({suffix})</div>
      </div>
      <div className="vhb-meta-grid">
        <div className="meta-label">Bieter</div>
        <div className="meta-value">{project.bidder || ' '}</div>
        <div className="meta-label">Vergabenummer</div>
        <div className="meta-value">{project.tenderNumber || ' '}</div>
        <div className="meta-label">Datum</div>
        <div className="meta-value"> </div>
      </div>
      <div className="vhb-title-block">
        <div className="meta-label">Baumaßnahme</div>
        <div className="meta-title">{project.constructionSite || project.title || ' '}</div>
        <div className="meta-label">Leistung</div>
        <div className="meta-title">{project.serviceTitle || ' '}</div>
      </div>
      <h1 className="vhb-form-title">{title}</h1>
    </div>
  );
}

export function PrintView({ project }: { project: ProjectInput }) {
  const result = calculateProject(project);
  const overheadPercent = result.sum2 > 0 ? round2((result.sum3 / result.sum2) * 100) : 0;

  const rowValue = (base: number) => money(round2(base * (1 + result.surchargePercent / 100)));

  return (
    <div className="print-stack">
      <section className="print-sheet vhb-sheet">
        <MetaHeader
          number="221"
          title="Angaben zur Kalkulation mit vorbestimmten Zuschlägen"
          project={project}
          suffix="Preisermittlung bei Zuschlagskalkulation"
        />

        <table className="vhb-table compact">
          <thead>
            <tr>
              <th className="col-no">1</th>
              <th>Angaben über den Verrechnungslohn</th>
              <th className="col-narrow">Zuschlag %</th>
              <th className="col-currency">€/h</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>1.1</td><td>Mittellohn ML</td><td></td><td>{money(project.hourlyRate)}</td></tr>
            <tr><td>1.2</td><td>Lohngebundene Kosten</td><td>0,00</td><td>0,00</td></tr>
            <tr><td>1.3</td><td>Lohnnebenkosten</td><td>0,00</td><td>0,00</td></tr>
            <tr className="sum-row"><td>1.4</td><td>Kalkulationslohn KL (Summe 1.1 bis 1.3)</td><td></td><td>{money(project.hourlyRate)}</td></tr>
            <tr><td>1.5</td><td>Zuschlag auf Kalkulationslohn (aus Zeile 2.4, Spalte 1)</td><td>{percent(overheadPercent)}</td><td>{money(round2(project.hourlyRate * overheadPercent / 100))}</td></tr>
            <tr className="sum-row"><td>1.6</td><td>Verrechnungslohn VL (Summe 1.4 und 1.5)</td><td></td><td>{money(project.hourlyRate)}</td></tr>
          </tbody>
        </table>

        <table className="vhb-table compact" style={{ marginTop: 12 }}>
          <thead>
            <tr>
              <th className="col-no">2</th>
              <th>Zuschläge auf die Einzelkosten der Teilleistungen = unmittelbare Herstellungskosten</th>
              <th className="col-mid">Lohn</th>
              <th className="col-mid">Stoffkosten</th>
              <th className="col-mid">Gerätekosten</th>
              <th className="col-mid">Sonstige Kosten</th>
              <th className="col-mid">Nachunternehmerleistungen</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>2.1</td><td>Baustellengemeinkosten</td><td>{percent(result.siteOverheadPercent)}</td><td>{percent(result.siteOverheadPercent)}</td><td>{percent(result.siteOverheadPercent)}</td><td>{percent(result.siteOverheadPercent)}</td><td>{percent(result.siteOverheadPercent)}</td></tr>
            <tr><td>2.2</td><td>Allgemeine Geschäftskosten</td><td>{percent(result.generalOverheadPercent)}</td><td>{percent(result.generalOverheadPercent)}</td><td>{percent(result.generalOverheadPercent)}</td><td>{percent(result.generalOverheadPercent)}</td><td>{percent(result.generalOverheadPercent)}</td></tr>
            <tr><td>2.3</td><td>Wagnis und Gewinn</td><td>{percent(result.riskAndProfitPercent)}</td><td>{percent(result.riskAndProfitPercent)}</td><td>{percent(result.riskAndProfitPercent)}</td><td>{percent(result.riskAndProfitPercent)}</td><td>{percent(result.riskAndProfitPercent)}</td></tr>
            <tr className="sum-row"><td>2.4</td><td>Gesamtzuschläge</td><td>{percent(result.surchargePercent)}</td><td>{percent(result.surchargePercent)}</td><td>{percent(result.surchargePercent)}</td><td>{percent(result.surchargePercent)}</td><td>{percent(result.surchargePercent)}</td></tr>
          </tbody>
        </table>

        <table className="vhb-table compact" style={{ marginTop: 12 }}>
          <thead>
            <tr>
              <th className="col-no">3</th>
              <th>Ermittlung der Angebotssumme</th>
              <th className="col-currency">Einzelkosten €</th>
              <th className="col-narrow">Gesamtzuschläge gem. 2.4 %</th>
              <th className="col-currency">Angebotssumme €</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>3.1</td><td>Eigene Lohnkosten</td><td>{money(result.laborCost)}</td><td>{percent(result.surchargePercent)}</td><td>{rowValue(result.laborCost)}</td></tr>
            <tr><td>3.2</td><td>Stoffkosten</td><td>{money(project.materialCost)}</td><td>{percent(result.surchargePercent)}</td><td>{rowValue(project.materialCost)}</td></tr>
            <tr><td>3.3</td><td>Gerätekosten</td><td>{money(project.equipmentCost)}</td><td>{percent(result.surchargePercent)}</td><td>{rowValue(project.equipmentCost)}</td></tr>
            <tr><td>3.4</td><td>Sonstige Kosten</td><td>{money(project.otherCost)}</td><td>{percent(result.surchargePercent)}</td><td>{rowValue(project.otherCost)}</td></tr>
            <tr><td>3.5</td><td>Nachunternehmerleistungen</td><td>{money(project.subcontractorCost)}</td><td>{percent(result.surchargePercent)}</td><td>{rowValue(project.subcontractorCost)}</td></tr>
            <tr className="sum-row"><td colSpan={4}>Angebotssumme ohne Umsatzsteuer</td><td>{money(result.offerNetTotal)}</td></tr>
          </tbody>
        </table>

        <div className="vhb-footer">
          <div>© VHB-Bund – generierte Druckansicht</div>
          <div>Seite 1 von 1</div>
        </div>
      </section>

      <section className="print-sheet vhb-sheet">
        <MetaHeader
          number="222"
          title="Angaben zur Kalkulation über die Endsumme"
          project={project}
          suffix="Preisermittlung bei Kalkulation über die Endsumme"
        />

        <table className="vhb-table compact">
          <thead>
            <tr>
              <th className="col-no">1</th>
              <th>Angaben über den Verrechnungslohn</th>
              <th className="col-currency">Lohn €/h</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>1.1</td><td>Mittellohn ML</td><td>{money(project.hourlyRate)}</td></tr>
            <tr><td>1.2</td><td>Lohngebundene Kosten</td><td>0,00</td></tr>
            <tr><td>1.3</td><td>Lohnnebenkosten</td><td>0,00</td></tr>
            <tr className="sum-row"><td>1.4</td><td>Kalkulationslohn KL (Summe 1.1 bis 1.3)</td><td>{money(project.hourlyRate)}</td></tr>
            <tr><td>1.5</td><td>Umlage auf Lohn (Kalkulationslohn × v.H. Umlage aus 2.1)</td><td>{money(round2(project.hourlyRate * overheadPercent / 100))}</td></tr>
            <tr className="sum-row"><td>1.6</td><td>Verrechnungslohn VL (Summe 1.4 und 1.5)</td><td>{money(project.hourlyRate)}</td></tr>
          </tbody>
        </table>

        <table className="vhb-table compact" style={{ marginTop: 12 }}>
          <thead>
            <tr>
              <th className="col-no">2</th>
              <th>Ermittlung der Angebotssumme</th>
              <th className="col-currency">Betrag €</th>
              <th className="col-currency">Gesamt €</th>
              <th className="col-narrow">Umlage Summe 3 %</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>2.1</td>
              <td>
                Eigene Lohnkosten
                <div className="subline">{project.useDirectLaborCost ? 'Direkt eingegebener Lohnbetrag' : `${money(project.hourlyRate)} × ${intOrMoney(project.totalHours)} Stunden`}</div>
              </td>
              <td></td>
              <td>{money(result.laborCost)}</td>
              <td>{percent(overheadPercent)}</td>
            </tr>
            <tr><td>2.2</td><td>Stoffkosten</td><td></td><td>{money(project.materialCost)}</td><td>{percent(overheadPercent)}</td></tr>
            <tr><td>2.3</td><td>Gerätekosten</td><td></td><td>{money(project.equipmentCost)}</td><td>{percent(overheadPercent)}</td></tr>
            <tr><td>2.4</td><td>Sonstige Kosten</td><td></td><td>{money(project.otherCost)}</td><td>{percent(overheadPercent)}</td></tr>
            <tr><td>2.5</td><td>Nachunternehmerleistungen</td><td></td><td>{money(project.subcontractorCost)}</td><td>{percent(overheadPercent)}</td></tr>
            <tr className="sum-row"><td colSpan={3}>Einzelkosten der Teilleistungen (Summe 2)</td><td>{money(result.sum2)}</td><td></td></tr>
          </tbody>
        </table>

        <table className="vhb-table compact" style={{ marginTop: 12 }}>
          <thead>
            <tr>
              <th className="col-no">3</th>
              <th>Baustellengemeinkosten, Allgemeine Geschäftskosten, Wagnis und Gewinn</th>
              <th className="col-currency">Betrag €</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>3.1</td><td>Baustellengemeinkosten</td><td>{money(result.siteOverhead)}</td></tr>
            <tr><td>3.2</td><td>Allgemeine Geschäftskosten</td><td>{money(result.generalOverhead)}</td></tr>
            <tr><td>3.3</td><td>Wagnis und Gewinn</td><td>{money(result.riskAndProfit)}</td></tr>
            <tr><td>3.3.1</td><td>Gewinn</td><td>{money(result.profit)}</td></tr>
            <tr><td>3.3.2</td><td>Betriebsbezogenes Wagnis</td><td>{money(result.operatingRisk)}</td></tr>
            <tr><td>3.3.3</td><td>Leistungsbezogenes Wagnis</td><td>{money(result.performanceRisk)}</td></tr>
            <tr className="sum-row"><td colSpan={2}>Umlage auf die Einzelkosten (Summe 3)</td><td>{money(result.sum3)}</td></tr>
            <tr className="sum-row"><td colSpan={2}>Angebotssumme ohne Umsatzsteuer (Summe 2 und 3)</td><td>{money(result.offerNetTotal)}</td></tr>
          </tbody>
        </table>

        <div className="vhb-footer">
          <div>© VHB-Bund – generierte Druckansicht</div>
          <div>Seite 1 von 1</div>
        </div>
      </section>

      <section className="print-sheet vhb-sheet">
        <MetaHeader
          number="223"
          title="Aufgliederung der Einheitspreise"
          project={project}
          suffix="Aufgliederung der Einheitspreise"
        />

        <table className="vhb-table positions-table">
          <thead>
            <tr>
              <th className="col-no">OZ des LV</th>
              <th>Kurzbezeichnung d. Teilleistung</th>
              <th className="col-mid">Menge</th>
              <th className="col-mid">Mengeneinheit</th>
              <th className="col-mid">Zeitansatz</th>
              <th className="col-currency">Löhne</th>
              <th className="col-currency">Stoffe</th>
              <th className="col-currency">Geräte</th>
              <th className="col-currency">Sonstiges</th>
              <th className="col-currency">Angebotener Einheitspreis</th>
              <th className="col-currency">Gesamt</th>
            </tr>
          </thead>
          <tbody>
            {result.positions.length === 0 ? (
              <tr>
                <td></td><td>Keine Positionen vorhanden</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td>
              </tr>
            ) : (
              result.positions.map((position, index) => (
                <tr key={position.id ?? `${position.code}-${index}`}>
                  <td>{position.code || ' '}</td>
                  <td>{position.shortText || ' '}</td>
                  <td>{intOrMoney(position.quantity)}</td>
                  <td>{position.unit || ' '}</td>
                  <td>{money(position.timeFactor)}</td>
                  <td>{money(position.labor)}</td>
                  <td>{money(position.material)}</td>
                  <td>{money(position.equipment)}</td>
                  <td>{money(position.other)}</td>
                  <td>{money(position.unitPrice)}</td>
                  <td>{money(position.lineTotal)}</td>
                </tr>
              ))
            )}
            <tr className="sum-row">
              <td colSpan={10}>Summe Einheitspreise</td>
              <td>{money(result.positionsTotal)}</td>
            </tr>
            <tr className="sum-row">
              <td colSpan={10}>Abweichung zur Angebotssumme netto</td>
              <td>{money(result.discrepancy)}</td>
            </tr>
          </tbody>
        </table>

        {project.notes ? <div className="vhb-notes"><strong>Erläuterungen des Bieters:</strong> {project.notes}</div> : null}

        <div className="vhb-footer">
          <div>© VHB-Bund – generierte Druckansicht</div>
          <div>Seite 1 von 1</div>
        </div>
      </section>
    </div>
  );
}
