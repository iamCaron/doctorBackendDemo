// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";

// server/storage.ts
import { randomUUID } from "crypto";
var MemStorage = class {
  users;
  patients;
  consultations;
  medicines;
  prescriptionTemplates;
  constructor() {
    this.users = /* @__PURE__ */ new Map();
    this.patients = /* @__PURE__ */ new Map();
    this.consultations = /* @__PURE__ */ new Map();
    this.medicines = /* @__PURE__ */ new Map();
    this.prescriptionTemplates = /* @__PURE__ */ new Map();
    this.initializeSampleData();
  }
  async initializeSampleData() {
    const patient = {
      id: randomUUID(),
      name: "\u0936\u094D\u0930\u0940\u092E\u0924\u0940 \u0938\u0941\u0928\u0940\u0924\u093E \u0936\u0930\u094D\u092E\u093E",
      age: 35,
      gender: "Female",
      uhid: "UH24001234",
      createdAt: /* @__PURE__ */ new Date()
    };
    this.patients.set(patient.id, patient);
    const medicines2 = [
      { name: "Paracetamol", genericName: "Acetaminophen", strengths: ["500mg", "650mg", "1g"], category: "Analgesic" },
      { name: "Ibuprofen", genericName: "Ibuprofen", strengths: ["200mg", "400mg", "600mg"], category: "NSAID" },
      { name: "Amoxicillin", genericName: "Amoxicillin", strengths: ["250mg", "500mg", "875mg"], category: "Antibiotic" },
      { name: "Azithromycin", genericName: "Azithromycin", strengths: ["250mg", "500mg"], category: "Antibiotic" },
      { name: "Metformin", genericName: "Metformin", strengths: ["500mg", "850mg", "1000mg"], category: "Antidiabetic" },
      { name: "Amlodipine", genericName: "Amlodipine", strengths: ["2.5mg", "5mg", "10mg"], category: "Antihypertensive" },
      { name: "Omeprazole", genericName: "Omeprazole", strengths: ["20mg", "40mg"], category: "PPI" },
      { name: "Cetirizine", genericName: "Cetirizine", strengths: ["5mg", "10mg"], category: "Antihistamine" }
    ];
    medicines2.forEach((med) => {
      const medicine = {
        id: randomUUID(),
        ...med,
        interactions: []
      };
      this.medicines.set(medicine.id, medicine);
    });
    const templates = [
      {
        name: "Viral Fever",
        condition: "fever",
        medications: [
          { medicine: "Paracetamol", strength: "650mg", frequency: "TDS", duration: "5 days", instructions: "After meals" },
          { medicine: "ORS", strength: "1 sachet", frequency: "As needed", duration: "5 days", instructions: "With water" }
        ]
      },
      {
        name: "Bacterial Infection",
        condition: "infection",
        medications: [
          { medicine: "Amoxicillin", strength: "500mg", frequency: "TDS", duration: "7 days", instructions: "After meals" },
          { medicine: "Paracetamol", strength: "650mg", frequency: "SOS", duration: "5 days", instructions: "For fever" }
        ]
      },
      {
        name: "UTI Protocol",
        condition: "uti",
        medications: [
          { medicine: "Nitrofurantoin", strength: "100mg", frequency: "BD", duration: "7 days", instructions: "After meals" },
          { medicine: "Plenty of fluids", strength: "", frequency: "Throughout day", duration: "10 days", instructions: "At least 3L per day" }
        ]
      }
    ];
    templates.forEach((template) => {
      const prescriptionTemplate = {
        id: randomUUID(),
        ...template,
        doctorId: null,
        isPublic: true
      };
      this.prescriptionTemplates.set(prescriptionTemplate.id, prescriptionTemplate);
    });
  }
  async getUser(id) {
    return this.users.get(id);
  }
  async getUserByUsername(username) {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }
  async createUser(insertUser) {
    const id = randomUUID();
    const user = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }
  async getPatient(id) {
    return this.patients.get(id);
  }
  async getPatientByUhid(uhid) {
    return Array.from(this.patients.values()).find(
      (patient) => patient.uhid === uhid
    );
  }
  async createPatient(insertPatient) {
    const id = randomUUID();
    const patient = { ...insertPatient, id, createdAt: /* @__PURE__ */ new Date() };
    this.patients.set(id, patient);
    return patient;
  }
  async getConsultation(id) {
    return this.consultations.get(id);
  }
  async getConsultationsByPatient(patientId) {
    return Array.from(this.consultations.values()).filter(
      (consultation) => consultation.patientId === patientId
    );
  }
  async createConsultation(insertConsultation) {
    const id = randomUUID();
    const consultation = {
      ...insertConsultation,
      id,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.consultations.set(id, consultation);
    return consultation;
  }
  async updateConsultation(id, updates) {
    const consultation = this.consultations.get(id);
    if (!consultation) return void 0;
    const updated = {
      ...consultation,
      ...updates,
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.consultations.set(id, updated);
    return updated;
  }
  async getMedicines() {
    return Array.from(this.medicines.values());
  }
  async searchMedicines(query) {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.medicines.values()).filter(
      (medicine) => medicine.name.toLowerCase().includes(lowerQuery) || medicine.genericName?.toLowerCase().includes(lowerQuery)
    );
  }
  async createMedicine(insertMedicine) {
    const id = randomUUID();
    const medicine = { ...insertMedicine, id };
    this.medicines.set(id, medicine);
    return medicine;
  }
  async getPrescriptionTemplates() {
    return Array.from(this.prescriptionTemplates.values());
  }
  async getPrescriptionTemplate(id) {
    return this.prescriptionTemplates.get(id);
  }
  async createPrescriptionTemplate(insertTemplate) {
    const id = randomUUID();
    const template = { ...insertTemplate, id };
    this.prescriptionTemplates.set(id, template);
    return template;
  }
};
var storage = new MemStorage();

// shared/schema.ts
import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
var users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull()
});
var patients = pgTable("patients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  age: integer("age").notNull(),
  gender: text("gender").notNull(),
  uhid: text("uhid").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow()
});
var consultations = pgTable("consultations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: varchar("patient_id").references(() => patients.id).notNull(),
  doctorId: varchar("doctor_id").references(() => users.id).notNull(),
  chiefComplaint: text("chief_complaint"),
  symptomDetails: jsonb("symptom_details"),
  examinationFindings: jsonb("examination_findings"),
  investigations: jsonb("investigations"),
  diagnosis: text("diagnosis"),
  prescription: jsonb("prescription"),
  redFlags: jsonb("red_flags"),
  status: text("status").default("in_progress"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var medicines = pgTable("medicines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  genericName: text("generic_name"),
  strengths: jsonb("strengths"),
  category: text("category"),
  interactions: jsonb("interactions")
});
var prescriptionTemplates = pgTable("prescription_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  condition: text("condition"),
  medications: jsonb("medications"),
  doctorId: varchar("doctor_id").references(() => users.id),
  isPublic: boolean("is_public").default(false)
});
var insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true
});
var insertPatientSchema = createInsertSchema(patients).pick({
  name: true,
  age: true,
  gender: true,
  uhid: true
});
var insertConsultationSchema = createInsertSchema(consultations).pick({
  patientId: true,
  doctorId: true,
  chiefComplaint: true,
  symptomDetails: true,
  examinationFindings: true,
  investigations: true,
  diagnosis: true,
  prescription: true,
  redFlags: true,
  status: true
});
var insertMedicineSchema = createInsertSchema(medicines).pick({
  name: true,
  genericName: true,
  strengths: true,
  category: true,
  interactions: true
});
var insertPrescriptionTemplateSchema = createInsertSchema(prescriptionTemplates).pick({
  name: true,
  condition: true,
  medications: true,
  doctorId: true,
  isPublic: true
});

