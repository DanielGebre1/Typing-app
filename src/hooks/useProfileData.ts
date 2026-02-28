import { useEffect, useState, useMemo } from "react";
import { useAuthStore } from "../store/auth.store";
import { getMyResults, type TestResult } from "../api/results.api";

import type { User } from "../api/auth.api";

export interface ProfileStats {
    totalTests: number;
    averageWpm: number;
    bestWpm: number;
    averageAccuracy: number;
    totalTypingTime: number; // in seconds
    improvementPercentage: number | null; // null if < 2 tests
}

export interface UseProfileDataResult {
    user: User | null;
    results: TestResult[];
    stats: ProfileStats;
    isLoading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
}

export function useProfileData(): UseProfileDataResult {
    const { user } = useAuthStore();
    const [results, setResults] = useState<TestResult[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProfileData = async () => {
        if (!user) {
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const data = await getMyResults();
            // Ensure results are sorted by date (newest first)
            const sortedData = [...data].sort(
                (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
            setResults(sortedData);
        } catch (err: any) {
            const message =
                err.response?.data?.message ?? err.message ?? "Failed to load profile data.";
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProfileData();
    }, [user]);

    const stats = useMemo<ProfileStats>(() => {
        if (results.length === 0) {
            return {
                totalTests: 0,
                averageWpm: 0,
                bestWpm: 0,
                averageAccuracy: 0,
                totalTypingTime: 0,
                improvementPercentage: null,
            };
        }

        let totalWpm = 0;
        let maxWpm = 0;
        let totalAccuracy = 0;
        let totalTime = 0;

        results.forEach((r) => {
            totalWpm += r.wpm;
            if (r.wpm > maxWpm) maxWpm = r.wpm;
            totalAccuracy += r.accuracy;
            totalTime += r.duration;
        });

        const totalTests = results.length;
        const averageWpm = totalWpm / totalTests;
        const averageAccuracy = totalAccuracy / totalTests;

        // calculate improvement percentage using oldest vs newest
        let improvementPercentage = null;
        if (totalTests > 1) {
            const oldestTest = results[totalTests - 1]; // because sorted newest first
            const newestTest = results[0];

            const oldestWpm = oldestTest.wpm;
            const newestWpm = newestTest.wpm;

            if (oldestWpm > 0) {
                improvementPercentage = ((newestWpm - oldestWpm) / oldestWpm) * 100;
            }
        }

        return {
            totalTests,
            averageWpm,
            bestWpm: maxWpm,
            averageAccuracy,
            totalTypingTime: totalTime,
            improvementPercentage,
        };
    }, [results]);

    return {
        user,
        results,
        stats,
        isLoading,
        error,
        refresh: fetchProfileData,
    };
}
