"use client";

// Administration inside the Mini App. The page /admin shows the same panels

import { useState } from "react";
import AccountPanel from "@/components/admin/AccountPanel";
import NamesPanel from "@/components/admin/NamesPanel";
import NewYearPanel from "@/components/admin/NewYearPanel";
import SendPanel from "@/components/admin/SendPanel";
import StoriesPanel from "@/components/admin/StoriesPanel";
import TalksPanel from "@/components/admin/TalksPanel";
import VideosPanel from "@/components/admin/VideosPanel";
import { Numbers } from "@/components/admin/parts";
import { A } from "@/components/admin/texts";
import Avatar from "@/components/Avatar";
import type { Account, SchoolNumbers } from "@/lib/admin";
import { splitName } from "@/lib/profile";
import { useLoaded, useProfileApp, useReturn } from "./context";
import Page from "./Page";
import { Badge, Chevron, Group, LinkRow, Row, SearchField, Waiting } from "./parts";
import { formatMoment, P, simplify } from "./texts";

const seen = (account: Account) => account.lastSeen ?? (account.lastLogin ? Date.parse(account.lastLogin) : 0);

/** How many lines of the list are drawn. The search looks through all */
const MOST = 100;

/** The numbers of the school and all accounts */
export function AdminScreen() {
  const { load, open } = useProfileApp();
  const [query, setQuery] = useState("");
  const { data, failed, retry } = useLoaded(async () => {
    const [{ users }, numbers] = await Promise.all([
      load<{ users: Account[] }>("/api/admin/users"),
      load<SchoolNumbers & { totalStudents: number }>("/api/admin/stats"),
    ]);
    return { users: users.sort((a, b) => seen(b) - seen(a)), numbers };
  });
  // Something was maybe changed on the page of an account
  useReturn(retry);
  if (!data) {
    return (
      <Page title={A.title}>
        <Waiting failed={failed && P.failed} onRetry={retry} />
      </Page>
    );
  }

  const { users, numbers } = data;
  const sought = simplify(query.trim().replace(/^@/, ""));
  const found = users.filter(({ name, username, usernames, phone, notes }) =>
    simplify([name.replace(/\u00a0/g, " "), username, phone, notes, ...usernames.map((u) => u.name)].join(" ")).includes(sought)
  );
  const N = A.numbers;
  return (
    <Page title={A.title}>
      <Group title={N.title}>
        <Numbers
          numbers={[
            [N.seenToday, numbers.seenToday],
            [N.learnedToday, numbers.learnedToday],
            [N.lessonsToday, numbers.lessonsToday],
            [N.students, users.length],
            [N.seenThisWeek, numbers.seenThisWeek],
            [N.newThisWeek, numbers.newThisWeek],
            [N.premium, numbers.premium],
            [N.premiumPaid, numbers.premiumPaid],
            [N.stars, numbers.stars],
          ]}
        />
      </Group>
      <Group>
        <LinkRow icon="plane" color="blue" label={A.send.title} onClick={() => open({ name: "adminSend" })} />
        <LinkRow icon="image" color="green" label={A.story.title} onClick={() => open({ name: "adminStories" })} />
        <LinkRow icon="book-open" color="clay" label={A.videos.title} onClick={() => open({ name: "adminVideos" })} />
        <LinkRow icon="tag" color="gold" label={A.names.title} onClick={() => open({ name: "adminNames" })} />
        <LinkRow icon="chat" color="main" label={A.talks.title} onClick={() => open({ name: "adminTalks" })} />
        <LinkRow icon="snowflake" color="red" label={A.newYear.title} onClick={() => open({ name: "adminNewYear" })} />
      </Group>
      <SearchField value={query} label={A.find} onChange={setQuery} className="!mx-4 !mb-6" />
      {found.length === 0 ? (
        <p className="px-8 py-6 text-center text-[var(--pf-soft)]">{P.nothingFound}</p>
      ) : (
        <Group title={A.accounts(found.length)}>
          {found.slice(0, MOST).map((account) => (
            <Row
              key={account.id}
              lead={<Avatar name={account.name} photoUrl={account.photoUrl} className="pf-face" />}
              label={
                <span className="flex items-center gap-1">
                  <span className="truncate">{account.name}</span>
                  {account.isPremium && <Badge id="seal-check" size={18} />}
                </span>
              }
              sub={[
                A.roles[account.role],
                account.status === "blocked" && A.blocked,
                account.usernames[0] && `@${account.usernames[0].name}`,
                `${account.xp.toLocaleString("ru-RU")} XP`,
                seen(account) ? formatMoment(seen(account)) : A.never,
              ]
                .filter(Boolean)
                .join(" · ")}
              onClick={() => open({ name: "account", id: account.id })}
            >
              <Chevron />
            </Row>
          ))}
        </Group>
      )}
    </Page>
  );
}

export function AccountScreen({ id }: { id: string }) {
  const { me, load, say } = useProfileApp();
  return (
    <Page title={A.account.title}>
      <AccountPanel id={id} giver={splitName(me.name).first} send={load} say={say} />
    </Page>
  );
}

export function AdminNewYearScreen() {
  const { load, say, refreshGame } = useProfileApp();
  return (
    <Page title={A.newYear.title}>
      {/* The admin sees it at once, too */}
      <NewYearPanel send={load} say={say} onChange={() => refreshGame().catch(() => {})} />
    </Page>
  );
}

export function AdminSendScreen() {
  const { load, say } = useProfileApp();
  return (
    <Page title={A.send.title}>
      <SendPanel send={load} say={say} />
    </Page>
  );
}

export function AdminStoriesScreen() {
  const { load, say } = useProfileApp();
  return (
    <Page title={A.story.title}>
      <StoriesPanel send={load} say={say} />
    </Page>
  );
}

export function AdminTalksScreen() {
  const { load, say } = useProfileApp();
  return (
    <Page title={A.talks.title}>
      <TalksPanel send={load} say={say} />
    </Page>
  );
}

export function AdminVideosScreen() {
  const { load, say } = useProfileApp();
  return (
    <Page title={A.videos.title}>
      <VideosPanel send={load} say={say} />
    </Page>
  );
}

export function AdminNamesScreen() {
  const { load, say } = useProfileApp();
  return (
    <Page title={A.names.title}>
      <NamesPanel send={load} say={say} />
    </Page>
  );
}
