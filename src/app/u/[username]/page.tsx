'use client'

import { useParams, useRouter, useSearchParams } from "next/navigation";
import React, { useCallback, useState } from "react";
import {  useForm } from "react-hook-form";
import { Form } from "@/components/ui/form";
import { toast } from "sonner";
import { messageSchema } from "@/schemas/messageSchema";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { AxiosError } from "axios";
import { ApiResponse } from "@/types/ApiResponse";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

const PublicProfilePage =  () => {
    const router = useRouter();
    const params = useParams<{username: string}>();

    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isAcceptingMessages, setIsAcceptingMessages] = useState<boolean>(false);
    
    const form = useForm<z.infer<typeof messageSchema>>({
        resolver: zodResolver(messageSchema),
        defaultValues: {
            content: '',
        }
    })

    const fetchAcceptMessage = async () => {
                setIsLoading(true)
                try {
                    const response = await axios.get('/api/accept-messages')
                    console.log(response);
                    setIsAcceptingMessages(response.data.isAcceptingMessages)
                } catch (error) {
                    const axiosError = error as AxiosError<ApiResponse>
                    toast.error(axiosError.response?.data.message || "Failed to fetch message settings")
                }finally{
                    setIsLoading(false)
                }
    }
    
    const onSubmit = async (data: z.infer<typeof messageSchema>) => {
        try {
            console.log("Entering onSubmit function");
            console.log("Username from params:", params.username);

            fetchAcceptMessage();

            console.log("isAcceptingMessages:", isAcceptingMessages);

            
            if (isAcceptingMessages) {
                const response = await axios.post('/api/send-message', {
                    username: params.username, 
                    content: data.content
                });
                
                toast.success('Message sent successfully!');
            } else {
                toast.error('This user is not accepting messages at the moment.');
                
            }
            
        } catch (error) {
            console.log("Error in sending message", error);
            const axiosError = error as AxiosError<ApiResponse>
            toast.error(axiosError.response?.data.message || 'Error sending message.')
        }
    }

    return(
      <div className="w-full h-full p-8 space-y-8 bg-white">
        <div className="text-center">
          <h1 className='text-4xl font-extrabold tracking-tight lg:text-5xl mb-6'>
            Public Profile Page
          </h1>
          {params.username && (
            <p className='mb-4'>
              Send messages to <span className="font-medium">{params.username}</span> ananymously.
            </p>
          )}
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit, (errors) => {
            console.log("Form validation errors:", errors);
          })} className='space-y-6'>
            <FormField
              name="content"
              control={form.control}
              render={({ field }) => (
              <FormItem>
                <FormLabel>What do you want to say?</FormLabel>
              <FormControl>
                <Input placeholder="Write here..." {...field}/>
              </FormControl>
              <FormMessage />
               </FormItem>
              )}
            />
            
          <Button type= "submit" disabled={isLoading} >
            {
              isLoading?(
                <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin">Please wait....</Loader2>
                </>
              ):('Send')
            }
          </Button>
          </form>
        </Form>
        
      </div>
    )
}

export default  PublicProfilePage 
