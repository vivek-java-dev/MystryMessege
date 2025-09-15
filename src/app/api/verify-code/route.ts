import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User";
import { useSearchParams } from "next/navigation";
import z, { success } from "zod";
import { isValid } from "zod/v3";

export async function POST(request: Request) {
    await dbConnect();

    try {
        const {username,email,code} = await request.json()
        console.log("username:", username);
        console.log("code:", code);
        console.log("email:", email);
        const decodedUsername = decodeURIComponent(username)
        const decodedEmail = decodeURIComponent(email)        

        // Find user by both username AND email
        const user = await UserModel.findOne({
            username: decodedUsername,
            email: decodedEmail
        })

        if (!user) {
            console.log("User not found.");
            return Response.json({
                success: false,
                message: "User not found."
            }, { status: 404 });
        }

        const isCodeValid = user?.verifyCode === code
        const isCodeNotExpired = new Date(user?.verifyCodeExpiry) > new Date()
        console.log("isCodeValid:", isCodeValid);
        console.log("isCodeNotExpired:", isCodeNotExpired);

        if (isCodeNotExpired && isCodeValid) {
            user.isVerified = true
            await user.save()

            return Response.json(
                {
                success: true,
                message: "Account verified successfully"
            }, { status: 200 });
        }else if (!isCodeNotExpired){
            return Response.json({
                success: false,
                message: "Verification code has expired please signup again to get a new code"
            }, { status: 400 });
        }else{
            return Response.json({
                success: false,
                message: "Verification code is Incorrect."
            }, { status: 404 });
        }
        
    } catch (error) {
        console.error("Error in verify code:", error);
        return Response.json({
            success: false,
            error: "An error occurred while verifying the code."
        },
        { status: 500 });

    }
}