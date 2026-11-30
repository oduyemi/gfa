import { NextResponse } from "next/server";
import mongoose from "mongoose";
import User from "@/models/user.model";
import { dbConnect } from "@/utils/db";
import { getCurrentUser, requireRole } from "@/utils/auth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function authorizeAdmin() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return {
      error: NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      ),
    };
  }

  const roleError = requireRole(currentUser, ["admin"]);
  if (roleError) {
    return { error: roleError };
  }
  return { currentUser };
}

async function protectLastAdmin(targetUser: {
  _id: mongoose.Types.ObjectId;
  role: string;
}) {
  if (targetUser.role !== "admin") return null;
  const adminCount = await User.countDocuments({ role: "admin" });

  if (adminCount <= 1) {
    return NextResponse.json(
      {
        error: "This action cannot be completed because at least one active admin must remain.",
      },
      { status: 409 }
    );
  }

  return null;
}

export async function PATCH(req: Request, { params }: RouteContext) {
  try {
    await dbConnect();
    const auth = await authorizeAdmin();
    if (auth.error) return auth.error;
    const { currentUser } = auth;
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid user ID." },
        { status: 400 }
      );
    }

    if (String(currentUser._id) === id) {
      return NextResponse.json(
        { error: "You cannot change your own administrator role." },
        { status: 403 }
      );
    }

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      Object.keys(body).length !== 1 ||
      !("role" in body)
    ) {
      return NextResponse.json(
        { error: "Please provide a valid role." },
        { status: 400 }
      );
    }

    const role = body.role;
    if (role !== "admin" && role !== "user") {
      return NextResponse.json(
        { error: "Role must be either admin or user." },
        { status: 400 }
      );
    }

    const targetUser = await User.findById(id);
    if (!targetUser) {
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      );
    }

    if (targetUser.role === role) {
      return NextResponse.json(
        {
          error: `This user already has the ${role} role.`,
        },
        { status: 409 }
      );
    }

    if (targetUser.role === "admin" && role === "user") {
      const lastAdminError = await protectLastAdmin(targetUser);
      if (lastAdminError) return lastAdminError;
    }

    targetUser.role = role;
    await targetUser.save();
    return NextResponse.json({
      success: true,
      message:
        role === "admin"
          ? "User promoted to administrator successfully."
          : "Administrator deactivated successfully.",
      data: {
        _id: targetUser._id,
        fname: targetUser.fname,
        lname: targetUser.lname,
        email: targetUser.email,
        role: targetUser.role,
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/remove/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update user role." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request, { params }: RouteContext) {
  try {
    await dbConnect();
    const auth = await authorizeAdmin();
    if (auth.error) return auth.error;
    const { currentUser } = auth;
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid user ID." },
        { status: 400 }
      );
    }

    if (String(currentUser._id) === id) {
      return NextResponse.json(
        { error: "You cannot delete your own account from this page." },
        { status: 403 }
      );
    }

    const targetUser = await User.findById(id);
    if (!targetUser) {
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      );
    }

    if (targetUser.role === "admin") {
      const lastAdminError = await protectLastAdmin(targetUser);
      if (lastAdminError) return lastAdminError;
    }

    await User.deleteOne({ _id: targetUser._id });
    return NextResponse.json({
      success: true,
      message: "User account deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE /api/admin/remove/[id] error:", error);

    return NextResponse.json(
      { error: "Failed to delete user." },
      { status: 500 }
    );
  }
}