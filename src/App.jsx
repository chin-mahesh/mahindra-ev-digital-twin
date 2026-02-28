import mqtt from 'mqtt';
// Change your second line to this:
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// --- COMPONENTS ---

const LandingPage = ({ onEnter }) => (
  <motion.div 
    initial={{ opacity: 0 }} 
    animate={{ opacity: 1 }} 
    exit={{ opacity: 0 }}
    style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: 'black', cursor: 'pointer' }}
    onClick={onEnter}
  >
    {/* Replace with your logo filename */}
    <img src="/mahindra_logo.png" alt="Mahindra" style={{ width: '200px' }} />
  </motion.div>
);

const Navbar = ({ setPage, goBack, currentPage }) => {
  // This state is ONLY for the dropdown, it doesn't touch the rest of the app
  const [isHovered, setIsHovered] = React.useState(false);

  return (
    <nav style={{ 
      display: 'flex', alignItems: 'center', padding: '20px 40px', background: 'black', color: 'white', 
      borderBottom: '1px solid #333', position: 'fixed', top: 0, width: '100%', zIndex: 100 
    }}>
      
      {/* 1. YOUR BACK ARROW (Exactly as before) */}
      {currentPage !== 'landing' && (
        <div onClick={goBack} style={{ cursor: 'pointer', marginRight: '20px', display: 'flex', alignItems: 'center' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
        </div>
      )}

      {/* 2. YOUR LOGO */}
      <img 
        src="/mahindra_logo.png" 
        alt="Logo" 
        style={{ height: '50px', marginRight: '40px', cursor: 'pointer' }} 
        onClick={() => setPage('landing')} 
      />

      {/* 3. YOUR NAV LINKS */}
      <div style={{ display: 'flex', gap: '30px', fontFamily: 'Orbitron, sans-serif', textTransform: 'uppercase', fontSize: '14px' }}>
        {["xev 9e", "be 6", "xev 9s", "be 6 fe", "inglo", "maia", "chargeIn"].map(item => (
          <span 
            key={item} 
            style={{ cursor: 'pointer' }} 
            onClick={() => {
              // This converts "be 6" into "/be6.mp4" (removes space, adds .mp4)
              const videoFileName = `/${item.replace(/\s+/g, '')}.mp4`;
              setPage(videoFileName);
            }}
          >
            {item}
          </span>
        ))}
      </div>

      {/* 4. THE NEW USER SECTION (Added to the end) */}
      <div 
        style={{ marginLeft: 'auto', position: 'relative' }} 
        onMouseEnter={() => setIsHovered(true)} 
        onMouseLeave={() => setIsHovered(false)}
      >
        <span style={{ 
          cursor: 'pointer', 
          fontFamily: 'Orbitron, sans-serif', 
          fontSize: '14px',
          padding: '5px 10px',
          border: '1px solid #333'
        }}>
          USER ▾
        </span>

        {isHovered && (
          <div style={{ 
            position: 'absolute', top: '100%', right: 0, background: 'black', 
            border: '1px solid #333', minWidth: '150px', padding: '10px 0', zIndex: 101 
          }}>
            {/* Look for the 'MY CAR' div inside your isHovered block */}
            <div 
              style={{ 
                padding: '10px 20px', 
                cursor: 'pointer', 
                fontSize: '12px',
                fontFamily: 'Orbitron, sans-serif', // Updated font
                letterSpacing: '1px',
                textTransform: 'uppercase'
              }} 
              onClick={() => setPage('3d-twin')}
            >
              MY CAR
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

const GalleryPage = () => {
  const carImages = [
    "/cars/mahindraxev9e.png",
    "/cars/mahindrabe6.png",
    "/cars/mahindraxev9e_sideview.png",
    "/cars/mahindrabe6_sideview.png",
    "/cars/mahindraxev9e_backview.png"
  ];

  const infiniteList = [...carImages, ...carImages];

  return (
    <div className="page-content" style={{ paddingTop: '80px', height: '100vh', overflow: 'hidden' }}> 
      <div className="marquee-container" style={{ height: 'calc(100vh - 80px)' }}>
        <div className="marquee-track" style={{ height: '100%', display: 'flex' }}>
          {infiniteList.map((imgSrc, index) => (
            <img 
              key={index} 
              src={imgSrc} 
              style={{ 
                height: '100%',     /* Fills the container height */
                width: 'auto',       /* Keeps the car from looking stretched */
                objectFit: 'cover', 
                flexShrink: 0 
              }} 
              alt="Mahindra EV" 
            />
          ))}
        </div>
      </div>
    </div>
  );
};

import { useGLTF, Stage, OrbitControls, PerspectiveCamera, Html } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';

function MahindraChassis({ isXRay }) {
  const { scene } = useGLTF('/chassis.glb');

  // We use the "key" trick. By changing the key based on isXRay, 
  // React is FORCED to re-render the whole model from scratch.
  return (
    <primitive 
      key={isXRay ? 'xray' : 'normal'} 
      object={scene} 
      scale={1.5} 
      onUpdate={(self) => {
        self.traverse((obj) => {
          if (obj.isMesh) {
            obj.material.transparent = true;
            obj.material.opacity = isXRay ? 0.2 : 1.0;
            obj.material.wireframe = isXRay;
          }
        });
      }}
    />
  );
}

function BatteryHUD({ data }) {
  const color = data.soh < 80 ? '#ff4444' : '#00f2ff';
  
  return (
    <Html position={[0.5, -40, -40]} distanceFactor={100}>
      <div style={{
        background: 'rgba(0,0,0,0.8)',
        color: color,
        padding: '10px 15px',
        borderRadius: '4px',
        border: `1px solid ${color}`,
        fontFamily: 'Orbitron, sans-serif',
        fontSize: '12px',
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
        boxShadow: `0 0 15px ${color}55`
      }}>
        <div style={{ opacity: 0.7, fontSize: '10px', marginBottom: '4px' }}>AUXILIARY BATTERY</div>
        <div style={{ fontSize: '16px', fontWeight: 'bold' }}>{data.v}V | {data.soh}% SOH</div>
        <div style={{ color: data.soh < 80 ? '#ff4444' : '#00ff88', fontSize: '10px', marginTop: '4px' }}>
          ● {data.soh < 80 ? 'REPLACE SOON' : 'SYSTEM HEALTHY'}
        </div>
      </div>
    </Html>
  );
}

const VideoPage = ({ videoSrc, title }) => (
  <motion.div 
    initial={{ opacity: 0 }} 
    animate={{ opacity: 1 }} 
    exit={{ opacity: 0 }}
    style={{ height: '100vh', width: '100vw', background: 'black', position: 'relative', overflow: 'hidden' }}
  >
    <video 
      autoPlay 
      muted 
      loop 
      playsInline
      style={{ 
        width: '100%', 
        height: '100%', 
        objectFit: 'cover',
        position: 'absolute',
        top: 0,
        left: 0
      }}
    >
      <source src={videoSrc} type="video/mp4" />
    </video>

    {/* Overlay Text */}
    <div style={{ 
      position: 'absolute', bottom: '100px', left: '50px', 
      color: 'white', zIndex: 10, fontFamily: 'Orbitron, sans-serif' 
    }}>
      <h1 style={{ fontSize: '60px', margin: 0 }}>{title}</h1>
      <p style={{ letterSpacing: '5px', opacity: 0.8 }}>EXPERIENCE THE FUTURE</p>
    </div>
  </motion.div>
);

const VideoPlayer = ({ src, onBack }) => {
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'black', zIndex: 200 }}>
      {/* BACK BUTTON - Matches your standard size */}
      <div 
        onClick={onBack} 
        style={{ position: 'absolute', top: '30px', left: '40px', cursor: 'pointer', zIndex: 210, display: 'flex', alignItems: 'center' }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
      </div>

      <video 
        src={src} 
        autoPlay 
        controls /* This gives you the Play/Pause and Volume buttons */
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    </div>
  );
};

import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';

function GlowingBattery({ isXRay, data }) { // Added 'data' prop
  const meshRef = useRef();
  
  // Logic: Only show the "fault" if X-ray is ON AND health is low
  const isFaulty = data.soh < 80;

  useFrame((state) => {
    if (meshRef.current && isXRay && isFaulty) {
      const time = state.clock.getElapsedTime();
      meshRef.current.material.opacity = 0.4 + Math.abs(Math.sin(time * 3)) * 0.6;
    }
  });

  if (!isXRay || !isFaulty) return null; 

  return (
    <mesh ref={meshRef} position={[35, 0.5, 10]}> 
      <boxGeometry args={[0.3, 0.2, 0.4]} />
      <meshStandardMaterial 
        color="#ff0000" 
        emissive="#ff0000" 
        emissiveIntensity={2} 
        transparent
        wireframe={true} 
      />
    </mesh>
  );
}

// --- MAIN APP ---

export default function App() {
  const [page, setPage] = useState('landing');
  const [history, setHistory] = useState(['landing']); // Tracks the pages visited
  const [isXRay, setIsXRay] = useState(false);

  // Helper function to handle moving forward
  const navigateTo = (nextPage) => {
    setHistory((prev) => [...prev, nextPage]);
    setPage(nextPage);
  };

  // Helper function to handle moving backward
  const goBack = () => {
    if (history.length > 1) {
      const newHistory = [...history];
      newHistory.pop(); // Remove current page
      const previousPage = newHistory[newHistory.length - 1];
      setHistory(newHistory);
      setPage(previousPage);
    }
  };

    // This holds the data coming from Mohd's hardware
  const [batteryData, setBatteryData] = useState({ v: 12.6, soh: 94 });

  useEffect(() => {
  // Connecting to the public broker via Secure WebSockets
    const client = mqtt.connect('wss://test.mosquitto.org:8081');

    client.on('connect', () => {
      console.log("Connected to Mahindra Cloud Broker");
      client.subscribe('mahindra/twin/battery');
    });

    client.on('message', (topic, message) => {
      try {
        const data = JSON.parse(message.toString());
        // Updates the dashboard in real-time
        setBatteryData({
          v: data.v ?? 12.6,
          soh: data.soh ?? 94
        });
      } catch (err) {
        console.log("MQTT Format Error:", err);
      }
    });

    return () => client.end();
  }, []);

  return (
    <div style={{ background: 'black', minHeight: '100vh' }}>
      <AnimatePresence mode="wait">
        
        {page === 'landing' && (
          <LandingPage key="landing" onEnter={() => navigateTo('gallery')} />
        )}

        {page !== 'landing' && (
          <motion.div key="main-content" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Pass the goBack function to the Navbar */}
            <Navbar setPage={navigateTo} goBack={goBack} currentPage={page} />
            
            {page === 'gallery' && <GalleryPage />}
            
            {page === '3d-twin' && (
              <div style={{ height: '100vh', width: '100vw', background: '#050505' }}>
                <button 
                  onClick={() => {
                    console.log("X-Ray clicked! Current state:", !isXRay); // ADD THIS TO CHECK
                    setIsXRay(!isXRay);
                  }}
                  style={{ position: 'absolute', top: '100px', right: '40px', zIndex: 999, padding: '10px', background: 'white' }}
                >
                  TOGGLE X-RAY
                </button>

                <Canvas shadows>
                  <Suspense fallback={null}>
                    {/* Stage handles the lighting and shadows automatically */}
                    <Stage environment="city" intensity={0.6} contactShadow={true}>
                      <MahindraChassis isXRay={isXRay} />
                      <BatteryHUD data={batteryData} />
                      <GlowingBattery isXRay={isXRay} data={batteryData} />
                    </Stage>
                  </Suspense>

                  {/* This allows you to rotate the car with your mouse */}
                  <OrbitControls 
                    enablePan={false} 
                    minPolarAngle={Math.PI / 4} 
                    maxPolarAngle={Math.PI / 2} 
                  />
                </Canvas>

                {/* DATA OVERLAY: This is where we will eventually put Mohd's data */}
                <div style={{ 
                  position: 'absolute', bottom: '40px', left: '40px', 
                  color: 'white', fontFamily: 'Orbitron, sans-serif' 
                }}>
                  <h2 style={{ fontSize: '24px', letterSpacing: '2px' }}>DIGITAL PLATFORM</h2>
                  <p style={{ color: '#666' }}>VIRTUAL TWIN ACTIVE</p>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {page.endsWith('.mp4') && (
          <VideoPlayer 
            src={page} 
            onBack={() => setPage('gallery')} 
          />
        )}

      </AnimatePresence>
    </div>
  );
}
