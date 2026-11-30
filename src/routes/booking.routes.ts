import { Router } from 'express'

import {
    createBooking,
    getMyBookings,
    getAllBookings,
    cancelBooking,
    markAttendance,
} from '../controllers/booking.controller.js'
import { authenticate } from '../middlewares/auth.middleware.js'

import { authorize } from '../middlewares/role.middleware.js';

const router = Router() ;

//all booking routes require authentication
router.use(authenticate);

// member endpoints
router.post('/', createBooking);
router.get('/my', getMyBookings);
router.patch('/:id/cancel', cancelBooking);

// admin and trainer endpoints 
router.get('/', authorize('admin', 'trainer'), getAllBookings);
router.patch('/:id/attendance',authorize('admin','trainer'), markAttendance);

export default router;