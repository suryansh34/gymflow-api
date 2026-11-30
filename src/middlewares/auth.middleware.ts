import { Request, Response, NextFunction } from 'express'
import { verifyAccessToken, TokenPayload } from '../utils/jwt'
import { ApiError } from '../utils/ApiError.js';

// extend express request so typescript knows about req.user
export interface AuthRequest extends Request {
    user?: TokenPayload;
}

export const authenticate = (

    req: AuthRequest,
    res: Response,
    next: NextFunction
): void => {
    try {
        const authHeader = req.headers.authorization;

        // Check for bearer token in header
        if (!authHeader || !authHeader.startsWith('Bearer ')){
            throw new ApiError(401, "Autohirization token missing or malformed");
        }

        // Extract the token 
        const token = authHeader.split(' ')[1];
        if(!token){
            throw new ApiError(401,"Token Missing")
        }

        // verify token with jwt helper
        const decoded = verifyAccessToken(token)

        //attach the decoded user data ({id,role}) to request
        req.user = decoded;

        // let them passto controller
        next()

    }
    catch(error: any){
        if(error instanceof ApiError){
            next(error);
        }else{
            next(new ApiError(401,"Invalid or Expired Token"))
        }
    }
};
