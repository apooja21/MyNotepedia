import mongoose, { Document, Schema, Types } from "mongoose";

export interface IAsset extends Document {
    userId: Types.ObjectId;
    notebookId: Types.ObjectId;
    pageId: Types.ObjectId;
    contentType: string;
    size: number;
    data: Buffer;
    createdAt: Date;
}

const assetSchema = new Schema<IAsset>(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
        notebookId: { type: Schema.Types.ObjectId, ref: "Notebook", required: true, index: true },
        pageId: { type: Schema.Types.ObjectId, ref: "Page", required: true, index: true },
        contentType: { type: String, required: true },
        size: { type: Number, required: true },
        data: { type: Buffer, required: true },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.model<IAsset>("Asset", assetSchema);