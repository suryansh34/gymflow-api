import { Request, Response, NextFunction } from "express";
import{ApiError} from '../utils/ApiError.js';

export const errorHandler = (err:any,req:Request,res:Response,next:NextFunction) => {
    let{ statusCode,message } = err;

    if(!(err instanceof ApiError)){
        statusCode = 5000;
        message = "Internal Sever Error"
    }

    res.status(statusCode).json({
        sucess:false,
        message,
    });
};