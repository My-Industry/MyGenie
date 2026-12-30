// Exercises the real route handlers against a real (temporary) MongoDB.
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { NextRequest } from "next/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import * as messages from "@/app/api/contributions/[id]/messages/route";
import * as giftById from "@/app/api/contributions/[id]/route";
import * as gifts from "@/app/api/contributions/route";
import * as followRequest from "@/app/api/follow-requests/[user]/route";
import * as followRequests from "@/app/api/follow-requests/route";
import * as notificationCount from "@/app/api/notifications/count/route";
import * as chipInRoute from "@/app/api/wishes/[id]/contributions/route";
import * as forgot from "@/app/api/auth/forgot-password/route";
import * as login from "@/app/api/auth/login/route";
import * as logout from "@/app/api/auth/logout/route";
import * as register from "@/app/api/auth/register/route";
import * as reset from "@/app/api/auth/reset-password/route";
import * as explore from "@/app/api/explore/route";
import * as feed from "@/app/api/feed/route";
import * as image from "@/app/api/images/[name]/route";
import * as search from "@/app/api/search/users/route";
import * as uploads from "@/app/api/uploads/route";
import * as followRoute from "@/app/api/users/[user]/follow/route";
import * as followers from "@/app/api/users/[user]/followers/route";
import * as profile from "@/app/api/users/[user]/route";
import * as userWishes from "@/app/api/users/[user]/wishes/route";
import * as myPassword from "@/app/api/users/me/password/route";
import * as me from "@/app/api/users/me/route";
import * as wishById from "@/app/api/wishes/[id]/route";
import * as wishes from "@/app/api/wishes/route";

// There is no request scope here for after(), and no mail server: run one, capture the other.
const outbox = vi.hoisted(() => ({ mail: [] as { to: string; text: string }[], jobs: [] as Promise<unknown>[] }));
vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  after: (job: () => Promise<unknown>) => void outbox.jobs.push(job()),
}));
vi.mock("@/lib/mailer", () => ({
  canSendMail: () => true,
  sendMail: async (to: string, _subject: string, text: string) => void outbox.mail.push({ to, text }),
}));

let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri("test");
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

type Handler = (req: NextRequest, ctx: { params: Promise<never> }) => Promise<Response>;
type Options = {
  cookie?: string;
  body?: unknown;
  form?: FormData;
  params?: Record<string, string>;
  query?: string;
  headers?: Record<string, string>;
};

async function call(handler: Handler, method: string, o: Options = {}) {
  const headers: Record<string, string> = { host: "localhost", ...o.headers };
  if (o.cookie) headers.cookie = o.cookie;
  if (o.body !== undefined) headers["content-type"] = "application/json";
  const req = new NextRequest(`http://localhost/api${o.query ?? ""}`, {
    method,
    headers,
    body: o.form ?? (o.body === undefined ? undefined : JSON.stringify(o.body)),
  });
  const res = await handler(req, { params: Promise.resolve(o.params ?? {}) as Promise<never> });
  const json = res.headers.get("content-type")?.includes("json") ? await res.json() : null;
  const cookie = res.headers.get("set-cookie")?.split(";")[0];
  return { status: res.status, json, cookie, res };
}

type Person = { id: string; cookie: string };
const PASSWORD = "correct-horse-battery";

async function signUp(username: string): Promise<Person> {
  const r = await call(register.POST, "POST", {
    body: { username, email: `${username}@example.com`, password: PASSWORD, confirmPassword: PASSWORD },
  });
  expect(r.status).toBe(201);
  return { id: r.json.user.id, cookie: r.cookie! };
}

const addWish = async (who: Person, body: Record<string, unknown>) => {
  const r = await call(wishes.POST, "POST", { cookie: who.cookie, body });
  expect(r.status, JSON.stringify(r.json)).toBe(201);
  return r.json.wish;
};
const titles = (r: { json: { items: { title: string }[] } }) => r.json.items.map((w) => w.title).sort();
const getWish = (id: string, who?: Person) => call(wishById.GET, "GET", { cookie: who?.cookie, params: { id } });

let alice: Person, bob: Person, carol: Person;
const ids: Record<"public" | "followers" | "private", string> = { public: "", followers: "", private: "" };

