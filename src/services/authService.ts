import bcrypt from 'bcrypt';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { eq } from 'drizzle-orm';
import { db } from '../db.js';
import { users } from '../schema.js';
import { AppError } from '../utils/AppError.js';
import type { AuthInput } from '../schemas/authSchema.js';

interface AuthResponse {
    user: {
        id: string;
        email: string;
        created_at: Date;
    };
    token: string;
}

const SALT_ROUNDS = 12;

const signToken = ( userId: string, email: string ): string => {
    const secret = process.env.JWT_SECRET;
    if ( !secret ) {
        throw new Error( 'JWT_SECRET environment varibale is not defined' );
    }

    const options: SignOptions = {
        expiresIn: ( process.env.JWT_EXPIRES_IN as SignOptions['expiresIn'] ) || '1d',
    };

    return jwt.sign( { sub: userId, email }, secret, options );
}

export const registerUser = async ( { email, password }: AuthInput ): Promise<AuthResponse> => {
    const passwordHash = await bcrypt.hash( password, SALT_ROUNDS );

    const [user] = await db
        .insert( users )
        .values( {
            email,
            passwordHash
        } )
        .returning( {
            id: users.id,
            email: users.email,
            created_at: users.createdAt,
        } );

    const token = signToken( user.id, user.email );

    return { user, token };
};

export const loginUser = async ( { email, password }: AuthInput ): Promise<AuthResponse> => {
    const [user] = await db
        .select( {
            id: users.id,
            email: users.email,
            passwordHash: users.passwordHash,
            createdAt: users.createdAt,
        } )
        .from( users )
        .where( eq( users.email, email ) );

    if ( !user ) {
        throw new AppError( 'Invalid email or password', 401 );
    }

    const isPasswordValid = await bcrypt.compare( password, user.passwordHash );

    if ( !isPasswordValid ) {
        throw new AppError( 'Invalid email or password', 401 );
    }

    const token = signToken( user.id, user.email );

    return {
        user: {
            id: user.id,
            email: user.email,
            created_at: user.createdAt,
        },
        token,
    };
};
