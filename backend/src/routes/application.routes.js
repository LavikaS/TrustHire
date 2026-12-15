import { Router } from "express";
import mongoose from "mongoose";
import Application from "../models/Application.js";

const router = Router();
const allowedStatuses = ["applied", "screening", "interview", "offer", "rejected", "withdrawn", "ghosted"];

router.get("/", async (_req, res, next) => {
  try {
    const applications = await Application.find().sort({ appliedAt: -1 }).limit(200);
    res.json({ data: applications });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { company, role, source, appliedAt, status, notes } = req.body;
    if (typeof company !== "string" || !company.trim() || typeof role !== "string" || !role.trim()) {
      return res.status(400).json({ message: "Company and role are required." });
    }
    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid application status." });
    }

    const application = await Application.create({
      company: company.trim(),
      role: role.trim(),
      source,
      appliedAt: appliedAt || new Date(),
      status: status || "applied",
      notes
    });
    res.status(201).json({ data: application });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid application ID." });
    }
    const updates = {};
    for (const field of ["company", "role", "source", "appliedAt", "status", "lastResponseAt", "notes"]) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }
    if (updates.status && !allowedStatuses.includes(updates.status)) {
      return res.status(400).json({ message: "Invalid application status." });
    }
    const application = await Application.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });
    if (!application) return res.status(404).json({ message: "Application not found." });
    res.json({ data: application });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid application ID." });
    }
    const deleted = await Application.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Application not found." });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
