import { Router } from "express";
import prisma from "../db.js";
import { authRequired } from "../middleware/auth.js";

const router = Router();
router.use(authRequired);

router.get("/", async (req, res) => {
  const projects = await prisma.project.findMany({
    where: { ownerId: req.userId },
    orderBy: { createdAt: "desc" },
    include: {
      client: { select: { id: true, name: true, company: true } },
      payments: { select: { amount: true } },
    },
  });
  const withPending = projects.map((p) => {
    const paid = p.payments.reduce((s, x) => s + x.amount, 0);
    return { ...p, paid, pending: p.amount - paid };
  });
  res.json({ projects: withPending });
});

router.get("/:id", async (req, res) => {
  const project = await prisma.project.findFirst({
    where: { id: req.params.id, ownerId: req.userId },
    include: {
      client: true,
      payments: { orderBy: { date: "desc" } },
    },
  });
  if (!project) return res.status(404).json({ error: "Project not found" });
  const paid = project.payments.reduce((s, x) => s + x.amount, 0);
  res.json({ project: { ...project, paid, pending: project.amount - paid } });
});

router.post("/", async (req, res) => {
  const { name, clientId, scope, status, deadline, amount, notes } = req.body || {};
  if (!name || !clientId) {
    return res.status(400).json({ error: "Project name and client are required" });
  }
  const client = await prisma.client.findFirst({ where: { id: clientId, ownerId: req.userId } });
  if (!client) return res.status(404).json({ error: "Client not found" });
  const project = await prisma.project.create({
    data: {
      name,
      clientId,
      scope,
      status: status || "ACTIVE",
      deadline: deadline ? new Date(deadline) : null,
      amount: amount ? Number(amount) : 0,
      notes,
      ownerId: req.userId,
    },
  });
  res.status(201).json({ project });
});

router.put("/:id", async (req, res) => {
  const { name, scope, status, deadline, amount, notes } = req.body || {};
  const existing = await prisma.project.findFirst({ where: { id: req.params.id, ownerId: req.userId } });
  if (!existing) return res.status(404).json({ error: "Project not found" });
  const project = await prisma.project.update({
    where: { id: req.params.id },
    data: {
      name: name ?? existing.name,
      scope: scope ?? existing.scope,
      status: status ?? existing.status,
      deadline: deadline ? new Date(deadline) : existing.deadline,
      amount: amount !== undefined ? Number(amount) : existing.amount,
      notes: notes ?? existing.notes,
    },
  });
  res.json({ project });
});

router.delete("/:id", async (req, res) => {
  const project = await prisma.project.findFirst({ where: { id: req.params.id, ownerId: req.userId } });
  if (!project) return res.status(404).json({ error: "Project not found" });
  await prisma.project.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

router.post("/:id/payments", async (req, res) => {
  const { amount, method, date, note } = req.body || {};
  const project = await prisma.project.findFirst({ where: { id: req.params.id, ownerId: req.userId } });
  if (!project) return res.status(404).json({ error: "Project not found" });
  if (!amount || Number(amount) <= 0) return res.status(400).json({ error: "Valid amount is required" });
  const payment = await prisma.payment.create({
    data: {
      projectId: req.params.id,
      amount: Number(amount),
      method: method || null,
      date: date ? new Date(date) : new Date(),
      note: note || null,
    },
  });
  res.status(201).json({ payment });
});

router.delete("/payments/:paymentId", async (req, res) => {
  const payment = await prisma.payment.findFirst({
    where: { id: req.params.paymentId, project: { ownerId: req.userId } },
  });
  if (!payment) return res.status(404).json({ error: "Payment not found" });
  await prisma.payment.delete({ where: { id: req.params.paymentId } });
  res.json({ ok: true });
});

export default router;
