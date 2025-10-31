"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { useForm } from "react-hook-form";
import Navbar from "@/app/navbar/page";
type User = {
  id: number;
  username: string;
  role: string;
  company?: string;
  createdAt?: string;
};

type FormData = {
  username: string;
  password: string;
  role: string;
  company: string;
};

export default function AddUser({ onUserAdded }: { onUserAdded?: () => void }) {
  const { register, handleSubmit, reset } = useForm<FormData>();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch all users
  const fetchUsers = async () => {
    const res = await axios.get("/api/users");
    setUsers(res.data.users);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Add user
  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await axios.post("/api/users", data);
      if (res.data.ok) {
        const newUser = res.data.user; // get the newly created user
        setUsers((prev) => [newUser, ...prev]); // add it to the list
        setSuccess("✅ User created successfully!");
        reset();
        onUserAdded?.(); // Trigger refresh in parent component
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Error creating user");
    } finally {
      setLoading(false);
      // Hide success message after 3 seconds
      setTimeout(() => setSuccess(""), 3000);
    }
  };

  return (

   <><Navbar />
    <div className="bg-gradient-to-b from-gray-200 to-gray-400 h-[502px] p-13">
      
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Manage Users</h1>

      {/* Add User Form */}
      <div className="bg-white shadow-lg rounded-xl p-6 mb-8">
        <h2 className="text-xl text-gray-700 font-semibold mb-4">Add New User</h2>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <div>
            <label className="block text-gray-600 mb-1">Username</label>
            <input
              {...register("username", { required: true })}
              type="text"
              className="w-full border text-gray-600 rounded-lg p-2"
              placeholder="username"
            />
          </div>

          <div>
            <label className="block text-gray-600 mb-1">Password</label>
            <input
              {...register("password", { required: true })}
              type="password"
              className="w-full border text-gray-600 rounded-lg p-2"
              placeholder="password"
            />
          </div>

          <div>
            <label className="block text-gray-600 mb-1">Role</label>
            <select
              {...register("role")}
              className="w-full border text-gray-600 rounded-lg p-2"
            >
              <option value="EMPLOYEE">Employee</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

          <div>
            <label className="block text-gray-700 mb-1">Company</label>
            <select
              {...register("company", { required: "Please select a company" })}
              className="w-full border text-gray-600 border-gray-400 rounded-lg p-2"
            >
              <option value="">Select Company</option>
              <option value="AMANA">AMANA</option>
              <option value="TAWFIK">TAWFIK</option>
              <option value="GREEN LINE">GREEN LINE</option>
            </select>
          </div>

          <div className="md:col-span-3 flex justify-end mt-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              {loading ? "Adding..." : "Add User"}
            </button>
          </div>
        </form>

        {error && <p className="text-red-600 mt-3">{error}</p>}
        {success && <p className="text-green-600 mt-3">{success}</p>}
      </div>

      {/* Users Table
      <div className="bg-white shadow-sm rounded-xl p-6 overflow-auto max-h-[400px]">
        <h2 className="text-xl text-gray-600 font-semibold mb-4">All Users</h2>
        <table className="w-full text-gray-600 border-collapse border text-left">
          <thead>
            <tr className="bg-gray-100 border-b">
              <th className="p-2 border">ID</th>
              <th className="p-2 border">Username</th>
              <th className="p-2 border">Role</th>
              <th className="p-2 border">Company</th>
              <th className="p-2 border">Created At</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b hover:bg-gray-50">
                <td className="p-2 border">{u.id}</td>
                <td className="p-2 border">{u.username}</td>
                <td className="p-2 border">{u.role}</td>
                <td className="p-2 border">{u.company || "-"}</td>
                <td className="p-2 border">
                  {u.createdAt
                    ? new Date(u.createdAt).toLocaleDateString()
                    : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div> */}
    </div></>
  );
}
