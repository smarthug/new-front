# Quick Start Guide - 코인나방 New Frontend

## 🚀 Get Started in 3 Steps

### 1. Install Dependencies
```bash
cd new-front
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```

Edit `.env` if needed:
```
VITE_API_BASE_URL=http://localhost:8000
VITE_FRONT_BASE_URL=http://localhost:3000
```

### 3. Run Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` 🎉

## 📋 Available Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run test` | Run tests with Vitest |

## 🎨 Design Preview

The frontend features a unique **cyberpunk-inspired design**:
- Neon blue/pink/purple color scheme
- Glass morphism effects
- Smooth animations
- Full dark mode support
- Work Sans + Lexend fonts

## 🔑 Key Features

- ✅ User authentication (login/register/email verification)
- ✅ Gallery browsing and navigation
- ✅ Post creation, editing, voting
- ✅ Nested comments with replies
- ✅ Hot feed (trending posts)
- ✅ User profile management
- ✅ Mobile responsive
- ✅ Dark/light theme toggle

## 🏗️ Tech Stack

- **React 19** - Latest React
- **TypeScript** - Type safety
- **Vite** - Fast build tool
- **Tailwind CSS** - Utility-first styling
- **TanStack Query** - Server state
- **Zustand** - Client state
- **React Router** - Navigation
- **Zod + React Hook Form** - Form validation

## 📁 Project Structure

```
src/
├── api/           # API client and endpoints
├── components/    # Reusable UI components
├── features/      # Feature-specific modules
├── pages/         # Route pages
├── stores/        # State management
├── lib/           # Utility functions
└── styles/        # Global styles
```

## 🔌 Backend Integration

Make sure the Django backend is running on port 8000:
```bash
cd backend
python manage.py runserver
```

The frontend will automatically connect to the backend API.

## 🐛 Troubleshooting

**Port already in use?**
```bash
# Change port in vite.config.ts or kill the process
lsof -ti:3000 | xargs kill
```

**Dependencies not installing?**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Build errors?**
```bash
npm run lint --fix
npm run build
```

## 📚 Documentation

- [README.md](./README.md) - Original specification
- [README_PROJECT.md](./README_PROJECT.md) - Detailed project docs
- [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md) - What was built

## 🎯 Next Steps

1. **Test the application**: Try creating posts, comments, voting
2. **Customize styling**: Edit `tailwind.config.js` and `src/styles/globals.css`
3. **Add features**: Image uploads, notifications, etc.
4. **Deploy**: Build and deploy to Vercel, Netlify, or your hosting

---

Happy coding! 🚀
