import { z } from "zod";
import { contentDataSchema } from "../services/constant";

export type ContentDataType = z.infer<typeof contentDataSchema>;

export interface MediaItem {
  _id: string;
  title: string;
  description?: string;
  alternativeText?: string;
  textContent?: string;
  downloadUrl?: string;
  fileSize: number;
  fileType: string;
  createdAt: string;
  metadata?: {
    duration?: number;
  };
}

export interface Tab {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
}

export interface UpdateData {
  title: string;
  description: string;
  alternativeText: string;
  textContent: string;
}