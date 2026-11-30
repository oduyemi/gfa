import mongoose, { Schema, model, models, type Document, Types } from "mongoose";

export type InvitationRole = "admin" | "user";

export interface IAdminInvitation extends Document {
  _id: Types.ObjectId;
  fname: string;
  lname: string;
  email: string;
  phone: string;
  role: InvitationRole;
  temporaryPasswordHash: string;
  invitationOtpHash: string;
  expiresAt: Date;
  attempts: number;
  setupTokenHash: string;
  setupExpiresAt: Date;
  verifiedAt?: Date | null;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AdminInvitationSchema = new Schema<IAdminInvitation>(
  {
    fname: {
      type: String,
      required: true,
      trim: true,
    },
    lname: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ["admin", "user"],
      required: true,
      default: "admin",
    },
    temporaryPasswordHash: {
      type: String,
      required: true,
    },
    invitationOtpHash: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    setupTokenHash: {
      type: String,
      required: true,
    },
    setupExpiresAt: {
      type: Date,
      required: true,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

AdminInvitationSchema.index({ email: 1 }, { unique: true });
AdminInvitationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const AdminInvitation = models.AdminInvitation || model<IAdminInvitation>("AdminInvitation", AdminInvitationSchema);
export default AdminInvitation;