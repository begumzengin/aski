# Backend API

Node.js/Express backend with PostgreSQL database for askı wardrobe management app.

## Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Configure environment:**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Start PostgreSQL (Docker):**
```bash
# From project root
docker-compose up -d
```

4. **Run migrations:**
```bash
npx prisma migrate dev
npx prisma generate
```

5. **Start server:**
```bash
npm run dev
```

Server will run on `http://localhost:3000`

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio

## API Documentation

See [main README](../README.md#api-endpoints) for API endpoint documentation.

## Database Schema

- **User**: User accounts with authentication
- **Clothes**: Clothing items with images
- **Tag**: Tags for categorizing clothes
- **ClothesTag**: Many-to-many relationship
- **DailyOutfit**: Daily outfit records
- **DailyOutfitItem**: Clothes in each outfit

## Environment Variables

```env
DATABASE_URL=postgresql://user:password@localhost:5432/db
PORT=3000
NODE_ENV=development
JWT_SECRET=your-secret-key
UPLOAD_DIR=uploads/clothes
MAX_FILE_SIZE=5242880
```
