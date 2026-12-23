import mongoose, { Document, Schema, Types } from "mongoose";

export const PAGE_BACKGROUNDS = ["blank", "lined", "grid", "dotted"] as const;
export type PageBackground = (typeof PAGE_BACKGROUNDS)[number];

export interface IPage extends Document {
    notebookId: Types.ObjectId;
    userId: Types.ObjectId;
    background: PageBackground;
    textContent: unknown; // rich text JSON, filled in by the editor slice
    drawingData: unknown[]; // strokes, filled in by the drawing slice
    createdAt: Date;
    updatedAt: Date;
}

const pageSchema = new Schema<IPage>(
    {
        notebookId: {
            type: Schema.Types.ObjectId,
            ref: "Notebook",
            required: true,
            index: true,
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        background: {
            type: String,
            enum: PAGE_BACKGROUNDS,
            default: "blank",
        },
        textContent: { type: Schema.Types.Mixed, default: null },
        drawingData: { type: [Schema.Types.Mixed], default: [] },
    },
    { timestamps: true }
);

export default mongoose.model<IPage>("Page", pageSchema);