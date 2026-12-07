
import { NextResponse, connection } from "next/server";
import User from "@/models/user.model";
import { dbConnect } from "@/utils/db";
import { getCurrentUser, requireRole } from "@/utils/auth";

export async function GET(request: Request) {
  await connection();

  try {
    await dbConnect();

    const currentUser = await getCurrentUser(request);

    if (!currentUser) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const roleError = requireRole(currentUser, ["admin"]);

    if (roleError) return roleError;

    const { searchParams } = new URL(request.url);

    const requestedPage = Number(searchParams.get("page")) || 1;
    const requestedLimit = Number(searchParams.get("limit")) || 20;

    const page = Math.max(1, Math.floor(requestedPage));
    const limit = Math.min(100, Math.max(1, Math.floor(requestedLimit)));

    const search = searchParams.get("search")?.trim() || "";
    const role = searchParams.get("role") || "all";

    const filter: Record<string, unknown> = {};

    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { fname: { $regex: escapedSearch, $options: "i" } },
        { lname: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
        { phone: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    if (role === "admin" || role === "user") {
      filter.role = role;
    }

    if (role !== "all" && role !== "admin" && role !== "user") {
      return NextResponse.json(
        { error: "Invalid role filter." },
        { status: 400 }
      );
    }

    const [
      users,
      total,
      totalUsers,
      activeAdmins,
      regularUsers,
    ] = await Promise.all([
      User.find(filter)
        .select(
          "fname lname email phone role image firstLogin lastLogin createdAt updatedAt"
        )
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
      User.countDocuments({}),
      User.countDocuments({ role: "admin" }),
      User.countDocuments({ role: "user" }),
    ]);

    return NextResponse.json(
      {
        success: true,
        data: users,
        currentUserId: String(currentUser._id),
        stats: {
          totalUsers,
          activeAdmins,
          regularUsers,
        },
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
          hasNextPage: page * limit < total,
          hasPreviousPage: page > 1,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/admin error:", error);

    return NextResponse.json(
      { error: "Failed to fetch users." },
      { status: 500 }
    );
  }
}
