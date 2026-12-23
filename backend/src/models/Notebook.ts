import mongoose, { Document, Schema, Types } from "mongoose";

export const COVER_COLORS = [
    "#3730e0", // indigo
    "#e8a33d", // amber
    "#1f8a70", // teal
    "#c2456b", // rose
    "#3d4a5c", // slate
    "#6b3fa0", // plum
] as const;

export interface INotebook extends Document {
    userId: Types.ObjectId;
    title: string;
    coverColor: string;
    pageOrder: Types.ObjectId[]; // filled in when we build pages
    createdAt: Date;
    updatedAt: Date;
}

const notebookSchema = new Schema<INotebook>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        title: {
            type: String,
            required: [true, "Title is required"],
            trim: true,
            maxlength: [80, "Title must be 80 characters or fewer"],
        },
        coverColor: {
            type: String,
            default: COVER_COLORS[0],
        },
        pageOrder: [{ type: Schema.Types.ObjectId, ref: "Page" }],
    },
    { timestamps: true }
);

export default mongoose.model<INotebook>("Notebook", notebookSchema);