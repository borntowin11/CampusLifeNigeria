import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Compass, Coins, Trophy, MapPin, BookOpen, Users, Settings, Sun, Moon, Volume2, VolumeX, Footprints, Camera, Menu, X, CheckCircle2, GraduationCap, ShoppingBag, Coffee } from "lucide-react";

type Mission = { title: string; detail: string; done: boolean };
const clamp = (v:number, a:number, b:number) => Math.max(a, Math.min(b, v));

export default function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [coins, setCoins] = useState(250);
  const [xp, setXp] = useState(0);
  const [mission, setMission] = useState<Mission>({ title: "Find the Student Union", detail: "Explore the campus and visit the Student Union building.", done: false });
  const [notice, setNotice] = useState("Welcome to Campus Life Nigeria!");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light"|"dark">("dark");
  const [soundOn, setSoundOn] = useState(true);
  const [quality, setQuality] = useState("Balanced");
  const [location, setLocation] = useState("Main Campus");
  const [nearby, setNearby] = useState("");
  const keys = useRef<Record<string, boolean>>({});
  const joystick = useRef({x:0,z:0});
  const [touchActive, setTouchActive] = useState(false);

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#9ed9f5");
    scene.fog = new THREE.Fog("#9ed9f5", 42, 105);
    const camera = new THREE.PerspectiveCamera(58, host.clientWidth / host.clientHeight, 0.1, 220);
    camera.position.set(0, 8, 13);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x55704b, 2.0));
    const sun = new THREE.DirectionalLight(0xffffff, 2.4);
    sun.position.set(-15, 28, 12); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);

    const mat = (color:string, roughness=0.9) => new THREE.MeshStandardMaterial({color, roughness});
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(150,150), mat("#6fbd68"));
    ground.rotation.x = -Math.PI/2; ground.receiveShadow = true; scene.add(ground);
    const addBox = (name:string,x:number,y:number,z:number,w:number,h:number,d:number,color:string) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));
      mesh.position.set(x,y+h/2,z); mesh.castShadow=true; mesh.receiveShadow=true; mesh.userData.name=name; scene.add(mesh); return mesh;
    };
    const addPath = (x:number,z:number,w:number,d:number) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(w,.035,d),mat("#d9c9a7")); p.position.set(x,.025,z); scene.add(p);
    };
    addPath(0,0,5,52); addPath(0,-7,48,4); addPath(0,12,34,3.5);
    // Campus entrance
    addBox("Main Gate",-8,0,-23,1,5,1,"#f1f3f5"); addBox("Main Gate",8,0,-23,1,5,1,"#f1f3f5");
    addBox("Main Gate",0,4.6,-23,17,1,1.2,"#283b80");
    addBox("Campus sign",0,5.35,-23,8,.8,.3,"#f2bd48");
    // Buildings with coloured roofs and visible sign panels
    const building = (name:string,x:number,z:number,w:number,d:number,color:string,roof:string) => {
      addBox(name,x,0,z,w,4.8,d,color);
      addBox(name+" roof",x,4.8,z,w+.5,.45,d+.5,roof);
      addBox(name+" sign",x,3.1,z-d/2-.12,w*.68,.65,.16,"#fff0c2");
    };
    building("University Library",-12,-9,12,8,"#f0dfc2","#304c8c");
    building("Lecture Hall",13,-9,12,8,"#f2d4a7","#5a3d91");
    building("Student Union",0,15,12,7,"#f6e3bf","#6d49a8");
    building("Campus Cafeteria",18,12,9,7,"#f4d4b8","#db8b3f");
    building("Administration Block",-20,12,9,7,"#e9e2cf","#3e6096");
    // Windows
    for (const [bx,bz,w] of [[-12,-9,12],[13,-9,12],[0,15,12],[18,12,9],[-20,12,9]] as number[][]) {
      for (let i=0;i<3;i++) for (let j=0;j<2;j++) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.25,1.05,.08),mat("#8bd2e8"));
        win.position.set(bx-w/2+2.2+i*((w-3)/3),2.1+j*1.55,bz-4.06); scene.add(win);
      }
    }
    // Palm trees and benches
    const palm = (x:number,z:number) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.22,.34,4,7),mat("#8b5a35")); trunk.position.set(x,2,z); trunk.castShadow=true; scene.add(trunk);
      for(let i=0;i<7;i++){ const a=i*Math.PI*2/7; const leaf=new THREE.Mesh(new THREE.ConeGeometry(.35,3.3,5),mat("#187a49")); leaf.position.set(x+Math.cos(a)*1.05,4.25,z+Math.sin(a)*1.05); leaf.rotation.z=Math.cos(a)*.85; leaf.rotation.x=Math.sin(a)*.85; scene.add(leaf); }
      const crown=new THREE.Mesh(new THREE.SphereGeometry(.48,8,7),mat("#248b4b")); crown.position.set(x,4.35,z); scene.add(crown);
    };
    [[-24,-18],[-18,-19],[19,-19],[25,-15],[-25,2],[25,2],[-15,22],[10,24],[25,22],[-4,-19]].forEach(([x,z])=>palm(x,z));
    for(let i=0;i<5;i++){ addBox("Bench",-5+i*2,0,5,1.7,.55,.55,"#895a35"); }
    // Decorative flower beds
    for (const [x,z] of [[-7,7],[7,7],[-18,-1],[18,-1]] as number[][]) {
      const bed=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,.35,12),mat("#b17b4b")); bed.position.set(x,.18,z); scene.add(bed);
      for(let i=0;i<7;i++){ const f=new THREE.Mesh(new THREE.SphereGeometry(.18,7,6),mat(i%2?"#f2a1bf":"#ffd45d")); f.position.set(x+Math.cos(i)*.65,.65,z+Math.sin(i)*.65); scene.add(f); }
    }
    // Player avatar: stylised student with shirt, trousers, head and backpack
    const player = new THREE.Group();
    const skin=mat("#9a5b3b"), shirt=mat("#6d5ce7"), trousers=mat("#26345b"), shoes=mat("#f4f1e9");
    const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.8,4,8),shirt); torso.position.y=1.45; torso.castShadow=true; player.add(torso);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.39,16,12),skin); head.position.y=2.35; head.castShadow=true; player.add(head);
    const hair=new THREE.Mesh(new THREE.SphereGeometry(.4,12,8,0,Math.PI*2,0,Math.PI/2),mat("#211b1b")); hair.position.y=2.53; player.add(hair);
    const legGeo=new THREE.CapsuleGeometry(.17,.65,3,7);
    for(const x of [-.22,.22]){const leg=new THREE.Mesh(legGeo,trousers); leg.position.set(x,.55,0); player.add(leg); const foot=new THREE.Mesh(new THREE.BoxGeometry(.32,.16,.48),shoes); foot.position.set(x,.13,-.12); player.add(foot);}
    const bag=new THREE.Mesh(new THREE.BoxGeometry(.48,.68,.22),mat("#f0a33b")); bag.position.set(0,1.55,.48); player.add(bag);
    player.position.set(0,0,8); scene.add(player);

    const colliders = [
      new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(-12,2.4,-9),new THREE.Vector3(12,5,8)),
      new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(13,2.4,-9),new THREE.Vector3(12,5,8)),
      new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(0,2.4,15),new THREE.Vector3(12,5,7)),
      new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(18,2.4,12),new THREE.Vector3(9,5,7)),
      new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(-20,2.4,12),new THREE.Vector3(9,5,7))
    ];
    const obstacles = scene.children.filter(o=>o.userData.name).map(o=>o as THREE.Mesh);
    const clock = new THREE.Clock();
    const forward = new THREE.Vector3();
    const desiredCamera = new THREE.Vector3();
    let raf=0;
    let lastNearby="";
    const animate=()=>{
      raf=requestAnimationFrame(animate);
      const dt=Math.min(clock.getDelta(),.04);
      const k=keys.current; let dx=(k["KeyD"]||k["ArrowRight"]?1:0)-(k["KeyA"]||k["ArrowLeft"]?1:0)+joystick.current.x;
      let dz=(k["KeyS"]||k["ArrowDown"]?1:0)-(k["KeyW"]||k["ArrowUp"]?1:0)+joystick.current.z;
      const len=Math.hypot(dx,dz);
      if(len>.08){
        dx/=Math.max(1,len); dz/=Math.max(1,len);
        const speed=(k["ShiftLeft"]?8:5.2)*dt;
        const old=player.position.clone();
        player.position.x=clamp(player.position.x+dx*speed,-31,31);
        player.position.z=clamp(player.position.z+dz*speed,-29,29);
        const box=new THREE.Box3().setFromObject(player);
        if(colliders.some(c=>c.intersectsBox(box))){player.position.copy(old);}
        player.rotation.y=Math.atan2(dx,dz)+Math.PI;
        torso.position.y=1.45+Math.sin(clock.elapsedTime*12)*.035;
      }
      desiredCamera.set(player.position.x,player.position.y+7.5,player.position.z+10.5);
      camera.position.lerp(desiredCamera,.075);
      camera.lookAt(player.position.x,1.2,player.position.z-1);
      const candidates=[
        ["Student Union",new THREE.Vector3(0,0,15)],["University Library",new THREE.Vector3(-12,0,-9)],
        ["Lecture Hall",new THREE.Vector3(13,0,-9)],["Campus Cafeteria",new THREE.Vector3(18,0,12)],
        ["Administration Block",new THREE.Vector3(-20,0,12)]
      ];
      let nearest="",dist=999;
      for(const [name,pos] of candidates as [string,THREE.Vector3][]) {const d=player.position.distanceTo(pos);if(d<dist){dist=d;nearest=name;}}
      const near=dist<7?nearest:"";
      if(near!==lastNearby){lastNearby=near;setNearby(near); if(near)setNotice("You're near the "+near+". Press E or tap Interact.");}
      renderer.render(scene,camera);
    };
    animate();
    const onKey=(e:KeyboardEvent)=>{keys.current[e.code]=true;if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e.code))e.preventDefault();};
    const offKey=(e:KeyboardEvent)=>{keys.current[e.code]=false;};
    const onResize=()=>{if(!host)return;camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight);};
    window.addEventListener("keydown",onKey); window.addEventListener("keyup",offKey); window.addEventListener("resize",onResize);
    return ()=>{cancelAnimationFrame(raf);window.removeEventListener("keydown",onKey);window.removeEventListener("keyup",offKey);window.removeEventListener("resize",onResize);renderer.dispose();host.removeChild(renderer.domElement);scene.traverse(o=>{const m=o as THREE.Mesh;if(m.geometry)m.geometry.dispose();});};
  }, []);

  const interact=()=>{
    if(!nearby){setNotice("Walk closer to a campus building to interact.");return;}
    if(nearby==="Student Union"&&!mission.done){setMission({...mission,done:true});setCoins(c=>c+50);setXp(x=>x+100);setNotice("Mission complete! +50 Campus Coins and +100 XP.");}
    else setNotice("Welcome to "+nearby+"! More activities are coming soon.");
    setLocation(nearby);
  };
  const startStick=(e:React.PointerEvent<HTMLDivElement>)=>{
    setTouchActive(true);(e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    const rect=e.currentTarget.getBoundingClientRect();
    const move=(ev:PointerEvent)=>{const x=(ev.clientX-(rect.left+rect.width/2))/(rect.width/2);const y=(ev.clientY-(rect.top+rect.height/2))/(rect.height/2);joystick.current={x:clamp(x,-1,1),z:clamp(y,-1,1)};};
    const end=()=>{joystick.current={x:0,z:0};setTouchActive(false);window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",end);};
    window.addEventListener("pointermove",move);window.addEventListener("pointerup",end);
  };

  return <main className={theme==="dark"?"app dark":"app light"}>
    <div className="game-world" ref={mountRef} />
    <div className="vignette" />
    <header className="topbar">
      <div className="brand"><div className="brand-mark"><GraduationCap size={23}/></div><div><strong>Campus Life <span>Nigeria</span></strong><small>YOUR CAMPUS. YOUR STORY.</small></div></div>
      <div className="top-actions"><div className="wallet"><Coins size={17}/><b>{coins.toLocaleString()}</b><small>COINS</small></div><button className="icon-btn" onClick={()=>setSettingsOpen(true)} aria-label="Settings"><Settings size={19}/></button><button className="icon-btn mobile-menu" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Menu">{menuOpen?<X/>:<Menu/>}</button></div>
    </header>
    <section className="player-card glass"><div className="avatar">🧑🏾‍🎓</div><div className="player-meta"><strong>Campus Explorer</strong><span>LEVEL 1 · NEW STUDENT</span><div className="xp-track"><i style={{width:Math.min(100,xp/5)+"%"}}/></div><small>{xp} / 500 XP</small></div><div className="level-badge">1</div></section>
    <section className="mission-card glass"><div className="mission-heading"><span className="mission-icon"><Compass size={17}/></span><div><small>YOUR FIRST MISSION</small><strong>{mission.title}</strong></div><span className="mission-reward">+50 <Coins size={13}/></span></div><p>{mission.detail}</p><div className="mission-bottom">{mission.done?<span className="complete"><CheckCircle2 size={15}/> COMPLETED</span>:<span className="progress-label">EXPLORATION · 0/1</span>}<div className="mission-line"><i style={{width:mission.done?"100%":"8%"}}/></div></div></section>
    <div className="location-pill"><MapPin size={14}/>{location}</div>
    <div className="notice glass">{notice}</div>
    {nearby&&<button className="interact-prompt" onClick={interact}><Footprints size={17}/> INTERACT · {nearby}</button>}
    <aside className="right-rail">
      <button onClick={()=>setNotice("Campus map: Library, Lecture Hall, Student Union, Cafeteria and Admin Block.")}><Compass/><span>MAP</span></button>
      <button onClick={()=>setNotice("Your friends list will be available in a future update.")}><Users/><span>FRIENDS</span></button>
      <button onClick={()=>setNotice("Campus activities and competitions are coming soon.")}><Trophy/><span>EVENTS</span></button>
      <button onClick={()=>setNotice("Your campus bag is empty for now.")}><ShoppingBag/><span>BAG</span></button>
    </aside>
    <div className="minimap glass"><div className="map-title"><span>MINI MAP</span><span className="map-dot"/></div><div className="map-grid"><div className="map-road horizontal"/><div className="map-road vertical"/><i className="map-building lib">L</i><i className="map-building hall">H</i><i className="map-building union">S</i><i className="map-player"/></div><small><MapPin size={10}/> MAIN CAMPUS</small></div>
    <div className="touch-controls"><div className={"joystick "+(touchActive?"active":"")} onPointerDown={startStick}><div className="stick-knob"/></div><button className="run-btn" onTouchStart={()=>keys.current["ShiftLeft"]=true} onTouchEnd={()=>keys.current["ShiftLeft"]=false}>RUN</button><button className="action-btn" onClick={interact}><Footprints size={19}/><span>INTERACT</span></button></div>
    <footer className="controls-hint"><span>WASD / ARROWS <b>MOVE</b></span><span>SHIFT <b>RUN</b></span><span>E <b>INTERACT</b></span></footer>
    {settingsOpen&&<div className="modal-backdrop" onClick={()=>setSettingsOpen(false)}><section className="settings-modal glass" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><small>GAME PREFERENCES</small><h2>Settings</h2></div><button className="icon-btn" onClick={()=>setSettingsOpen(false)}><X/></button></div><label>APPEARANCE</label><div className="theme-options"><button className={theme==="light"?"selected":""} onClick={()=>setTheme("light")}><Sun size={17}/> Light</button><button className={theme==="dark"?"selected":""} onClick={()=>setTheme("dark")}><Moon size={17}/> Dark</button></div><label>SOUND</label><button className="setting-row" onClick={()=>setSoundOn(!soundOn)}>{soundOn?<Volume2/>:<VolumeX/>} Sound effects <b>{soundOn?"ON":"OFF"}</b></button><label>GRAPHICS QUALITY</label><select value={quality} onChange={e=>setQuality(e.target.value)}><option>Balanced</option><option>Performance</option><option>High</option></select><p className="settings-note">Your preferences are currently saved for this session.</p></section></div>}
    {menuOpen&&<div className="mobile-menu-panel glass"><button onClick={()=>setSettingsOpen(true)}><Settings/> Settings</button><button onClick={()=>setNotice("Student profile details will be available soon.")}><BookOpen/> Profile</button><button onClick={()=>setNotice("Campus map: explore the paths and buildings around you.")}><Compass/> Campus map</button></div>}
    <div className="build-label">EARLY PLAYABLE PROTOTYPE · V0.1</div>
  </main>;
}