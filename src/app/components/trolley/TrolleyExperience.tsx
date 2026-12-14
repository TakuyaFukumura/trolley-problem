'use client';

import {useCallback, useEffect, useRef, useState} from 'react';
import TrolleyScene from './TrolleyScene';
import {
    getOutcome,
    getSceneDescription,
    type ChoiceId,
    type ExperiencePhase,
} from './scenario';

export default function TrolleyExperience() {
    const [phase, setPhase] = useState<ExperiencePhase>('choice');
    const [choice, setChoice] = useState<ChoiceId | null>(null);
    const [sceneUnavailable, setSceneUnavailable] = useState(false);
    const resultHeadingRef = useRef<HTMLHeadingElement>(null);

    const handleAnimationComplete = useCallback(() => {
        setPhase((current) => current === 'animating' ? 'result' : current);
    }, []);

    const handleSceneUnavailable = useCallback(() => {
        setSceneUnavailable(true);
        setPhase((current) => current === 'animating' ? 'result' : current);
    }, []);

    useEffect(() => {
        if (phase === 'result') {
            resultHeadingRef.current?.focus();
        }
    }, [phase]);

    const handleChoice = (nextChoice: ChoiceId) => {
        setChoice(nextChoice);
        setPhase(sceneUnavailable ? 'result' : 'animating');
    };

    const handleRetry = () => {
        setChoice(null);
        setPhase('choice');
    };

    const result = phase === 'result' && choice !== null
        ? getOutcome(choice)
        : null;

    return (
        <main className="experience-shell">
            <header className="experience-heading">
                <p className="experience-eyebrow">倫理的な問いを考える</p>
                <h1>トロッコ問題</h1>
                <p className="experience-intro">
                    暴走するトロッコを前に、あなたならどうしますか。
                </p>
            </header>

            <section className="experience-scene" aria-label="トロッコ問題の場面">
                <div className="scene-frame">
                    <TrolleyScene
                        choice={choice}
                        isAnimating={phase === 'animating'}
                        onAnimationComplete={handleAnimationComplete}
                        onRenderError={handleSceneUnavailable}
                    />
                    {phase !== 'result' && (
                        <div className="choice-controls" role="group" aria-label="選択肢">
                            <button
                                type="button"
                                className="choice-button choice-button-primary"
                                disabled={phase === 'animating'}
                                onClick={() => handleChoice('switch')}
                            >
                                分岐器を操作する
                            </button>
                            <button
                                type="button"
                                className="choice-button"
                                disabled={phase === 'animating'}
                                onClick={() => handleChoice('stay')}
                            >
                                何もしない
                            </button>
                        </div>
                    )}
                </div>

                <div className="scene-description" aria-live="polite" aria-atomic="true">
                    <span className="scene-description-label">状況</span>
                    <p>{getSceneDescription(phase, choice)}</p>
                </div>
            </section>

            {sceneUnavailable && (
                <p className="scene-fallback-notice" role="status">
                    3Dシーンを表示できません。テキストの状況説明と選択肢で続けられます。
                </p>
            )}

            {result && (
                <section className="result-panel" aria-labelledby="result-heading">
                    <p className="result-eyebrow">選択の結果</p>
                    <h2 id="result-heading" ref={resultHeadingRef} tabIndex={-1}>
                        {result.heading}
                    </h2>
                    <p className="result-explanation">{result.explanation}</p>
                    <div className="reflection-card">
                        <h3>考えてみる</h3>
                        <p>{result.reflectionQuestion}</p>
                    </div>
                    <button type="button" className="retry-button" onClick={handleRetry}>
                        もう一度考える
                    </button>
                </section>
            )}
        </main>
    );
}
