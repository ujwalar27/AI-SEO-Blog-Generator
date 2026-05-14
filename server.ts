import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to inject env vars to client if needed
  // But here we rely on process.env.GEMINI_API_KEY in server-side if we proxy
  // Or VITE_ for client-side. For this app, I'll use the Gemini SDK directly in client
  // since the prompt implies AI generation in the browser is fine for prototype.
  // Actually, Gemini API key should be server-side for safety.
  
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Proxy blog generation to keep API key safe
  app.post("/api/generate", express.json(), async (req, res) => {
    // This could be moved to a separate controller
    // For now I'm keeping things simple as per instructions
    res.status(501).json({ error: "Not implemented on server yet" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
