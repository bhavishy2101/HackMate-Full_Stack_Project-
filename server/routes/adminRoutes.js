const express = require('express');
const router  = express.Router();
const { getAnalytics, getPendingHackathons, moderateHackathon, getUsers, getReports, resolveReport } = require('../controllers/adminController');
const { protect }    = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');

// All admin routes require authentication + admin role
router.use(protect, restrictTo('admin'));

router.get('/analytics',                 getAnalytics);
router.get('/hackathons/pending',         getPendingHackathons);
router.patch('/hackathons/:id/moderate',  moderateHackathon);
router.get('/users',                      getUsers);
router.get('/reports',                    getReports);
router.patch('/reports/:id',              resolveReport);

module.exports = router;
