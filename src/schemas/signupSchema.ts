import {z} from 'zod'

export const usernameValidation = z
    .string()
    .min(3, { message: 'Username must be at least 3 characters long' })
    .max(20, { message: 'Username must not exceed 20 characters' })
    .regex(/^[a-zA-Z0-9_]+$/, { message: 'Username can only contain letters, numbers, and underscores' });

export const signUpSchema = z.object({
    username: usernameValidation,
    email: z.string()
        .email({ message: 'Invalid email address' })
        .max(100, { message: 'Email must not exceed 100 characters' }),
    password: z.string()
        .min(8, { message: 'Password must be at least 8 characters long' })
        .max(50, { message: 'Password must not exceed 50 characters' }),
    // confirmPassword: z.string()
    //     .min(8, { message: 'Confirm Password must be at least 8 characters long' })
    //     .max(50, { message: 'Confirm Password must not exceed 50 characters' }),
    // }).refine((data) => data.password === data.confirmPassword, {
    // message: "Passwords don't match",
})