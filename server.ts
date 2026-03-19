import express from "express";
import { createServer as createViteServer } from "vite";
import axios from "axios";
import path from "path";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API route to proxy Tally requests
  app.post("/api/tally-data", async (req, res) => {
    const tallyUrl = "http://localhost:9000/";
    if (!tallyUrl) {
      return res.status(500).json({ error: "TALLY_URL environment variable is not set" });
    }
    try {
      const response = await axios.post(tallyUrl, req.body, {
        headers: { "Content-Type": "application/xml" },
        responseType: "arraybuffer", // Handle binary response
      });
      
      // Convert binary to base64 to send to frontend
      const base64Data = Buffer.from(response.data, 'binary').toString('base64');
      res.json({ data: base64Data });
    } catch (error) {
      console.error("Tally API Error:", error);
      res.status(500).json({ error: "Failed to fetch data from Tally" });
    }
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
