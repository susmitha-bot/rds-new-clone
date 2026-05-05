"use client"

import { useState } from 'react'
import Logo from "@/assets/images/RDSLogo.png"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Mail, ArrowLeft, CheckCircle2, Loader2 } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { forgotPassword } from '@/store/slices/authSlice'
import { toast } from 'sonner'

const ForgotPassword = () => {
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const { loading } = useAppSelector((state) => state.auth)
    const [email, setEmail] = useState("")
    const [isSent, setIsSent] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        const result = await dispatch(forgotPassword(email))
        if (forgotPassword.fulfilled.match(result)) {
            setIsSent(true)
        } else {
            toast.error(result.payload as string)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] p-4 font-sans">
            <div className='p-1.5 bg-gray-200 max-w-sm min-w-[320px] w-full rounded-[2rem]'>
                <Card className="w-full gap-0! rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden bg-white">
                    <CardHeader className="pt-10 pb-2 text-center space-y-6 bg-white shrink-0">
                        <div className="flex justify-center">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gray-100 rounded-full blur-xl opacity-50"></div>
                                <img src={Logo} alt="Company Logo" className="relative h-12 w-auto object-contain" />
                            </div>
                        </div>
                        <div className="">
                            <h1 className="text-xl font-bold tracking-tight text-gray-900">
                                {isSent ? "Email Sent" : "Forgot Password"}
                            </h1>
                            <p className="text-sm text-gray-500">
                                {isSent
                                    ? "Please check your inbox for the reset link"
                                    : "Enter your email to receive a reset link"}
                            </p>
                        </div>
                    </CardHeader>

                    <CardContent className="space-y-4 px-6 bg-white min-h-[160px] flex flex-col justify-center">
                        {isSent ? (
                            <div className="flex flex-col items-center justify-center space-y-4 py-4 animate-in fade-in zoom-in duration-300">
                                <div className="h-16 w-16 bg-emerald-50 rounded-full flex items-center justify-center">
                                    <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                                </div>
                                <p className="text-sm font-medium text-gray-900 text-center">
                                    Reset link sent to <span className="text-primary">{email}</span>
                                </p>
                                <Button
                                    variant="ghost"
                                    onClick={() => { setIsSent(false); setEmail("") }}
                                    className="text-gray-500 hover:text-gray-900 text-xs mt-2 font-semibold cursor-pointer"
                                >
                                    Try another email
                                </Button>
                            </div>
                        ) : (
                            <form className="space-y-4" onSubmit={handleSubmit}>
                                <InputGroup className="w-full h-12 rounded-md text-gray-900 placeholder:text-gray-400 focus-visible:ring-1 focus-visible:ring-gray-300 font-medium">
                                    <InputGroupInput
                                        type="email"
                                        placeholder="Enter Email Address"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        autoFocus
                                    />
                                    <InputGroupAddon><Mail className="h-5 w-5" /></InputGroupAddon>
                                </InputGroup>

                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={loading}
                                    className="w-full h-12 rounded-md bg-black text-white hover:bg-gray-800 shadow-lg text-base font-medium mt-2 transition-all active:scale-[0.98] cursor-pointer"
                                >
                                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Send Reset Link'}
                                </Button>
                            </form>
                        )}
                    </CardContent>
                </Card>
                <div className='pt-2 text-center'>
                    <button
                        onClick={() => navigate('/login')}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Sign In
                    </button>
                </div>
            </div>
        </div>
    )
}

export default ForgotPassword
