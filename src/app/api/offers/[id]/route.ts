import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;
  const offer = await prisma.offer.findUnique({ where: { id }, include: { flags: true } });

  // Authorization check: the offer must exist AND belong to the requester.
  // We return the same 404 for "doesn't exist" and "not yours" so we don't
  // leak which offer IDs exist to other users.
  if (!offer || offer.userId !== user.userId) {
    return NextResponse.json({ error: "Offer not found" }, { status: 404 });
  }

  return NextResponse.json(offer);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;
  const offer = await prisma.offer.findUnique({ where: { id } });

  if (!offer || offer.userId !== user.userId) {
    return NextResponse.json({ error: "Offer not found" }, { status: 404 });
  }

  await prisma.offer.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
