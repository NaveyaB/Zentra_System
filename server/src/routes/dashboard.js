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
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);

  const [totalLeads, newLeads, activeClients, followupsDue, overdueFollowups, activeProjects, payments, projects] =
    await Promise.all([
      prisma.lead.count({ where: { ownerId: req.userId } }),
      prisma.lead.count({ where: { ownerId: req.userId, status: "NEW" } }),
      prisma.client.count({ where: { ownerId: req.userId } }),
      prisma.followup.count({
        where: { lead: { ownerId: req.userId }, status: "PENDING", dueDate: { lte: todayEnd } },
      }),
      prisma.followup.count({
        where: { lead: { ownerId: req.userId }, status: "PENDING", dueDate: { lt: todayStart } },
      }),
      prisma.project.count({ where: { ownerId: req.userId, status: "ACTIVE" } }),
      prisma.payment.findMany({
        where: { project: { ownerId: req.userId } },
        select: { amount: true },
      }),
      prisma.project.findMany({
        where: { ownerId: req.userId },
        select: {
          amount: true,
          status: true,
          name: true,
          client: { select: { name: true } },
          payments: { select: { amount: true } },
        },
      }),
    ]);

  const revenue = payments.reduce((s, x) => s + x.amount, 0);
  const pendingPayments = projects.reduce((s, p) => {
    if (p.status === "COMPLETED" || p.status === "CANCELLED") return s;
    const paid = p.payments.reduce((x, y) => x + y.amount, 0);
    return s + (p.amount - paid);
  }, 0);

  const recentActivities = await prisma.leadActivity.findMany({
    where: { lead: { ownerId: req.userId } },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: { lead: { select: { id: true, name: true, status: true } } },
  });

  const todayFollowups = await prisma.followup.findMany({
    where: { lead: { ownerId: req.userId }, status: "PENDING", dueDate: { lte: todayEnd } },
    orderBy: { dueDate: "asc" },
    take: 10,
    include: { lead: { select: { id: true, name: true, company: true, phone: true, status: true } } },
  });

  res.json({
    stats: {
      totalLeads,
      newLeads,
      activeClients,
      followupsDue,
      overdueFollowups,
      activeProjects,
      revenue,
      pendingPayments,
    },
    recentActivities,
    todayFollowups,
  });
});

export default router;
