import {
  AnimationAction,
  AnimationMixer,
  Box3,
  Clock,
  DirectionalLight,
  HemisphereLight,
  LoopOnce,
  LoopRepeat,
  MathUtils,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
  type Object3D,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { useEffect, useRef } from "react";
import { AVATAR } from "@/shared/lib/motion";
import type { AvatarPhase } from "./avatarPhase";

/** Le modèle : RobotExpressive (Tomás Laulhé, CC0), compressé en meshopt ; voir docs/adr/0017. */
export const AVATAR_MODEL_URL = "/assets/models/malin.glb";
const MODEL_HEIGHT = 3;
const CAMERA_DISTANCE = 8.5;

interface Avatar3DProps {
  readonly phase: AvatarPhase;
  /** Incrémenté à chaque touche : l'avatar salue. */
  readonly pokes: number;
  readonly onFailure: () => void;
}

interface Controller {
  readonly setPhase: (phase: AvatarPhase) => void;
  readonly wave: () => void;
  readonly dispose: () => void;
}

function frame(model: Object3D): void {
  const box = new Box3().setFromObject(model);
  const height = box.max.y - box.min.y;
  const scale = MODEL_HEIGHT / height;
  model.scale.setScalar(scale);
  model.position.y = -box.min.y * scale - MODEL_HEIGHT / 2;
}

/**
 * L'avatar en 3D (three.js, chargé à la demande) : le robot tourne la tête vers le pointeur, hoche la tête quand les
 * chiffres se tapent, saute puis lève le pouce quand le prix s'affiche, salue quand on le touche. Le rendu s'arrête
 * quand il n'est plus à l'écran ou que l'onglet est caché. Tout est libéré au démontage.
 */
export default function Avatar3D({ phase, pokes, onFailure }: Avatar3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const controller = useRef<Controller | null>(null);
  const phaseNow = useRef(phase);
  phaseNow.current = phase;

  useEffect(() => {
    const host = hostRef.current;
    if (host === null) return undefined;
    let disposed = false;
    let cleanup = () => undefined as void;

    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    host.appendChild(renderer.domElement);
    renderer.domElement.className = "block size-full";
    const scene = new Scene();
    scene.add(new HemisphereLight(0xffffff, 0x9a8f88, 1.8));
    const sun = new DirectionalLight(0xffffff, 2.4);
    sun.position.set(3, 5, 4);
    scene.add(sun);
    const camera = new PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0.2, CAMERA_DISTANCE);

    const resize = () => {
      const { clientWidth, clientHeight } = host;
      if (clientWidth === 0 || clientHeight === 0) return;
      renderer.setSize(clientWidth, clientHeight, false);
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      AVATAR_MODEL_URL,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        frame(model);
        scene.add(model);
        const mixer = new AnimationMixer(model);
        const actions = new Map<string, AnimationAction>(gltf.animations.map((clip) => [clip.name, mixer.clipAction(clip)]));
        let current: AnimationAction | undefined;

        const play = (name: string, once: boolean, then?: string) => {
          const next = actions.get(name);
          if (next === undefined) return;
          next.reset().setLoop(once ? LoopOnce : LoopRepeat, once ? 1 : Infinity);
          next.clampWhenFinished = once;
          next.fadeIn(AVATAR.fadeSeconds).play();
          if (current !== undefined && current !== next) current.fadeOut(AVATAR.fadeSeconds);
          current = next;
          if (once && then !== undefined) {
            const listener = (event: { action: AnimationAction }) => {
              if (event.action !== next) return;
              mixer.removeEventListener("finished", listener);
              play(then, false);
            };
            mixer.addEventListener("finished", listener);
          }
        };
        play("Idle", false);

        let yaw = 0;
        let pitch = 0;
        let targetYaw = 0;
        let targetPitch = 0;
        const onMove = (event: PointerEvent) => {
          if (phaseNow.current === "typing") return;
          const box = host.getBoundingClientRect();
          const dx = MathUtils.clamp((event.clientX - (box.left + box.width / 2)) / AVATAR.pointerRangePx, -1, 1);
          const dy = MathUtils.clamp((event.clientY - (box.top + box.height / 2)) / AVATAR.pointerRangePx, -1, 1);
          targetYaw = dx * AVATAR.yawMaxRad;
          targetPitch = dy * AVATAR.pitchMaxRad;
        };
        window.addEventListener("pointermove", onMove, { passive: true });

        controller.current = {
          setPhase: (next) => {
            if (next === "typing") {
              targetYaw = AVATAR.yawMaxRad;
              targetPitch = 0;
              play("Yes", false);
            } else if (next === "result") {
              targetYaw = 0;
              targetPitch = 0;
              play("Jump", true, "ThumbsUp");
              const thumbs = actions.get("ThumbsUp");
              if (thumbs !== undefined) thumbs.setLoop(LoopOnce, 1);
              window.setTimeout(() => !disposed && phaseNow.current === "result" && play("Idle", false), 3200);
            } else {
              targetYaw = 0;
              targetPitch = 0;
              play("Idle", false);
            }
          },
          wave: () => play("Wave", true, "Idle"),
          dispose: () => undefined,
        };
        controller.current.setPhase(phaseNow.current);

        const clock = new Clock();
        let frameId = 0;
        let visible = true;
        const tick = () => {
          frameId = requestAnimationFrame(tick);
          const delta = Math.min(clock.getDelta(), 0.1);
          const ease = 1 - Math.exp(-AVATAR.followPerSecond * delta);
          yaw += (targetYaw - yaw) * ease;
          pitch += (targetPitch - pitch) * ease;
          model.rotation.y = yaw;
          model.rotation.x = pitch;
          mixer.update(delta);
          renderer.render(scene, camera);
        };
        const start = () => {
          if (frameId === 0 && visible && !document.hidden) {
            clock.getDelta();
            tick();
          }
        };
        const stop = () => {
          cancelAnimationFrame(frameId);
          frameId = 0;
        };
        const observer = new IntersectionObserver(([entry]) => {
          visible = entry?.isIntersecting ?? true;
          if (visible) start();
          else stop();
        });
        observer.observe(host);
        const onVisibility = () => (document.hidden ? stop() : start());
        document.addEventListener("visibilitychange", onVisibility);
        start();

        cleanup = () => {
          stop();
          observer.disconnect();
          document.removeEventListener("visibilitychange", onVisibility);
          window.removeEventListener("pointermove", onMove);
          mixer.stopAllAction();
          model.traverse((node) => {
            const mesh = node as Object3D & { geometry?: { dispose: () => void }; material?: { dispose: () => void } | { dispose: () => void }[] };
            mesh.geometry?.dispose();
            const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material === undefined ? [] : [mesh.material];
            materials.forEach((material) => material.dispose());
          });
        };
      },
      undefined,
      () => {
        if (!disposed) onFailure();
      },
    );

    return () => {
      disposed = true;
      controller.current = null;
      cleanup();
      resizeObserver.disconnect();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onFailure]);

  useEffect(() => {
    controller.current?.setPhase(phase);
  }, [phase]);

  useEffect(() => {
    if (pokes > 0) controller.current?.wave();
  }, [pokes]);

  return <div ref={hostRef} className="size-full" />;
}
