# Uptime Monitor

Een moderne, full-stack uptime monitoring applicatie gebouwd met Next.js, Prisma en MySQL. Met dit systeem kun je de status van verschillende websites en services in de gaten houden, meldingen beheren en een dashboard inzien.

## 🚀 Project Opzet (A tot Z)

Volg deze stappen om het project lokaal op te zetten:

### 1. Vereisten

Zorg ervoor dat je de volgende software hebt geïnstalleerd:

- **Node.js** (v18 of hoger aanbevolen)
- **MySQL** of **MariaDB** (bijv. via MAMP, XAMPP of Docker)
- **Google Cloud Console account** (voor Google OAuth login)

### 2. Installatie

Kloon de repository en installeer de dependencies:

```bash
npm install
```

### 3. Omgevingsvariabelen (.env)

Maak een `.env` bestand aan in de root van het project (of kopieer de inhoud van de bestaande `.env` als die er al is). De volgende variabelen zijn vereist:

```env
DATABASE_URL="mysql://GEBRUIKER:WACHTWOORD@localhost:PORT/DATABASE_NAAM"

# NextAuth configuratie
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="genereer-een-willekeurige-string"

# Google OAuth (Verkrijg deze via Google Cloud Console)
GOOGLE_ID="jouw-google-client-id"
GOOGLE_SECRET="jouw-google-client-secret"
```

### 4. Database Setup

Het project gebruikt Prisma als ORM. Voer de volgende commando's uit om de database te initialiseren:

```bash
# Genereer de Prisma client
npx prisma generate

# Push het schema naar je database (maakt de tabellen aan)
npx prisma db push
```

### 5. Start de Applicatie

Nu kun je de development server starten:

```bash
npm run dev
```

De applicatie is nu bereikbaar op [http://localhost:3000](http://localhost:3000).

---

## 🏗️ Hoe het in elkaar zit (Architectuur)

Dit project is gebouwd met het **Next.js App Router** framework. Hieronder volgt een overzicht van de belangrijkste onderdelen:

### 1. Frontend (UI)

- **Framework:** Next.js 16 (React 19).
- **Styling:** Tailwind CSS met Shadcn UI components voor de moderne uitstraling.
- **Thema:** Standaard ingesteld op 'Dark Mode'.
- **Interactiviteit:** Gebruikt `SWR` voor data fetching en `sonner` voor notificaties.

### 2. Backend & Database

- **Database:** MySQL/MariaDB.
- **ORM:** Prisma. Het schema staat in `prisma/schema.prisma`.
- **Server Actions:** Alle database mutaties (toevoegen/verwijderen van services) gebeuren via Next.js Server Actions in `app/actions.ts`.
- **Authenticatie:** NextAuth.js met Google Provider. Alleen gebruikers met de vlag `isAdmin: true` in de database hebben toegang tot het dashboard.

### 3. De Monitor (Het hart van de app)

- **Scheduler (`lib/scheduler.ts`):** Zodra de server start, wordt er een interval gestart die elke minuut controleert welke services gecheckt moeten worden.
- **Monitor Logica (`lib/monitor.ts`):**
  - Haalt de services op uit de database op basis van hun ingestelde interval.
  - Voert een `fetch` request uit naar de URL van de service.
  - Meet de responstijd en logt eventuele fouten.
  - Houdt een historie bij van de laatste 60 checks in een JSON-veld in de database.

### 4. Belangrijke Mappenstructuur

- `/app`: Bevat alle routes (pagina's) en API endpoints.
  - `/admin`: Beveiligde dashboard omgeving.
  - `/login`: Inlogpagina.
- `/components`: Herbruikbare UI componenten (zoals dialogen voor het toevoegen van services).
- `/lib`: Bevat de kernlogica zoals de database client (`prisma.ts`) en de monitor/scheduler.
- `/prisma`: Bevat het database schema.

---

## 🛠️ Beheer

Om een gebruiker admin te maken, moet je momenteel handmatig in de database de kolom `isAdmin` op `1` (true) zetten voor de betreffende gebruiker na de eerste keer inloggen.

---
