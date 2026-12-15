'use client';

import {useEffect, useRef} from 'react';
import * as THREE from 'three';
import type {ChoiceId} from './scenario';

interface TrolleySceneProps {
    readonly choice: ChoiceId | null;
    readonly isAnimating: boolean;
    readonly onAnimationComplete: () => void;
    readonly onRenderError: () => void;
}

interface Person {
    group: THREE.Group;
    hitAt: number;
}

interface Animation {
    choice: ChoiceId;
    startedAt: number;
    duration: number;
    onComplete: () => void;
}

interface SceneWorld {
    scene: THREE.Scene;
    camera: THREE.OrthographicCamera;
    renderer: THREE.WebGLRenderer;
    trolley: THREE.Group;
    lever: THREE.Group;
    mainPeople: Person[];
    branchPerson: THREE.Group;
    animation: Animation | null;
}

const ANIMATION_DURATION = 2600;

function createTrack(
    scene: THREE.Scene,
    start: THREE.Vector3,
    end: THREE.Vector3,
    railMaterial: THREE.Material,
    sleeperMaterial: THREE.Material
) {
    const direction = end.clone().sub(start);
    const length = direction.length();
    direction.normalize();
    const perpendicular = new THREE.Vector3(-direction.z, 0, direction.x);
    const rotation = -Math.atan2(direction.z, direction.x);

    for (const offset of [-0.52, 0.52]) {
        const rail = new THREE.Mesh(
            new THREE.BoxGeometry(length, 0.11, 0.14),
            railMaterial
        );
        rail.position.copy(start).add(end).multiplyScalar(0.5);
        rail.position.addScaledVector(perpendicular, offset);
        rail.position.y = 0.08;
        rail.rotation.y = rotation;
        rail.castShadow = true;
        rail.receiveShadow = true;
        scene.add(rail);
    }

    for (let distance = 0; distance <= length; distance += 0.48) {
        const sleeper = new THREE.Mesh(
            new THREE.BoxGeometry(0.2, 0.08, 1.6),
            sleeperMaterial
        );
        sleeper.position.copy(start).addScaledVector(direction, distance);
        sleeper.position.y = 0.02;
        sleeper.rotation.y = rotation;
        sleeper.receiveShadow = true;
        scene.add(sleeper);
    }
}

function createPerson(material: THREE.Material): THREE.Group {
    const person = new THREE.Group();
    const torso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.2, 0.62, 8),
        material
    );
    torso.position.y = 0.62;
    torso.castShadow = true;
    person.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), material);
    head.position.y = 1.08;
    head.castShadow = true;
    person.add(head);

    for (const side of [-1, 1]) {
        const arm = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.07, 0.48, 6),
            material
        );
        arm.position.set(side * 0.22, 0.67, 0);
        arm.rotation.z = side * -0.22;
        person.add(arm);

        const leg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.07, 0.08, 0.42, 6),
            material
        );
        leg.position.set(side * 0.1, 0.21, 0);
        person.add(leg);
    }

    return person;
}

function createTrolley(): THREE.Group {
    const trolley = new THREE.Group();
    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: '#985748',
        roughness: 0.72,
        metalness: 0.08,
    });
    const darkMaterial = new THREE.MeshStandardMaterial({
        color: '#343a38',
        roughness: 0.8,
    });
    const windowMaterial = new THREE.MeshStandardMaterial({
        color: '#d9ded6',
        roughness: 0.45,
    });

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.52, 0.78),
        bodyMaterial
    );
    body.position.y = 0.53;
    body.castShadow = true;
    trolley.add(body);

    const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.38, 0.66),
        bodyMaterial
    );
    cabin.position.set(0.22, 0.96, 0);
    cabin.castShadow = true;
    trolley.add(cabin);

    const window = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, 0.2, 0.48),
        windowMaterial
    );
    window.position.set(0.5, 0.97, 0);
    trolley.add(window);

    for (const x of [-0.42, 0.42]) {
        for (const z of [-0.42, 0.42]) {
            const wheel = new THREE.Mesh(
                new THREE.CylinderGeometry(0.17, 0.17, 0.12, 12),
                darkMaterial
            );
            wheel.position.set(x, 0.18, z);
            wheel.rotation.x = Math.PI / 2;
            wheel.castShadow = true;
            trolley.add(wheel);
        }
    }

    return trolley;
}

