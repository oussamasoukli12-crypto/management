"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import axios, { AxiosError } from "axios";
import { useForm } from "react-hook-form";
import { FaEye, FaEyeSlash, FaUser } from "react-icons/fa";

type LoginForm = { username: string; password: string };

export default function LoginPage() {
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [showPass, setShowPass] = useState(false);

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    setError("");

    // ✅ Clear previous login
    localStorage.removeItem("token");
    localStorage.removeItem("adminUsername");
    localStorage.removeItem("userUsername");

    try {
      const res = await axios.post("/api/login", data);

      if (res.data.ok) {
        localStorage.setItem("token", res.data.token);

        if (res.data.user.role === "ADMIN") {
          localStorage.setItem("adminUsername", res.data.user.username);
          router.push("/admin");
        } else {
          localStorage.setItem("userUsername", res.data.user.username);
          router.push("/users");
        }

        alert(`Welcome ${res.data.user.username}! You logged in successfully.`);
      }
    } catch (err: any) {
      if (err instanceof AxiosError) {
        setError(err.response?.data?.error || "Login failed");
      } else {
        setError("Something went wrong");
      }
      alert("Login failed! Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-300 to-blue-900">
      <div className="bg-gray-200 p-8 rounded-2xl w-full max-w-md shadow-lg">
        <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">Sign In</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-gray-700 mb-1">Username</label>
            <div className="relative">
              <input
                type="text"
                {...register("username", { required: "Username is required" })}
                disabled={loading}
                className="w-full border text-gray-700 border-gray-500 rounded-lg px-4 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 disabled:bg-gray-100"
              />
              <FaUser className="absolute right-3 top-3 text-gray-600" />
            </div>
            {errors.username && <p className="text-red-500 text-sm">{errors.username.message}</p>}
          </div>

          <div className="relative">
            <label className="block text-gray-700 mb-1">Password</label>
            <input
              type={showPass ? "text" : "password"}
              {...register("password", { required: "Password is required" })}
              disabled={loading}
              className="w-full border text-gray-600 border-gray-500 rounded-lg px-4 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 disabled:bg-gray-100"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute top-9 right-3 text-gray-600 hover:text-gray-700 transition"
            >
              {showPass ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
            </button>
            {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
          </div>

          {error && <p className="text-red-600 text-center text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
