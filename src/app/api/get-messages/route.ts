import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User";
import mongoose from "mongoose";
import { User } from "next-auth";

export async function GET(request: Request) {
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

    const userId  = new mongoose.Types.ObjectId(user._id);

    try{
        const user = await UserModel.aggregate([
            { $match: { _id: userId } },
            {$unwind: "$messages" },
            {$sort: { "messages.createdAt": -1 } }, 
            {$group: {
                    _id: "$_id",
                    messages: { $push: "$messages" },}
            },
        ])
        if (!user) {
            return Response.json(
                {
                    success: false,
                    message: "no messages found"
                },{status:404}
            )
        }
        console.log(user)


        return Response.json(
            {
                success: true,
                message: "messages retrieved successfully",
                messages: user[0].messages
            }
        )

    }catch (error) {
        console.error("Error retrieving messages:", error);
        return Response.json(
            {
                success: false,
                message: "failed to retrieve messages"
            },{status:500}
        )
    }


}