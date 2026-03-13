import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  const books = await prisma.book.findMany();
  return NextResponse.json(books);
}

export async function POST(req: Request) {
  const { title, author, year } = await req.json();
  const book = await prisma.book.create({
    data: { title, author, year: Number(year) },
  });
  return NextResponse.json(book, { status: 201 });
}