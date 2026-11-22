const Report       = require('../models/Report');
const asyncHandler = require('../utils/asyncHandler');

const createReport = asyncHandler(async (req, res) => {
  const { targetType, reportedEntityId, reason } = req.body;
  const report = await Report.create({
    reporterId: req.user.id,
    targetType, reportedEntityId, reason,
  });
  res.status(201).json({ success: true, message: 'Report submitted.', data: { report } });
});

module.exports = { createReport };
