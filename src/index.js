const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("../swagger");

require("dotenv").config();

const app = express();
const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || "sviluppo_super_in_chiaro";

// Middleware globali
app.use(cors());
app.use(express.json());
// Swagger UI
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));



// ----------------------
// Middleware di auth
// ----------------------
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Token mancante" });
  }

  const token = authHeader.substring(7); // rimuove "Bearer "

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload; // { userId, role }
    next();
  } catch (err) {
    return res.status(401).json({ error: "Token non valido" });
  }
}

function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== "ADMIN") {
    return res.status(403).json({ error: "Accesso riservato agli admin" });
  }
  next();
}

// ----------------------
// Endpoint base
// ----------------------
app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Secret Santa API attiva ✅" });
});

// ----------------------
// AUTH: login
// ----------------------
app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ error: "Email e password sono obbligatorie" });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ error: "Credenziali non valide" });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Credenziali non valide" });
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Errore /auth/login:", err);
    res.status(500).json({ error: "Errore interno" });
  }
});

// ----------------------
// UTENTE: info su se stesso
// ----------------------
app.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: {
        group: true,
        family: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "Utente non trovato" });
    }

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      group: {
        id: user.group.id,
        name: user.group.name,
        year: user.group.year,
      },
      family: {
        id: user.family.id,
        name: user.family.name,
      },
      hasWrittenLetter: user.hasWrittenLetter,
    });
  } catch (err) {
    console.error("Errore /me:", err);
    res.status(500).json({ error: "Errore interno" });
  }
});

// ----------------------
// UTENTE: lettura lettera
// ----------------------
app.get("/me/letter", authMiddleware, async (req, res) => {
  try {
    const letter = await prisma.wishLetter.findUnique({
      where: { userId: req.user.userId },
      select: {
        text: true,
        createdAt: true,
      },
    });

    if (!letter) {
      // restituiamo null per semplicità lato frontend
      return res.json(null);
    }

    res.json(letter);
  } catch (err) {
    console.error("Errore GET /me/letter:", err);
    res.status(500).json({ error: "Errore interno" });
  }
});

// ----------------------
// UTENTE: scrittura/aggiornamento lettera
// ----------------------
app.post("/me/letter", authMiddleware, async (req, res) => {
  const { text } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: "Il testo della lettera è vuoto" });
  }

  try {
    const userId = req.user.userId;

    const letter = await prisma.wishLetter.upsert({
      where: { userId },
      update: { text },
      create: { text, userId },
    });

    // segniamo che l'utente ha scritto la lettera
    await prisma.user.update({
      where: { id: userId },
      data: { hasWrittenLetter: true },
    });

    res.json({
      text: letter.text,
      createdAt: letter.createdAt,
    });
  } catch (err) {
    console.error("Errore POST /me/letter:", err);
    res.status(500).json({ error: "Errore interno" });
  }
});

// ----------------------
// ADMIN: info admin loggato
// ----------------------
app.get("/admin/me", authMiddleware, adminOnly, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
    });
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    console.error("Errore /admin/me:", err);
    res.status(500).json({ error: "Errore interno" });
  }
});

// ----------------------
// ADMIN: elenco gruppi (con famiglie)
// ----------------------
app.get("/admin/groups", authMiddleware, adminOnly, async (req, res) => {
  try {
    const groups = await prisma.group.findMany({
      include: {
        families: true,
      },
    });

    res.json(groups);
  } catch (err) {
    console.error("Errore GET /admin/groups:", err);
    res.status(500).json({ error: "Errore interno" });
  }
});

// ----------------------
// ADMIN: creazione utente
// ----------------------
// Body richiesto:
// {
//   "name": "Giulia",
//   "email": "giulia@example.com",
//   "password": "passwordSicura",
//   "groupId": 1,
//   "familyId": 2,
//   "role": "USER"   // opzionale, default USER
// }
app.post("/admin/users", authMiddleware, adminOnly, async (req, res) => {
  const { name, email, password, groupId, familyId, role } = req.body;

  if (!name || !email || !password || !groupId || !familyId) {
    return res.status(400).json({
      error:
        "name, email, password, groupId e familyId sono obbligatori",
    });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: role === "ADMIN" ? "ADMIN" : "USER",
        groupId: Number(groupId),
        familyId: Number(familyId),
      },
    });

    res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      groupId: user.groupId,
      familyId: user.familyId,
    });
  } catch (err) {
    console.error("Errore POST /admin/users:", err);

    if (err.code === "P2002") {
      // errore unique constraint (email duplicata)
      return res.status(409).json({
        error: "Esiste già un utente con questa email",
      });
    }

    res.status(500).json({ error: "Errore interno" });
  }
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server avviato su http://localhost:${PORT}`);
});
