'use client'
import {zodResolver} from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import * as z from 'zod'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import {useDebounceCallback} from 'usehooks-ts'
import { toast } from "sonner"
import { useRouter } from 'next/navigation'
import { signUpSchema } from '@/schemas/signupSchema'
import axios from 'axios'
import { AxiosError } from 'axios'
import { ApiResponse } from '@/types/ApiResponse'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage , FormDescription} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Loader2, AlertTriangle } from 'lucide-react'

  const page = () => {
    const [username, setUsername] = useState('')
    const [usernameMessage, setUsernameMessage] = useState('')
    const [isCheckingUsername, setIsCheckingUsername] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    
    const debounced = useDebounceCallback(setUsername, 300)
    const router = useRouter()

    //zod implementation
    const form = useForm<z.infer<typeof signUpSchema>>({
      resolver: zodResolver(signUpSchema),
      defaultValues:{
        username: '',
        email: '',
        password: '',
      }
    })

    useEffect(() => {
      const checkUsernameUnique = async () => {
        if (!username || username.length < 3 || !/^[a-zA-Z0-9_]+$/.test(username)) {
            setUsernameMessage('');
            setIsCheckingUsername(false);
            return;
        }

      try {
        const response = await axios.get(`/api/check-username-unique?username=${username}`)
        console.log(response);
        
        setUsernameMessage(response.data.message)
        
      } catch (error) {
        const axiosError = error as AxiosError<ApiResponse>
        setUsernameMessage(axiosError.response?.data.message || 'Error checking Username.')
      } finally {
        setIsCheckingUsername(false)
      }
    }
    checkUsernameUnique()
  },[username])

  
  const onSubmit = async (data:z.infer<typeof signUpSchema>) => {
    console.log("entering on submit");
    console.log("Form data:", data);
    
    setIsSubmitting(true)
    try {
      console.log(data);
      
      const response = await axios.post<ApiResponse>('/api/sign-up', data)
      toast.success(response.data.message)
      router.replace(`/verify/${data.username}?email=${data.email}`)
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>
      toast.error(axiosError.response?.data.message || 'Error creating account.')
    } finally {
      setIsSubmitting(false)
    }


  }



  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <h1 className='text-4xl font-extrabold tracking-tight lg:text-5xl mb-6'>
            Join Mystry Message
          </h1>
          <p className='mb-4'>Sign up to start your anonymous adventure</p>
        </div>

        {/* Warning Message */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-start">
            <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 mr-3 flex-shrink-0" />
            <div className="text-sm">
              <p className="font-medium text-amber-800 mb-1">Important Notice</p>
              <p className="text-amber-700">
                Please verify your account as soon as possible. Your verification code expires in 1 hour, and unverified usernames may be released if someone else tries to use them.
              </p>
            </div>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit, (errors) => {
            console.log("Form validation errors:", errors);
          })} className='space-y-6'>
            <FormField
              name="username"
              control={form.control}
              render={({ field }) => (
              <FormItem>
                <FormLabel>Username</FormLabel>
              <FormControl>
                <Input placeholder="Username" {...field}
                onChange={(e) => {
                  field.onChange(e) 
                  debounced(e.target.value)}} 
                disabled={isSubmitting} />
              </FormControl>
                {isCheckingUsername && <Loader2 className='animate-spin'/>}
                <p className={`text-sm ${usernameMessage === "Username is available." ? 'text-green-500' : 'text-red-500'}`}>{usernameMessage}</p>
              {/* <FormDescription>This is your public display name.</FormDescription> */}
              <FormMessage />
               </FormItem>
              )}
            />
            <FormField
              name="email"
              control={form.control}
              render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="Email" {...field}
                disabled={isSubmitting} />
              </FormControl>
              {/* <FormDescription>This is your public display name.</FormDescription> */}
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
                <Input type='password' placeholder="Password" {...field}
                disabled={isSubmitting} />
              </FormControl>
              {/* <FormDescription>This is your public display name.</FormDescription> */}
              <FormMessage />
               </FormItem>
            )}
          />
          <Button type= "submit" disabled={isSubmitting} className="w-full">
            {
              isSubmitting?(
                <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Account...
                </>
              ):('Sign up')
            }
          </Button>
          </form>
        </Form>
        <p>
          Already a member?{' '}
          <Link href="/sign-in" className='text-blue-600 hover:text-blue-800'>Sign In </Link>
        </p>
      </div>
    </div>
  )
}

export default page