// server/routes.ts
async function registerRoutes(app2) {
  app2.get("/api/patients/:uhid", async (req, res) => {
    try {
      const patient = await storage.getPatientByUhid(req.params.uhid);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      res.json(patient);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.post("/api/patients", async (req, res) => {
    try {
      const validatedData = insertPatientSchema.parse(req.body);
      const patient = await storage.createPatient(validatedData);
      res.status(201).json(patient);
    } catch (error) {
      res.status(400).json({ message: "Invalid patient data" });
    }
  });
  app2.get("/api/consultations/:id", async (req, res) => {
    try {
      const consultation = await storage.getConsultation(req.params.id);
      if (!consultation) {
        return res.status(404).json({ message: "Consultation not found" });
      }
      res.json(consultation);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.get("/api/patients/:patientId/consultations", async (req, res) => {
    try {
      const consultations2 = await storage.getConsultationsByPatient(req.params.patientId);
      res.json(consultations2);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.post("/api/consultations", async (req, res) => {
    try {
      const validatedData = insertConsultationSchema.parse(req.body);
      const consultation = await storage.createConsultation(validatedData);
      res.status(201).json(consultation);
    } catch (error) {
      res.status(400).json({ message: "Invalid consultation data" });
    }
  });
  app2.patch("/api/consultations/:id", async (req, res) => {
    try {
      const consultation = await storage.updateConsultation(req.params.id, req.body);
      if (!consultation) {
        return res.status(404).json({ message: "Consultation not found" });
      }
      res.json(consultation);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.get("/api/medicines", async (req, res) => {
    try {
      const query = req.query.search;
      if (query) {
        const medicines2 = await storage.searchMedicines(query);
        res.json(medicines2);
      } else {
        const medicines2 = await storage.getMedicines();
        res.json(medicines2);
      }
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.post("/api/medicines", async (req, res) => {
    try {
      const validatedData = insertMedicineSchema.parse(req.body);
      const medicine = await storage.createMedicine(validatedData);
      res.status(201).json(medicine);
    } catch (error) {
      res.status(400).json({ message: "Invalid medicine data" });
    }
  });
  app2.get("/api/prescription-templates", async (req, res) => {
    try {
      const templates = await storage.getPrescriptionTemplates();
      res.json(templates);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.get("/api/prescription-templates/:id", async (req, res) => {
    try {
      const template = await storage.getPrescriptionTemplate(req.params.id);
      if (!template) {
        return res.status(404).json({ message: "Template not found" });
      }
      res.json(template);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.post("/api/prescription-templates", async (req, res) => {
    try {
      const validatedData = insertPrescriptionTemplateSchema.parse(req.body);
      const template = await storage.createPrescriptionTemplate(validatedData);
      res.status(201).json(template);
    } catch (error) {
      res.status(400).json({ message: "Invalid template data" });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
