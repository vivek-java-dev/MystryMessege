'use client'

import { useParams,useRouter } from "next/navigation";
import React, { useState } from "react";
import {  useForm } from "react-hook-form";
import { Form } from "@/components/ui/form";
import { toast } from "sonner";
import { verifySchema } from "@/schemas/verifyScheme";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { AxiosError } from "axios";
import { ApiResponse } from "@/types/ApiResponse";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { signInSchema } from "@/schemas/signInSchema";
import { Button } from "@/components/ui/button";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { Loader2 } from "lucide-react";

const signinpage =  () => {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const form = useForm<z.infer<typeof signInSchema>>({
        resolver: zodResolver(signInSchema),

    })
    
    const onSubmit = async (data: z.infer<typeof signInSchema>) => {
        setIsSubmitting(true);
        
        try {
            const result = await signIn('credentials',{
                redirect: false,
                identifier: data.identifier,
                password: data.password
            });
            
            if (result?.error) {
                if (result.error == 'CredentialsSignIn') {
                    toast.error("Incorrect username or password")
                } else {
                    toast.error(result.error)
                }
            }
            
            if(result?.url){
                router.replace('/dashboard')
            }
        } catch (error) {
            toast.error("An error occurred during sign in. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return(
        <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <h1 className='text-4xl font-extrabold tracking-tight lg:text-5xl mb-6'>
            Welcome Back to Mystry Message
          </h1>
          <p className='mb-4'>Sign In to continue your anonymous adventure</p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
            <FormField
              name="identifier"
              control={form.control}
              render={({ field }) => (
              <FormItem>
                <FormLabel>Username or Email</FormLabel>
              <FormControl>
                <Input placeholder="Username or Email" {...field} disabled={isSubmitting}/>
              </FormControl>
              <FormMessage />
               </FormItem>
              )}
            />
            <FormField
              name="password"
              control={form.control}
              render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="Password" {...field} disabled={isSubmitting}/>
              </FormControl>
              <FormMessage />
               </FormItem>
              )}
            />
            
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing In...
              </>
            ) : (
              'Sign In'
            )}
          </Button>
          </form>
        </Form>
        <p>
          Don't have an account?{' '}
          <Link href="/sign-up" className='text-blue-600 hover:text-blue-800'>Sign Up </Link>
        </p>
      </div>
    </div>
    )
}

export default signinpage