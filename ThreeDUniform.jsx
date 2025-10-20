"use client";
import React, {
  useRef,
  useState,
  useMemo,
  Suspense,
  useEffect,
  useCallback,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  Text,
  useGLTF,
  Html,
  useProgress,
} from "@react-three/drei";
import * as THREE from "three";

// ---------------- Type Definitions ----------------
const UniformStyle = {
  T_SHIRT: "t-shirt",
  POLO: "polo",
  JERSEY: "jersey",
  HOODIE: "hoodie",
};

// ---------------- Loader ----------------
function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="text-white text-center bg-black bg-opacity-70 p-4 rounded-lg">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        <p>Loading 3D Model... {Math.round(progress)}%</p>
      </div>
    </Html>
  );
}

// ---------------- Logo Plane Component ----------------
function LogoPlane({ texture, position, scale = 1, rotation = 0 }) {
  const meshRef = useRef();
  const { camera } = useThree();
  const [textureError, setTextureError] = useState(false);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.lookAt(camera.position);
    }
  });

  // Cleanup texture on unmount
  useEffect(() => {
    return () => {
      if (texture) {
        texture.dispose();
      }
    };
  }, [texture]);

  if (textureError || !texture) return null;

  return (
    <mesh
      ref={meshRef}
      position={position}
      scale={scale}
      rotation={[0, rotation, 0]}
    >
      <planeGeometry args={[0.35, 0.35]} />
      <meshStandardMaterial
        map={texture}
        transparent
        alphaTest={0.1}
        side={THREE.DoubleSide}
        onUpdate={(material) => {
          material.needsUpdate = true;
        }}
      />
    </mesh>
  );
}

// ---------------- Custom Material Creator ----------------
const createCustomizedMaterial = (originalMat, color) => {
  if (!originalMat) {
    return new THREE.MeshStandardMaterial({
      color: color,
      roughness: 0.7,
      metalness: 0.3,
    });
  }

  return new THREE.MeshStandardMaterial({
    color: color,
    roughness: originalMat.roughness ?? 0.7,
    metalness: originalMat.metalness ?? 0.3,
    map: originalMat.map,
    normalMap: originalMat.normalMap,
    roughnessMap: originalMat.roughnessMap,
    metalnessMap: originalMat.metalnessMap,
    transparent: originalMat.transparent,
    alphaTest: originalMat.alphaTest,
  });
};

// ---------------- Enhanced Controls ----------------
function EnhancedControls({ isRotating }) {
  const controlsRef = useRef();
  const { camera, gl } = useThree();

  useFrame((_, delta) => {
    if (isRotating && controlsRef.current) {
      controlsRef.current.azimuthAngle += delta * 0.3;
    }
  });

  const presetViews = {
    front: [0, 0, 5],
    back: [0, 0, -5],
    left: [5, 0, 0],
    right: [-5, 0, 0],
    top: [0, 5, 0],
  };

  const setView = useCallback(
    (view) => {
      if (controlsRef.current && presetViews[view]) {
        camera.position.set(...presetViews[view]);
        controlsRef.current.target.set(0, 0, 0);
        controlsRef.current.update();
      }
    },
    [camera]
  );

  const isMobile =
    typeof window !== "undefined" &&
    /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        enableZoom={true}
        enablePan={true}
        enableRotate={true}
        minDistance={2}
        maxDistance={10}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={(Math.PI * 5) / 6}
        enableDamping={true}
        dampingFactor={0.05}
        rotateSpeed={0.5}
        zoomSpeed={0.8}
        target={[0, 0, 0]}
        touches={{
          ONE: THREE.TOUCH.ROTATE,
          TWO: isMobile ? THREE.TOUCH.DOLLY_PAN : THREE.TOUCH.DOLLY_ROTATE,
        }}
      />

      {/* View preset buttons */}
      <Html position={[4, -2, 0]}>
        <div className="flex flex-wrap gap-1 bg-black/70 p-2 rounded-lg backdrop-blur-sm">
          {Object.keys(presetViews).map((view) => (
            <button
              key={view}
              onClick={() => setView(view)}
              className="text-white text-xs px-2 py-1 bg-blue-600 rounded hover:bg-blue-700 transition-colors capitalize"
              title={`View from ${view}`}
            >
              {view}
            </button>
          ))}
        </div>
      </Html>
    </>
  );
}

