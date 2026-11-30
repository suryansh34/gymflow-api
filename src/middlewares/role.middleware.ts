import {Response, NextFunction} from 'express'
import { AuthRequest} from './auth.middleware.js'
import {ApiError} from '../utils/ApiError.js'


export const authorize =  (...allowedRoles: Array<'admin' | 'trainer' | 'member'>) => {
    return (req: AuthRequest, res: Response, next: NextFunction): void => {
        // must be loggin in first , check 
        if(!req.user){
            return next(new ApiError(401, 'Authentication required'));
        }

        //check if user role is in allowed role
        if(!allowedRoles.includes(req.user.role)){
            return next(
                new ApiError(403,"Forbidden: You do not have permission to access this resource")
            );
        }


        // Role is allowed , process to controller
        next();
    }
}