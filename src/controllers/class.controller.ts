import { Request, Response, NextFunction } from "express";
import Class from '../models/Class.js'
import User from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'


export const createClass = async (req: Request, res: Response, next: NextFunction) :Promise<void> => {
    try {
        const { name , description, trainer, schedule, capacity, requiredPlan } = req.body;

        if(!name || !trainer || !schedule || !capacity){
            throw new ApiError(400, 'Name,trainer,schedule and capacity are required');
        }

        // verify trainer exists and has 'trainer' role
        const trainerUser = await User.findById(trainer);
        if(!trainerUser || trainerUser.role !== 'trainer'){
            throw new ApiError(400, 'Assigned user must exist and have the trainer role')
        }

        const newClass = await Class.create({
            name,
            description,
            trainer,
            schedule,
            capacity,
            requiredPlan: requiredPlan || 'basic',
            isActive: true,
        });

        res.status(201).json({
            success: true,
            message: 'Class created successfully',
            data: { class: newClass },
        });
    } catch (error) {
        next(error)
    }
};

//get all active classes( public or authenticated)
export const getAllClasses = async ( req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const filter: Record<string,any> = { isActive: true};

        if(req.query.dayofWeek !== undefined){
            filter['schedule.dayofWeek'] = req.query.dayofWeek;
        }
        if(req.query.plan){
            filter.requiredPlan = req.query.plan;
        }

        const classes = await Class.find(filter)
            .populate('trainer','name email')
            .sort({'schedule.dayofWeek': 1, 'schedule.startTime': 1});

        res.status(200).json({
            success: true,
            data: { classes },
        });
    } catch (error) {
        next(error);
    }
};

// get class by id 
export const getClassById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params;
        const foundClass = await Class.findById(id).populate('trainer','name email');

        if(!foundClass || !foundClass.isActive){
            throw new ApiError(404, 'Class not found');
        }

        // Available seats calculation
        const seatsLeft = foundClass.capacity - foundClass.bookedcount;

        res.status(200).json({
            success: true,
            data: {
                class: foundClass,
                seatsLeft: Math.max(0, seatsLeft),
            }
        })
    } catch (error) {
        next(error);
    }
};

// update class ( admin or trainer)
export const updateClass = async ( req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params;
        const updates = req.body;

        //if trainer is being changed, verify trainer role
        if(updates.trainer){
            const trainerUser = await User.findById(updates.trainer);
            if(!trainerUser || trainerUser.role !== 'trainer'){
                throw new ApiError(400,'Assigned user must have the trainer role');
            }
        }

        const updatedClass = await Class.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true,
        }).populate('trainer','name email');

        if(!updatedClass){
            throw new ApiError(400,'Class not found');
        }

        res.status(200).json({
            success: true,
            message: 'Class updated successfully',
            data: { class: updatedClass},
        })
    } catch (error) {
        next(error)
    }
};

// delete class (soft delete : Admin only)
export const deleteClass = async (req: Request, res: Response, next: NextFunction):Promise<void> => {
    try {
        const { id } = req.params;

        const deletedClass = await Class.findByIdAndUpdate(
            id,
            { isActive: false},
            { new: true } 
        );
        if(!deletedClass){
            throw new ApiError(404, 'Class not found')
        }

        res.status(200).json({
            success: true,
            message: 'Class deactivated successfully',
        })
    } catch (error) {
        next(error);
    }
}