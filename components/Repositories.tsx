"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PrivateBadge } from "@/components/PrivateBadge";
import { useOrgParam, withOrg } from "@/lib/useOrgParam";
import { formatNumber } from "@/lib/utils/format";
import { formatRelativeTime } from "@/lib/utils/time";

interface RepoItem {
  name: string;
  fullName: string;
  lastPushAt: string | null;
  isPrivate: boolean;
  commitsThisWeek: number;
  topContributorThisWeek: {
    username: string;
    avatarUrl: string | null;
    commits: number;
  } | null;
}

export function Repositories() {
  const [repos, setRepos] = useState<RepoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const org = useOrgParam();

  useEffect(() => {
    const fetchRepos = async () => {
      try {
        const res = await fetch(withOrg("/api/repositories", org));
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setRepos(data);
      } catch (err) {
        console.error("Error fetching repositories:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRepos();
    const interval = setInterval(fetchRepos, 60000);
    return () => clearInterval(interval);
  }, [org]);

  return (
    <section
      id="repositories"
      className="py-12 md:py-20 px-4 md:px-6 bg-[#171717]/20 grid-bg scroll-mt-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 md:mb-8">
          <h2 className="font-display text-2xl md:text-3xl font-black text-white mb-2 uppercase tracking-tight">
            [Repositories]
          </h2>
          <p className="text-sm md:text-base text-[#737373] font-mono uppercase tracking-widest">
            Where the team is shipping // click a repo for commits and top
            contributors
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="h-32 bg-[#171717] border-2 border-[#333] animate-pulse"
              />
            ))}
          </div>
        ) : repos.length === 0 ? (
          <div className="text-center py-20 border-2 border-[#333] bg-[#171717]/30">
            <div className="font-display text-6xl font-black text-[#737373]/20 mb-4">
              NULL
            </div>
            <div className="text-xl text-white font-black mb-2 uppercase">
              No repositories yet
            </div>
            <div className="text-[#737373] font-mono uppercase tracking-widest text-sm">
              Repositories appear here after the first push to main
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {repos.map((repo) => {
              const cardClass = `block p-4 md:p-5 bg-[#171717] border-2 border-[#333] transition-colors group ${repo.isPrivate ? "cursor-default" : "hover:border-[#FFD800]/50"}`;
              const cardContent = (
                <>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <span
                      className={`font-display font-black text-white text-lg truncate transition-colors uppercase ${repo.isPrivate ? "blur-sm select-none" : "group-hover:text-[#FFD800]"}`}
                    >
                      {repo.name}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      {repo.isPrivate && <PrivateBadge />}
                      {repo.commitsThisWeek > 0 && (
                        <span className="shrink-0 text-xs font-black uppercase bg-[#FFD800]/10 text-[#FFD800] border-2 border-[#FFD800]/20 px-2 py-0.5">
                          {formatNumber(repo.commitsThisWeek)} this week
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-sm text-[#737373] font-mono uppercase tracking-wider">
                    <span>
                      {repo.lastPushAt
                        ? formatRelativeTime(repo.lastPushAt)
                        : "—"}
                    </span>
                    {repo.topContributorThisWeek && (
                      <div className="flex items-center gap-1.5 min-w-0">
                        {repo.topContributorThisWeek.avatarUrl ? (
                          <img
                            src={repo.topContributorThisWeek.avatarUrl}
                            alt=""
                            className="w-5 h-5 rounded-full shrink-0"
                          />
                        ) : (
                          <div className="w-5 h-5 rounded-full bg-[#262626] shrink-0 flex items-center justify-center text-[10px] font-bold text-[#FFD800] border-2 border-[#333]">
                            {repo.topContributorThisWeek.username[0]?.toUpperCase() ??
                              "?"}
                          </div>
                        )}
                        <span className="truncate text-[#A3A3A3]">
                          {repo.topContributorThisWeek.username}
                        </span>
                      </div>
                    )}
                  </div>
                </>
              );
              return repo.isPrivate ? (
                <div key={repo.name} className={cardClass}>
                  {cardContent}
                </div>
              ) : (
                <Link
                  key={repo.name}
                  href={`/repositories/${encodeURIComponent(repo.name)}`}
                  className={cardClass}
                >
                  {cardContent}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
