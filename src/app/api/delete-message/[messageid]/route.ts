import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User";
import mongoose from "mongoose";
import { User } from "next-auth";

export async function DELETE(request: Request,{params}:{params:{messageid:string}}) {
    const messageid  = params.messageid
    await dbConnect()
    const session = await getServerSession(authOptions)
    const user:User = session?.user

    if (!session || !session.user) {
        return Response.json(
            {
                success: false,
                message: "not authenticated"
            },{status:401}
        )
    }

    try {
        const updateResult = await UserModel.updateOne(
            {_id: user._id},
            {$pull: {messages: {_id: new mongoose.Types.ObjectId(messageid)}}}
        )

        if (updateResult.modifiedCount === 0) {
            return Response.json(
                {
                    success: false,
                    message: "Message not found or could not be deleted"
                },{status:404}
            )
        }
        return Response.json(
            {
                success: true,
                message: "Message deleted successfully"
            },{status:200}
        )
        
    } catch (error: any) {
        console.error("Error deleting message:", error);
        return Response.json(
            {
                success: false,
                message: "Internal server error",
                error: error.message
            },{status:500}
        )
    }

    


}