describe("authentication", () => {
  it("registers users and stores only an Argon2id hash", async () => {
    alice = await signUp("alice");
    bob = await signUp("bob");
    carol = await signUp("carol");
    const row = await mongoose.connection.collection("users").findOne({ username: "alice" });
    expect(row!.passwordHash).toMatch(/^\$argon2id\$/);
    expect(JSON.stringify(row)).not.toContain(PASSWORD);
  });

  it("sets an HTTP-only SameSite cookie and never returns the hash", async () => {
    const r = await call(login.POST, "POST", { body: { identifier: "ALICE@example.com", password: PASSWORD } });
    expect(r.status).toBe(200);
    expect(r.res.headers.get("set-cookie")).toMatch(/HttpOnly/i);
    expect(r.res.headers.get("set-cookie")).toMatch(/SameSite=lax/i);
    expect(JSON.stringify(r.json)).not.toContain("passwordHash");
  });

  it("rejects duplicates, mismatched passwords, reserved names and operator injection", async () => {
    const base = { password: PASSWORD, confirmPassword: PASSWORD };
    const post = (body: unknown) => call(register.POST, "POST", { body });
    expect((await post({ ...base, username: "Alice", email: "x@example.com" })).status).toBe(409);
    expect((await post({ ...base, username: "dave", email: "ALICE@example.com" })).status).toBe(409);
    expect((await post({ ...base, username: "dave", email: "d@example.com", confirmPassword: "nope" })).status).toBe(400);
    expect((await post({ ...base, username: "me", email: "m@example.com" })).status).toBe(400);
    const injection = await call(login.POST, "POST", { body: { identifier: { $ne: null }, password: PASSWORD } });
    expect(injection.status).toBe(400);
  });

  it("gives the same answer for a wrong password and an unknown user", async () => {
    const wrong = await call(login.POST, "POST", { body: { identifier: "carol", password: "wrong-password" } });
    const unknown = await call(login.POST, "POST", { body: { identifier: "nobody", password: "wrong-password" } });
    expect([wrong.status, unknown.status]).toEqual([401, 401]);
    expect(wrong.json.error).toBe(unknown.json.error);
  });

  it("rate-limits an account across username and email", async () => {
    await signUp("victim");
    const statuses: number[] = [];
    for (let i = 0; i < 12; i++) {
      const identifier = i % 2 ? "victim" : "victim@example.com";
      statuses.push((await call(login.POST, "POST", { body: { identifier, password: "guess-guess" } })).status);
    }
    expect(statuses.slice(0, 10)).toEqual(Array(10).fill(401));
    expect(statuses.slice(10)).toEqual([429, 429]);
  });

  it("revokes the session on logout", async () => {
    const session = await call(login.POST, "POST", { body: { identifier: "carol", password: PASSWORD } });
    const cookie = session.cookie!;
    expect((await call(me.GET, "GET", { cookie })).status).toBe(200);
    await call(logout.POST, "POST", { cookie });
    expect((await call(me.GET, "GET", { cookie })).status).toBe(401);
  });

  it("blocks anonymous and cross-origin changes", async () => {
    expect((await call(me.GET, "GET")).status).toBe(401);
    expect((await call(feed.GET, "GET")).status).toBe(401);
    expect((await call(wishes.POST, "POST", { body: { title: "x" } })).status).toBe(401);
    const forged = await call(wishes.POST, "POST", {
      cookie: alice.cookie,
      body: { title: "x" },
      headers: { origin: "https://evil.example" },
    });
    expect(forged.status).toBe(403);
  });
});

describe("mobile token sessions", () => {
  const credentials = { identifier: "carol", password: PASSWORD };
  const mobile = { "x-client": "mobile" };
  const whoAmI = (token: string) => call(me.GET, "GET", { headers: { authorization: `Bearer ${token}` } });

  it("returns a token instead of a cookie, and revokes it on logout", async () => {
    const r = await call(login.POST, "POST", { body: credentials, headers: mobile });
    expect(r.status).toBe(200);
    expect(r.cookie).toBeUndefined();
    expect((await whoAmI(r.json.token)).json.user.username).toBe("carol");

    await call(logout.POST, "POST", { headers: { authorization: `Bearer ${r.json.token}` } });
    expect((await whoAmI(r.json.token)).status).toBe(401);
  });

  it("never puts the token in a response to a browser", async () => {
    const r = await call(login.POST, "POST", {
      body: credentials,
      headers: { ...mobile, origin: "http://localhost" },
    });
    expect(r.status).toBe(200);
    expect(r.json.token).toBeUndefined();
    expect(r.cookie).toContain("mg_session=");
  });
});

