/**
 * Spaced Repetition System based on SuperMemo-2 logic.
 * Calculates the next review date and updated SRS properties given a grade.
 * 
 * Grades:
 * 1: Again (Complete failure to recall)
 * 2: Hard (Recalled, but with serious difficulty)
 * 3: Good (Recalled well)
 * 4: Easy (Perfect recall)
 */

/** En uzun tekrar araligi (gun). Tavan kademeli acilir - asagiya bak. */
export const MAX_INTERVAL = 60;

export function calculateNextReview(grade, currentRepetition, currentInterval, currentEaseFactor) {
    let newRepetition;
    let newInterval;
    let newEaseFactor;

    // Calculate new Ease Factor
    // EF' = EF + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02))
    // We offset SuperMemo grades (0-5) to our 1-4 scale roughly:
    // Again=0, Hard=2, Good=4, Easy=5
    let smGrade = 0;
    if (grade === 1) smGrade = 0;
    else if (grade === 2) smGrade = 2;
    else if (grade === 3) smGrade = 4;
    else if (grade === 4) smGrade = 5;

    newEaseFactor = currentEaseFactor + (0.1 - (5 - smGrade) * (0.08 + (5 - smGrade) * 0.02));
    if (newEaseFactor < 1.3) newEaseFactor = 1.3;

    // If failed (Again)
    if (grade === 1) {
        newRepetition = 0;
        newInterval = 1; // 1 day interval
    } else {
        newRepetition = currentRepetition + 1;

        // Zorunlu ilk 3 adim
        if (newRepetition === 1) {
            newInterval = 1; // 1 gun sonra
        } else if (newRepetition === 2) {
            newInterval = 3; // 3 gun sonra
        } else if (newRepetition === 3) {
            newInterval = 6; // 6 gun sonra
        } else {
            // Tavan kademeli acilir: bir kelime ne kadar cok basarili tekrar
            // gormusse o kadar uzun araliga izin verilir. Boylece 4-5 tekrardan
            // sonra kelime birden 60 gun sonraya atilmaz, aralik yavas yavas buyur.
            //   4. tekrar -> en cok 16 gun      8. tekrar -> en cok 48 gun
            //   5. tekrar -> en cok 24 gun      9. tekrar -> en cok 56 gun
            //   6. tekrar -> en cok 32 gun     10+       -> en cok 60 gun
            const tavan = Math.min(MAX_INTERVAL, 8 * (newRepetition - 2));

            if (grade === 4) { // Kusursuz
                newInterval = Math.min(tavan, Math.round(currentInterval * newEaseFactor));
            } else if (grade === 3) { // Net Bildim - tavanin biraz altinda kalir
                newInterval = Math.min(Math.round(tavan * 0.7), Math.round(currentInterval * 1.5));
            } else if (grade === 2) { // Düşündürdü - sik tekrar
                newInterval = Math.min(10, Math.max(1, Math.round(currentInterval * 1.2)));
            } else {
                newInterval = Math.min(tavan, Math.round(currentInterval * newEaseFactor));
            }

            // Aralik hicbir zaman kucumesin (grade 3-4 icin)
            if (grade >= 3 && newInterval < currentInterval) newInterval = currentInterval;
        }
    }

    // Calculate the actual next date
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + newInterval);

    // Return the new state
    return {
        repetition: newRepetition,
        interval: newInterval,
        easeFactor: newEaseFactor,
        nextReview: nextDate.toISOString()
    };
}
