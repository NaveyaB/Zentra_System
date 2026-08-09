import { Router } from "express";
import prisma from "../db.js";
import { authRequired } from "../middleware/auth.js";

const router = Router();
router.use(authRequired);

router.get("/", async (req, res) => {
  const { search } = req.query;
  const where = { ownerId: req.userId };
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { company: { contains: search } },
      { email: { contains: search } },
      { phone: { contains: search } },
    ];
  }
  const clients = await prisma.client.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { projects: true } },
      projects: { select: { amount: true, status: true } },
    },
  });
  res.json({ clients });
});

router.get("/:id", async (req, res) => {
  const client = await prisma.client.findFirst({
    where: { id: req.params.id, ownerId: req.userId },
    include: {
      lead: true,
      projects: {
        include: { payments: { orderBy: { date: "desc" } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!client) return res.status(404).json({ error: "Client not found" });
  res.json({ client });
});

router.post("/", async (req, res) => {
  const { name, email, phone, company, services, notes } = req.body || {};
  if (!name) return res.status(400).json({ error: "Client name is required" });
  const client = await prisma.client.create({
    data: { name, email, phone, company, services, notes, ownerId: req.userId },
  });
  res.status(201).json({ client });
});

router.put("/:id", async (req, res) => {
  const { name, email, phone, company, services, notes } = req.body || {};
  const existing = await prisma.client.findFirst({ where: { id: req.params.id, ownerId: req.userId } });
  if (!existing) return res.status(404).json({ error: "Client not found" });
  const client = await prisma.client.update({
    where: { id: req.params.id },
    data: {
      name: name ?? existing.name,
      email: email ?? existing.email,
      phone: phone ?? existing.phone,
      company: company ?? existing.company,
      services: services ?? existing.services,
      notes: notes ?? existing.notes,
    },
  });
  res.json({ client });
});

router.delete("/:id", async (req, res) => {
  const client = await prisma.client.findFirst({ where: { id: req.params.id, ownerId: req.userId } });
  if (!client) return res.status(404).json({ error: "Client not found" });
  await prisma.client.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

export default router;