// ---------------- 3D Uniform Model ----------------
function UniformModel({
  style = UniformStyle.T_SHIRT,
  color = "#1e40af",
  sleeveColor = "#1e40af",
  collarColor = "#ffffff",
  logos = {},
  playerName = "",
  playerNumber = "",
  teamLogo = null,
  isRotating = true,
}) {
  const groupRef = useRef();
  const shirtGroupRef = useRef();
  const textureCache = useRef(new Map());

  // Model mapping based on style
  const modelMap = useMemo(
    () => ({
      [UniformStyle.T_SHIRT]: "/t_shirt/scene.gltf",
      [UniformStyle.POLO]: "/t_shirt/scene.gltf",
      [UniformStyle.JERSEY]: "/t_shirt/scene.gltf",
      [UniformStyle.HOODIE]: "/t_shirt/scene.gltf",
    }),
    []
  );

  const modelUrl = modelMap[style] || modelMap[UniformStyle.T_SHIRT];
  const { scene } = useGLTF(modelUrl);

  // Texture states for all logos
  const [chestLogoTexture, setChestLogoTexture] = useState(null);
  const [leftSleeveLogoTexture, setLeftSleeveLogoTexture] = useState(null);
  const [rightSleeveLogoTexture, setRightSleeveLogoTexture] = useState(null);
  const [backLogoTexture, setBackLogoTexture] = useState(null);
  const [teamLogoTexture, setTeamLogoTexture] = useState(null);

  // Enhanced texture loading with caching - 2MB+ SUPPORT
  const loadTexture = useCallback((logoUrl, setTexture) => {
    if (!logoUrl) {
      setTexture(null);
      return;
    }

    // Check cache first
    if (textureCache.current.has(logoUrl)) {
      setTexture(textureCache.current.get(logoUrl));
      return;
    }

    const loader = new THREE.TextureLoader();

    // 🔥 2MB+ images کے لئے configuration
    loader.load(
      logoUrl,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;

        // 🔥 High quality settings for larger images
        texture.anisotropy = 16; // Better texture quality
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = true;

        textureCache.current.set(logoUrl, texture);
        setTexture(texture);
      },
      undefined,
      (error) => {
        console.error(`Failed to load texture: ${logoUrl}`, error);
        setTexture(null);
      }
    );
  }, []);

  // ✅ Load all logos safely
  useEffect(() => {
    loadTexture(logos.chest, setChestLogoTexture);
    loadTexture(logos.leftSleeve, setLeftSleeveLogoTexture);
    loadTexture(logos.rightSleeve, setRightSleeveLogoTexture);
    loadTexture(logos.back, setBackLogoTexture);
    loadTexture(teamLogo, setTeamLogoTexture);
  }, [
    logos.chest,
    logos.leftSleeve,
    logos.rightSleeve,
    logos.back,
    teamLogo,
    loadTexture,
  ]);

  // ✅ Auto-rotation
  useFrame((_, delta) => {
    if (isRotating && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.3;
    }
  });

  // ✅ Apply custom colors to different parts with better part identification
  const customizedScene = useMemo(() => {
    const clone = scene.clone();

    clone.traverse((child) => {
      if (child.isMesh) {
        let materialColor = color;

        // Enhanced part identification
        const childName = child.name.toLowerCase();
        if (childName.includes("sleeve") || childName.includes("arm")) {
          materialColor = sleeveColor;
        } else if (childName.includes("collar") || childName.includes("neck")) {
          materialColor = collarColor;
        }

        child.material = createCustomizedMaterial(
          child.material,
          materialColor
        );

        // Enable shadows for better visual quality
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    return clone;
  }, [scene, color, sleeveColor, collarColor]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Dispose of cached textures
      textureCache.current.forEach((texture) => texture.dispose());
      textureCache.current.clear();
    };
  }, []);

  return (
    <group ref={groupRef}>
      {/* 🔥 FIXED: MUCH LOWER position and LARGER scale */}
      <group ref={shirtGroupRef} scale={1.2} position={[0, -1.2, 0]}>
        <primitive object={customizedScene} />

        {/* ✅ Chest Logo - MUCH HIGHER POSITION */}
        {chestLogoTexture && (
          <LogoPlane
            texture={chestLogoTexture}
            position={[0, 0.8, 0.3]} // 🔥 MUCH HIGHER position
            scale={0.7} // 🔥 Larger scale
          />
        )}

        {/* ✅ Left Sleeve Logo - Higher position */}
        {leftSleeveLogoTexture && (
          <LogoPlane
            texture={leftSleeveLogoTexture}
            position={[0.7, 0.5, 0.2]} // 🔥 Higher position
            scale={0.35} // 🔥 Larger
            rotation={Math.PI / 4}
          />
        )}

        {/* ✅ Right Sleeve Logo - Higher position */}
        {rightSleeveLogoTexture && (
          <LogoPlane
            texture={rightSleeveLogoTexture}
            position={[-0.7, 0.5, 0.2]} // 🔥 Higher position
            scale={0.35} // 🔥 Larger
            rotation={-Math.PI / 4}
          />
        )}

        {/* ✅ Back Logo - Higher position */}
        {backLogoTexture && (
          <LogoPlane
            texture={backLogoTexture}
            position={[0, 0.8, -0.4]} // 🔥 Higher position
            scale={0.6} // 🔥 Larger
            rotation={Math.PI}
          />
        )}

        {/* ✅ Team Logo (small, above chest) - Higher */}
        {teamLogoTexture && (
          <LogoPlane
            texture={teamLogoTexture}
            position={[0, 1.1, 0.3]} // 🔥 Higher position
            scale={0.3} // 🔥 Larger
          />
        )}

        {/* ✅ Player number - BACK SIDE - BIGGER and BOLDER */}
        {playerNumber && (
          <Text
            position={[0, 0.6, -0.4]} // 🔥 Back side position
            fontSize={0.35} // 🔥 MUCH Bigger font
            color="white"
            anchorX="center"
            anchorY="middle"
            font="/fonts/inter-bold.woff"
            strokeColor="black"
            strokeWidth={0.04} // 🔥 Thicker stroke
            fontWeight="bold"
          >
            {playerNumber}
          </Text>
        )}

        {/* ✅ Player name - BACK SIDE above number - BIGGER */}
        {playerName && (
          <Text
            position={[0, 0.9, -0.4]} // 🔥 Back side position
            fontSize={0.15} // 🔥 Bigger font
            color="white"
            anchorX="center"
            anchorY="middle"
            font="/fonts/inter-bold.woff"
            strokeColor="black"
            strokeWidth={0.02} // 🔥 Thicker stroke
            fontWeight="bold"
          >
            {playerName.toUpperCase()}
          </Text>
        )}
      </group>
    </group>
  );
}