describe("wishes, following and privacy", () => {
  it("creates wishes of each visibility", async () => {
    for (const visibility of ["public", "followers", "private"] as const) {
      ids[visibility] = (await addWish(alice, { title: visibility, visibility, category: "Books" })).id;
    }
  });

  it("requires a product link for product wishes and rejects script URLs", async () => {
    const post = (body: unknown) => call(wishes.POST, "POST", { cookie: alice.cookie, body });
    expect((await post({ title: "p", type: "product" })).status).toBe(400);
    expect((await post({ title: "p", type: "product", productUrl: "javascript:alert(1)" })).status).toBe(400);
    expect((await post({ title: "p", image: "data:text/html,x" })).status).toBe(400);
    expect((await post({ title: "p", userId: bob.id })).status).toBe(400);
  });

  it("hides followers-only and private wishes from strangers", async () => {
    for (const who of [bob, undefined]) {
      expect((await getWish(ids.public, who)).status).toBe(200);
      expect((await getWish(ids.followers, who)).status).toBe(404);
      expect((await getWish(ids.private, who)).status).toBe(404);
      const list = await call(userWishes.GET, "GET", { cookie: who?.cookie, params: { user: "alice" } });
      expect(titles(list)).toEqual(["public"]);
      const p = await call(profile.GET, "GET", { cookie: who?.cookie, params: { user: "alice" } });
      expect(p.json.profile.wishesCount).toBe(1);
      expect(JSON.stringify(p.json)).not.toContain("example.com");
    }
  });

  it("leaves the viewer out of people search", async () => {
    for (const query of ["", "?q=bob"]) {
      const r = await call(search.GET, "GET", { cookie: bob.cookie, query });
      expect(r.json.items.map((u: { username: string }) => u.username)).not.toContain("bob");
    }
  });

  it("lets B find and follow A, without duplicates or self-follows", async () => {
    const found = await call(search.GET, "GET", { cookie: bob.cookie, query: "?q=ali" });
    expect(found.json.items.map((u: { username: string }) => u.username)).toEqual(["alice"]);
    const follow = () => call(followRoute.POST, "POST", { cookie: bob.cookie, params: { user: alice.id } });
    await Promise.all([follow(), follow(), follow()]);
    expect(await mongoose.connection.collection("follows").countDocuments()).toBe(1);
    const self = await call(followRoute.POST, "POST", { cookie: bob.cookie, params: { user: bob.id } });
    expect(self.status).toBe(400);
    const list = await call(followers.GET, "GET", { cookie: bob.cookie, params: { user: alice.id } });
    expect(list.json.items.map((u: { username: string }) => u.username)).toEqual(["bob"]);
  });

  it("shows followers-only wishes in B's feed but never private ones", async () => {
    expect(titles(await call(feed.GET, "GET", { cookie: bob.cookie }))).toEqual(["followers", "public"]);
    expect((await getWish(ids.followers, bob)).status).toBe(200);
    expect((await getWish(ids.private, bob)).status).toBe(404);
    expect(titles(await call(feed.GET, "GET", { cookie: carol.cookie }))).toEqual([]);
  });

  it("shows only public wishes on Explore, even to followers", async () => {
    expect(titles(await call(explore.GET, "GET", { cookie: bob.cookie }))).toEqual(["public"]);
    expect(titles(await call(explore.GET, "GET", { query: "?category=Books" }))).toEqual(["public"]);
    expect(titles(await call(explore.GET, "GET", { query: "?category=Travel" }))).toEqual([]);
  });

  it("lets only the owner edit or delete, and a partial edit keeps other fields", async () => {
    const params = { id: ids.followers };
    const patch = { cookie: bob.cookie, params, body: { title: "hijacked" } };
    expect((await call(wishById.PATCH, "PATCH", patch)).status).toBe(404);
    expect((await call(wishById.DELETE, "DELETE", { cookie: bob.cookie, params })).status).toBe(404);
    const edited = await call(wishById.PATCH, "PATCH", { cookie: alice.cookie, params, body: { title: "edited" } });
    expect(edited.json.wish).toMatchObject({ title: "edited", visibility: "followers", category: "Books" });
    expect((await call(wishById.DELETE, "DELETE", { cookie: alice.cookie, params })).status).toBe(200);
    expect((await getWish(ids.followers, alice)).status).toBe(404);
  });

  it("removes access again after unfollowing", async () => {
    const w = await addWish(alice, { title: "later", visibility: "followers" });
    expect((await getWish(w.id, bob)).status).toBe(200);
    await call(followRoute.DELETE, "DELETE", { cookie: bob.cookie, params: { user: alice.id } });
    expect((await getWish(w.id, bob)).status).toBe(404);
    expect(titles(await call(feed.GET, "GET", { cookie: bob.cookie }))).toEqual([]);
  });

  it("paginates the feed newest first without gaps or repeats", async () => {
    for (let i = 0; i < 15; i++) await addWish(carol, { title: `c${i}`, visibility: "public" });
    await call(followRoute.POST, "POST", { cookie: bob.cookie, params: { user: carol.id } });
    const first = await call(feed.GET, "GET", { cookie: bob.cookie });
    const second = await call(feed.GET, "GET", { cookie: bob.cookie, query: `?cursor=${first.json.nextCursor}` });
    const all = [...first.json.items, ...second.json.items].map((w: { title: string }) => w.title);
    expect(all).toEqual(Array.from({ length: 15 }, (_, i) => `c${14 - i}`));
    expect(second.json.nextCursor).toBeNull();
    expect((await call(feed.GET, "GET", { cookie: bob.cookie, query: "?cursor=junk" })).status).toBe(400);
  });
});

