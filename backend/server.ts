import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cors from "cors";
import dotenv from "dotenv";

import { DB } from "./models.js";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cors());

  console.log("✅ Using better-sqlite3 local database");

  /* -----------------------------------------------------
     API ROUTES
  -------------------------------------------------------- */

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "FujiTech API is running on SQLite" });
  });

  // Equipments
  app.get("/api/equipments", (req, res) => {
    try { const data = DB.prepare("SELECT * FROM equipments").all(); res.json(data); } catch (e: any) { res.status(500).json({error: e.message}); }
  });
  app.post("/api/equipments", (req, res) => {
    try { 
      const b = req.body;
      DB.prepare(`INSERT INTO equipments (id, name, type, status, assignedTo, location, purchaseDate, purchasePrice, serialNumber, brand, model, department, warrantyExpiry) VALUES (@id, @name, @type, @status, @assignedTo, @location, @purchaseDate, @purchasePrice, @serialNumber, @brand, @model, @department, @warrantyExpiry)`).run(b);
      res.json(b);
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });
  app.put("/api/equipments/:id", (req, res) => {
    try { 
      const b = req.body;
      b.id = req.params.id; // Assign ID
      // Build dynamic update
      const keys = Object.keys(b).filter(k => k !== 'id');
      const setStr = keys.map(k => `${k} = @${k}`).join(', ');
      DB.prepare(`UPDATE equipments SET ${setStr} WHERE id = @id`).run(b);
      res.json(b);
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });
  app.delete("/api/equipments/:id", (req, res) => {
    try { DB.prepare("DELETE FROM equipments WHERE id = ?").run(req.params.id); res.json({ success: true }); } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  // Tickets
  app.get("/api/tickets", (req, res) => {
    try { const data = DB.prepare("SELECT * FROM tickets").all(); res.json(data); } catch (e: any) { res.status(500).json({error: e.message}); }
  });
  app.post("/api/tickets", (req, res) => {
    try { 
      const b = req.body;
      DB.prepare(`INSERT INTO tickets (id, title, description, status, priority, author, assignee, equipmentId, department, date) VALUES (@id, @title, @description, @status, @priority, @author, @assignee, @equipmentId, @department, @date)`).run(b);
      res.json(b);
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });
  app.put("/api/tickets/:id", (req, res) => {
    try { 
      const b = req.body;
      b.id = req.params.id;
      const keys = Object.keys(b).filter(k => k !== 'id');
      const setStr = keys.map(k => `${k} = @${k}`).join(', ');
      DB.prepare(`UPDATE tickets SET ${setStr} WHERE id = @id`).run(b);
      res.json(b);
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });
  app.delete("/api/tickets/:id", (req, res) => {
    try { DB.prepare("DELETE FROM tickets WHERE id = ?").run(req.params.id); res.json({ success: true }); } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  // Maintenances
  app.get("/api/maintenances", (req, res) => {
    try { const data = DB.prepare("SELECT * FROM maintenances").all(); res.json(data); } catch (e: any) { res.status(500).json({error: e.message}); }
  });
  app.post("/api/maintenances", (req, res) => {
    try { 
      const b = req.body;
      DB.prepare(`INSERT INTO maintenances (id, equipmentId, type, scheduledDate, status, technician, description, notes, estimatedCost, coveredByWarranty, date, ticketId) VALUES (@id, @equipmentId, @type, @scheduledDate, @status, @technician, @description, @notes, @estimatedCost, @coveredByWarranty, @date, @ticketId)`).run({
        ...b, coveredByWarranty: b.coveredByWarranty ? 1 : 0
      });
      res.json(b);
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });
  app.put("/api/maintenances/:id", (req, res) => {
    try { 
      const b = req.body;
      b.id = req.params.id;
      let args = { ...b };
      if ('coveredByWarranty' in b) args.coveredByWarranty = b.coveredByWarranty ? 1 : 0;
      const keys = Object.keys(args).filter(k => k !== 'id');
      const setStr = keys.map(k => `${k} = @${k}`).join(', ');
      DB.prepare(`UPDATE maintenances SET ${setStr} WHERE id = @id`).run(args);
      res.json(b);
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });
  app.delete("/api/maintenances/:id", (req, res) => {
    try { DB.prepare("DELETE FROM maintenances WHERE id = ?").run(req.params.id); res.json({ success: true }); } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  // Purchases
  app.get("/api/purchases", (req, res) => {
    try { const data = DB.prepare("SELECT * FROM purchases").all(); res.json(data); } catch (e: any) { res.status(500).json({error: e.message}); }
  });
  app.post("/api/purchases", (req, res) => {
    try { 
      const b = req.body;
      DB.prepare(`INSERT INTO purchases (id, title, price, description, date, status, author) VALUES (@id, @title, @price, @description, @date, @status, @author)`).run(b);
      res.json(b);
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });
  app.put("/api/purchases/:id", (req, res) => {
    try { 
      const b = req.body;
      b.id = req.params.id;
      const keys = Object.keys(b).filter(k => k !== 'id');
      const setStr = keys.map(k => `${k} = @${k}`).join(', ');
      DB.prepare(`UPDATE purchases SET ${setStr} WHERE id = @id`).run(b);
      res.json(b);
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  // Vendors
  app.get("/api/vendors", (req, res) => {
    try { const data = DB.prepare("SELECT * FROM vendors").all(); res.json(data); } catch (e: any) { res.status(500).json({error: e.message}); }
  });
  app.post("/api/vendors", (req, res) => {
    try { 
      const b = req.body;
      DB.prepare(`INSERT INTO vendors (id, name, contactName, email, phone, category, status) VALUES (@id, @name, @contactName, @email, @phone, @category, @status)`).run(b);
      res.json(b);
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });
  app.put("/api/vendors/:id", (req, res) => {
    try { 
      const b = req.body;
      b.id = req.params.id;
      const keys = Object.keys(b).filter(k => k !== 'id');
      const setStr = keys.map(k => `${k} = @${k}`).join(', ');
      DB.prepare(`UPDATE vendors SET ${setStr} WHERE id = @id`).run(b);
      res.json(b);
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });
  app.delete("/api/vendors/:id", (req, res) => {
    try { DB.prepare("DELETE FROM vendors WHERE id = ?").run(req.params.id); res.json({ success: true }); } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  /* -----------------------------------------------------
     VITE MIDDLEWARE
  -------------------------------------------------------- */
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // For production build
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`API check at http://localhost:${PORT}/api/health`);
  });
}

startServer();
