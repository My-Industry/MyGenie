import { redirect } from "next/navigation";
import { getViewer } from "@/lib/session";

export default async function Root() {
  redirect((await getViewer()) ? "/home" : "/login");
}
