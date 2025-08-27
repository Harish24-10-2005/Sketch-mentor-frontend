<div align="center">

# SketchMentor Frontend

Interactive chat UI for math problem solving, code assistance, visual (p5.js) sketch generation, Manim video playback, and Gemini equation image rendering.

</div>

---

## 1. Tech Stack

| Layer | Tools |
|-------|-------|
| Build | Vite + TypeScript |
| UI    | React 18, Tailwind CSS, shadcn/ui, Framer Motion |
| State | Local component state + lightweight chat storage (localStorage) |
| HTTP  | Axios |
| Syntax Highlight | prism-react-syntax-highlighter |

---

## 2. Quick Start

Requires Node.js 18+ (or 20+ recommended).

```powershell
git clone <repo-url>
cd SketchMentor\frontend
npm install

# Optional: set backend base (default: http://localhost:8000/math)
$env:VITE_API_BASE_URL = "http://localhost:8000/math"  # PowerShell session

npm run dev
```

Open http://localhost:5173 (default Vite port).

If you change `VITE_API_BASE_URL`, restart the dev server.

---

## 3. Environment Variables

| Variable | Purpose | Default |
|----------|---------|---------|
| `VITE_API_BASE_URL` | Backend math API prefix (points to `/math`) | `http://localhost:8000/math` |

All `VITE_*` vars must be defined before build; they are statically injected.

---

## 4. Command Prefixes (Chat Input)

Type a message starting with one of these to route to a specific backend endpoint:

| Prefix | Backend Route | Result |
|--------|---------------|--------|
| `@visual <equation>` | `/graph-agent` (Gemini image) | Rendered PNG + caption |
| `@visual <non-equation>` | `/generate-visual` | p5.js sketch code block |
| `@video <prompt>` | `/generate-video` | Manim (or placeholder) video card |
| `@code <prompt>` | `/code-agent` | Code snippet / explanation |
| `@notes <prompt>` | `/Notes-agent` | Notes extraction status |
| `@canvas <prompt>` | `/canvas-agent` | Canvas image analysis |
| (no prefix) | `/general-agent` | General reasoning reply |

Equation detection heuristic: presence of `=` or math tokens (`x`, `y`, `sin`, `cos`, `^`, digits) + short length triggers image generation.

---

## 5. Folder Structure

```
src/
	main.tsx            # App bootstrap
	App.tsx             # Layout shell
	pages/Chat.tsx      # Primary chat page
	components/
		chat/             # ChatMessage, ChatInput, Sidebar
		math/             # Animations & loaders
	lib/api.ts          # ApiService (command routing & axios config)
	hooks/              # Toast and utilities
	styles (Tailwind)   # index.css, App.css
```

Chat history persists in `localStorage` (keyed by generated chat IDs). API settings (base URL, optional key) are also persisted.

---

## 6. Media Handling

Backend serves static assets at `/media`. The frontend derives the backend **origin** (scheme + host + port) from `VITE_API_BASE_URL` and prefixes relative `image_path` / `video_path` so mixed ports do not break asset loading.

If an image/video fails to display:
1. Confirm the backend responds at `GET <origin>/media/...`.
2. Ensure CORS is permissive (backend sets `allow_origins=["*"]`).
3. Verify `VITE_API_BASE_URL` points at `/math` not `/media`.

---

## 7. Development Tips

| Task | Command |
|------|---------|
| Start dev | `npm run dev` |
| Type check | `npm run typecheck` (add script if desired) |
| Lint (optional) | `npm run lint` (configure ESLint) |
| Production build | `npm run build` |
| Preview prod build | `npm run preview` |

Add a script for type checking (optional) in `package.json`:
```jsonc
"scripts": { "typecheck": "tsc --noEmit" }
```

---

## 8. Adding a New Command

1. Add case in `ApiService.parseCommand` & `sendMessage` (map to new backend route).
2. Adjust `Chat.tsx` switch to format the response (produce JSON or fenced code).
3. Enhance `ChatMessage.tsx` to render specialized UI (e.g., image gallery, chart, etc.).

Return shape guideline: keep top-level JSON shallow (e.g. `{ image_path, status, ... }`).

---

## 9. Styling & Theming

Tailwind utilities + shadcn/ui components. Customize theme in `tailwind.config.ts` (add color tokens) and extend gradient utilities for brand backgrounds (used in chat bubbles & avatar). Keep animations GPU-friendly (translate / opacity / scale).

---

## 10. Error & Rate Limit UX

Rate-limited Gemini responses (`status: rate_limited`) show a textual message with retry seconds (and metrics if present). Future improvement ideas:
* Countdown timer badge.
* Automatic re-request when cooldown expires.
* Toast notifications for background retries.

---

## 11. Production Build & Deploy

```bash
npm run build
```
Outputs static assets in `dist/`. Serve with any static host (Netlify, Vercel, S3 + CloudFront, nginx). Set `VITE_API_BASE_URL` at build time (e.g. `https://api.example.com/math`).

If deploying frontend separately from backend origin, ensure backend CORS allows the deployed domain.

---

## 12. Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| Image blank | Wrong base URL | Set `VITE_API_BASE_URL` correctly & rebuild |
| Video 404 | Backend not writing file yet | Refresh after generation; check backend logs |
| Repeated rate limits | Fast repeated @visual equations | Respect `retry_after`; reuse cached responses |
| Code block unformatted | Missing triple backticks from backend | Frontend wraps automatically for known commands |
| State lost on refresh | LocalStorage cleared | Reconfigure in settings |

---

## 13. Roadmap Ideas
* Dark/light theme toggle persistence.
* Drag & drop image upload for canvas & notes agents.
* Streaming partial responses (Server-Sent Events / WebSocket) for long operations.
* Shareable permalinks for generated visuals/videos.

---

## 14. License
Define your project license (MIT / Apache-2.0 / Proprietary) here.

---

**Contributing:** Follow conventional commits, open a PR with a concise description & screenshots for UI changes.
