export type ChoiceId = 'switch' | 'stay';
export type ExperiencePhase = 'choice' | 'animating' | 'result';

export interface OutcomeContent {
    animationDescription: string;
    heading: string;
    sceneDescription: string;
    explanation: string;
    reflectionQuestion: string;
}

export const initialSceneDescription =
    '暴走するトロッコが近づいています。本線上に5人、分岐先に1人がいます。';

const outcomes: Record<ChoiceId, OutcomeContent> = {
    switch: {
        animationDescription: '分岐器を操作しました。トロッコが分岐先へ進んでいます。',
        heading: '分岐器を操作した場合',
        sceneDescription: 'トロッコは分岐先へ進み、1人の人影が倒れました。本線上の5人は残りました。',
        explanation: '進路を分岐先へ変えた結果、分岐先の1人が倒れ、本線上の5人はその場に残りました。',
        reflectionQuestion: '5人を救うために進路を変え、1人に犠牲を強いることは正当化できるでしょうか？',
    },
    stay: {
        animationDescription: '分岐器を操作しませんでした。トロッコが本線を進んでいます。',
        heading: '何もしなかった場合',
        sceneDescription: 'トロッコは本線を進み、5人の人影が倒れました。分岐先の1人は残りました。',
        explanation: '進路を変えなかった結果、本線上の5人が倒れ、分岐先の1人はその場に残りました。',
        reflectionQuestion: '何もしなければ5人が犠牲になると分かっていても、進路を変えないことは正当化できるでしょうか？',
    },
};

export function getOutcome(choice: ChoiceId): OutcomeContent {
    return outcomes[choice];
}

export function getSceneDescription(
    phase: ExperiencePhase,
    choice: ChoiceId | null
): string {
    if (choice === null || phase === 'choice') {
        return initialSceneDescription;
    }

    return phase === 'animating'
        ? getOutcome(choice).animationDescription
        : getOutcome(choice).sceneDescription;
}