describe("images", () => {
  const png = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");
  const upload = (who: Person, data: Buffer, type = "image/png") => {
    const form = new FormData();
    form.set("file", new File([new Uint8Array(data)], "a.png", { type }));
    return call(uploads.POST, "POST", { cookie: who.cookie, form });
  };
  const fetchImage = async (url: string, who?: Person) =>
    (await call(image.GET, "GET", { cookie: who?.cookie, params: { name: url.split("/").pop()! } })).status;

  it("rejects files that are not really images", async () => {
    expect((await upload(alice, Buffer.from("<script>alert(1)</script>"))).status).toBe(415);
  });

  it("applies the wish's visibility to its image and blocks borrowing it", async () => {
    const { url } = (await upload(alice, png)).json;
    const w = await addWish(alice, { title: "photo", visibility: "private", image: url });
    expect(await fetchImage(url, alice)).toBe(200);
    expect(await fetchImage(url, bob)).toBe(404);
    expect(await fetchImage(url)).toBe(404);

    const stolen = await call(wishes.POST, "POST", {
      cookie: bob.cookie,
      body: { title: "stolen", visibility: "public", image: url },
    });
    expect(stolen.status).toBe(400);

    const params = { id: w.id };
    await call(wishById.PATCH, "PATCH", { cookie: alice.cookie, params, body: { visibility: "followers" } });
    expect(await fetchImage(url, bob)).toBe(404);
    await call(followRoute.POST, "POST", { cookie: bob.cookie, params: { user: alice.id } });
    expect(await fetchImage(url, bob)).toBe(200);

    await call(wishById.DELETE, "DELETE", { cookie: alice.cookie, params });
    expect(await fetchImage(url, alice)).toBe(404);
  });

  it("makes a profile picture public", async () => {
    const { url } = (await upload(alice, png)).json;
    const r = await call(me.PATCH, "PATCH", { cookie: alice.cookie, body: { profileImage: url, bio: "Hi" } });
    expect(r.json.user).toMatchObject({ profileImage: url, bio: "Hi" });
    expect(await fetchImage(url)).toBe(200);
  });
});

