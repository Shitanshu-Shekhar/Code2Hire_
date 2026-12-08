import Company from '../models/Company.js';
import CompanyProgress from '../models/CompanyProgress.js';
import Bookmark from '../models/Bookmark.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listCompanies = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [companies, progressRows, bookmarks] = await Promise.all([
    Company.find().sort({ order: 1 }).lean(),
    CompanyProgress.find({ userId }).lean(),
    Bookmark.find({ userId, itemType: 'company' }).lean(),
  ]);

  const progressMap = new Map(progressRows.map((p) => [p.companyId.toString(), p]));
  const bookmarkSet = new Set(bookmarks.map((b) => b.companyId?.toString()).filter(Boolean));

  const enriched = companies.map((company) => {
    const prog = progressMap.get(company._id.toString());
    const validIds = new Set(company.checklistItems.map((i) => i.id));
    const completedIds = (prog?.completedChecklistIds || []).filter((id) => validIds.has(id));
    const totalCount = company.checklistItems.length;

    return {
      ...company,
      completedChecklistIds: completedIds,
      completedCount: completedIds.length,
      totalChecklistCount: totalCount,
      progressPercent: totalCount > 0 ? Math.round((completedIds.length / totalCount) * 100) : 0,
      notes: prog?.notes || '',
      isBookmarked: bookmarkSet.has(company._id.toString()),
    };
  });

  res.status(200).json({
    success: true,
    data: { companies: enriched },
  });
});

export const getCompanyBySlug = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { slug } = req.params;

  const company = await Company.findOne({ slug: slug.toLowerCase() }).lean();
  if (!company) {
    throw new ApiError(404, 'Company preparation track not found.');
  }

  const [prog, bookmark] = await Promise.all([
    CompanyProgress.findOne({ userId, companyId: company._id }).lean(),
    Bookmark.findOne({ userId, companyId: company._id }).lean(),
  ]);

  const validIds = new Set(company.checklistItems.map((i) => i.id));
  const completedIds = (prog?.completedChecklistIds || []).filter((id) => validIds.has(id));
  const totalCount = company.checklistItems.length;

  res.status(200).json({
    success: true,
    data: {
      company: {
        ...company,
        completedChecklistIds: completedIds,
        completedCount: completedIds.length,
        totalChecklistCount: totalCount,
        progressPercent: totalCount > 0 ? Math.round((completedIds.length / totalCount) * 100) : 0,
        notes: prog?.notes || '',
        isBookmarked: Boolean(bookmark),
      },
    },
  });
});

export const updateCompanyProgress = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { slug } = req.params;
  const { completedChecklistIds, notes } = req.body;

  const company = await Company.findOne({ slug: slug.toLowerCase() });
  if (!company) {
    throw new ApiError(404, 'Company preparation track not found.');
  }

  const validIds = new Set(company.checklistItems.map((i) => i.id));
  const updateFields = {};

  if (Array.isArray(completedChecklistIds)) {
    updateFields.completedChecklistIds = [...new Set(completedChecklistIds)].filter((id) =>
      validIds.has(id)
    );
  }
  if (notes !== undefined) {
    updateFields.notes = notes;
  }

  const progress = await CompanyProgress.findOneAndUpdate(
    { userId, companyId: company._id },
    { $set: updateFields },
    { upsert: true, new: true, runValidators: true }
  );

  const totalCount = company.checklistItems.length;
  const completedCount = progress.completedChecklistIds.length;

  res.status(200).json({
    success: true,
    message: 'Company preparation progress updated.',
    data: {
      completedChecklistIds: progress.completedChecklistIds,
      completedCount,
      totalChecklistCount: totalCount,
      progressPercent: totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0,
      notes: progress.notes,
    },
  });
});