function createLever(scene: THREE.Scene): THREE.Group {
    const lever = new THREE.Group();
    lever.position.set(-0.25, 0.08, 0.88);

    const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.22, 0.18, 10),
        new THREE.MeshStandardMaterial({color: '#8a6e52', roughness: 0.85})
    );
    base.position.y = 0.09;
    lever.add(base);

    const handle = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.85, 0.12),
        new THREE.MeshStandardMaterial({color: '#665a4d', roughness: 0.72})
    );
    handle.position.y = 0.55;
    handle.castShadow = true;
    lever.add(handle);

    const grip = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 10, 8),
        new THREE.MeshStandardMaterial({color: '#985748', roughness: 0.7})
    );
    grip.position.set(0, 1.0, 0);
    lever.add(grip);

    scene.add(lever);
    return lever;
}

function buildWorld(renderer: THREE.WebGLRenderer): SceneWorld {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#dfe6dc');

    const camera = new THREE.OrthographicCamera(-8, 8, 5, -5, 0.1, 80);
    camera.position.set(8, 12, 16);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.HemisphereLight('#fffaf0', '#879184', 2.1));
    const sunlight = new THREE.DirectionalLight('#fff2d6', 2.5);
    sunlight.position.set(-5, 11, 7);
    sunlight.castShadow = true;
    scene.add(sunlight);

    const ground = new THREE.Mesh(
        new THREE.BoxGeometry(16, 0.28, 10),
        new THREE.MeshStandardMaterial({color: '#aab6a7', roughness: 0.94})
    );
    ground.position.y = -0.15;
    ground.receiveShadow = true;
    scene.add(ground);

    const railMaterial = new THREE.MeshStandardMaterial({
        color: '#57625e',
        roughness: 0.52,
        metalness: 0.45,
    });
    const sleeperMaterial = new THREE.MeshStandardMaterial({
        color: '#70695d',
        roughness: 0.9,
    });

    createTrack(
        scene,
        new THREE.Vector3(-6, 0, 0),
        new THREE.Vector3(5.4, 0, 0),
        railMaterial,
        sleeperMaterial
    );
    createTrack(
        scene,
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(3.8, 0, -2.85),
        railMaterial,
        sleeperMaterial
    );

    const personMaterial = new THREE.MeshStandardMaterial({
        color: '#303633',
        roughness: 0.88,
    });
    const mainPeople = [1.1, 1.8, 2.5, 3.2, 3.9].map((x, index) => {
        const group = createPerson(personMaterial);
        group.position.set(x, 0.04, index % 2 === 0 ? 0.05 : -0.05);
        group.rotation.y = index % 2 === 0 ? 0 : 0.16;
        scene.add(group);
        return {group, hitAt: (x + 5) / 10.2};
    });

    const branchPerson = createPerson(personMaterial);
    branchPerson.position.set(2.3, 0.04, -1.7);
    branchPerson.rotation.y = 0.7;
    scene.add(branchPerson);

    const trolley = createTrolley();
    trolley.position.set(-5, 0.04, 0);
    scene.add(trolley);

    const lever = createLever(scene);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    return {
        scene,
        camera,
        renderer,
        trolley,
        lever,
        mainPeople,
        branchPerson,
        animation: null,
    };
}

function resizeWorld(world: SceneWorld, width: number, height: number) {
    const safeWidth = Math.max(width, 1);
    const safeHeight = Math.max(height, 1);
    const aspect = safeWidth / safeHeight;
    const viewWidth = Math.max(15, aspect * 10);
    const viewHeight = viewWidth / aspect;

    world.camera.left = -viewWidth / 2;
    world.camera.right = viewWidth / 2;
    world.camera.top = viewHeight / 2;
    world.camera.bottom = -viewHeight / 2;
    world.camera.updateProjectionMatrix();
    world.renderer.setSize(safeWidth, safeHeight, false);
}

function resetWorld(world: SceneWorld) {
    world.trolley.position.set(-5, 0.04, 0);
    world.trolley.rotation.set(0, 0, 0);
    world.lever.rotation.set(0, 0, 0);
    world.mainPeople.forEach(({group}) => {
        group.rotation.x = 0;
        group.rotation.z = 0;
    });
    world.branchPerson.rotation.x = 0;
    world.branchPerson.rotation.z = 0;
}

function easeOut(value: number) {
    const clamped = THREE.MathUtils.clamp(value, 0, 1);
    return 1 - Math.pow(1 - clamped, 3);
}

