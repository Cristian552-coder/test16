"use client";
import React, { useMemo, useState } from "react";

function classNames(...c){ return c.filter(Boolean).join(" "); }

function Badge({ children, intent = "default" }:{ children: React.ReactNode, intent?: "default"|"success"|"warning"|"danger" }){
  const map: Record<string,string> = {
    default: "bg-slate-100 text-slate-700",
    success: "bg-emerald-100 text-emerald-700",
    warning: "bg-amber-100 text-amber-700",
    danger:  "bg-rose-100 text-rose-700",
  };
  return (
    <span className={"inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium "+(map[intent]||map.default)}>
      {children}
    </span>
  );
}

function Semaforo({ dias }:{ dias:number }){
  const color = dias > 7 ? "bg-green-500" : dias >= 3 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="flex items-center gap-2">
      <span className={"h-2.5 w-2.5 rounded-full "+color} />
      <span className="text-xs text-slate-600">{dias} días</span>
    </div>
  );
}


function leadIntent(estado:string): "default"|"success"|"warning"|"danger" {
  const s = estado?.toLowerCase() || "";
  if (["ganado","aprobado","activo","ok","cerrado"].some(k=> s.includes(k))) return "success";
  if (["reunión","demo","propuesta","en curso","pendiente","negociando","contactado"].some(k=> s.includes(k))) return "warning";
  if (["perdido","rechazado","bloqueado","sin respuesta","incidencia"].some(k=> s.includes(k))) return "danger";
  return "default";
}


function statusClasses(estado:string){
  const intent = leadIntent(estado);
  if (intent==="success") return "bg-emerald-100 text-emerald-700 ring-emerald-200";
  if (intent==="warning") return "bg-amber-100 text-amber-800 ring-amber-200";
  if (intent==="danger")  return "bg-rose-100 text-rose-700 ring-rose-200";
  return "bg-slate-100 text-slate-700 ring-slate-200";
}

