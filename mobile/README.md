# Mobile App

React Native (Expo) mobile application for askı wardrobe management.

## Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Start Expo:**
```bash
npm start
```

3. **Run on iOS:**
```bash
# Press 'i' in terminal, or:
npm run ios
```

## Features

### Authentication
- User registration and login
- Secure token storage with SecureStore
- Auto-login on app restart

### Wardrobe Management
- Add clothes with photo (camera or gallery)
- Category selection (Top, Bottom, Outerwear, Shoes, Bag)
- Price and purchase date tracking
- Tag management with autocomplete
- Search and filter by category
- Edit and delete clothes

### Daily Outfits
- Create daily outfits from wardrobe
- Multiple outfits per day support
- View outfit history
- Date picker for outfit creation

### Statistics
- Overview statistics
- Period filters (daily, monthly, yearly, all-time)
- Category breakdown
- Most/least worn items
- Wear count tracking

### Localization
- Turkish (default)
- English
- Easily extensible for more languages

## Project Structure

```
mobile/
├── src/
│   ├── api/              # API clients
│   │   ├── client.ts     # Axios instance
│   │   ├── auth.ts       # Auth endpoints
│   │   ├── clothes.ts    # Clothes endpoints
│   │   ├── outfits.ts    # Outfits endpoints
│   │   └── statistics.ts # Statistics endpoints
│   ├── screens/          # UI screens
│   │   ├── auth/         # Login, Register
│   │   ├── wardrobe/     # Wardrobe screens
│   │   ├── daily/        # Daily outfit screens
│   │   └── statistics/   # Statistics screen
│   ├── navigation/       # React Navigation setup
│   ├── store/            # Zustand stores
│   │   └── authStore.ts  # Auth state
│   └── i18n/             # Localization
│       ├── index.ts
│       └── locales/
│           ├── en.json
│           └── tr.json
├── App.tsx               # App entry point
└── package.json
```

## Configuration

Edit `app.json` to configure:
- App name and icons
- Bundle identifiers
- Permissions
- API URL (in `extra.apiUrl`)

## API URL

For local development, the app connects to `http://localhost:3000`.

For testing on a physical device, update `app.json`:
```json
{
  "extra": {
    "apiUrl": "http://YOUR_LOCAL_IP:3000"
  }
}
```

## Adding Languages

1. Add translation file in `src/i18n/locales/`:
```json
// de.json (German example)
{
  "common": {
    "save": "Speichern",
    ...
  }
}
```

2. Import in `src/i18n/index.ts`:
```typescript
import de from './locales/de.json';

i18n.init({
  resources: {
    en: { translation: en },
    tr: { translation: tr },
    de: { translation: de }
  }
});
```

## Permissions

The app requires:
- Camera access (to take photos)
- Photo library access (to select photos)

These are requested at runtime when needed.
