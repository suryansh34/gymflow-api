import { Response , NextFunction } from 'express';
import Booking from '../models/Booking.js'
import Class from '../models/Class.js'
import Member from '../models/Member.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';
import { ApiError } from '../utils/ApiError.js';

// plan hierarchy helper
const planTier: Record<string, number> = {
    basic: 1,
    premium: 2,
    vip: 3,
};

// book a class (logged-in member)
export const createBooking = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { classId } = req.body;

        if(!classId){
            throw new ApiError(400, 'classId is required');
        }

        if(!req.user){
            throw new ApiError(401, 'Unauthorized');
        }

        // check if member profile exists and is active
        const member = await Member.findOne({user: req.user.id });
        if(!member || member.status !== 'active'){
            throw new ApiError(403, 'Active membership required to book classes');
        }

        // check if membership has expired
        if(new Date() > new Date(member.endDate)){
            throw new ApiError(403, 'our membership has expired. Please renew to book classes')
        }

        // find the class
        const targetClass = await Class.findById(classId);
        if(!targetClass || !targetClass.isActive){
            throw new ApiError(404, 'Class not found or inactive');
        }

        // check if member's plan is high enough for this class
        const memberLevel = planTier[member.membershipPlan] ?? 0;
        const requiredLevel = planTier[targetClass.requiredPlan] ?? 0;

        if(memberLevel < requiredLevel) {
            throw new ApiError(
                403,
                 `This class requires a ${targetClass.requiredPlan.toUpperCase()} membership. Please upgrade!`
            )
        }

        // check if class is already full
        if(targetClass.bookedcount >= targetClass.capacity){
            throw new ApiError(400, 'Class is fully booked')
        }

        // Check for duplicate active booking
        const existingBooking = await Booking.findOne({
            member: member._id,
            class: classId,
            status: 'booked',
        });

        if(existingBooking){
            throw new ApiError(409, 'You have already booked this class');
        }

        // atomically increment bookedcount by 1
        await Class.findByIdAndUpdate(classId, { $inc: { bookedcount: 1 }});

        // create the booking
        const booking = await Booking.create({
            member: member._id,
            class: classId,
            status: 'booked',
            bookedAt: new Date(),
        });

        res.status(201).json({
            success: true,
            message: 'Class booked successfully',
            data: { booking },
        });
    } catch (error) {
        next(error)
    }
}


// get current member's bookings
export const getMyBookings = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if (!req.user) {
            throw new ApiError(401, 'Unauthorized');
        }

        const member = await Member.findOne({ user: req.user.id });
        if (!member) {
            throw new ApiError(404, 'Member profile not found');
        }

        const bookings = await Booking.find({ member: member._id })
            .populate({
                path: 'class',
                populate: { path: 'trainer', select: 'name email' },
            })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: { bookings },
        });
    } catch (error) {
        next(error);
    }
};

// get all bookings (admin and trainer)
export const getAllBookings = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const filter: Record<string, any> = {};

        if (req.query.classId) {
            filter.class = req.query.classId;
        }
        if (req.query.status) {
            filter.status = req.query.status;
        }

        const bookings = await Booking.find(filter)
            .populate('member')
            .populate('class')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: { bookings },
        });
    } catch (error) {
        next(error);
    }
};


// cancel booking
export const cancelBooking = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params;

        const booking = await Booking.findById(id);
        if (!booking) {
            throw new ApiError(404, 'Booking not found');
        }

        if (booking.status === 'cancelled') {
            throw new ApiError(400, 'Booking is already cancelled');
        }

        // mark as cancelled
        booking.status = 'cancelled';
        await booking.save();

        // atomically decrement bookedcount on the class
        await Class.findByIdAndUpdate(booking.class, {
            $inc: { bookedcount: -1 },
        });

        res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully',
            data: { booking },
        });
    } catch (error) {
        next(error);
    }
};

// mark attendance (trainer and admin only)
export const markAttendance = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params;
        const { status } = req.body; // 'attended' | 'no-show'

        if (!status || !['attended', 'no-show'].includes(status)) {
            throw new ApiError(400, "Status must be either 'attended' or 'no-show'");
        }

        const booking = await Booking.findByIdAndUpdate(
            id,
            { status },
            { new: true }
        );

        if (!booking) {
            throw new ApiError(404, 'Booking not found');
        }

        res.status(200).json({
            success: true,
            message: `Attendance marked as ${status}`,
            data: { booking },
        });
    } catch (error) {
        next(error);
    }
};