import { useEffect } from 'react'
import Logo from "@/assets/images/RDSLogo.png"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { useNavigate } from 'react-router-dom'
import { Loader2 } from "lucide-react"

const VerifyEmail = () => {
    const navigate = useNavigate()

    useEffect(() => {
        const timer = setTimeout(() => {
            navigate('/change-password')
        }, 3000)
        return () => clearTimeout(timer)
    }, [navigate])

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] p-4 font-sans">
            <div className='p-1.5 bg-gray-200 max-w-sm min-w-[320px] w-full rounded-[2rem]'>
                <Card className="w-full rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden bg-white">
                    <CardHeader className="pt-10 pb-2 text-center space-y-6 bg-white shrink-0">
                        <div className="flex justify-center">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gray-100 rounded-full blur-xl opacity-50"></div>
                                <img
                                    src={Logo}
                                    alt="Company Logo"
                                    className="relative h-12 w-auto object-contain"
                                />
                            </div>
                        </div>

                        <div className="">
                            <h1 className="text-xl font-bold tracking-tight text-gray-900">
                                Verifying Email
                            </h1>
                            <p className="text-sm text-gray-500">
                                Please wait while we verify your identity
                            </p>
                        </div>
                    </CardHeader>

                    <CardContent className="px-6 pb-12 pt-6 bg-white flex flex-col items-center justify-center">
                        <div className="relative flex items-center justify-center">
                            <div className="absolute h-16 w-16 rounded-full border-4 border-zinc-100"></div>
                            <Loader2 className="h-10 w-10 text-black animate-spin relative" />
                        </div>
                        <p className="mt-8 text-xs font-semibold text-zinc-400 uppercase tracking-[0.2em] animate-pulse">
                            Secure Verification...
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

export default VerifyEmail
