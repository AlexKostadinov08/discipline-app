import { toDateString } from './dates';

export function calculateStreak(proofs) {
    const provedDays = new Set(proofs.map((proof) => toDateString(new Date(proof.created_at))));

    const day = new Date();

    if (!provedDays.has(toDateString(day))) {
        day.setDate(day.getDate() - 1);
    }

    let streak = 0;

    while (provedDays.has(toDateString(day))) {
        streak += 1;
        day.setDate(day.getDate() - 1);
    }

    return streak;
}