function StatusSelect({ value, options, onChange }:{ value:string; options:string[]; onChange:(v:string)=>void; }){
  const [open, setOpen] = React.useState(false);
  const btnRef = React.useRef<HTMLButtonElement|null>(null);
  const listRef = React.useRef<HTMLDivElement|null>(null);

  React.useEffect(()=>{
    function onDoc(e:MouseEvent){
      if(!open) return;
      const t = e.target as Node;
      if(btnRef.current?.contains(t)) return;
      if(listRef.current?.contains(t)) return;
      setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return ()=> document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div className="relative">
      <button
        ref={btnRef}
        type="button"
        className={"h-8 px-3 rounded-xl text-sm font-medium inline-flex items-center gap-2 ring-1 "+statusClasses(value)}
        onClick={(e)=> { e.stopPropagation(); setOpen(o=>!o); }}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="inline-flex items-center gap-2">
          <span className={
            "h-2 w-2 rounded-full "+
            (leadIntent(value)==="success"?"bg-emerald-500":leadIntent(value)==="warning"?"bg-amber-500":leadIntent(value)==="danger"?"bg-rose-500":"bg-slate-400")
          } />
          {value}
        </span>
        <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor" className="opacity-70">
          <path d="M5.25 7.5l4.5 4.5 4.5-4.5" />
        </svg>
      </button>
      {open && (
        <div
          ref={listRef}
          role="listbox"
          className="absolute z-50 mt-2 w-48 rounded-xl bg-white shadow-lg ring-1 ring-slate-200 p-1"
        >
          {options.map(opt=>{
            const cls = statusClasses(opt);
            const isSel = opt===value;
            return (
              <button
                key={opt}
                role="option"
                aria-selected={isSel}
                className={
                  "w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-slate-50 "+
                  (isSel ? "ring-1 "+cls : "")
                }
                onClick={(e)=> { e.stopPropagation(); onChange(opt); setOpen(false); }}
              >
                <span className={
                  "h-2 w-2 rounded-full "+
                  (leadIntent(opt)==="success"?"bg-emerald-500":leadIntent(opt)==="warning"?"bg-amber-500":leadIntent(opt)==="danger"?"bg-rose-500":"bg-slate-400")
                } />
                <span className={cls.replace("ring-","")+" px-2 py-0.5 rounded-full"}>{opt}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const LEAD_STATES = ["Nuevo","Contactado","Reunión","Propuesta","Ganado","Perdido"] as const;
const leadIntent = (estado:string) => estado === "Ganado" ? "success" : estado === "Perdido" ? "danger" : estado === "Propuesta" ? "warning" : "default";

const kpi = [
  { label: "Clientes activos", value: 18 },
  { label: "Leads activos", value: 42 },
  { label: "Entregas (7 días)", value: 6 },
  { label: "Reuniones (semana)", value: 9 },
];

const seedClients = [
  { id: "C-001", nombre: "Grupo Andrés S.A.", responsable: "María González", estado: "Producción", fechaObjetivo: "2025-11-04", dias: 11, progreso: 62 },
  { id: "C-002", nombre: "TransMarín S.L.", responsable: "José López", estado: "Propuesta", fechaObjetivo: "2025-11-01", dias: 8, progreso: 35 },
  { id: "C-003", nombre: "EcoMarket", responsable: "Sara Ruiz", estado: "Entrega", fechaObjetivo: "2025-10-29", dias: 5, progreso: 88 },
];

const seedLeads: Record<string, {id:string; empresa:string; valor:number}[]> = {
  Nuevo: [ { id: "L-101", empresa: "Frutería Sol", valor: 3500 }, { id: "L-102", empresa: "Bebidas Norte", valor: 12000 } ],
  Contactado: [ { id: "L-103", empresa: "Quesera MX", valor: 5200 } ],
  Reunión: [ { id: "L-104", empresa: "PanEuropa", valor: 7800 } ],
  Propuesta: [ { id: "L-105", empresa: "Cárnicos 21", valor: 15000 } ],
  Ganado: [ ],
  Perdido: [ ]
};

function Card({ children, className="" }:{children:React.ReactNode, className?:string}){
  return <div className={"bg-white rounded-2xl shadow-sm border border-slate-200 "+className}>{children}</div>;
}
function CardHeader({ children, className="" }:{children:React.ReactNode, className?:string}){ return <div className={"p-4 pb-2 "+className}>{children}</div>; }
function CardTitle({ children, className="" }:{children:React.ReactNode, className?:string}){ return <div className={"text-base font-semibold "+className}>{children}</div>; }
function CardContent({ children, className="" }:{children:React.ReactNode, className?:string}){ return <div className={"p-4 pt-2 "+className}>{children}</div>; }

function Button({ children, onClick, variant="solid", size="md", className="" }:{children:React.ReactNode, onClick?:()=>void, variant?:"solid"|"outline"|"ghost", size?:"sm"|"md", className?:string}){
  const v = variant==="solid"?"bg-slate-900 text-white hover:bg-slate-800":variant==="outline"?"border border-slate-300 hover:bg-slate-50":"bg-transparent hover:bg-slate-100";
  const s = size==="sm"?"px-2.5 py-1.5 text-sm":"px-3 py-2";
  return <button onClick={onClick} className={["rounded-xl transition", v, s, className].join(" ")}>{children}</button>;
}

function Dashboard(){
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpi.map((k,i)=> (
          <Card key={i}>
            <CardHeader className="pb-1"><CardTitle className="text-slate-500">{k.label}</CardTitle></CardHeader>
            <CardContent className="pt-0"><div className="text-3xl font-semibold">{k.value}</div></CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Leads por estado (últimos 90 días)</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl border p-4 md:col-span-1">
                <div className="flex items-center justify-between mb-3">
                  <div className="font-medium">Contacto</div>
                </div>
                <div className="space-y-3 text-sm">
                  <div>
                    <label className="block text-slate-600 mb-1">Persona de contacto</label>
                    <input
                      className="w-full h-9 rounded-xl border px-3"
                      placeholder="Nombre y apellidos"
                      value={selected ? contactOf(selected.id).person : ""}
                      onClick={e=> e.stopPropagation()}
                      onChange={e=> selected && setContact(selected.id, "person", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Teléfono</label>
                    <input
                      className="w-full h-9 rounded-xl border px-3"
                      placeholder="+34 600 000 000"
                      value={selected ? contactOf(selected.id).phone : ""}
                      onClick={e=> e.stopPropagation()}
                      onChange={e=> selected && setContact(selected.id, "phone", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Email</label>
                    <input
                      type="email"
                      className="w-full h-9 rounded-xl border px-3"
                      placeholder="nombre@empresa.com"
                      value={selected ? contactOf(selected.id).email : ""}
                      onClick={e=> e.stopPropagation()}
                      onChange={e=> selected && setContact(selected.id, "email", e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div className="md:col-span-2">
    
            <div className="h-40 grid grid-cols-6 items-end gap-3">
              {[12,10,8,7,3,2].map((n,i)=>(
                <div key={i} className="bg-violet-200 rounded-md" style={{height: n*6}} />
              ))}
            </div>
          
              </div>
            </div>
    </CardContent
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  async function uploadDocForLead(file: File, lead: { id: string; empresa: string }) {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("client", lead.empresa);
      form.append("leadId", lead.id);

      const res = await fetch("/api/upload", { method: "POST", body: form });
      if (!res.ok) throw new Error("Error subiendo documento");
      const data = await res.json();

      setLeadDocs((prev) => {
        const list = prev[lead.id] || [];
        return { ...prev, [lead.id]: [...list, data.url || data.name || "Documento"] };
      });
    } finally {
      setUploading(false);
    }
  }

  function onPickFile(lead: { id: string; empresa: string }) {
    const input = fileInputRef.current;
    if (!input) return;
    input.dataset.leadId = lead.id;
    input.dataset.leadEmpresa = lead.empresa;
    input.click();
  }

  async function deleteDocForLead(leadId: string, doc: string){
    try{
      await fetch("/api/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: doc })
      });
    } finally {
      setLeadDocs(prev => ({
        ...prev,
        [leadId]: (prev[leadId] || []).filter(d => d !== doc)
      }));
    }
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    const leadId = e.currentTarget.dataset.leadId!;
    const empresa = e.currentTarget.dataset.leadEmpresa!;
    if (!files || files.length === 0) return;
    const file = files[0];
    uploadDocForLead(file, { id: leadId, empresa });
    e.currentTarget.value = "";
  }
>