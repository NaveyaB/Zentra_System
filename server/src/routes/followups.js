import { Router } from "express";
import prisma from "../db.js";
import { authRequired } from "../middleware/auth.js";

const router = Router();
router.use(authRequired);

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function endOfDay(d) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

router.get("/", async (req, res) => {
  const { filter = "all" } = req.query;
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);

  const base = {
    lead: {
      select: {
        id: true,
        name: true,
        company: true,
        phone: true,
        status: true,
      },
    },
  };

  let where = { lead: { ownerId: req.userId } };
  if (filter === "today") {
    where.status = "PENDING";
    where.dueDate = { gte: todayStart, lte: todayEnd };
  } else if (filter === "overdue") {
    where.status = "PENDING";
    where.dueDate = { lt: todayStart };
  } else if (filter === "upcoming") {
    where.status = "PENDING";
    where.dueDate = { gt: todayEnd };
  } else {
    where.status = "PENDING";
  }

  const followups = await prisma.followup.findMany({
    where,
    orderBy: { dueDate: "asc" },
    include: base,
  });
  res.json({ followups });
});

router.patch("/:id/complete", async (req, res) => {
  const followup = await prisma.followup.findFirst({
    where: { id: req.params.id, lead: { ownerId: req.userId } },
  });
  if (!followup) return res.status(404).json({ error: "Follow-up not found" });
  const updated = await prisma.followup.update({
    where: { id: req.params.id },
    data: { status: "COMPLETED", completedAt: new Date() },
  });
  res.json({ followup: updated });
});

router.delete("/:id", async (req, res) => {
  const followup = await prisma.followup.findFirst({
    where: { id: req.params.id, lead: { ownerId: req.userId } },
  });
  if (!followup) return res.status(404).json({ error: "Follow-up not found" });
  await prisma.followup.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

export default router;
