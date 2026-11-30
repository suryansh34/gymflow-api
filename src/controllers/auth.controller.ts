import {Request,Response,NextFunction} from 'express'
import {ApiError} from '../utils/ApiError.js'
import User from '../models/User.js'
import { generateTokens } from '../utils/jwt.js';
import { verifyAccessToken } from '../utils/jwt.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';

export const register = async ( req:Request, res: Response, next: NextFunction): Promise<void> =>{
    try{
        const { name, email, password, role } = req.body;

        //validation
        if(!name || !email || !password){
            throw new ApiError(400, " Name, email and password are required");
        }
        //check if user already exists
        const existingUser = await User.findOne({email});
        if(existingUser){
            throw new ApiError(409,"User with this email already exists");
        }

        // create new user ( User.ts pre('save) hashes the password automatically!)
        const user = await User.create({
            name,
            email,
            password,
            role: role || 'member',
        });

        //generate token
        const tokens = generateTokens({
            id: user._id.toString(),
            role: user.role,
        })

        res.status(201).json({
            success:true,
            message:'User registered successfully',
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                },
                tokens
            }
        })
    } catch(error){
        next(error);
    }
}

// Login

export const login = async ( req:Request, res:Response, next: NextFunction): Promise<void> => {
    try {
        const {email, password} = req.body;

        if(!email || !password){
            throw new ApiError(400, 'Email and password is required')
        }

         // Note: .select('+password') is needed because password has `select: false` in User.ts

        const user = await User.findOne({email}).select('+password')
            if(!user){
                throw new ApiError(401, 'Invalid email or password');
            }

            // checking password using helper method in User.ts
            const isPasswordValid = await user.comparePassword(password);
            if(!isPasswordValid){
                throw new ApiError(401, 'Invalid email or password');
            }
            if(!user.isActive){
                throw new ApiError(403,'Your account has been deactivated');
            }

            // generate tokens
            const tokens = generateTokens({
                id: user._id.toString(),
                role: user.role,
            })

            res.status(200).json({
                sucess:true,
                message: 'Login successfull',
                data: {
                    user:{
                        id: user._id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                    },
                    tokens,
                }
            })

    } catch (error) {
        next(error);
    }
}

// refresh access token 
export const refreshToken = async ( req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { refreshToken: token } = req.body;

        if(!token){
            throw new ApiError(400, 'Refresh token is required')
        }

        // verify the refresh token 

        const decoded = verifyAccessToken(token);

        const user = await User.findById(decoded.id);
        if(!user || !user.isActive){
            throw new ApiError (401, 'Invalid refresh token or user inactive');
        }

        // issue new token pair
        const tokens = generateTokens({
            id: user._id.toString(),
            role: user.role,
        })

        res.status(200).json({
            sucess: true,
            message: 'Token refresh successfully',
            data: { tokens }
        })

    } catch (error) {
        next(error);
    }
}

//Get current user profile (protected route)
export const getMe = async ( req: AuthRequest, res: Response, next: NextFunction) : Promise<void> => {
    try{
        
        if(!req.user){
            throw new ApiError(401, 'Unauthorized');
        }
        
        const user = await User.findById(req.user.id);
        if(!user){
            throw new ApiError(404, 'User not found');
        }
        
        res.status(200).json({
            success: true,
            data: { user }
        })
    } catch(error){
        next(error);
    }
}