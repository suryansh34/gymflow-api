import { Router } from 'express';

import{ 
    createMember,
    getAllMembers,
    getMyMembership,
    getMemberById,
    updateMember,
} from '../controllers/member.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/role.middleware.js';

const router = Router();

// All member routes require authentication
router.use(authenticate);

// member checks their own membership
router.get('/me', getMyMembership);

// admin & trainer can view all members or view a specific member
router.get('/', authorize('admin', 'trainer'), getAllMembers);
router.get('/:id', authorize('admin', 'trainer'), getMemberById);

// admin only can create or update memberships
router.post('/', authorize('admin'), createMember);
router.patch('/:id', authorize('admin'), updateMember);

export default router;
