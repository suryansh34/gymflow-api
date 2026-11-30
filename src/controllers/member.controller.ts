import { Response, NextFunction } from "express";
import { AuthRequest } from "../middlewares/auth.middleware.js";
import { ApiError } from "../utils/ApiError.js";
import User from "../models/User.js";
import Member from "../models/Member.js";

export const createMember = async ( req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { userId, membershipPlan, startDate, endDate } = req.body;

        if(!userId || !membershipPlan || !startDate || !endDate){
            throw new ApiError(400,'userId, membershiplan, startDate and endDate is required')
        }

        // verify the user exists
        const user = await User.findById(userId);
        if(!user){
            throw new ApiError(404, 'User not found');
        }

        // Check if member profile already exists for this user
        const existingMember = await Member.findOne({user: userId});
        if(existingMember){
            throw new ApiError(409,'Membership profie already exists for this user');
        }

        const member = await Member.create({
            user: userId,
            membershipPlan,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            status: 'active',
        })

        res.status(201).json({
            success: true,
            message: 'Membership created successfully',
            data: { member },
        })

    } catch (error) {
        next(error);
    }
}

// get all members( admin and trainer with pagination and filtering)

export const getAllMembers = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const page = parseInt(req.query.page as string, 10) || 1;
        const limit = parseInt(req.query.limit as string, 10) || 10;
        const skip = (page - 1) * limit;

        const filter: Record<string, any> ={};
        if(req.query.status){
            filter.status = req.query.status;
        }
        if(req.query.plan){
            filter.membershipPlan = req.query.plan;
        }

        const [members, total] = await Promise.all([
            Member.find(filter)
                .populate('user','name email role')
                .skip(skip)
                .limit(limit)
                .sort({ createdAt: -1}),
            Member.countDocuments(filter),
        ])

        res.status(200).json({
            success: true,
            data: {
                members,
                pagination: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total/limit),
                }
            }
        })
    } catch (error) {
        next(error);
    }
}

// get current user's membership profile
export const getMyMembership = async (req:AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        if(!req.user){
            throw new ApiError(401, "Unauthorized");
        }

        const member = await Member.findOne({ user: req.user.id }).populate('user','name email');
        if(!member){
            throw new ApiError(404, 'No membership profile found for your account');
        }

        res.status(200).json({
            success: true,
            data: { member },
        })

    } catch (error) {
        next(error);
    }
}

// get member by id (admin/trainer)
export const getMemberById = async (req:AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params;
        const member = await Member.findById(id).populate('user','name email role');

        if(!member){
            throw new ApiError(404, 'Member not found')
        }

        res.status(200).json({
            success: true,
            data: { member }
        })
    } catch (error) {
        next(error);
    }
}

// update membership (admin only)
export const updateMember = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const { membershipPlan, status, endDate } = req.body;
      
      const member = await Member.findById(id);
      if(!member){
        throw new ApiError(404, 'Member not found');
      }

      if(membershipPlan) member.membershipPlan = membershipPlan;
      if(status) member.status = status;
      if(endDate) member.endDate = new Date(endDate);

      await member.save();

      res.status(200).json({
        success: true,
        message: 'Membership updated successfully',
        data: { member },
      })
    } catch (error) {
        next(error);
    }
}