import { NextAuthOptions } from "next-auth";
import creedentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User";

export const authOptions: NextAuthOptions = {
  providers: [
    creedentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text", placeholder: "Enter your email" },
        password: { label: "Password", type: "password", placeholder: "Enter your password" },
      },
      async authorize(credentials:any): Promise<any> {
        await dbConnect();
        try {
            const user = await UserModel.findOne({
                $or:[
                    { email: credentials.identifier },
                    { username: credentials.identifier }    
                ]
            })
            if (!user) {
                throw new Error("No user found with the provided credentials");
            }
            if (!user.isVerified) {
                throw new Error("User is not verified");
            }

            const isPasswordCorrect = await bcrypt.compare(credentials.password, user.password)
            if (!isPasswordCorrect) {
                throw new Error("Incorrect password");
            }
            return user;


        } catch (error:any) {
            throw new Error(error.message);
        }

      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token._id = user._id?.toString();
        token.username = user.username;
        token.isVerified = user.isVerified;
        token.isAcceptingMessages = user.isAcceptingMessages;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user._id = token._id;
        session.user.username = token.username;
        session.user.isVerified = token.isVerified;
        session.user.isAcceptingMessages = token.isAcceptingMessages;
      } 
      return session;
    },
  },
  pages: {
    signIn: "/sign-in",
  },
  session:{
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};