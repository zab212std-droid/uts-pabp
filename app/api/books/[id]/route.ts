import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Perhatikan tambahan 'Promise' dan 'await params' di bawah ini
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params; // Wajib di-await di Next.js terbaru
    const { title, author, year } = await req.json();
    
    const book = await prisma.book.update({
      where: { id: Number(resolvedParams.id) },
      data: { title, author, year: Number(year) },
    });
    return NextResponse.json(book);
  } catch (error) {
    return NextResponse.json({ error: "Gagal update buku" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params; // Wajib di-await di Next.js terbaru
    
    await prisma.book.delete({ 
      where: { id: Number(resolvedParams.id) } 
    });
    return NextResponse.json({ message: "Buku dihapus" });
  } catch (error) {
    return NextResponse.json({ error: "Gagal hapus buku" }, { status: 500 });
  }
}