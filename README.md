# Formblatt WebApp

Next.js-MVP für Formblatt 221/222/223 mit automatischer Summenbildung.

## Was jetzt automatisch berechnet wird

Wenn du diese Werte eingibst, berechnet die App die Summen sofort selbst:

- Zielsumme netto
- Arbeitslohn
- Maschinenkosten
- Materialkosten
- optional: Sonstige Kosten
- optional: Nachunternehmerleistungen

Daraus ergibt die App automatisch:

- Arbeitslohn 2.1
- Summe 2
- Summe 3
- Angebotssumme netto
- Gesamtzuschlag in %
- Abweichung zur Positionssumme

## Optional

Falls du den Arbeitslohn nicht direkt eingeben willst, kannst du den Haken bei
`Arbeitslohn direkt als Betrag eingeben` entfernen. Dann wird der Lohn aus
`Verrechnungslohn x Stunden` berechnet.

## Start lokal

```bash
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Dann im Browser:

```bash
http://localhost:3000
```

## Vercel

Für lokal ist SQLite okay.

Für Vercel solltest du später auf PostgreSQL wechseln und in `prisma/schema.prisma`
`provider = "postgresql"` setzen sowie `DATABASE_URL` in Vercel hinterlegen.
