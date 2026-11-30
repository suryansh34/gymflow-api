import jwt, { SignOptions } from 'jsonwebtoken'
import { env } from '../config/env.js'

export interface TokenPayload {
    id: string;
    role: 'admin' | 'trainer' | 'member';
}

// Generate Access Token
export const generateAccessToken = (payload: TokenPayload): string => {

    return jwt.sign(payload, env.jwt.secret, {
        expiresIn: env.jwt.expiresIn as any,
    });
};

// Generate Refresh Token
export const generateRefreshToken = (payload: TokenPayload): string => {
    return jwt.sign(payload, env.jwt.refreshSecret, {
        expiresIn: env.jwt.refreshExpiresIn as any,
    });
};

// Helper to generate both at login/registration
export const generateTokens = (payload: TokenPayload) => {
    return {
        accessToken: generateAccessToken(payload),
        refreshToken: generateAccessToken(payload), //make sure this says generateRefreshToken;
    };
};

// Verify Access Token 
export const verifyAccessToken = (token: string): TokenPayload => {
    return jwt.verify(token, env.jwt.secret) as TokenPayload;
};

// addd verify Refresh Token here it is not there
export const verifyRefreshToken = (token: string): TokenPayload =>{
    return jwt.verify(token, env.jwt.refreshSecret) as TokenPayload;
};