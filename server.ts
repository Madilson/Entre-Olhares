import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

interface SecuritySettings {
  readingMode: "spotlight" | "line-slider" | "hold-to-reveal" | "static-protected";
  watermarkText: string;
  watermarkOpacity: number;
  antiOcrNoise: boolean;
  blurOnFocusLoss: boolean;
  lensSize: number;
  lineSliderHeight: number;
  preventPrint: boolean;
  ephemeralHold: boolean;
  dynamicWatermarkColor: string;
}

interface DB_Document {
  id: string;
  title: string;
  chapters: Array<{
    title: string;
    content: string;
  }>;
  settings: SecuritySettings;
  oneTimeView: boolean;
  releaseGradually?: boolean;
  unlockedChaptersCount?: number;
  appsScriptUrl?: string;
  createdAt: string;
  chapterStats: Array<{
    viewsCount: number;
    viewedAt: string | null;
  }>;
}

const DB_FILE = path.join(process.cwd(), "data", "documents.json");

// Ensure database directory and file exist
function initDb() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({}, null, 2), "utf8");
  }
}

function readDb(): Record<string, DB_Document> {
  try {
    initDb();
    const content = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(content) || {};
  } catch (err) {
    console.error("Error reading database:", err);
    return {};
  }
}

function writeDb(data: Record<string, DB_Document>) {
  try {
    initDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing database:", err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  // API Route: Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // API Route: Create a new secure document with chapters
  app.post("/api/documents", async (req, res) => {
    try {
      const { title, chapters, settings, oneTimeView, appsScriptUrl, releaseGradually } = req.body;

      if (!chapters || !Array.isArray(chapters) || chapters.length === 0) {
        return res.status(400).json({ error: "O documento precisa de pelo menos um capítulo." });
      }

      const id = "DOC-" + Math.random().toString(36).substring(2, 11).toUpperCase();
      
      const db = readDb();
      const newDoc: DB_Document = {
        id,
        title: title || "Sem Título",
        chapters: chapters.map((ch: any) => ({
          title: ch.title || "Capítulo Sem Título",
          content: ch.content || ""
        })),
        settings,
        oneTimeView: !!oneTimeView,
        releaseGradually: !!releaseGradually,
        unlockedChaptersCount: releaseGradually ? 1 : chapters.length,
        appsScriptUrl: appsScriptUrl || "",
        createdAt: new Date().toISOString(),
        chapterStats: chapters.map(() => ({
          viewsCount: 0,
          viewedAt: null
        }))
      };

      db[id] = newDoc;
      writeDb(db);

      // Attempt to forward asynchronously to Google Apps Script Web App if specified
      if (appsScriptUrl && appsScriptUrl.trim().startsWith("http")) {
        // Forward to Google Apps Script Web App using native fetch from Node 18+
        try {
          // Fire-and-forget or fast response to keep UI responsive
          fetch(appsScriptUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "save_document",
              docId: id,
              title: newDoc.title,
              chaptersCount: newDoc.chapters.length,
              oneTimeView: newDoc.oneTimeView,
              createdAt: newDoc.createdAt,
              chapters: newDoc.chapters.map((ch, idx) => ({
                index: idx + 1,
                title: ch.title,
                content: ch.content
              }))
            })
          }).then(response => {
            console.log(`Forwarded doc ${id} to Apps Script. Status:`, response.status);
          }).catch(scriptErr => {
            console.error(`Error forwarding doc ${id} to Apps Script:`, scriptErr);
          });
        } catch (fetchErr) {
          console.error("Failed to execute background fetch to Apps Script:", fetchErr);
        }
      }

      res.status(201).json({
        id,
        message: "Documento blindado e salvo com sucesso!",
        document: {
          id: newDoc.id,
          title: newDoc.title,
          oneTimeView: newDoc.oneTimeView,
          chaptersCount: newDoc.chapters.length,
          createdAt: newDoc.createdAt
        }
      });
    } catch (err) {
      console.error("Error creating document:", err);
      res.status(500).json({ error: "Erro interno ao processar o salvamento do documento." });
    }
  });

  // API Route: Get document status & metadata (exclude raw contents to prevent extraction before view confirmations)
  app.get("/api/documents/:id", (req, res) => {
    const { id } = req.params;
    const db = readDb();
    const doc = db[id];

    if (!doc) {
      return res.status(404).json({ error: "Documento confidencial não localizado." });
    }

    const releaseGradually = doc.releaseGradually || false;
    const unlockedCount = doc.unlockedChaptersCount ?? doc.chapters.length;

    res.json({
      id: doc.id,
      title: doc.title,
      settings: doc.settings,
      oneTimeView: doc.oneTimeView,
      releaseGradually,
      unlockedChaptersCount: unlockedCount,
      createdAt: doc.createdAt,
      chapterStats: doc.chapterStats,
      chaptersList: doc.chapters.map((ch, idx) => {
        const isLocked = releaseGradually && idx >= unlockedCount;
        return {
          index: idx,
          title: isLocked ? "🔒 Capítulo Bloqueado pelo Administrador" : ch.title,
          isBurned: doc.oneTimeView && doc.chapterStats[idx] && doc.chapterStats[idx].viewsCount >= 1,
          isLocked
        };
      })
    });
  });

  // API Route: Secure Retrieval / View of a single Chapter
  app.post("/api/documents/:id/view-chapter", (req, res) => {
    const { id } = req.params;
    const { chapterIndex } = req.body;
    
    const index = parseInt(chapterIndex, 10);
    const db = readDb();
    const doc = db[id];

    if (!doc) {
      return res.status(404).json({ error: "Documento confidencial não localizado." });
    }

    if (isNaN(index) || index < 0 || index >= doc.chapters.length) {
      return res.status(400).json({ error: "Índice de capítulo inválido." });
    }

    const releaseGradually = doc.releaseGradually || false;
    const unlockedCount = doc.unlockedChaptersCount ?? doc.chapters.length;

    if (releaseGradually && index >= unlockedCount) {
      return res.status(403).json({
        error: "locked",
        message: "Este capítulo ainda não foi liberado pelo remetente de dados."
      });
    }

    const chapter = doc.chapters[index];
    const stats = doc.chapterStats[index] || { viewsCount: 0, viewedAt: null };

    // Check if oneTimeView is active and already consumed
    if (doc.oneTimeView && stats.viewsCount >= 1) {
      return res.status(410).json({
        error: "burned",
        message: "Este capítulo expirou e se autodestruiu.",
        viewedAt: stats.viewedAt
      });
    }

    // Capture current view stats
    const updatedStats = {
      viewsCount: stats.viewsCount + 1,
      viewedAt: new Date().toISOString()
    };

    doc.chapterStats[index] = updatedStats;
    db[id] = doc;
    writeDb(db);

    // If oneTimeView is active, we also notify Apps Script that this chapter has been viewed
    if (doc.oneTimeView && doc.appsScriptUrl) {
      fetch(doc.appsScriptUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "mark_viewed",
          docId: id,
          chapterIndex: index + 1,
          chapterTitle: chapter.title,
          viewedAt: updatedStats.viewedAt
        })
      }).catch(err => {
        console.error("Failed to notify Apps Script of consumed chapter view:", err);
      });
    }

    // Success response containing content
    res.json({
      title: chapter.title,
      content: chapter.content,
      viewsCount: updatedStats.viewsCount,
      viewedAt: updatedStats.viewedAt
    });
  });

  // API Route: Increment or decrement unlocked chapters count
  app.post("/api/documents/:id/unlock", (req, res) => {
    const { id } = req.params;
    const { unlockedCount } = req.body;
    
    const db = readDb();
    const doc = db[id];
    
    if (!doc) {
      return res.status(404).json({ error: "Documento confidencial não localizado." });
    }
    
    let targetCount = doc.unlockedChaptersCount ?? 1;
    if (unlockedCount !== undefined) {
      const count = parseInt(unlockedCount, 10);
      if (!isNaN(count) && count >= 1 && count <= doc.chapters.length) {
        targetCount = count;
      }
    } else {
      targetCount = Math.min(doc.chapters.length, targetCount + 1);
    }
    
    doc.unlockedChaptersCount = targetCount;
    db[id] = doc;
    writeDb(db);
    
    res.json({
      success: true,
      id: doc.id,
      unlockedChaptersCount: doc.unlockedChaptersCount,
      totalChapters: doc.chapters.length
    });
  });

  // API Route: Lock/Reset progress
  app.post("/api/documents/:id/lock-all", (req, res) => {
    const { id } = req.params;
    const db = readDb();
    const doc = db[id];
    
    if (!doc) {
      return res.status(404).json({ error: "Documento confidencial não localizado." });
    }
    
    doc.unlockedChaptersCount = 1;
    db[id] = doc;
    writeDb(db);
    
    res.json({
      success: true,
      id: doc.id,
      unlockedChaptersCount: doc.unlockedChaptersCount,
      totalChapters: doc.chapters.length
    });
  });

  // API Route: Custom proxy to forward manually to Apps Script for testing connection
  app.post("/api/test-apps-script", async (req, res) => {
    const { url } = req.body;
    if (!url || !url.startsWith("http")) {
      return res.status(400).json({ error: "URL inválida." });
    }

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ping",
          timestamp: new Date().toISOString()
        })
      });

      const text = await response.text();
      res.json({ success: true, status: response.status, responseText: text });
    } catch (err: any) {
      res.status(500).json({ error: "Falha de conexão com o Apps Script", details: err.message });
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
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: any, res: any) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
