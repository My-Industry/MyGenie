import { Connections } from "@/components/Connections";
import { useViewer } from "@/lib/auth";

export default function MyConnections() {
  const viewer = useViewer();
  return viewer && <Connections userId={viewer.id} initial="following" own />;
}
