import { useState } from "react";
import { NavLink, Routes, Route, Navigate } from "react-router-dom";
import { Activity, Bell, CalendarDays, ChevronDown, ClipboardList, FileText, HeartPulse, LayoutDashboard, Menu, MessageCircle, Search, Settings, ShieldCheck, Stethoscope, Users, Video, Wallet, X } from "lucide-react";

type Role = "Admin" | "Doctor" | "Patient";
const navByRole: Record<Role, {label:string; icon:any; path:string}[]> = {
  Admin: [{label:"Overview",icon:LayoutDashboard,path:"/"},{label:"Patients",icon:Users,path:"/patients"},{label:"Appointments",icon:CalendarDays,path:"/appointments"},{label:"Clinical team",icon:Stethoscope,path:"/team"},{label:"Reports",icon:FileText,path:"/reports"},{label:"Billing",icon:Wallet,path:"/billing"},{label:"Institutions",icon:ShieldCheck,path:"/institutions"}],
  Doctor: [{label:"My workspace",icon:LayoutDashboard,path:"/"},{label:"My patients",icon:Users,path:"/patients"},{label:"Appointments",icon:CalendarDays,path:"/appointments"},{label:"Consultations",icon:Video,path:"/consultations"},{label:"Clinical notes",icon:ClipboardList,path:"/notes"}],
  Patient: [{label:"My health",icon:HeartPulse,path:"/"},{label:"Appointments",icon:CalendarDays,path:"/appointments"},{label:"Care plan",icon:ClipboardList,path:"/care-plan"},{label:"Messages",icon:MessageCircle,path:"/messages"}]
};
const stats = [{label:"Appointments today",value:"24",change:"+12.8%",icon:CalendarDays},{label:"Active patients",value:"1,280",change:"+8.2%",icon:Users},{label:"Available clinicians",value:"18",change:"On schedule",icon:Stethoscope},{label:"Follow-ups due",value:"36",change:"Needs attention",icon:Activity}];
const appointments = [{name:"Abebe T.",type:"Initial psychiatric assessment",time:"09:30 AM",doctor:"Dr. Hana Bekele",status:"Confirmed",initials:"AT"},{name:"Mekdes K.",type:"Medication follow-up",time:"10:15 AM",doctor:"Dr. Samuel T.",status:"In progress",initials:"MK"},{name:"Dawit G.",type:"Therapy session",time:"11:00 AM",doctor:"Dr. Hana Bekele",status:"Confirmed",initials:"DG"},{name:"Selam A.",type:"Clinical review",time:"01:30 PM",doctor:"Dr. Elias M.",status:"Pending",initials:"SA"}];
function App(){
 const [role,setRole]=useState<Role>("Admin"); const [mobileOpen,setMobileOpen]=useState(false);
 const links=navByRole[role];
 return <div className="app-shell">
  <aside className={`sidebar ${mobileOpen?"sidebar-open":""}`}>
   <div className="brand"><div className="brand-mark"><HeartPulse size={21}/></div><div><b>medlink</b><small>MENTAL HEALTHCARE</small></div><button className="mobile-close" onClick={()=>setMobileOpen(false)}><X/></button></div>
   <div className="institution"><div className="institution-logo">A</div><div><b>Amanuel Hospital</b><small>Primary institution</small></div><ChevronDown size={15}/></div>
   <div className="nav-label">WORKSPACE</div><nav>{links.map(({label,icon:Icon,path})=><NavLink onClick={()=>setMobileOpen(false)} key={label} to={path} end={path==="/"} className={({isActive})=>`nav-link ${isActive?"active":""}`}><Icon size={18}/><span>{label}</span>{label==="Appointments"&&<em>4</em>}</NavLink>)}</nav>
   <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><ShieldCheck size={18}/></div><b>Care, connected.</b><p>Secure digital care for every patient, wherever they are.</p></div><a className="nav-link" href="#settings"><Settings size={18}/>Settings</a><div className="profile"><div className="avatar dark">YG</div><div><b>Yonas Getachew</b><small>{role} account</small></div><ChevronDown size={16}/></div></div>
  </aside>
  {mobileOpen&&<div className="scrim" onClick={()=>setMobileOpen(false)}/>}
  <main className="main">
   <header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>{links[0].label}</b></div><div className="top-actions"><div className="searchbox"><Search size={16}/><input placeholder="Search anything..." /></div><button className="icon-button"><Bell size={19}/><i/></button><div className="role-select"><span>View as</span><select value={role} onChange={e=>setRole(e.target.value as Role)}><option>Admin</option><option>Doctor</option><option>Patient</option></select></div></div></header>
   <Routes><Route path="/" element={<Dashboard role={role}/>}/><Route path="*" element={<ComingSoon/>}/></Routes>
  </main>
 </div>
}
function Dashboard({role}:{role:Role}){
 const heading=role==="Admin"?"Good morning, Yonas":"Good morning";
 const sub=role==="Admin"?"Here’s what’s happening across your institution today.":role==="Doctor"?"Here’s your clinical workspace for today.":"Your care journey, all in one place.";
 return <div className="page">
  <div className="welcome-row"><div><div className="eyebrow">MONDAY, 15 DECEMBER 2026</div><h1>{heading} <span>✦</span></h1><p>{sub}</p></div><button className="primary-button"><CalendarDays size={17}/> {role==="Patient"?"Book an appointment":"Schedule appointment"}</button></div>
  {role==="Patient"?<PatientHome/>:role==="Doctor"?<DoctorHome/>:<>
   <div className="stats-grid">{stats.map((s,i)=><div className="stat-card" key={s.label}><div className="stat-top"><span>{s.label}</span><div className="stat-icon"><s.icon size={18}/></div></div><div className="stat-value">{s.value}</div><div className={`stat-change ${i===3?"attention":""}`}>{i!==3&&<span>↗ </span>}{s.change}<small>{i===3?" · Review queue":" vs. last month"}</small></div></div>)}</div>
   <div className="content-grid"><section className="panel appointments-panel"><div className="panel-head"><div><h2>Today’s appointments</h2><p>Your institution’s consultation schedule</p></div><a href="/appointments">View schedule <span>→</span></a></div><div className="table-wrap"><table><thead><tr><th>PATIENT</th><th>CONSULTATION</th><th>TIME</th><th>CLINICIAN</th><th>STATUS</th></tr></thead><tbody>{appointments.map(a=><tr key={a.name}><td><div className="person"><div className="avatar">{a.initials}</div><b>{a.name}</b></div></td><td>{a.type}</td><td className="time">{a.time}</td><td>{a.doctor}</td><td><span className={`status ${a.status.toLowerCase().replace(" ","-")}`}>{a.status}</span></td></tr>)}</tbody></table></div><div className="table-foot">Showing 4 of 24 appointments <a href="/appointments">View all appointments →</a></div></section>
   <section className="panel insight-panel"><div className="panel-head"><div><h2>Care overview</h2><p>Service activity this week</p></div><button className="more">•••</button></div><div className="chart-number">186 <span>consultations</span></div><div className="chart-sub">↑ 14.6% <span>compared to last week</span></div><div className="bar-chart">{[38,55,45,72,60,88,68].map((v,i)=><div className="bar-col" key={i}><div className="bar" style={{height:`${v}%`}}/><small>{["M","T","W","T","F","S","S"][i]}</small></div>)}</div><div className="chart-legend"><span/> Completed consultations <b>186</b></div></section></div>
   <div className="bottom-grid"><section className="panel"><div className="panel-head"><div><h2>Quick actions</h2><p>Common administrative tasks</p></div></div><div className="quick-actions"><button><span><Users/></span><b>Register patient</b><small>Create a new patient record</small></button><button><span><Stethoscope/></span><b>Add clinician</b><small>Invite a healthcare professional</small></button><button><span><CalendarDays/></span><b>Manage schedule</b><small>Review upcoming appointments</small></button><button><span><FileText/></span><b>Generate report</b><small>View institution performance</small></button></div></section><section className="panel notice-panel"><div className="notice-icon"><ShieldCheck/></div><div><h2>Institution health check</h2><p>Your workspace is ready. Keep staff access, patient consent and clinical records up to date.</p><a href="/institutions">Review settings →</a></div></section></div>
  </>}
  <footer>© 2026 MedLink Health Systems <span>Built for connected, compassionate care.</span></footer>
 </div>
}
function DoctorHome(){return <div className="panel welcome-panel"><div className="notice-icon"><Video/></div><h2>Your clinical day starts here</h2><p>Review your schedule, prepare for consultations and document follow-up care.</p><div className="mini-cards"><div><b>6</b><small>Today's sessions</small></div><div><b>3</b><small>Notes to complete</small></div><div><b>2</b><small>Follow-ups due</small></div></div></div>}
function PatientHome(){return <div className="patient-grid"><div className="panel next-visit"><div className="eyebrow">YOUR NEXT APPOINTMENT</div><h2>Care that fits your life.</h2><p>Connect with your care team through a secure digital visit.</p><div className="visit-date"><CalendarDays/><div><b>No upcoming appointment</b><small>Book a consultation when you're ready.</small></div></div><button className="primary-button">Find a clinician</button></div><div className="panel"><h2>Your care at a glance</h2><p className="muted">Your health information and care plan will appear here.</p></div></div>}
function ComingSoon(){return <div className="page"><div className="panel welcome-panel"><div className="notice-icon"><Activity/></div><h2>Workspace module</h2><p>This module is scaffolded in the navigation. Connect its API, permissions and workflows as the next development step.</p></div></div>}
export default App;
