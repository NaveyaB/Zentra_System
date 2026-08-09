import { Router } from "express";
import prisma from "../db.js";
import { authRequired } from "../middleware/auth.js";

const router = Router();
router.use(authRequired);

const LEAD_FIELDS = {
  id: true,
  name: true,
  company: true,
  email: true,
  phone: true,
  source: true,
  status: true,
  category: true,
  budget: true,
  notes: true,
  createdAt: true,
  updatedAt: true,
  clientId: true,
};

router.get("/", async (req, res) => {
  const { search, status, source, sort } = req.query;
  const where = { ownerId: req.userId };
  if (status) where.status = status;
  if (source) where.source = source;
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { company: { contains: search } },
      { email: { contains: search } },
      { phone: { contains: search } },
    ];
  }
  const orderBy =
    sort === "oldest" ? { createdAt: "asc" } : { createdAt: "desc" };
  const leads = await prisma.lead.findMany({
    where,
    orderBy,
    select: { ...LEAD_FIELDS, _count: { select: { followups: true } } },
  });
  res.json({ leads });
});

router.get("/:id", async (req, res) => {
  const lead = await prisma.lead.findFirst({
    where: { id: req.params.id, ownerId: req.userId },
    include: {
      activities: { orderBy: { createdAt: "desc" } },
      followups: { orderBy: { dueDate: "asc" } },
      client: true,
    },
  });
  if (!lead) return res.status(404).json({ error: "Lead not found" });
  res.json({ lead });
});

router.post("/", async (req, res) => {
  const { name, company, email, phone, source, status, category, budget, notes } = req.body || {};
  if (!name) return res.status(400).json({ error: "Lead name is required" });
  const lead = await prisma.lead.create({
    data: {
      name,
      company,
      email,
      phone,
      source: source || "OTHER",
      status: status || "NEW",
      category,
      budget: budget ? Number(budget) : null,
      notes,
      ownerId: req.userId,
    },
  });
  res.status(201).json({ lead });
});

router.put("/:id", async (req, res) => {
  const { name, company, email, phone, source, status, category, budget, notes } = req.body || {};
  const existing = await prisma.lead.findFirst({ where: { id: req.params.id, ownerId: req.userId } });
  if (!existing) return res.status(404).json({ error: "Lead not found" });
  const lead = await prisma.lead.update({
    where: { id: req.params.id },
    data: {
      name: name ?? existing.name,
      company: company ?? existing.company,
      email: email ?? existing.email,
      phone: phone ?? existing.phone,
      source: source ?? existing.source,
      status: status ?? existing.status,
      category: category ?? existing.category,
      budget: budget !== undefined ? Number(budget) : existing.budget,
      notes: notes ?? existing.notes,
    },
  });
  res.json({ lead });
});

router.patch("/:id/status", async (req, res) => {
  const { status } = req.body || {};
  if (!status) return res.status(400).json({ error: "Status is required" });
  const lead = await prisma.lead.findFirst({ where: { id: req.params.id, ownerId: req.userId } });
  if (!lead) return res.status(404).json({ error: "Lead not found" });
  const updated = await prisma.lead.update({ where: { id: req.params.id }, data: { status } });
  res.json({ lead: updated });
});

router.delete("/:id", async (req, res) => {
  const lead = await prisma.lead.findFirst({ where: { id: req.params.id, ownerId: req.userId } });
  if (!lead) return res.status(404).json({ error: "Lead not found" });
  await prisma.lead.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

router.post("/:id/activities", async (req, res) => {
  const { type, note } = req.body || {};
  if (!type) return res.status(400).json({ error: "Activity type is required" });
  const lead = await prisma.lead.findFirst({ where: { id: req.params.id, ownerId: req.userId } });
  if (!lead) return res.status(404).json({ error: "Lead not found" });
  const activity = await prisma.leadActivity.create({
    data: { leadId: req.params.id, type, note },
  });
  res.status(201).json({ activity });
});

router.delete("/activities/:activityId", async (req, res) => {
  const activity = await prisma.leadActivity.findFirst({
    where: { id: req.params.activityId, lead: { ownerId: req.userId } },
  });
  if (!activity) return res.status(404).json({ error: "Activity not found" });
  await prisma.leadActivity.delete({ where: { id: req.params.activityId } });
  res.json({ ok: true });
});

router.post("/:id/followups", async (req, res) => {
  const { dueDate, note } = req.body || {};
  if (!dueDate) return res.status(400).json({ error: "Follow-up date is required" });
  const lead = await prisma.lead.findFirst({ where: { id: req.params.id, ownerId: req.userId } });
  if (!lead) return res.status(404).json({ error: "Lead not found" });
  const followup = await prisma.followup.create({
    data: { leadId: req.params.id, dueDate: new Date(dueDate), note },
  });
  res.status(201).json({ followup });
});

router.post("/:id/convert", async (req, res) => {
  const { services, notes } = req.body || {};
  const lead = await prisma.lead.findFirst({
    where: { id: req.params.id, ownerId: req.userId },
    include: { client: true },
  });
  if (!lead) return res.status(404).json({ error: "Lead not found" });
  if (lead.client) return res.status(400).json({ error: "Lead is already converted" });

  const client = await prisma.client.create({
    data: {
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      company: lead.company,
      services: services || null,
      notes: notes || lead.notes,
      ownerId: req.userId,
      lead: { connect: { id: lead.id } },
    },
  });
  await prisma.lead.update({ where: { id: lead.id }, data: { status: "WON" } });
  res.status(201).json({ client });
});

export default router;
