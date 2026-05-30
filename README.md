# StudyFlow 📚

> Learn smarter. Flow further.

A React Native (Expo) study companion app — Blue/Indigo light mode, built in phases.

---

## 🗂 Project Structure

```
studyflow/
├── app/                        # Expo Router file-based routing
│   ├── _layout.tsx             # Root layout (fonts, nav)
│   ├── index.tsx               # Entry → redirects to splash
│   ├── splash.tsx              # Splash screen route
│   ├── (onboarding)/           # 3-slide onboarding
│   │   ├── slide1.tsx
│   │   ├── slide2.tsx
│   │   └── slide3.tsx
│   ├── (auth)/                 # Login + Signup
│   │   ├── login.tsx
│   │   └── signup.tsx
│   └── (app)/                  # Main app (Phase 2+)
│       └── home.tsx
│
├── src/
│   ├── screens/                # Screen components
│   │   ├── SplashScreen.tsx
│   │   ├── onboarding/
│   │   │   ├── Slide1.tsx
│   │   │   ├── Slide2.tsx
│   │   │   └── Slide3.tsx
│   │   └── auth/
│   │       ├── LoginScreen.tsx
│   │       └── SignupScreen.tsx
│   ├── components/
│   │   └── OnboardingLayout.tsx  # Reusable onboarding template
│   └── styles/
│       └── theme.ts            # Colors, typography, spacing tokens
│
├── package.json
├── app.json
├── tsconfig.json
└── babel.config.js
```

---

## 🚀 Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Start the dev server

```bash
npx expo start
```

Then press:
- `a` — Android emulator
- `i` — iOS simulator  
- `w` — Web browser
- Scan QR with **Expo Go** app on your phone

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Primary | `#4F46E5` (Indigo-600) |
| Blue | `#3B82F6` |
| Background | `#F8F9FF` |
| Display font | DM Serif Display |
| Body font | Plus Jakarta Sans |

---

## 📋 Phase Roadmap

| Phase | Status | Features |
|-------|--------|---------|
| **Phase 1** | ✅ Done | Splash, Onboarding (3 slides), Login, Signup |
| **Phase 2** | 🔜 Next | Study Scheduler, Smart Alarms, Flashcards, Quiz Maker, Notebooks, Dashboard |
| **Phase 3** | 📅 Planned | AI Quiz Gen, Notes Summarizer, Study Plan, Weak Topic Detector, Ask Anything |
| **Phase 4** | 📅 Planned | XP + Streaks, Study Groups, File Uploads, Bookmarks |

---

## 📱 Screen Flow (Phase 1)

```
App Start
  └── Splash Screen (animated logo → auto-navigates)
        └── Onboarding Slide 1 (Plan sessions)
              └── Slide 2 (Master with AI)
                    └── Slide 3 (Stay motivated)
                          └── Login Screen
                                ├── ← Signup Screen
                                └── → Home (Phase 2)
```
