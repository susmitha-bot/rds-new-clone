import { useState } from 'react'
import Logo from "@/assets/images/RDSLogo.png"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Mail, Lock, Eye, EyeOff } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { useNavigate } from 'react-router-dom'

const Login = () => {
    const navigate = useNavigate()
    const [showPassword, setShowPassword] = useState(false)

    const [data, setdata] = useState({
        email: "",
        password: ""
    })


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Handle login logic here
        console.log('Email:', data.email);
        console.log('Password:', data.password);

        if (data.email == "admin@rdsind.co") {
            navigate('/')
            localStorage.setItem("userRole", "admin");
            localStorage.setItem("userEmail", data.email);
            localStorage.setItem("isLoggedIn", "true");
        }
        else if (data.email == "employee@rdsind.co") {
            navigate('/staff/dashboard')
            localStorage.setItem("userRole", "employee");
            localStorage.setItem("userEmail", data.email);
            localStorage.setItem("isLoggedIn", "true");
        }
        else {
            alert("Invalid Credentials");
        }

    }


    return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] p-4 font-sans">


            <div className=' p-1.5 bg-gray-200 max-w-sm  min-w-[320px] w-full rounded-[2rem]'>

                <Card className="w-full rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden bg-white">

                    {/* White Header Section */}
                    <CardHeader className="pt-10 pb-2 text-center space-y-6 bg-white">
                        <div className="flex justify-center">
                            <div className="relative">
                                {/* Subtle glow behind logo */}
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
                                Sign in to continue
                            </h1>
                            <p className="text-sm text-gray-500">
                                Please sign in to start RDS Adventure
                            </p>
                        </div>
                    </CardHeader>

                    {/* White Form Section */}
                    <CardContent className="space-y-4 px-6 bg-white">
                        <form className="space-y-4" onSubmit={handleSubmit}>


                            <InputGroup className=" w-full  h-12 rounded-md   text-gray-900 placeholder:text-gray-400 focus-visible:ring-1 focus-visible:ring-gray-300 font-medium">
                                <InputGroupInput placeholder="Email" value={data.email} onChange={(e) => setdata({ ...data, email: e.target.value })} />
                                <InputGroupAddon>
                                    <Mail />
                                </InputGroupAddon>
                            </InputGroup>

                            <InputGroup className=" w-full  h-12 rounded-md   text-gray-900 placeholder:text-gray-400 focus-visible:ring-1 focus-visible:ring-gray-300 font-medium">
                                <InputGroupInput placeholder="Enter Password" type={showPassword ? "text" : "password"} value={data.password} onChange={(e) => setdata({ ...data, password: e.target.value })} />
                                <InputGroupAddon>
                                    <Lock />
                                </InputGroupAddon>
                                <InputGroupAddon align="inline-end">
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className=" text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                                    >
                                        {showPassword ? (
                                            <Eye className="h-5 w-5" />
                                        ) : (
                                            <EyeOff className="h-5 w-5" />
                                        )}
                                    </button>
                                </InputGroupAddon>
                            </InputGroup>

                            {/* Password */}
                            {/* <div className="relative group">
              <Lock className="absolute left-4 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-gray-600 transition-colors" />
              <Input 
                type={showPassword ? "text" : "password"} 
                placeholder="Password" 
                className="pl-11 pr-11 h-12 rounded-xl bg-gray-50 border-0 text-gray-900 placeholder:text-gray-400 focus-visible:ring-1 focus-visible:ring-gray-300 font-medium"
              />
              
            </div> */}

                            <Button
                                type="submit"
                                size="sm"
                                className="w-full h-12 rounded-md bg-black text-white hover:bg-gray-800 shadow-lg text-base font-medium mt-2 transition-all active:scale-[0.98] cursor-pointer"
                            >
                                Sign In
                            </Button>

                            <div className="text-center">
                                <button
                                    type="button"
                                    onClick={() => navigate('/forgot-password')}
                                    className="text-xs py-0 my-0 font-semibold text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
                                >
                                    Forgot Password?
                                </button>
                            </div>
                        </form>
                    </CardContent>

                    {/* Ash/Gray Footer Section 
           - bg-gray-100: Sets the 'ash' color
           - py-6: Adds vertical padding (height)
           - m-0: Removes default margins to flush it against the bottom
        */}

                </Card>
                <div className='py-2 text-center'>

                    <p className="text-sm text-gray-500">
                        Don't have an account?{' '}
                        <a href="#" className="font-semibold text-gray-900 hover:underline cursor-pointer">
                            Contact Admin
                        </a>
                    </p>
                </div>
            </div>
        </div>
    )
}

export default Login
