import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { FaSave, FaImages, FaTrash, FaExpand, FaFolderPlus, FaList, FaTh } from "react-icons/fa";
import { AnimatePresence } from "framer-motion";
import AdminLayout from "../../layouts/AdminLayout";
import { AdminPageHeader, AdminCard, EmptyState } from "../../components/admin/AdminUI";
import { useThemeStyles } from "../../context/AdminThemeContext";
import toast from "react-hot-toast";

const LS_KEY = "admin_media_gallery_v2";
const SEED = [
  { id:"g1", url:"https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400&q=80", name:"AI Healthcare",    folder:"General" },
  { id:"g2", url:"https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=400&q=80", name:"Surgery Room",     folder:"Medical" },
  { id:"g3", url:"https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&q=80", name:"Doctor Consult",   folder:"Medical" },
  { id:"g4", url:"https://images.unsplash.com/photo-1516549655169-df83a0774514?w=400&q=80", name:"Hospital Interior",folder:"Buildings" },
  { id:"g5", url:"https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=400&q=80", name:"Hospital Exterior",folder:"Buildings" },
  { id:"g6", url:"https://images.unsplash.com/photo-1576669801775-ff43c5ab079d?w=400&q=80", name:"Telemedicine",    folder:"General" },
  { id:"g7", url:"https://images.unsplash.com/photo-1505576399279-565b52d4ac71?w=400&q=80", name:"Medical Lab",     folder:"Medical" },
  { id:"g8", url:"https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400&q=80", name:"Healthy Food",    folder:"Lifestyle" },
];
const load  = () => { try { const d = localStorage.getItem(LS_KEY); return d ? JSON.parse(d) : SEED; } catch { return SEED; } };
const save  = (d) => { try { localStorage.setItem(LS_KEY, JSON.stringify(d)); } catch {} };

