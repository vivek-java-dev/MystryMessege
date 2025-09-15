'use client'

import { useParams, useRouter, useSearchParams } from "next/navigation";
import React from "react";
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
import { Button } from "@/components/ui/button";
import { AlertTriangle, Clock } from "lucide-react";

const VerifyPage =  () => {
    const router = useRouter();
    const params = useParams<{username: string}>();
    const searchParams = useSearchParams();
    const email = searchParams.get('email');
    
    const form = useForm<z.infer<typeof verifySchema>>({
        resolver: zodResolver(verifySchema),
        defaultValues: {
            code: '',
        }
    })
    
    const onSubmit = async (data: z.infer<typeof verifySchema>) => {
        try {
            console.log("Entering onSubmit function");
            console.log("Username from params:", params.username);
            console.log("Email from search params:", email);
            console.log("Code from form:", data.code);
            
            if (!email) {
                toast.error('Email parameter is missing from the verification link.');
                return;
            }
            
            const response = await axios.post('/api/verify-code', {
                username: params.username, 
                email: email, 
                code: data.code
            });
            
            toast.success('Account verified successfully!');
            router.replace('/sign-in');
            
        } catch (error) {
            console.log("Error in verification of user", error);
            const axiosError = error as AxiosError<ApiResponse>
            toast.error(axiosError.response?.data.message || 'Error verifying account.')
        }
    }

    return(
        <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <h1 className='text-4xl font-extrabold tracking-tight lg:text-5xl mb-6'>
            Verify Your Account
          </h1>
          <p className='mb-4'>Enter the verification code sent to your email</p>
          {email && (
            <p className='text-sm text-gray-600 mb-4'>
              Verifying account for: <span className="font-medium">{email}</span>
            </p>
          )}
        </div>

        {/* Urgent Warning Message */}
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start">
            <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5 mr-3 flex-shrink-0" />
            <div className="text-sm">
              <p className="font-medium text-red-800 mb-1">Verify Now!</p>
              <p className="text-red-700">
                Your username <span className="font-semibold">@{params.username}</span> is temporarily reserved. 
                Verify your account within 1 hour to secure it permanently, or it may be released if someone else tries to use it.
              </p>
            </div>
          </div>
        </div>

        {/* Timer Information */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start">
            <Clock className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
            <div className="text-sm">
              <p className="font-medium text-blue-800 mb-1">Verification Code Expires</p>
              <p className="text-blue-700">
                Your verification code is valid for 1 hour. Check your email inbox and spam folder for the 6-digit code.
              </p>
            </div>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit, (errors) => {
            console.log("Form validation errors:", errors);
          })} className='space-y-6'>
            <FormField
              name="code"
              control={form.control}
              render={({ field }) => (
              <FormItem>
                <FormLabel>Verification code</FormLabel>
              <FormControl>
                <Input placeholder="Enter code here" {...field}/>
              </FormControl>
              <FormMessage />
               </FormItem>
              )}
            />
            
          <Button type= "submit" className="w-full">Verify Account</Button>
          </form>
        </Form>
        
      </div>
    </div>
    )
}

export default VerifyPage