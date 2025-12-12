import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const LoginPage: React.FC = () => {
    const { login, register } = useAuth();
    const navigate = useNavigate();
    const [mode, setMode] = useState<"login" | "register">("login");

    const [emailOrUsername, setEmailOrUsername] = useState("");
    const [regEmail, setRegEmail] = useState("");
    const [regUsername, setRegUsername] = useState("");
    const [password, setPassword] = useState("");
    const [regPassword, setRegPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!emailOrUsername || !password) {
            setError("All fields are required.");
            return;
        }
        try {
            setLoading(true);
            await login(emailOrUsername, password);
            navigate("/");
        } catch (err: any) {
            setError(err.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!regEmail || !regUsername || !regPassword) {
            setError("All fields are required.");
            return;
        }
        try {
            setLoading(true);
            await register(regEmail, regUsername, regPassword);
            navigate("/");
        } catch (err: any) {
            setError(err.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="w-full bg-white max-w-md p-8 rounded-xl shadow-lg">
                <h1 className="text-2xl font-bold mb-4 text-center">
                    {mode === "login" ? "Login" : "Create an Account"}
                </h1>

                {error && (
                    <div className="mb-4 text-lg text-red-500 p-2 rounded">{error}</div>
                )}

                {mode === "login" ? (
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="text-md mb-2">Email or Username</label>
                            <input type="text" className="w-full px-3 py-2 rounded border" value={emailOrUsername}
                                onChange={(e) => setEmailOrUsername(e.target.value)} />
                        </div>

                        <div>
                            <label className="text-md mb-2">Password</label>
                            <input type="password" className="w-full px-3 py-2 rounded border" value={password}
                                onChange={(e) => setPassword(e.target.value)} />
                        </div>
                        <div className="flex justify-between items-center text-md">
                            <button type="button" className="text-blue-400 hover:underline">
                                Forgot Password?
                            </button>
                        </div>
                        <button type="submit" disabled={loading}
                            className="w-full py-2 mt-2 rounded bg-blue-600 hover:bg-blue-700 disabled:opacity-50 cursor-pointer">
                            {loading ? "Logging in..." : "Login"}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleRegister} className="space-y-4">
                        <div>
                            <label className=" text-md mb-2">Email</label>
                            <input type="email" className="w-full px-3 py-2 rounded border"
                                value={regEmail} onChange={(e) => setRegEmail(e.target.value)} />
                        </div>
                        <div>
                            <label className=" text-md mb-2">Username</label>
                            <input type="text" className="w-full px-3 py-2 rounded border" value={regUsername}
                                onChange={(e) => setRegUsername(e.target.value)} />
                        </div>
                        <div>
                            <label className=" text-md mb-2">Password</label>
                            <input type="password" className="w-full px-3 py-2 rounded border"
                                value={regPassword} onChange={(e) => setRegPassword(e.target.value)} />
                        </div>
                        <button type="submit" disabled={loading}
                            className="w-full py-2 mt-2 rounded bg-green-600 hover:bg-green-700 disabled:opacity-50 cursor-pointer">
                            {loading ? "Creating account..." : "Sign Up"}
                        </button>
                    </form>
                )}

                <div className="mt-4 text-center text-md">
                    {mode === "login" ? (
                        <>
                            <div>
                                Don't have an account?{" "}
                                <button className="text-blue-400 hover:underline cursor-pointer" onClick={() => setMode("register")}>
                                    Sign up
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <div>
                                Already have an account?{" "}
                                <button className="text-blue-400 hover:underline cursor-pointer" onClick={() => setMode("login")}>
                                    Login
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
