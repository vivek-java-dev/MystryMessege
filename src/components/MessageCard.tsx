'use client'
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "./ui/button"
import { X } from "lucide-react"
import {Message} from "@/models/User"
import axios from "axios"
import { ApiResponse } from "@/types/ApiResponse"
import { toast } from "sonner"


type MessageCardProps = {
    message: Message,
    onMessageDelete: (messageId: string) => void
}

const MessageCard = ({message,onMessageDelete}:MessageCardProps) => {
    const handleDeleteConfirm = async () => {
        try {
            await axios.delete<ApiResponse>(`/api/delete-message/${message._id}`)
            toast.success("Message deleted successfully")
            onMessageDelete(message._id)
        } catch (error: unknown) {
            toast.error("Failed to delete message")
        }
    }
    return (
        <Card className="relative transition-shadow hover:shadow-md">
          <CardContent>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  size="icon"
                  aria-label="Delete message"
                  className="absolute right-3 top-3"
                >
                  <X size={16} />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this message?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. The message will be permanently removed.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeleteConfirm}>Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <p className="whitespace-pre-wrap break-words leading-7 text-sm sm:text-base">
              {message.content}
            </p>
          </CardContent>
          <CardFooter className="justify-end text-xs text-muted-foreground">
            {new Date(message.createdAt).toLocaleString()}
          </CardFooter>
        </Card>
    )
}
export default MessageCard