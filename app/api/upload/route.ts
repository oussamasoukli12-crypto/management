// api/upload/route
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ✅ POST: save Excel data in DB
export async function POST(req: Request) {
  try {
    const { data, fileName } = await req.json();

    if (!data || !Array.isArray(data)) {
      return NextResponse.json({ ok: false, error: "Invalid data format" }, { status: 400 });
    }

    await prisma.excelData.create({
      data: { fileName, data },
    });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error("POST /api/excel error:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

// ✅ GET: fetch latest Excel data
export async function GET() {
  try {
    const latest = await prisma.excelData.findFirst({
      orderBy: { createdAt: "desc" },
    });

    if (!latest) {
      return NextResponse.json({ ok: true, data: [] });
    }

    return NextResponse.json({ ok: true, id: latest.id, data: latest.data });
  } catch (err) {
    console.error("GET /api/excel error:", err);
    return NextResponse.json({ ok: false, error: "Failed to fetch data" }, { status: 500 });
  }
}

// ✅ PUT: update one cell inside JSON data

export async function PUT(req: Request) {
  try {
    const body = await req.json();

    // جلب آخر جدول من قاعدة البيانات
    const latest = await prisma.excelData.findFirst({
      orderBy: { createdAt: "desc" },
    });

    if (!latest) {
      return NextResponse.json({ ok: false, error: "No Excel data found" }, { status: 404 });
    }

    // تأكد أن البيانات مصفوفة من الكائنات
    const jsonData = Array.isArray(latest.data)
      ? latest.data
      : JSON.parse(JSON.stringify(latest.data));

    // 🔹 الحالة 1: تحديث خلية محددة
    if (body.action === "updateCell") {
      const { rowIndex, column, value } = body;
      if (rowIndex === undefined || !column) {
        return NextResponse.json({ ok: false, error: "Invalid input" }, { status: 400 });
      }

      if (!jsonData[rowIndex]) {
        return NextResponse.json({ ok: false, error: "Row not found" }, { status: 400 });
      }

      jsonData[rowIndex][column] = value;
    }

    // 🔹 الحالة 2: إضافة عمود جديد
    else if (body.action === "addColumn") {
      const { columnName, position, referenceColumn } = body;
      if (!columnName) {
        return NextResponse.json({ ok: false, error: "Column name is required" }, { status: 400 });
      }

      // استخرج الأعمدة الحالية من أول صف
      const existingColumns = Object.keys(jsonData[0] || {});
      let insertIndex = existingColumns.length;

      // حدد مكان الإضافة إذا تم تحديده
      if (position && referenceColumn) {
        const refIndex = existingColumns.indexOf(referenceColumn);
        if (refIndex !== -1) {
          insertIndex = position === "before" ? refIndex : refIndex + 1;
        }
      }

      // أضف العمود الجديد لكل صف في مكانه المناسب
      for (let i = 0; i < jsonData.length; i++) {
        const entries = Object.entries(jsonData[i]);
        entries.splice(insertIndex, 0, [columnName, ""]); // قيمة افتراضية فارغة
        jsonData[i] = Object.fromEntries(entries);
      }
    }

    // 🔹 الحالة 3: حذف عمود
    else if (body.action === "deleteColumn") {
      const { columnName } = body;
      if (!columnName) {
        return NextResponse.json({ ok: false, error: "Column name is required" }, { status: 400 });
      }

      for (let i = 0; i < jsonData.length; i++) {
        delete jsonData[i][columnName];
      }
    }

    // 🔹 تحديث قاعدة البيانات بعد التعديل
    await prisma.excelData.update({
      where: { id: latest.id },
      data: { data: jsonData },
    });

    return NextResponse.json({ ok: true, data: jsonData });
  } catch (err: any) {
    console.error("PUT /api/upload error:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}