// ---------------- Scene & Lighting ----------------
function Scene() {
  const { camera, gl } = useThree();

  useEffect(() => {
    // 🔥 FIXED: Camera positioned to show LOWER part of uniform
    camera.position.set(0, 0, 4); // 🔥 Camera at center to see lower uniform
    camera.fov = 50;
    camera.updateProjectionMatrix();
    gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }, [camera, gl]);

  return (
    <>
      <color attach="background" args={["#1a202c"]} />
      <ambientLight intensity={0.9} />
      <directionalLight
        position={[2, 3, 4]} // 🔥 Better light position for lower uniform
        intensity={1.2}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <spotLight
        position={[-3, 4, 4]} // 🔥 Better light position
        angle={0.3}
        penumbra={1}
        intensity={0.8}
        castShadow
      />
      <pointLight position={[0, 1, -3]} intensity={0.4} />
    </>
  );
}

// ---------------- Error Boundary ----------------
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("3D Component Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-96 bg-gray-800 rounded-lg flex items-center justify-center">
          <div className="text-white text-center">
            <h3 className="text-lg font-semibold mb-2">
              ⚠️ 3D Viewer Failed to Load
            </h3>
            <p className="text-sm text-gray-300 mb-2">
              {this.state.error?.message || "Unknown error occurred"}
            </p>
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ---------------- Main Component ----------------
const ThreeDUniformComponent = React.memo(function ThreeDUniformComponent({
  style = UniformStyle.T_SHIRT,
  color = "#1e40af",
  sleeveColor = "#1e40af",
  collarColor = "#ffffff",
  logos = {
    chest: null,
    leftSleeve: null,
    rightSleeve: null,
    back: null,
  },
  playerName = "",
  playerNumber = "",
  teamLogo = null,
  isRotating = true,
  className = "",
}) {
  const [loading, setLoading] = useState(true);
  const [modelError, setModelError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  // Model mapping for preloading
  const modelMap = useMemo(
    () => ({
      [UniformStyle.T_SHIRT]: "/t_shirt/scene.gltf",
      [UniformStyle.POLO]: "/t_shirt/scene.gltf",
      [UniformStyle.JERSEY]: "/t_shirt/scene.gltf",
      [UniformStyle.HOODIE]: "/t_shirt/scene.gltf",
    }),
    []
  );

  // FIXED: Preload models without using .then()
  useEffect(() => {
    const modelUrl = modelMap[style] || modelMap[UniformStyle.T_SHIRT];

    setLoading(true);
    setModelError(null);

    try {
      // useGLTF.preload doesn't return a promise in some versions
      useGLTF.preload(modelUrl);

      // Set a timeout to handle loading completion
      // The actual loading is handled by the useGLTF hook and Suspense
      const timer = setTimeout(() => {
        setLoading(false);
      }, 1000);

      return () => clearTimeout(timer);
    } catch (error) {
      console.error("Failed to preload model:", error);
      setModelError(`Failed to load ${style} model`);
      setLoading(false);
    }
  }, [style, modelMap]);

  // Auto-retry for failed model loads
  useEffect(() => {
    if (modelError && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        setModelError(null);
      }, 2000 * retryCount);

      return () => clearTimeout(timer);
    }
  }, [modelError, retryCount]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyPress = (event) => {
      if (event.key === "r" || event.key === "R") {
        window.dispatchEvent(new CustomEvent("toggleRotation"));
      }
    };

    // Only add event listener if window is defined (client-side)
    if (typeof window !== "undefined") {
      window.addEventListener("keydown", handleKeyPress);
      return () => window.removeEventListener("keydown", handleKeyPress);
    }
  }, []);

  // Count active logos for info panel
  const activeLogosCount = useMemo(() => {
    return (
      Object.values(logos).filter((logo) => logo !== null).length +
      (teamLogo ? 1 : 0)
    );
  }, [logos, teamLogo]);

  if (modelError) {
    return (
      <div
        className={`w-full h-[500px] bg-gray-800 rounded-lg flex items-center justify-center ${className}`}
      >
        <div className="text-white text-center">
          <h3 className="text-lg font-semibold mb-2">⚠️ Model Loading Error</h3>
          <p className="text-sm text-gray-300 mb-4">{modelError}</p>
          <p className="text-xs text-gray-400">
            Falling back to default T-Shirt model
          </p>
          {retryCount < 3 && (
            <p className="text-xs text-gray-400 mt-2">
              Retrying... ({retryCount + 1}/3)
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full h-[500px] bg-gradient-to-br from-gray-900 to-gray-800 rounded-lg relative overflow-hidden ${className}`}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900/60 z-10 rounded-lg">
          <div className="text-white text-center">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <p>Initializing 3D Viewer...</p>
          </div>
        </div>
      )}

      <Canvas
        onCreated={() => setLoading(false)}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        camera={{ position: [0, 0, 4], fov: 50 }} // 🔥 FIXED: Camera at center
        shadows
        dpr={[1, 2]}
      >
        <Suspense fallback={<Loader />}>
          <Scene />
          <UniformModel
            style={style}
            color={color}
            sleeveColor={sleeveColor}
            collarColor={collarColor}
            logos={logos}
            playerName={playerName}
            playerNumber={playerNumber}
            teamLogo={teamLogo}
            isRotating={isRotating}
          />
          <EnhancedControls isRotating={isRotating} />
        </Suspense>
      </Canvas>

      {/* Bottom Tip */}
      <div className="absolute bottom-4 left-4 text-white text-sm bg-black/50 px-3 py-2 rounded-lg backdrop-blur-sm">
        🖱️ Drag to rotate • Scroll to zoom • R to toggle rotation
      </div>

      {/* Info Panel */}
      <div className="absolute top-4 right-4 text-white text-sm bg-black/50 px-3 py-2 rounded-lg space-y-1 min-w-[140px] backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full border border-white"
            style={{ backgroundColor: color }}
          ></div>
          <span className="text-xs">Main: {color}</span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full border border-white"
            style={{ backgroundColor: sleeveColor }}
          ></div>
          <span className="text-xs">Sleeves: {sleeveColor}</span>
        </div>
        {collarColor !== "#ffffff" && (
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full border border-white"
              style={{ backgroundColor: collarColor }}
            ></div>
            <span className="text-xs">Collar: {collarColor}</span>
          </div>
        )}
        <div className="text-xs">Style: {style}</div>
        {playerName && <div className="text-xs">Player: {playerName}</div>}
        {playerNumber && <div className="text-xs">Number: {playerNumber}</div>}
        {activeLogosCount > 0 && (
          <div className="text-xs">Logos: {activeLogosCount}</div>
        )}
      </div>

      {/* Rotation Control */}
      <div className="absolute top-4 left-4">
        <button
          onClick={() => {
            if (typeof window !== "undefined") {
              window.dispatchEvent(new CustomEvent("toggleRotation"));
            }
          }}
          className="text-white bg-black/50 p-2 rounded-lg hover:bg-black/70 transition-colors backdrop-blur-sm"
          title={isRotating ? "Pause rotation" : "Start rotation"}
        >
          {isRotating ? "⏸️" : "▶️"}
        </button>
      </div>
    </div>
  );
});

// ---------------- Export ----------------
export default function ThreeDUniform(props) {
  const [isRotating, setIsRotating] = useState(props.isRotating !== false);

  useEffect(() => {
    const handleToggleRotation = () => {
      setIsRotating((prev) => !prev);
    };

    // Only add event listener if window is defined (client-side)
    if (typeof window !== "undefined") {
      window.addEventListener("toggleRotation", handleToggleRotation);
      return () =>
        window.removeEventListener("toggleRotation", handleToggleRotation);
    }
  }, []);

  return (
    <ErrorBoundary>
      <ThreeDUniformComponent {...props} isRotating={isRotating} />
    </ErrorBoundary>
  );
}

export { UniformStyle };
