import { Router } from 'express'
import{
    createClass,
    getAllClasses,
    getClassById,
    updateClass,
    deleteClass,
} from '../controllers/class.controller.js'
import { authenticate } from '../middlewares/auth.middleware.js'
import { authorize } from '../middlewares/role.middleware.js'

const router = Router();

// public routes ( anyone can see schedule and classes)
router.get('/', getAllClasses);
router.get('/:id',getClassById);


//Protected routes (admin and trainer can update, ADmin can create/delete)
router.post('/', authenticate, authorize('admin'),createClass);
router.put('/:id', authenticate, authorize('admin','trainer'),updateClass);
router.delete('/:id', authenticate, authorize('admin'),deleteClass);

export default router;