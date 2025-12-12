# Smart CRM - Frontend (Prototype)

This is a small React + Vite prototype for the Smart CRM simulation UI.

Quick start (from project root):

```powershell
Set-Location -Path 'E:\Otodidak\Project Magang\Introductory Questions for Fullstack Developer\client'
npm install
npm run dev
```

Open the URL shown by Vite (usually `http://localhost:5173`). This demo uses Tailwind CDN for quick styling and a simple in-memory data store.

Notes:
- The UI is a prototype and uses in-memory state (no API integration). If you want I can wire it to your `server` API (POST/GET to `/api/leads`).
- To integrate with the existing server: change the component to fetch/save via `fetch('/api/leads')` and run the server concurrently.
