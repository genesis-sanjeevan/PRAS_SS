"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AppRole, Assessment } from "@/lib/types";
import { WEIGHT_PROFILES } from "@/lib/data";
import { blankDraft } from "@/lib/scoring";

interface AppContextValue {
  role: AppRole;
  setRole: (role: AppRole) => void;
  assessments: Assessment[];
  draft: Assessment;
  setDraft: (draft: Assessment) => void;
  currentCategory: number;
  setCurrentCategory: (n: number) => void;
  weightProfiles: Record<string, Record<string, number>>;
  setWeightProfiles: (p: Record<string, Record<string, number>>) => void;
  upsertDraft: () => void;
  saveAssessment: (a: Assessment) => Promise<void>;
  resetDraft: () => void;
  token: string | null;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEY = "synergy-squad-state";

function loadState() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const saved = loadState();
  const [role, setRole] = useState<AppRole>(saved?.role ?? "Trainer");
  const [assessments, setAssessments] = useState<Assessment[]>(saved?.assessments ?? []);
  const [draft, setDraft] = useState<Assessment>(saved?.draft ?? blankDraft());
  const [currentCategory, setCurrentCategory] = useState(saved?.currentCategory ?? 0);
  const [weightProfiles, setWeightProfiles] = useState<Record<string, Record<string, number>>>(
    saved?.weightProfiles ?? JSON.parse(JSON.stringify(WEIGHT_PROFILES))
  );
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ role, assessments, draft, currentCategory, weightProfiles })
    );
  }, [role, assessments, draft, currentCategory, weightProfiles]);

  useEffect(() => {
    fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "demo@synergysquad.local", password: "demo" }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.token) setToken(data.token);
      })
      .catch(() => {});
  }, []);

  const upsertDraft = useCallback(() => {
    setAssessments((prev) => {
      const copy = JSON.parse(JSON.stringify(draft)) as Assessment;
      const idx = prev.findIndex((a) => a.id === copy.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = copy;
        return next;
      }
      return [...prev, copy];
    });
  }, [draft]);

  const saveAssessment = useCallback(
    async (a: Assessment) => {
      setAssessments((prev) => {
        const idx = prev.findIndex((x) => x.id === a.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = a;
          return next;
        }
        return [...prev, a];
      });
      if (token) {
        await fetch("/api/assessments", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(a),
        }).catch(() => {});
      }
    },
    [token]
  );

  const resetDraft = useCallback(() => {
    setDraft(blankDraft());
    setCurrentCategory(0);
  }, []);

  const value = useMemo(
    () => ({
      role,
      setRole,
      assessments,
      draft,
      setDraft,
      currentCategory,
      setCurrentCategory,
      weightProfiles,
      setWeightProfiles,
      upsertDraft,
      saveAssessment,
      resetDraft,
      token,
    }),
    [
      role,
      assessments,
      draft,
      currentCategory,
      weightProfiles,
      upsertDraft,
      saveAssessment,
      resetDraft,
      token,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
