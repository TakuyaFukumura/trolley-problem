import {describe, expect, it} from '@jest/globals';
import {getOutcome, getSceneDescription, initialSceneDescription} from '@/app/components/trolley/scenario';

describe('trolley scenario outcomes', () => {
    it('switching the track leads to the one-person outcome', () => {
        const outcome = getOutcome('switch');

        expect(outcome.sceneDescription).toContain('1人');
        expect(outcome.sceneDescription).toContain('5人');
        expect(outcome.heading).toBe('分岐器を操作した場合');
    });

    it('leaving the switch alone leads to the five-person outcome', () => {
        const outcome = getOutcome('stay');

        expect(outcome.sceneDescription).toContain('5人');
        expect(outcome.sceneDescription).toContain('1人');
        expect(outcome.heading).toBe('何もしなかった場合');
    });

    it('describes the initial situation before a choice', () => {
        expect(getSceneDescription('choice', null)).toBe(initialSceneDescription);
    });

    it('announces the result only after the animation is complete', () => {
        expect(getSceneDescription('animating', 'switch')).toContain('分岐先へ進んでいます');
        expect(getSceneDescription('result', 'switch')).toContain('1人の人影が倒れました');
    });
});
