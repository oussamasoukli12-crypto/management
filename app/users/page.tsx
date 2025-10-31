// app/users/page.tsx
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../navbar/page";
import * as XLSX from "xlsx";

export default function User() {
  const [username, setUsername] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [showModal, setShowModal] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("userUsername");
    const storedAdmin = localStorage.getItem("adminUsername");

    if (storedAdmin) {
      alert("Admins cannot access the user page!");
      router.push("/admin");
    } else if (!storedUser) {
      alert("You must log in!");
      router.push("/login");
    } else {
      setUsername(storedUser);
    }
  }, [router]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const selectedFile = e.target.files[0];
    setFile(selectedFile);

    try {
      // قراءة محتوى الملف Excel
      const dataBuffer = await selectedFile.arrayBuffer();
      const workbook = XLSX.read(dataBuffer, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

      // رفع البيانات مباشرة إلى الـ backend
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: jsonData, fileName: selectedFile.name }),
      });

      if (res.ok) {
        alert("Data uploaded successfully!");
        setShowModal(false);
      } else {
        const error = await res.json();
        console.error("Upload failed:", error);
        alert("Error uploading data: " + (error.error || "Server error"));
      }
    } catch (err) {
      console.error(err);
      alert("Error reading or uploading file");
    }
  };

  return (
    <>
      <Navbar />
      <div className="bg-gradient-to-b from-gray-200 to-gray-400 flex items-center justify-center min-h-screen">
        <div className="mx-auto max-w-2xl py-32 text-center">
          <h1 className="text-5xl font-semibold tracking-tight text-gray-900 sm:text-7xl">
            {username ? `Welcome,  ${username}` :"Welcome to Rec-Office Portal"}
          </h1>
          <p className="mt-8 text-lg font-medium text-gray-700 sm:text-xl/8">
            Manage your employees, projects, and company operations easily.
          </p>

          <div className="mt-10 flex gap-x-6 justify-center">
            {/* <button
              onClick={() => setShowModal(true)}
              className="rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-indigo-500"
            >
              Add New Table
            </button>*/}
            <button 
              onClick={() => router.push("/upload")}
              className="rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-indigo-500"
            >
              See Last Table
            </button>
          </div>
          {file && (
            <p className="mt-4 text-gray-700">
              Selected file: <span className="font-medium">{file.name}</span>
            </p>
          )}
        </div>
      </div>

      {/* Modal */}
      {/* {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4">
            <div className="text-4xl font-bold cursor-pointer">+</div>
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileChange}
              className="border rounded p-2"
            />
            <button
              onClick={() => setShowModal(false)}
              className="mt-2 text-sm text-gray-500 hover:text-gray-700"
            >
              Cancel
            </button>
          </div>
        </div> 
      )}*/}
    </>
  );
}
