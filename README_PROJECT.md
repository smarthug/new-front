# 코인나방 - New Frontend

Modern React 19 frontend for the 코인나방 cryptocurrency community platform.

## Tech Stack

- **React 19** - Latest React with improved performance
- **TypeScript** - Type-safe development
- **Vite** - Lightning-fast build tool
- **TanStack Query** - Server state management
- **Zustand** - Client state management
- **Tailwind CSS** - Utility-first styling
- **React Hook Form + Zod** - Form validation
- **React Router** - Client-side routing
- **Axios** - HTTP client with JWT interceptors
- **Lucide React** - Beautiful icons
- **Vitest** - Unit testing

## Design Philosophy

This frontend features a **unique cyberpunk-inspired aesthetic** with:

- Custom color palette inspired by retro computing
- Neon gradients and glowing effects
- Work Sans & Lexend font pairing
- Glass morphism UI elements
- Smooth animations and micro-interactions
- Full dark mode support

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Runs the app on `http://localhost:3000`

### Environment Variables

Create a `.env` file:

```
VITE_API_BASE_URL=http://localhost:8000
VITE_FRONT_BASE_URL=http://localhost:3000
```

### Building

```bash
npm run build
```

### Testing

```bash
npm run test
```

### Linting

```bash
npm run lint
```

## Project Structure

```
src/
├── api/                # API client and endpoints
│   ├── client.ts       # Axios instance with JWT interceptors
│   ├── endpoints.ts    # API endpoint functions
│   └── types.ts        # TypeScript types
├── features/           # Feature-based modules
│   ├── auth/          # Authentication components
│   ├── comments/      # Comment system
│   ├── galleries/     # Gallery features
│   ├── posts/         # Post features
│   └── profile/       # User profile
├── pages/             # Route-level pages
│   ├── HomePage.tsx
│   ├── GalleryPage.tsx
│   ├── PostDetailPage.tsx
│   ├── PostEditorPage.tsx
│   ├── HotFeedPage.tsx
│   ├── ProfilePage.tsx
│   └── VerifyEmailPage.tsx
├── components/        # Shared components
│   ├── ui/           # Design system components
│   └── Layout.tsx    # Main layout component
├── stores/           # Zustand stores
│   ├── authStore.ts
│   └── themeStore.ts
├── lib/              # Utilities
│   ├── queryKeys.ts  # React Query key factory
│   └── utils.ts      # Helper functions
├── styles/           # Global styles
│   └── globals.css
└── main.tsx          # App entry point
```

## Key Features

### Authentication
- JWT-based authentication with auto-refresh
- Login/Register modals
- Email verification flow
- Protected routes

### Posts & Galleries
- Gallery-based post organization
- Create, edit, delete posts
- Vote (upvote/downvote) system
- View count tracking
- Search and filtering
- Hot feed (trending posts)

### Comments
- Nested comments (2 levels)
- Vote on comments
- Reply to comments
- Guest comments with nickname

### User Profile
- Personal information management
- Email verification status
- Account settings

### UI/UX
- Responsive design (mobile-first)
- Dark mode with system preference detection
- Loading skeletons
- Empty states
- Error boundaries
- Toast notifications
- Smooth animations

## API Integration

All API calls go through the centralized `apiClient` which handles:

- Base URL configuration
- JWT token injection
- Automatic token refresh
- Error handling
- TypeScript typing

Example:

```typescript
import { posts } from '@/api/endpoints'

// Fetch posts
const { data } = await posts.list({ gallery: 'bitcoin' })

// Create post
await posts.create({
  title: 'Hello',
  content: 'World',
  gallery: 1
})
```

## State Management

- **Server State**: TanStack Query for all API data
- **Client State**: Zustand for auth and theme
- **Form State**: React Hook Form for form management

## Styling Guidelines

- Use Tailwind utility classes
- Custom components in `components/ui/`
- CSS variables for theming
- Animation classes for transitions
- Glass morphism for special elements

## Contributing

1. Follow the existing code structure
2. Use TypeScript strictly
3. Write tests for critical features
4. Follow the design system
5. Keep components small and focused

## License

Proprietary - 코인나방 2025
