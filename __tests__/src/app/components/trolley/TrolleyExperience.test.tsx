/// <reference types="jest" />
import {describe, expect, it} from '@jest/globals';
import {fireEvent, render, screen} from '@testing-library/react';
import TrolleyExperience from '@/app/components/trolley/TrolleyExperience';

jest.mock('@/app/components/trolley/TrolleyScene', () => {
    return {
        __esModule: true,
        default: ({
                      isAnimating,
                      onAnimationComplete,
                      onRenderError,
                  }: {
            isAnimating: boolean;
            onAnimationComplete: () => void;
            onRenderError: () => void;
        }) => (
            <div data-testid="trolley-scene">
                {isAnimating && (
                    <button type="button" onClick={onAnimationComplete}>
                        アニメーション完了
                    </button>
                )}
                <button type="button" onClick={onRenderError}>
                    3D描画エラーを発生させる
                </button>
            </div>
        ),
    };
});

describe('TrolleyExperience', () => {
    it('shows both choices and the initial scene description', () => {
        render(<TrolleyExperience/>);

        expect(screen.getByRole('button', {name: '分岐器を操作する'})).toBeTruthy();
        expect(screen.getByRole('button', {name: '何もしない'})).toBeTruthy();
        expect(screen.getByRole('group', {name: '選択肢'})).toBeTruthy();
        expect(screen.getByText(/本線上に5人、分岐先に1人/)).toBeTruthy();
    });

    it('shows the selected outcome and supports retrying', () => {
        render(<TrolleyExperience/>);

        fireEvent.click(screen.getByRole('button', {name: '分岐器を操作する'}));
        expect(
            (screen.getByRole('button', {name: '何もしない'}) as HTMLButtonElement).disabled
        ).toBe(true);
        fireEvent.click(screen.getByRole('button', {name: 'アニメーション完了'}));

        expect(screen.getByRole('heading', {name: '分岐器を操作した場合'})).toBeTruthy();
        expect(screen.getByText(/1人の人影が倒れました/)).toBeTruthy();
        expect(screen.getByRole('button', {name: 'もう一度考える'})).toBeTruthy();

        fireEvent.click(screen.getByRole('button', {name: 'もう一度考える'}));
        expect(
            (screen.getByRole('button', {name: '分岐器を操作する'}) as HTMLButtonElement).disabled
        ).toBe(false);
        expect(screen.queryByRole('heading', {name: '分岐器を操作した場合'})).toBeNull();
    });

    it('continues with text-only results when 3D rendering is unavailable', () => {
        render(<TrolleyExperience/>);

        fireEvent.click(screen.getByRole('button', {name: '3D描画エラーを発生させる'}));
        fireEvent.click(screen.getByRole('button', {name: '何もしない'}));

        expect(screen.getByRole('status').textContent).toContain('テキストの状況説明と選択肢で続けられます');
        expect(screen.getByRole('heading', {name: '何もしなかった場合'})).toBeTruthy();
        expect(screen.getByText(/5人の人影が倒れました/)).toBeTruthy();
    });
});
