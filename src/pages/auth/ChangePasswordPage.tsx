import { useState } from 'react'
import Logo from "@/assets/images/RDSLogo.png"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Lock, Eye, EyeOff, CheckCircle2, ArrowLeft } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { useNavigate } from 'react-router-dom'

const ChangePassword = () => {
    const navigate = useNavigate()
    const [showPassword, setShowPassword] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)
    const [data, setData] = useState({
        newPassword: "",
        confirmPassword: ""
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (data.newPassword !== data.confirmPassword) {
            alert("Passwords do not match!");
            return;
        }
        // Handle password change logic here
        console.log('Password Changed');
        setIsSuccess(true);
    }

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
                                {isSuccess ? "Password Changed" : "Change Password"}
                            </h1>
                            <p className="text-sm text-gray-500">
                                {isSuccess
                                    ? "Your password has been updated successfully"
                                    : "Create a new strong password for your account"}
                            </p>
                        </div>
                    </CardHeader>

                    <CardContent className="space-y-4 px-6 pb-6 bg-white min-h-[200px] flex flex-col justify-center">
                        {isSuccess ? (
                            <div className="flex flex-col items-center justify-center space-y-4 py-4 animate-in fade-in zoom-in duration-300">
                                <div className="h-16 w-16 bg-emerald-50 rounded-full flex items-center justify-center">
                                    <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                                </div>
                                <Button
                                    onClick={() => navigate('/login')}
                                    className="w-full h-12 rounded-md bg-black text-white hover:bg-gray-800 shadow-lg text-base font-medium mt-4 cursor-pointer"
                                >
                                    Login Now
                                </Button>
                            </div>
                        ) : (
                            <form className="space-y-4" onSubmit={handleSubmit}>
                                <InputGroup className="w-full h-12 rounded-md text-gray-900 placeholder:text-gray-400 focus-visible:ring-1 focus-visible:ring-gray-300 font-medium">
                                    <InputGroupInput
                                        type={showPassword ? "text" : "password"}
                                        placeholder="New Password"
                                        value={data.newPassword}
                                        onChange={(e) => setData({ ...data, newPassword: e.target.value })}
                                        required
                                    />
                                    <InputGroupAddon>
                                        <Lock className="h-5 w-5" />
                                    </InputGroupAddon>
                                </InputGroup>

                                <InputGroup className="w-full h-12 rounded-md text-gray-900 placeholder:text-gray-400 focus-visible:ring-1 focus-visible:ring-gray-300 font-medium">
                                    <InputGroupInput
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Confirm Password"
                                        value={data.confirmPassword}
                                        onChange={(e) => setData({ ...data, confirmPassword: e.target.value })}
                                        required
                                    />
                                    <InputGroupAddon>
                                        <Lock className="h-5 w-5" />
                                    </InputGroupAddon>
                                    <InputGroupAddon align="inline-end">
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                                        >
                                            {showPassword ? (
                                                <Eye className="h-5 w-5" />
                                            ) : (
                                                <EyeOff className="h-5 w-5" />
                                            )}
                                        </button>
                                    </InputGroupAddon>
                                </InputGroup>

                                <Button
                                    type="submit"
                                    size="sm"
                                    className="w-full h-12 rounded-md bg-black text-white hover:bg-gray-800 shadow-lg text-base font-medium mt-2 transition-all active:scale-[0.98] cursor-pointer"
                                >
                                    Confirm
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

export default ChangePassword
