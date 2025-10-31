"use client";

import { useState, useEffect } from "react";
import Navbar from "../navbar/page";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";

export default function ManageUsers() {
  const [username, setUsername] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [showModal, setShowModal] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const storedAdmin = localStorage.getItem("adminUsername");
    if (!storedAdmin) {
      alert("You must be logged in as admin!");
      router.push("/login");
    } else {
      setUsername(storedAdmin);
    }
  }, [router]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const selectedFile = e.target.files[0];
    setFile(selectedFile);

    try {
      // قراءة الملف وتحويله إلى JSON
      const dataBuffer = await selectedFile.arrayBuffer();
      const workbook = XLSX.read(dataBuffer, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

      console.log("Excel data:", jsonData);

      // إرسال البيانات إلى السيرفر
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: jsonData, fileName: selectedFile.name }),
      });

      console.log("Status:", res.status);
      const text = await res.text();
      console.log("Raw response:", text);

      let responseJson;
      try {
        responseJson = JSON.parse(text);
      } catch {
        responseJson = { error: text };
      }

      if (res.ok) {
        alert("✅ Data uploaded successfully!");
        setShowModal(false);
      } else {
        console.error("Upload failed:", responseJson);
        alert("❌ Error uploading data: " + (responseJson.error || "Server error"));
      }
    } catch (err) {
      console.error("Error:", err);
      alert("⚠️ Error reading or uploading file");
    }
  };

  return (
    <>
      <Navbar />
      <div className="bg-gradient-to-b from-gray-200 to-gray-400 flex items-center justify-center min-h-screen">
        <div className="mx-auto max-w-2xl py-32 text-center">
          <button
            type="button"
            className="-translate-y-56 -translate-x-7 text-gray-300 font-semibold py-2 px-5 rounded-xl shadow-lg transition"
            onClick={() => router.push("/admin/userlist")}
          >
            See Users
          </button>
          <button
            type="button"
            className="-translate-y-56 -translate-x-5 text-gray-300 font-semibold py-2 px-5 rounded-xl shadow-lg transition"
            onClick={() => router.push("/admin/adduser")}
          >
            Add User
          </button>

          <h1 className="text-5xl font-semibold tracking-tight text-gray-900 sm:text-7xl">
            {username ? `Welcome, ${username}` : "Welcome to Rec-Office Portal"}
          </h1>
          <p className="mt-8 text-lg font-medium text-gray-700 sm:text-xl/8">
            Manage your employees, projects, and company operations easily.
          </p>

          <div className="mt-10 flex gap-x-6 justify-center">
            <button
              onClick={() => setShowModal(true)}
              className="rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-indigo-500"
            >
              Add New Table
            </button>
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
      {showModal && (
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
      )}
    </>
  );
}
