const express = require('express');
const router  = express.Router();
const { getUsers, getUserById, updateProfile, deleteUser } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { upload }  = require('../middleware/uploadMiddleware');

router.get('/',         protect, getUsers);
router.get('/:id',      protect, getUserById);
router.put('/profile',  protect, upload.single('avatar'), updateProfile);
router.delete('/profile', protect, deleteUser);

module.exports = router;