function updateAnimation(world: SceneWorld, animation: Animation, progress: number) {
    if (animation.choice === 'stay') {
        world.trolley.position.x = -5 + 10.2 * progress;
        world.trolley.position.z = 0;

        for (const {group, hitAt} of world.mainPeople) {
            group.rotation.z = -1.25 * easeOut((progress - hitAt) / 0.085);
        }
        return;
    }

    const junctionProgress = 5 / 9.5;
    if (progress <= junctionProgress) {
        world.trolley.position.x = -5 + (5 / junctionProgress) * progress;
        world.trolley.position.z = 0;
    } else {
        const branchProgress = (progress - junctionProgress) / (1 - junctionProgress);
        world.trolley.position.x = 3.8 * branchProgress;
        world.trolley.position.z = -2.85 * branchProgress;
    }

    world.lever.rotation.z = -0.9 * easeOut((progress - 0.42) / 0.1);
    world.branchPerson.rotation.z = -1.25 * easeOut((progress - 0.8) / 0.1);
}

function disposeWorld(world: SceneWorld) {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();

    world.scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
            geometries.add(object.geometry);
            if (Array.isArray(object.material)) {
                object.material.forEach((material) => materials.add(material));
            } else {
                materials.add(object.material);
            }
        }
    });

    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    world.renderer.dispose();
}

export default function TrolleyScene({
                                         choice,
                                         isAnimating,
                                         onAnimationComplete,
                                         onRenderError,
                                     }: TrolleySceneProps) {
    const mountRef = useRef<HTMLDivElement>(null);
    const worldRef = useRef<SceneWorld | null>(null);

    useEffect(() => {
        const mount = mountRef.current;
        if (!mount) {
            return;
        }

        let world: SceneWorld;
        let resizeObserver: ResizeObserver | null = null;
        let resizeHandler: (() => void) | null = null;
        let contextLostHandler: ((event: Event) => void) | null = null;
        let renderer: THREE.WebGLRenderer | null = null;

        try {
            const activeRenderer = new THREE.WebGLRenderer({
                antialias: true,
                alpha: false,
            });
            renderer = activeRenderer;
            activeRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
            activeRenderer.outputColorSpace = THREE.SRGBColorSpace;
            activeRenderer.domElement.setAttribute('aria-hidden', 'true');
            activeRenderer.domElement.style.display = 'block';
            activeRenderer.domElement.style.height = '100%';
            activeRenderer.domElement.style.width = '100%';

            world = buildWorld(activeRenderer);
            mount.appendChild(activeRenderer.domElement);
            worldRef.current = world;

            const resize = () => {
                const bounds = mount.getBoundingClientRect();
                resizeWorld(world, bounds.width, bounds.height);
            };
            resizeHandler = resize;
            resize();

            if (typeof ResizeObserver !== 'undefined') {
                resizeObserver = new ResizeObserver(resize);
                resizeObserver.observe(mount);
            } else {
                window.addEventListener('resize', resize);
            }

            contextLostHandler = (event: Event) => {
                event.preventDefault();
                onRenderError();
            };
            activeRenderer.domElement.addEventListener('webglcontextlost', contextLostHandler);

            activeRenderer.setAnimationLoop((time) => {
                const animation = world.animation;
                if (animation) {
                    const progress = (time - animation.startedAt) / animation.duration;
                    updateAnimation(world, animation, Math.min(progress, 1));
                    if (progress >= 1) {
                        world.animation = null;
                        animation.onComplete();
                    }
                }
                activeRenderer.render(world.scene, world.camera);
            });

        } catch {
            renderer?.dispose();
            onRenderError();
            return;
        }

        return () => {
            resizeObserver?.disconnect();
            if (resizeHandler) {
                window.removeEventListener('resize', resizeHandler);
            }
            if (contextLostHandler) {
                world.renderer.domElement.removeEventListener('webglcontextlost', contextLostHandler);
            }
            world.renderer.setAnimationLoop(null);
            disposeWorld(world);
            if (mount.contains(world.renderer.domElement)) {
                world.renderer.domElement.remove();
            }
            worldRef.current = null;
        };
    }, [onRenderError]);

    useEffect(() => {
        const world = worldRef.current;
        if (!world) {
            return;
        }

        if (choice === null) {
            resetWorld(world);
            world.animation = null;
            return;
        }

        if (!isAnimating) {
            world.animation = null;
            return;
        }

        resetWorld(world);
        world.animation = {
            choice,
            startedAt: performance.now(),
            duration: ANIMATION_DURATION,
            onComplete: onAnimationComplete,
        };

        return () => {
            world.animation = null;
        };
    }, [choice, isAnimating, onAnimationComplete]);

    return (
        <div className="scene-renderer" ref={mountRef}/>
    );
}
