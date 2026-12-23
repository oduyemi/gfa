import { NextRequest, NextResponse } from "next/server";
import User from "@/models/user.model";
import AdminInvitation from "@/models/adminInvitation.model";
import { dbConnect } from "@/utils/db";
import { getCurrentUser, requireRole } from "@/utils/auth";
import {
  generateTemporaryPassword,
  generateInvitationOtp,
  hashSecret,
  getExpiration,
  generateSetupToken,
  hashSetupToken,
} from "@/utils/admin-invitation";
import { sendAccountInvitationMail } from "@/helper/sendOnboardingMail";

const INVITATION_TTL_MINUTES = 45;

const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }
    
    const authError = requireRole(currentUser, ["admin"]);
    if (authError) {return authError}
    const body = await req.json();
    const fname = String(body.fname || "").trim();
    const lname = String(body.lname || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const role = body.role;

    if (!fname || !lname || !email || !phone || !role) {
      return NextResponse.json(
        { success: false, message: "Please provide all required fields." },
        { status: 400 }
      );
    }

    if (!validEmail.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (!["admin", "user"].includes(role)) {
      return NextResponse.json(
        { success: false, message: "Invalid account role." },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { phone }],
    }).select("_id email phone");

    if (existingUser) {
      const message =
        existingUser.email === email
          ? "An account with this email address already exists."
          : "An account with this phone number already exists.";

      return NextResponse.json(
        { success: false, message },
        { status: 409 }
      );
    }

    // Remove an expired pending invitation for this email, if one exists.
    await AdminInvitation.deleteMany({
      email,
      expiresAt: { $lte: new Date() },
    });

    const existingInvitation = await AdminInvitation.findOne({ email });

    if (existingInvitation) {
      return NextResponse.json(
        {
          success: false,
          message: "An invitation has already been sent to this email address.",
        },
        { status: 409 }
      );
    }

    const temporaryPassword = generateTemporaryPassword();
    const otp = generateInvitationOtp();
    const setupToken = generateSetupToken();

    const invitation = await AdminInvitation.create({
      fname,
      lname,
      email,
      phone,
      role,
      temporaryPasswordHash: await hashSecret(temporaryPassword),
      invitationOtpHash: await hashSecret(otp),
      expiresAt: getExpiration(INVITATION_TTL_MINUTES),
      attempts: 0,
      setupTokenHash: await hashSetupToken(setupToken),
      setupExpiresAt: getExpiration(INVITATION_TTL_MINUTES),
      verifiedAt: null,
      createdBy: currentUser._id,
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "");
    if (!appUrl) {
      await AdminInvitation.findByIdAndDelete(invitation._id);
      return NextResponse.json(
        {
          success: false,
          message: "Application URL is not configured.",
        },
        { status: 500 }
      );
    }
    
    const setupUrl = `${appUrl}/admin/activate-account?token=${encodeURIComponent(
      setupToken
    )}`;

    try {
      await sendAccountInvitationMail({
        recipient: email,
        fname,
        otp,
        activationUrl: setupUrl,
        role,
        expiresInMinutes: INVITATION_TTL_MINUTES,
      });
    } catch (emailError) {
      await AdminInvitation.findByIdAndDelete(invitation._id);
      throw emailError;
    }

    return NextResponse.json(
      {
        success: true,
        message: `The ${role === "admin" ? "administrator" : "user"} invitation has been sent successfully.`,
        data: {
          id: invitation._id,
          email,
          role,
          expiresAt: invitation.expiresAt,
        },
        ...(process.env.NODE_ENV !== "production" && {
          development: {
            otp,
            setupToken,
            setupUrl,
          },
        }),
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Account invitation error:", error);

    // Handles a duplicate-email race between simultaneous requests.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "An invitation already exists for this email address.",
        },
        { status: 409 }
      );
    }

    const message =
      error instanceof Error
        ? error.message
        : "Unable to send the invitation.";

    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}