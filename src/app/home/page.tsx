import { Empty } from "@/components/common/Empty";
import { WishList } from "@/components/feed/WishList";
import { requireViewer } from "@/lib/session";
import { getFeed } from "@/services/feed.service";

export default async function HomePage() {
  const viewer = await requireViewer("/home");
  const feed = await getFeed(viewer.id);
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Home</h1>
      {feed.items.length ? (
        <WishList initial={feed} endpoint="/api/feed" />
      ) : (
        <Empty title="Follow people to see their wishes here." href="/explore?tab=people" action="Find people" />
      )}
    </>
  );
}
