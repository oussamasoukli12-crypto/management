"use client";

import { useEffect, useState } from "react";
import Navbar from "../navbar/page";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

export default function UploadPage() {
  const [data, setData] = useState<any[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<{ row: number; col: string } | null>(null);
  const [editValue, setEditValue] = useState("");

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [newColumn, setNewColumn] = useState("");
  const [insertBefore, setInsertBefore] = useState<string>("");

  // Search
  const [searchValue, setSearchValue] = useState("");

  // جلب البيانات
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/upload");
        const result = await res.json();
        if (result.ok && result.data.length > 0) {
          setData(result.data);
          setColumns(Object.keys(result.data[0]));
        }
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // حفظ تعديل خلية
  const saveEdit = async (rowIndex: number, col: string, value?: string) => {
    const newValue = value ?? editValue;
    try {
      const res = await fetch("/api/upload", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "updateCell",
          rowIndex,
          column: col,
          value: newValue,
        }),
      });
      const result = await res.json();
      if (res.ok && result.ok) {
        const updated = [...data];
        updated[rowIndex][col] = newValue;
        setData(updated);
      } else {
        alert(result.error || "Failed to update cell!");
      }
    } catch (err) {
      console.error(err);
      alert("Error updating cell!");
    } finally {
      setEditing(null);
    }
  };

  // إضافة عمود جديد
  const addColumn = async () => {
    if (!newColumn.trim()) return alert("Enter column name!");
    try {
      const res = await fetch("/api/upload", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "addColumn",
          columnName: newColumn.trim(),
          position: insertBefore ? "before" : undefined,
          referenceColumn: insertBefore || undefined,
        }),
      });
      const result = await res.json();
      if (res.ok && result.ok) {
        setColumns(Object.keys(result.data[0]));
        setData(result.data);
        setShowModal(false);
        setNewColumn("");
        setInsertBefore("");
      } else {
        alert(result.error || "Failed to add column!");
      }
    } catch (err) {
      console.error(err);
      alert("Error adding column!");
    }
  };

  // حذف عمود
  const deleteColumn = async (colName: string) => {
    if (!confirm(`Are you sure you want to delete "${colName}"?`)) return;
    try {
      const res = await fetch("/api/upload", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "deleteColumn",
          columnName: colName,
        }),
      });
      const result = await res.json();
      if (res.ok && result.ok) {
        setColumns(Object.keys(result.data[0]));
        setData(result.data);
      } else {
        alert(result.error || "Failed to delete column!");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting column!");
    }
  };

  // فلترة البيانات
  const filteredData = data.filter((row) =>
    Object.values(row).some((val) =>
      String(val).toLowerCase().includes(searchValue.toLowerCase())
    )
  );

  // تحميل Excel
  const downloadExcel = async () => {
    try {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet("Data");

      const headerRow = sheet.addRow(columns);
      headerRow.height = 28;
      headerRow.eachCell((cell) => {
        cell.font = { name: "Calibri", size: 12, bold: true, color: { argb: "0e0e0e" } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "5cbaf2" } };
        cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
        cell.border = { top: { style: "thin" }, left: { style: "thin" }, bottom: { style: "thin" }, right: { style: "thin" } };
      });

      filteredData.forEach((rowObj, idx) => {
        const rowValues = columns.map((c) => rowObj[c] ?? "");
        const r = sheet.addRow(rowValues);
        r.height = 22;
        const isEven = idx % 2 === 1;
        r.eachCell((cell) => {
          cell.font = { name: "Calibri", size: 11, color: { argb: "FF000000" } };
          cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: isEven ? "FFF2F2F2" : "FFFFFFFF" } };
          cell.alignment = { vertical: "middle", horizontal: "left", wrapText: true };
          cell.border = { top: { style: "thin" }, left: { style: "thin" }, bottom: { style: "thin" }, right: { style: "thin" } };
        });
      });

      columns.forEach((col, i) => {
        const maxLen = Math.max(col.length, ...data.map((row) => String(row[col] ?? "").length));
        sheet.getColumn(i + 1).width = Math.min(Math.max(maxLen + 4, 12), 50);
      });

      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), "data_styled.xlsx");
    } catch (err) {
      console.error(err);
      alert("Failed to generate Excel file.");
    }
  };

  if (loading) return <p className="p-6 text-gray-800">Loading...</p>;
  if (!data.length) return <p className="p-6 text-gray-800">No data available</p>;

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-white p-10 text-gray-900">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold -translate-y-3 text-gray-900">📊 Last Uploaded Excel Data</h1>
          <div className="flex items-center gap-4">
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search..."
              className="border p-2 rounded-md w-[300px] text-black"
            />
            <button
              onClick={() => setShowModal(true)}
              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-md shadow"
            >
              Add Column
            </button>
            <button
              onClick={downloadExcel}
              className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-md shadow"
            >
              Download Excel
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto h-[395px] bg-white hide-scrollbar">
          <div className="inline-block min-w-full overflow-hidden rounded-md shadow-lg border border-blue-300">
            <table className="min-w-full border table-auto border-gray-500">
              <thead className="bg-blue-300 text-left font-semibold">
                <tr>
                  {columns.map((col) => (
                    <th key={col} className="border border-blue-500 px-3 py-2 relative group">
                      {col}
                      <button
                        onClick={() => deleteColumn(col)}
                        className="absolute opacity-0 group-hover:opacity-100 right-2 top-1"
                      >
                        ❌
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredData.map((row, rowIndex) => (
                  <tr key={rowIndex} className="odd:bg-gray-100 even:bg-gray-200">
                    {columns.map((col) => {
                      const cellValue = row[col] ?? "";

                      // Select for Nouveau Statut
                      if (col === "Nouveau statut") {
                        return (
                          <td key={col} className="border border-gray-400 px-3 py-2">
                            <select
                              value={cellValue}
                              onChange={(e) => saveEdit(rowIndex, col, e.target.value)}
                              className="w-full border rounded p-1"
                            >
                              <option value="">-- Select --</option>
                              <option value="CASSE">CASSE</option>
                              <option value="CONTACTER">CONTACTER</option>
                              <option value="INJOIGNABLE">INJOIGNABLE</option>
                              <option value="PAYE">PAYE</option>
                              <option value="DECES">DECES</option>
                              <option value="INVALIDITE">INVALIDITE</option>
                              <option value="REFUS">REFUS</option>
                              <option value="FERMER">FERMER</option>
                              <option value="PROMESSE">PROMESSE</option>
                            </select>
                          </td>
                        );
                      }

                      // Select for Injoignable SS
                      if (col === "Injoignable SS") {
                        return (
                          <td key={col} className="border border-gray-400 px-3 py-2">
                            <select
                              value={cellValue}
                              onChange={(e) => saveEdit(rowIndex, col, e.target.value)}
                              className="w-full border rounded p-1"
                            >
                              <option value="">-- Select --</option>
                              <option value="faux num">faux num</option>
                              <option value="hors service">hors service</option>
                              <option value="pas de num">pas de num</option>
                              <option value="Ferme">Ferme</option>
                            </select>
                          </td>
                        );
                      }

                      // Default editable cell
                      return (
                        <td
                          key={col}
                          className="border border-gray-400 px-3 py-2 cursor-pointer"
                          onDoubleClick={() => {
                            setEditing({ row: rowIndex, col });
                            setEditValue(cellValue);
                          }}
                        >
                          {editing?.row === rowIndex && editing?.col === col ? (
                            <input
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              onBlur={() => saveEdit(rowIndex, col)}
                              onKeyDown={(e) => e.key === "Enter" && saveEdit(rowIndex, col)}
                              className="w-full border-none focus:outline-none"
                              autoFocus
                            />
                          ) : (
                            String(cellValue)
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Add Column */}
        {showModal && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-lg p-8 flex flex-col gap-4 w-96 shadow-lg">
              <h2 className="text-xl font-bold text-center">Add New Column</h2>
              <input
                type="text"
                placeholder="New column name"
                value={newColumn}
                onChange={(e) => setNewColumn(e.target.value)}
                className="w-full border p-2 rounded-md mb-2"
              />
              <select
                value={insertBefore}
                onChange={(e) => setInsertBefore(e.target.value)}
                className="border p-2 rounded-md w-full"
              >
                <option value="">At end</option>
                {columns.map((col) => (
                  <option key={col} value={col}>
                    Before {col}
                  </option>
                ))}
              </select>
              <div className="flex justify-end gap-2 mt-4">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-300 rounded-md hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  onClick={addColumn}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-500"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}