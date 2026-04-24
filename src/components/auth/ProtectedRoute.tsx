import { Navigate } from "react-router-dom"

interface ProtectedRouteProps {
    children: React.ReactNode
    accessBY: "authed" | "non-authed"
}

const ProtectedRoute = ({ children, accessBY }: ProtectedRouteProps) => {
    const token = localStorage.getItem("token")

    if (accessBY === "authed") {
        return token ? <>{children}</> : <Navigate to="/login" replace />
    }

    if (accessBY === "non-authed") {
        return token ? <Navigate to="/" replace /> : <>{children}</>
    }

    return <>{children}</>
}

export default ProtectedRoute
