import mongoose, { Document, Schema, Model } from "mongoose";
import bcrypt from "bcryptjs";

export interface SafeUser {
    id: string;
    name: string;
    email: string;
    createdAt: Date;
}

export interface IUser extends Document {
    name: string;
    email: string;
    passwordHash: string;
    createdAt: Date;
    updatedAt: Date;
    comparePassword(plainPassword: string): Promise<boolean>;
    toSafeObject(): SafeUser;
}

const userSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            maxlength: 60,
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, "Enter a valid email address"],
        },
        passwordHash: {
            type: String,
            required: true,
        },
    },
    { timestamps: true }
);

userSchema.methods.comparePassword = function (
    this: IUser,
    plainPassword: string
): Promise<boolean> {
    return bcrypt.compare(plainPassword, this.passwordHash);
};

userSchema.methods.toSafeObject = function (this: IUser): SafeUser {
    return {
        id: this._id.toString(),
        name: this.name,
        email: this.email,
        createdAt: this.createdAt,
    };
};

const User: Model<IUser> = mongoose.model<IUser>("User", userSchema);
export default User;