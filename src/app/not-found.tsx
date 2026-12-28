import { Empty } from "@/components/common/Empty";

export default function NotFound() {
  return <Empty title="This page doesn't exist, or you don't have access to it." href="/explore" action="Go to Explore" />;
}
