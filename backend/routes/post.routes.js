const express = require('express');
const router = express.Router();
const postController = require('../controllers/post.controller');
const upload = require('../middlewares/upload.middleware');
const { body } = require('express-validator');
const authMiddleware = require('../middlewares/authentication');

const { cache } = require('../middlewares/cache');

router.post('/create',
  authMiddleware.authUser,
  upload.single('media'),
  body('content').isString().trim().isLength({ min: 1, max: 4000 }).withMessage('Content must be 1 to 4000 characters'),
  postController.createPost
);

router.get('/all',
  authMiddleware.optionalAuth,
  cache(600), 
  postController.getAllPosts
);

router.post('/like/:postId',
  authMiddleware.authUser,
  postController.likePost
);

router.post('/comment/:postId',
  authMiddleware.authUser,
  body('comment').isString().trim().isLength({ min: 1, max: 2000 }).withMessage('Comment must be 1 to 2000 characters'),
  postController.commentPost
);

router.get('/comments/:postId', authMiddleware.optionalAuth, postController.getComments);

router.get('/user/:userId', authMiddleware.optionalAuth, postController.getUserPosts);
router.delete('/:postId', authMiddleware.authUser, postController.deletePost);
router.put('/:postId', authMiddleware.authUser, body('content').isString().trim().isLength({ min: 1, max: 4000 }), postController.updatePost);

module.exports = router;
