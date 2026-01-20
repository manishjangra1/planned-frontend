import {
  LayoutDashboard,
  Users,
  FileText,
  Mail,
  Calendar,
  CheckCircle,
} from "lucide-react"
import { Step } from "./types"

export const steps: Step[] = [
  {
    id: "basic",
    label: "Basic Info",
    icon: LayoutDashboard,
    color: "bg-[#425586]",
  },
  {
    id: "recipients",
    label: "Recipients",
    icon: Users,
    color: "bg-[#4A90E2]",
  },
  {
    id: "content",
    label: "Content",
    icon: FileText,
    color: "bg-[#425586]",
  },
  {
    id: "sender",
    label: "Sender",
    icon: Mail,
    color: "bg-[#4A90E2]",
  },
  {
    id: "schedule",
    label: "Schedule",
    icon: Calendar,
    color: "bg-[#425586]",
  },
  {
    id: "review",
    label: "Review",
    icon: CheckCircle,
    color: "bg-[#4A90E2]",
  },
]
