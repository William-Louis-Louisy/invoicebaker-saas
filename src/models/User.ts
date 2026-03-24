import bcrypt from "bcryptjs";
import {
  Schema,
  model,
  models,
  type HydratedDocument,
  type Model,
} from "mongoose";

// --- Types ---
export type Plan = "free" | "premium";
export type Role = "user" | "ADMIN";
export type Currency = "EUR" | "USD" | "GBP";

export interface IUser {
  // Personal information
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  role: Role;
  plan: Plan;

  // Professional
  businessName?: string;
  siret?: string;
  vatNumber?: string;

  // Billing address
  address: {
    street?: string;
    city?: string;
    postalCode?: string;
    country?: string;
  };

  // Contact
  phone?: string;
  website?: string;

  // Billing config
  invoiceSettings: {
    prefix: string;
    nextInvoiceNumber: number;
    defaultPaymentTerms: number;
    currency: Currency;
    taxRate: number;
  };

  // Security
  isEmailVerified: boolean;
  emailVerificationToken?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;

  // Account status
  isActive: boolean;
  lastLoginAt?: Date;

  // Limits
  limits: {
    maxInvoices: number;
  };

  // Virtual
  displayName?: string;
}

export type PublicUser = Omit<
  IUser,
  | "password"
  | "emailVerificationToken"
  | "passwordResetToken"
  | "passwordResetExpires"
> & { _id: string };

export interface IUserMethods {
  comparePassword(candidatePassword: string): Promise<boolean>;
  getFullName(): string;
  canCreateInvoice(currentInvoices?: number): boolean;
  toPublicJSON(this: HydratedDocument<IUser>): PublicUser;
}

export type UserDocument = HydratedDocument<IUser, IUserMethods>;
export type UserModel = Model<IUser, Record<string, never>, IUserMethods>;

// --- Schema ---
const UserSchema = new Schema<IUser, UserModel, IUserMethods>(
  {
    // Personal informations
    firstName: { type: String, required: true, trim: true, maxlength: 50 },
    lastName: { type: String, required: true, trim: true, maxlength: 50 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*\.\w{2,}$/,
        "Please fill a valid email address",
      ],
    },
    password: { type: String, select: false, minlength: 8 },

    // Role and permissions
    role: { type: String, enum: ["user", "ADMIN"], default: "user" },
    plan: { type: String, enum: ["free", "premium"], default: "free" },

    // Professional informations
    businessName: { type: String, trim: true, maxlength: 100 },
    siret: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
      validate: {
        validator(v: string | undefined) {
          return !v || /^\d{14}$/.test(v);
        },
        message: (props: { value: string }) =>
          `${props.value} is not a valid SIRET number`,
      },
    },
    vatNumber: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },

    // Billing address
    address: {
      street: { type: String, trim: true },
      city: { type: String, trim: true },
      postalCode: { type: String, trim: true },
      country: { type: String, trim: true, default: "France" },
    },

    // Contact
    phone: {
      type: String,
      trim: true,
      validate: {
        validator(v: string | undefined) {
          if (!v) return true;
          const s = v.replace(/[\s.-]/g, "");
          return /^(\+33|0)[1-9]\d{8}$/.test(s);
        },
        message: "Please enter a valid phone number",
      },
    },
    website: {
      type: String,
      trim: true,
      validate: {
        validator(v: string | undefined) {
          return !v || /^https?:\/\/.+/i.test(v);
        },
        message: "Please enter a valid URL starting with http:// or https://",
      },
    },

    // Billing config
    invoiceSettings: {
      prefix: { type: String, default: "INV", trim: true, maxlength: 10 },
      nextInvoiceNumber: { type: Number, default: 1, min: 1 },
      defaultPaymentTerms: { type: Number, default: 30, min: 0, max: 365 },
      currency: { type: String, default: "EUR", enum: ["EUR", "USD", "GBP"] },
      taxRate: { type: Number, default: 20, min: 0, max: 100 },
    },

    // Security and verification system
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },

    // Account status
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },

    // Limits according to the plan
    limits: {
      maxInvoices: {
        type: Number,
        default: function (this: IUser) {
          return this.plan === "free" ? 3 : -1;
        },
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.password;
        delete ret.emailVerificationToken;
        delete ret.passwordResetToken;
        delete ret.passwordResetExpires;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

// Indexes
UserSchema.index({ plan: 1, isActive: 1 });

UserSchema.pre<UserDocument>("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err as Error);
  }
});
UserSchema.pre("findOneAndUpdate", async function (next) {
  const update = this.getUpdate() as {
    $set?: { password: string };
    password?: string;
  };
  if (!update) return next();
  const candidate =
    update.$set && update.$set.password
      ? update.$set.password
      : update.password;
  if (!candidate) return next();
  try {
    const salt = await bcrypt.genSalt(12);
    const hash = await bcrypt.hash(candidate, salt);
    if (update.$set && update.$set.password) {
      update.$set.password = hash;
    } else {
      update.password = hash;
    }
    next();
  } catch (err) {
    next(err as Error);
  }
});

// Methods
UserSchema.methods.comparePassword = async function (
  candidatePassword: string
) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

UserSchema.methods.getFullName = function () {
  return `${this.firstName} ${this.lastName}`.trim();
};

UserSchema.methods.canCreateInvoice = function (currentInvoices = 0) {
  if (this.limits?.maxInvoices === -1) return true;
  return currentInvoices < (this.limits?.maxInvoices ?? 0);
};

UserSchema.methods.toPublicJSON = function (): PublicUser {
  const doc = this.toJSON();
  return { ...doc, _id: doc._id.toString() } as PublicUser;
};

// Virtual
UserSchema.virtual("displayName").get(function (this: IUser) {
  return this.businessName || `${this.firstName} ${this.lastName}`.trim();
});

export const UserModel =
  (models.User as UserModel) || model<IUser, UserModel>("User", UserSchema);
