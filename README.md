# askı - Wardrobe Management App

A mobile application for managing your wardrobe, tracking daily outfits, and viewing clothing statistics.

## Features

- 📱 iOS-first mobile app (Android support coming soon)
- 👗 Virtual wardrobe with photo upload
- 🏷️ Tag management with autocomplete
- 📅 Daily outfit tracking (multiple outfits per day)
- 📊 Statistics dashboard (daily/monthly/yearly/all-time)
- 🌍 Localization support (Turkish/English)

## Tech Stack

### Backend
- Node.js + Express + TypeScript
- PostgreSQL (Docker)
- Prisma ORM
- JWT Authentication
- Multer (file uploads)

### Mobile
- React Native (Expo)
- Zustand (state management)
- TanStack Query (React Query)
- i18next (localization)
- React Navigation
- React Native Paper (UI components)

## Project Structure

```
aski/
├── backend/          # Backend API
│   ├── src/
│   │   ├── routes/   # API routes
│   │   ├── middleware/
│   │   └── utils/
│   ├── prisma/       # Database schema
│   └── package.json
├── mobile/           # Mobile app
│   ├── src/
│   │   ├── api/      # API clients
│   │   ├── screens/  # UI screens
│   │   ├── navigation/
│   │   ├── store/    # State management
│   │   └── i18n/     # Localization
│   └── package.json
└── docker-compose.yml
```

## Getting Started

### Prerequisites

- Node.js 18+
- Docker Desktop
- Xcode (for iOS development)
- npm or yarn

### Backend Setup

1. Start Docker services:
```bash
docker-compose up -d
```

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Setup environment:
```bash
cp .env.example .env
# Edit .env if needed
```

4. Run database migrations:
```bash
npx prisma migrate dev
npx prisma generate
```

5. Start backend server:
```bash
npm run dev
```

Backend will run on `http://localhost:3000`

### Mobile App Setup

1. Install mobile dependencies:
```bash
cd mobile
npm install
```

2. Start Expo:
```bash
npm start
```

3. Press `i` to open iOS simulator

### Database Management

PgAdmin is available at `http://localhost:5050`
- Email: admin@aski.com  
- Password: admin

Connect to PostgreSQL:
- Host: postgres
- Port: 5432
- Database: aski_db
- Username: aski_user
- Password: aski_password

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login

### Clothes
- `GET /api/clothes` - List all clothes
- `POST /api/clothes` - Add new clothes (with image)
- `GET /api/clothes/:id` - Get clothes details
- `PUT /api/clothes/:id` - Update clothes
- `DELETE /api/clothes/:id` - Delete clothes

### Tags
- `GET /api/tags` - List all user tags

### Outfits
- `GET /api/outfits` - List outfits
- `POST /api/outfits` - Create outfit
- `GET /api/outfits/:id` - Get outfit details
- `PUT /api/outfits/:id` - Update outfit
- `DELETE /api/outfits/:id` - Delete outfit

### Statistics
- `GET /api/statistics/overview` - Overview stats
- `GET /api/statistics/by-category` - Category breakdown
- `GET /api/statistics/most-worn` - Most worn items
- `GET /api/statistics/least-worn` - Least worn items

## Development

### Backend
```bash
cd backend
npm run dev        # Start dev server
npm run build      # Build for production
npm run typecheck  # Type checking
```

### Mobile
```bash
cd mobile
npm start          # Start Expo
npm run ios        # Run on iOS
npm run android    # Run on Android (future)
```

### Database
```bash
cd backend
npx prisma studio  # Open Prisma Studio
npx prisma migrate dev --name migration_name  # Create migration
```

## License

MIT