describe("passwords", () => {
  const NEXT = "another-long-passphrase";
  const logIn = (identifier: string, password: string) => call(login.POST, "POST", { body: { identifier, password } });
  const whoAmI = async (cookie: string) => (await call(me.GET, "GET", { cookie })).status;
  const ask = async (email: string) => {
    const r = await call(forgot.POST, "POST", { body: { email } });
    await Promise.all(outbox.jobs.splice(0));
    return r;
  };
  const useToken = (token: string, password = NEXT) =>
    call(reset.POST, "POST", { body: { token, password, confirmPassword: password } });

  it("emails a single-use link that changes the password and ends every session", async () => {
    const dave = await signUp("dave");
    const unknown = await ask("nobody@example.com");
    expect(outbox.mail).toHaveLength(0);

    const known = await ask("Dave@example.com");
    expect(known.json).toEqual(unknown.json);
    expect(outbox.mail).toHaveLength(1);
    const token = outbox.mail[0].text.match(/\/reset-password#([\w-]+)/)![1];

    expect((await useToken(token, "short")).status).toBe(400);
    expect((await useToken(token)).status).toBe(200);
    expect((await useToken(token)).status).toBe(400);
    expect(await whoAmI(dave.cookie)).toBe(401);
    expect((await logIn("dave", PASSWORD)).status).toBe(401);
    expect((await logIn("dave", NEXT)).status).toBe(200);
  });

  it("refuses an expired link", async () => {
    outbox.mail.length = 0;
    await ask("dave@example.com");
    await mongoose.connection.collection("users").updateOne({ username: "dave" }, { $set: { resetExpiresAt: new Date(0) } });
    expect((await useToken(outbox.mail[0].text.match(/#([\w-]+)/)![1])).status).toBe(400);
  });

  it("changes a password only with the current one, keeping this session", async () => {
    const erin = await signUp("erin");
    const other = (await logIn("erin", PASSWORD)).cookie!;
    const change = (currentPassword: string) =>
      call(myPassword.POST, "POST", { cookie: erin.cookie, body: { currentPassword, password: NEXT, confirmPassword: NEXT } });

    expect((await change("wrong-password")).status).toBe(400);
    expect((await change(PASSWORD)).status).toBe(200);
    expect(await whoAmI(erin.cookie)).toBe(200);
    expect(await whoAmI(other)).toBe(401);
    expect((await logIn("erin", NEXT)).status).toBe(200);
  });
});

describe("private accounts", () => {
  let pat: Person, fan: Person, wishId: string;
  const followPat = () => call(followRoute.POST, "POST", { cookie: fan.cookie, params: { user: pat.id } });
  const patProfile = async () =>
    (await call(profile.GET, "GET", { cookie: fan.cookie, params: { user: "pat" } })).json.profile;
  const fanFeed = async () => titles(await call(feed.GET, "GET", { cookie: fan.cookie }));

  it("is chosen at sign-up and hides even public wishes", async () => {
    const r = await call(register.POST, "POST", {
      body: {
        username: "pat", email: "pat@example.com", password: PASSWORD, confirmPassword: PASSWORD,
        accountType: "private",
      },
    });
    expect(r.json.user.isPrivate).toBe(true);
    pat = { id: r.json.user.id, cookie: r.cookie! };
    fan = await signUp("fan");
    wishId = (await addWish(pat, { title: "secret telescope", visibility: "public" })).id;

    expect((await getWish(wishId, fan)).status).toBe(404);
    expect(titles(await call(explore.GET, "GET", { cookie: fan.cookie }))).not.toContain("secret telescope");
  });

  it("turns a follow into a request that grants nothing until approved", async () => {
    expect((await followPat()).json).toMatchObject({ following: false, status: "requested" });
    expect(await patProfile()).toMatchObject({ followStatus: "requested", followersCount: 0, wishesCount: 0 });
    expect((await getWish(wishId, fan)).status).toBe(404);
    expect(await fanFeed()).toEqual([]);
    const list = await call(followers.GET, "GET", { cookie: fan.cookie, params: { user: pat.id } });
    expect(list.status).toBe(403);

    const waiting = await call(followRequests.GET, "GET", { cookie: pat.cookie });
    expect(waiting.json.items.map((u: { username: string }) => u.username)).toEqual(["fan"]);
    // Only the person asked can approve.
    const self = await call(followRequest.POST, "POST", { cookie: fan.cookie, params: { user: fan.id } });
    expect(self.status).toBe(404);
  });

  it("opens up once approved", async () => {
    await call(followRequest.POST, "POST", { cookie: pat.cookie, params: { user: fan.id } });
    expect(await patProfile()).toMatchObject({ followStatus: "following", followersCount: 1, wishesCount: 1 });
    expect((await getWish(wishId, fan)).status).toBe(200);
    expect(await fanFeed()).toEqual(["secret telescope"]);
  });

  it("lets waiting requests in when the account goes public", async () => {
    const late = await signUp("late");
    await call(followRoute.POST, "POST", { cookie: late.cookie, params: { user: pat.id } });
    await call(me.PATCH, "PATCH", { cookie: pat.cookie, body: { isPrivate: false } });
    const r = await call(profile.GET, "GET", { cookie: late.cookie, params: { user: "pat" } });
    expect(r.json.profile).toMatchObject({ followStatus: "following", isPrivate: false });
  });
});

describe("chipping in", () => {
  let owner: Person, giver: Person, stranger: Person, wishId: string, giftId: string;
  const chip = (who: Person) => call(chipInRoute.POST, "POST", { cookie: who.cookie, params: { id: wishId } });
  const answer = (who: Person, status: string) =>
    call(giftById.PATCH, "PATCH", { cookie: who.cookie, params: { id: giftId }, body: { status } });
  const say = (who: Person, text: string) =>
    call(messages.POST, "POST", { cookie: who.cookie, params: { id: giftId }, body: { text } });
  const read = (who: Person) => call(giftById.GET, "GET", { cookie: who.cookie, params: { id: giftId } });
  const waiting = async (who: Person) =>
    (await call(notificationCount.GET, "GET", { cookie: who.cookie })).json.count;

  it("notifies the wish owner once", async () => {
    owner = await signUp("owner");
    giver = await signUp("giver");
    stranger = await signUp("stranger");
    wishId = (await addWish(owner, { title: "bicycle", visibility: "public" })).id;

    expect((await chip(owner)).status).toBe(400);
    giftId = (await chip(giver)).json.contribution.id;
    expect((await chip(giver)).json.contribution.id).toBe(giftId);
    expect(await waiting(owner)).toBe(1);
    const list = await call(gifts.GET, "GET", { cookie: owner.cookie });
    expect(list.json.items).toMatchObject([{ status: "pending", isOwner: true, unread: true, person: { username: "giver" } }]);
    expect((await getWish(wishId, giver)).json.wish.contribution).toEqual({ id: giftId, status: "pending" });
  });

  it("allows no chat before the owner accepts, and only the owner can", async () => {
    expect((await say(giver, "hi")).status).toBe(403);
    expect((await answer(giver, "accepted")).status).toBe(403);
    expect((await answer(owner, "accepted")).status).toBe(200);
    expect((await answer(owner, "declined")).status).toBe(409);
    expect(await waiting(owner)).toBe(0);
    expect(await waiting(giver)).toBe(1);
  });

  it("carries a private conversation between the two", async () => {
    await say(giver, "Which colour?");
    expect(await waiting(owner)).toBe(1);
    const r = await read(owner);
    expect(r.json.messages).toMatchObject([{ text: "Which colour?", mine: false }]);
    expect(await waiting(owner)).toBe(0);

    expect((await read(stranger)).status).toBe(404);
    expect((await say(stranger, "me too")).status).toBe(404);
  });

  it("is removed with the wish", async () => {
    await call(wishById.DELETE, "DELETE", { cookie: owner.cookie, params: { id: wishId } });
    expect((await read(giver)).status).toBe(404);
    expect(await mongoose.connection.collection("messages").countDocuments()).toBe(0);
  });

  it("cannot be offered on a wish the viewer cannot see", async () => {
    wishId = (await addWish(owner, { title: "diary", visibility: "private" })).id;
    expect((await chip(stranger)).status).toBe(404);
  });
});
