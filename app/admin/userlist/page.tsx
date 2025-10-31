
"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Navbar from "@/app/navbar/page";

type User = {
  id: number;
  username: string;
  role: string;
  company?: string;
  createdAt?: string;
};

export default function UsersTable({ refresh }: { refresh: boolean }) {
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState("");
  const router = useRouter();

  // ====== Fetch Users ======
  const fetchUsers = async () => {
    try {
      const res = await axios.get("/api/users/");
      setUsers(res.data.users);
      setError("");
    } catch (err: any) {
      console.error("Failed to fetch users:", err);
      setError("Failed to fetch users");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [refresh]);

  // ====== Delete User ======
  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      const res = await fetch(`/api/users/${id}`, { 
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to delete user");
      }

      // Remove deleted user from state
      setUsers((prev) => prev.filter((user) => user.id !== id));
      setError("");
    } catch (err: any) {
      console.error("Failed to delete user:", err);
      setError(err.message || "Failed to delete user");
    }
  };

  // ====== Update User ======
  const handleUpdate = async (id: number) => {
    const user = users.find((u) => u.id === id);
    if (!user) return;

    const newRole = prompt("Enter new user's role:", user.role)?.toUpperCase();
    const newCompany = prompt("Enter new user's company:", user.company || "")?.toUpperCase();

    // إذا المستخدم لم يُدخل أي قيمة جديدة
    if (!newRole && !newCompany) {
      alert("You must enter at least one field to update.");
      return;
    }

    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole, company: newCompany }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to update user");
      }

      
      setUsers((prev) =>
  prev.map((u) =>
    u.id === id
      ? {
          ...u,
          role: newRole ?? u.role, 
          company: newCompany ?? u.company, 
        }
      : u
  )
);


      setError("");
      alert("User updated successfully!");
    } catch (err: any) {
      console.error("Failed to update user:", err);
      setError(err.message || "Failed to update user");
    }
  };

  return (
    <>
    <Navbar />
    <div className="bg-gradient-to-b from-gray-200 to-gray-400 min-h-screen p-6">
      <div className="bg-white shadow-lg rounded-xl p-6 w-full max-w-[1200px] mx-auto overflow-auto">
        <h2 className="text-2xl text-gray-700 font-semibold mb-6">All Users</h2>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <table className="min-w-full text-gray-600 border border-gray-300 rounded-md overflow-hidden shadow-sm">
          <thead>
            <tr className="bg-gray-200 border-b">
              <th className="p-3 border">ID</th>
              <th className="p-3 border">Username</th>
              <th className="p-3 border">Role</th>
              <th className="p-3 border">Company</th>
              <th className="p-3 border">Created At</th>
              <th className="p-3 border text-center">Actions</th>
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
                <td className="p-2 border text-center space-x-2">
                  <button
                    onClick={() => handleUpdate(u.id)}
                    className="bg-blue-500 hover:bg-blue-700 text-white font-semibold  py-1 px-5 rounded-md shadow transition"
                  >
                    Update
                  </button>
                  <button
                    onClick={() => handleDelete(u.id)}
                    className="bg-red-600 hover:bg-red-700 text-white font-semibold ml-1 py-1 px-5 rounded-md shadow transition"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="text-right mt-6">
          <button
            type="button"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-5 rounded-xl shadow-lg transition"
            onClick={() => router.push("/admin")}
          >
            Return to Manager Page
          </button>
        </div>
      </div>
    </div></>
  );
}
