import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User";
import bcrypt from "bcryptjs";
import { sendVerificationEmail } from "@/helpers/sendVerificationEmail";
import { success } from "zod";
import { todo } from "node:test";


export async function POST(request: Request) {
    await dbConnect();

    try {
        const {username, email, password} = await request.json()
        console.log(username, email, password);
        
        // Check for verified users first
        const verifiedExistingUser = await UserModel.findOne({username, isVerified: true})
        if (verifiedExistingUser) {
            return Response.json(
                {
                    success: false,
                    message: "Username already exists. Please choose a different username."
                },
                { status: 400 }
            );
        }

        const existingUserByEmail = await UserModel.findOne({email});
        const verifyCode = Math.floor(100000 + Math.random() * 900000).toString(); 
        
        if (existingUserByEmail) {
            if (existingUserByEmail.isVerified) {
                return Response.json(
                    {
                        success: false,
                        message: "Email already exists. Please choose a different email."
                    },
                    { status: 400 }
                );
            } else if (existingUserByEmail.verifyCodeExpiry > new Date()) {
                return Response.json(
                    {
                        success: false,
                        message: "A verification code has already been sent to this email. Please check your inbox."
                    },
                    { status: 400 }
                );
            } else {
                // Check if the new username conflicts with another unverified user
                const conflictingUser = await UserModel.findOne({
                    username: username,
                    isVerified: false,
                    email: { $ne: email } // Different email
                });
                
                if (conflictingUser) {
                    // Delete the conflicting unverified user to free up the username
                    await UserModel.deleteOne({ _id: conflictingUser._id });
                }
                
                const hashedPassword = await bcrypt.hash(password, 10);
                existingUserByEmail.password = hashedPassword;
                existingUserByEmail.username = username; // Update username
                existingUserByEmail.verifyCode = verifyCode;
                existingUserByEmail.verifyCodeExpiry = new Date(Date.now() + 60 * 60 * 1000);

                await existingUserByEmail.save();
            }
        } else {
            // Check if username is taken by an unverified user
            const conflictingUser = await UserModel.findOne({
                username: username,
                isVerified: false
            });
            
            if (conflictingUser) {
                // Delete the conflicting unverified user to free up the username
                await UserModel.deleteOne({ _id: conflictingUser._id });
            }
            
            const hashedPassword = await bcrypt.hash(password, 10);
            const expiryDate = new Date();
            expiryDate.setHours(expiryDate.getHours() + 1); 

            const newUser = new UserModel({
                username,
                email,
                password: hashedPassword,
                verifyCode,
                verifyCodeExpiry: expiryDate,
                isAcceptingMessage: true,
                messages: [],
                isVerified: false,
            })

            await newUser.save()
        }

        //send verification email
        console.log("📧 Sending verification email...");
        const emailResponse = await sendVerificationEmail(
            email,
            username,
            verifyCode
        )

        console.log("📧 Email response:", emailResponse);

        if(!emailResponse.success){
            console.log("❌ Email failed:", emailResponse.message);
            return Response.json(
                {
                    success: false,
                    message: emailResponse.message
                },
                { status: 500 }
            );
        }

        return Response.json(
            {
                success: true,
                message: "Sign-up successful. Please check your email for the verification code."
            },
            { status: 201 }
        );
        

    } catch (error) {
        console.error("Error during signup:", error);
        return Response.json(
            {
                success: false,
                message: "An error occurred during signup. Please try again."
            },
            { status: 500 }
        );
    }
}