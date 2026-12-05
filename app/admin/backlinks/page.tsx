import { redirect } from "next/navigation";
export default function LegacyBacklinkModerationRedirect() {
  redirect("/admin/publishing");
}
