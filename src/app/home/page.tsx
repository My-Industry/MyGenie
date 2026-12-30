import { Empty } from "@/components/common/Empty";
import { WishList } from "@/components/feed/WishList";
import { requireViewer } from "@/lib/session";
import { getExplore, getFeed } from "@/services/feed.service";

export default async function HomePage() {
  const viewer = await requireViewer("/home");
  const feed = await getFeed(viewer.id);
  // Nothing from followed people yet (a new account, say): show what others share publicly.
  const discover = feed.items.length ? null : await getExplore(viewer.id);
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Home</h1>
      {!discover ? (
        <WishList initial={feed} endpoint="/api/feed" />
      ) : discover.items.length ? (
        <>
          <p className="mb-4 text-slate-600">Public wishes from others. Follow people to fill your feed.</p>
          <WishList initial={discover} endpoint="/api/explore" />
        </>
      ) : (
        <Empty title="No public wishes yet." href="/explore?tab=people" action="Find people" />
      )}
    </>
  );
}