function AdminMedia() {
  const s       = useThemeStyles();
  const [gallery, setGallery] = useState(load);
  const [folder,  setFolder]  = useState("All");
  const [search,  setSearch]  = useState("");
  const [view,    setView]    = useState("grid"); // grid | list
  const [preview, setPreview] = useState(null);
  const [urlInput,setUrlInput]= useState("");
  const [nameInput,setNameInput]= useState("");
  const [folderInput,setFolderInput]= useState("General");
  const [dragging, setDragging]= useState(false);
  const fileRef = useRef(null);

  const folders = ["All", ...new Set(gallery.map(g => g.folder).filter(Boolean))];

  const displayed = gallery.filter(g =>
    (folder === "All" || g.folder === folder) &&
    g.name.toLowerCase().includes(search.toLowerCase())
  );

  const addImage = (item) => {
    const next = [...gallery, { id:`g${Date.now()}`, ...item }];
    setGallery(next); save(next);
    toast.success("Image added!");
  };

  const addFromUrl = () => {
    if (!urlInput.trim()) { toast.error("Enter an image URL"); return; }
    addImage({ url: urlInput.trim(), name: nameInput.trim() || "Image", folder: folderInput || "General" });
    setUrlInput(""); setNameInput("");
  };

  const addFromFile = (file) => {
    if (!file?.type.startsWith("image/")) { toast.error("Only image files allowed"); return; }
    const reader = new FileReader();
    reader.onload = () => addImage({ url: reader.result, name: file.name, folder: folderInput || "General" });
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false);
    [...e.dataTransfer.files].forEach(addFromFile);
  };

  const deleteImg = (id) => {
    const next = gallery.filter(g=>g.id!==id); setGallery(next); save(next);
    toast.success("Image removed");
  };

  const copyUrl = (url) => { navigator.clipboard.writeText(url).then(()=>toast.success("URL copied!")); };

  const inputStyle = { width:"100%", background:s.input, border:`1px solid ${s.border}`, borderRadius:"0.75rem", padding:"0.6rem 0.9rem", fontSize:"0.8rem", color:s.text, outline:"none" };

  return (
    <AdminLayout>
      <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="space-y-5">
        <AdminPageHeader title="Media Library" subtitle={`${gallery.length} images across ${folders.length-1} folders`} />

        {/* Upload area */}
        <AdminCard title="Add Images">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* URL upload */}
            <div className="space-y-2">
              <p className="text-xs font-semibold" style={{color:s.subtext}}>From URL</p>
              <input value={urlInput} onChange={e=>setUrlInput(e.target.value)} placeholder="https://images.unsplash.com/…" style={inputStyle}
                onFocus={e=>{e.target.style.borderColor="#06b6d4"}} onBlur={e=>{e.target.style.borderColor=s.border}} />
              <div className="grid grid-cols-2 gap-2">
                <input value={nameInput} onChange={e=>setNameInput(e.target.value)} placeholder="Image name" style={inputStyle}
                  onFocus={e=>{e.target.style.borderColor="#06b6d4"}} onBlur={e=>{e.target.style.borderColor=s.border}} />
                <input value={folderInput} onChange={e=>setFolderInput(e.target.value)} placeholder="Folder" style={inputStyle}
                  onFocus={e=>{e.target.style.borderColor="#06b6d4"}} onBlur={e=>{e.target.style.borderColor=s.border}} />
              </div>
              <button onClick={addFromUrl} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all hover:scale-105"
                style={{background:"linear-gradient(135deg,#06b6d4,#3b82f6)"}}>
                <FaSave /> Add Image
              </button>
            </div>
            {/* Drag & drop */}
            <div className={`flex flex-col items-center justify-center rounded-2xl p-8 cursor-pointer transition-all ${dragging?"border-cyan-400":""}`}
              style={{border:`2px dashed ${dragging?"#06b6d4":s.border}`, background:dragging?s.primaryGlow:"transparent"}}
              onClick={()=>fileRef.current?.click()}
              onDragOver={e=>{e.preventDefault();setDragging(true)}}
              onDragLeave={()=>setDragging(false)}
              onDrop={handleDrop}>
              <FaImages className="text-3xl mb-3" style={{color:s.muted}} />
              <p className="font-semibold text-sm" style={{color:s.text}}>Drag & Drop or Click</p>
              <p className="text-xs mt-1" style={{color:s.muted}}>PNG, JPG, WebP, GIF</p>
              <input ref={fileRef} type="file" accept="image/*" multiple onChange={e=>[...e.target.files].forEach(addFromFile)} className="hidden" />
            </div>
          </div>
        </AdminCard>

        {/* Gallery toolbar */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex gap-2 flex-wrap">
            {folders.map(f => (
              <button key={f} onClick={()=>setFolder(f)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                style={{background:folder===f?"linear-gradient(135deg,#06b6d4,#3b82f6)":s.card,color:folder===f?"#fff":s.subtext,border:`1px solid ${folder===f?"transparent":s.border}`}}>
                {f}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search images…"
              className="py-1.5 px-3 rounded-xl text-xs" style={{...inputStyle,width:180}} />
            <button onClick={()=>setView(v=>v==="grid"?"list":"grid")}
              className="w-8 h-8 rounded-xl flex items-center justify-center" style={{background:s.card,border:`1px solid ${s.border}`,color:s.subtext}}>
              {view==="grid"?<FaList className="text-xs"/>:<FaTh className="text-xs"/>}
            </button>
          </div>
        </div>

        {/* Gallery grid */}
        {displayed.length === 0 ? (
          <AdminCard><EmptyState icon="🖼️" message="No images found" /></AdminCard>
        ) : view === "grid" ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {displayed.map(img => (
              <motion.div key={img.id} layout className="group relative rounded-2xl overflow-hidden" style={{aspectRatio:"1",border:`1px solid ${s.border}`}}>
                <img src={img.url} alt={img.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-2">
                  <div className="flex gap-2">
                    <button onClick={()=>setPreview(img)} className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30" title="Preview"><FaExpand className="text-xs"/></button>
                    <button onClick={()=>copyUrl(img.url)} className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30" title="Copy URL">📋</button>
                    <button onClick={()=>deleteImg(img.id)} className="w-8 h-8 rounded-full bg-red-500/60 flex items-center justify-center text-white hover:bg-red-500/80" title="Delete"><FaTrash className="text-xs"/></button>
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 px-2 py-1.5" style={{background:"linear-gradient(to top,rgba(0,0,0,0.8),transparent)"}}>
                  <p className="text-white text-xs truncate">{img.name}</p>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <AdminCard noPad>
            {displayed.map((img,i) => (
              <div key={img.id} className="flex items-center gap-4 px-5 py-3 transition-all"
                style={{borderBottom:`1px solid ${s.divider}`}}
                onMouseEnter={e=>e.currentTarget.style.background=s.rowHover}
                onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <img src={img.url} alt={img.name} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm" style={{color:s.text}}>{img.name}</p>
                  <p className="text-xs" style={{color:s.muted}}>{img.folder}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={()=>setPreview(img)} className="px-2.5 py-1 rounded-lg text-xs font-semibold" style={{background:"rgba(6,182,212,0.12)",color:"#06b6d4"}}>Preview</button>
                  <button onClick={()=>copyUrl(img.url)} className="px-2.5 py-1 rounded-lg text-xs font-semibold" style={{background:"rgba(34,197,94,0.12)",color:"#22c55e"}}>Copy URL</button>
                  <button onClick={()=>deleteImg(img.id)} className="px-2.5 py-1 rounded-lg text-xs font-semibold" style={{background:"rgba(239,68,68,0.12)",color:"#ef4444"}}>Delete</button>
                </div>
              </div>
            ))}
          </AdminCard>
        )}
      </motion.div>

      {/* Lightbox */}
      <AnimatePresence>
        {preview && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6"
            style={{background:"rgba(0,0,0,0.92)"}} onClick={()=>setPreview(null)}>
            <img src={preview.url} alt={preview.name} className="max-w-full max-h-[80vh] rounded-2xl object-contain" />
            <div className="flex items-center gap-3 mt-4">
              <p className="text-white font-semibold">{preview.name}</p>
              <button onClick={e=>{e.stopPropagation();copyUrl(preview.url)}} className="px-3 py-1.5 rounded-xl text-sm font-bold text-white" style={{background:"linear-gradient(135deg,#06b6d4,#3b82f6)"}}>Copy URL</button>
              <button onClick={()=>setPreview(null)} className="px-3 py-1.5 rounded-xl text-sm font-semibold" style={{background:"rgba(255,255,255,0.1)",color:"#fff"}}>Close</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
export default AdminMedia;
