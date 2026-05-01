import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { format, addDays } from 'date-fns'
import { supabase, isConfigured } from '../lib/supabase'

const AppContext = createContext(null)

const COLORS = ['#1D9E75','#378ADD','#EF9F27','#D85A30','#9B59B6','#E91E63']
const BGS    = ['#E1F5EE','#E6F1FB','#FAEEDA','#FAECE7','#F5EEF8','#FCE4EC']
const tf = (d) => format(d, 'yyyy-MM-dd')
const today = new Date()

// Demo data (works without Supabase)
const DEMO_MEMBERS = [
  { id:'1', name:'Mom',  initials:'Mo', color:COLORS[0], bg:BGS[0] },
  { id:'2', name:'Dad',  initials:'Da', color:COLORS[1], bg:BGS[1] },
  { id:'3', name:'Lily', initials:'Li', color:COLORS[2], bg:BGS[2] },
  { id:'4', name:'Jake', initials:'Ja', color:COLORS[3], bg:BGS[3] },
]
const DEMO_EVENTS = [
  { id:'e1', title:'Soccer practice', date:tf(today),            time:'16:00', duration:90,  memberId:'3', location:'Rec Center',   notes:'' },
  { id:'e2', title:'Dentist — Jake',  date:tf(today),            time:'17:30', duration:60,  memberId:'4', location:"Dr. Miller's", notes:'' },
  { id:'e3', title:'Family dinner',   date:tf(today),            time:'19:00', duration:60,  memberId:null,location:'Home',         notes:'Taco Tuesday!' },
  { id:'e4', title:'Piano lesson',    date:tf(addDays(today,1)), time:'15:30', duration:60,  memberId:'3', location:'Music Studio', notes:'' },
  { id:'e5', title:'Basketball',      date:tf(addDays(today,3)), time:'14:00', duration:120, memberId:'4', location:'Community Ctr',notes:'' },
  { id:'e6', title:"Lily's Birthday", date:tf(addDays(today,12)),time:'14:00', duration:180, memberId:'3', location:'Home',         notes:'Pizza and cake!' },
]
const DEMO_CHORES = [
  { id:'c1', title:'Set the table',   memberId:'3', frequency:'daily',  done:false, reward:5  },
  { id:'c2', title:'Take out trash',  memberId:'4', frequency:'weekly', done:true,  reward:10 },
  { id:'c3', title:'Feed the dog',    memberId:'3', frequency:'daily',  done:true,  reward:5  },
  { id:'c4', title:'Clean bedroom',   memberId:'4', frequency:'weekly', done:false, reward:15 },
  { id:'c5', title:'Dishes',          memberId:'4', frequency:'daily',  done:false, reward:5  },
]

const mapMember = r => ({ id:r.id, name:r.name, initials:r.initials, color:r.color, bg:r.color_bg })
const mapEvent  = r => ({ id:r.id, title:r.title, date:r.date, time:r.time.slice(0,5), duration:r.duration_minutes, memberId:r.member_id??null, location:r.location??'', notes:r.notes??'' })
const mapChore  = (r,comps) => ({ id:r.id, title:r.title, memberId:r.member_id??null, frequency:r.frequency, reward:r.reward_stars, done:comps.some(c=>c.chore_id===r.id) })

export function AppProvider({ children, familyId }) {
  const [members, setMembers] = useState(DEMO_MEMBERS)
  const [events,  setEvents]  = useState(DEMO_EVENTS)
  const [chores,  setChores]  = useState(DEMO_CHORES)
  const [meals,   setMeals]   = useState({})
  const [ready,   setReady]   = useState(false)

  const fid = useRef(familyId)
  useEffect(() => { fid.current = familyId }, [familyId])

  // Load from Supabase
  useEffect(() => {
    if (!isConfigured || !familyId) return
    const load = async () => {
      const [
        { data: mems }, { data: evts }, { data: chrs },
        { data: comps }, { data: mls },
      ] = await Promise.all([
        supabase.from('members').select('*').eq('family_id', familyId).order('sort_order'),
        supabase.from('events').select('*').eq('family_id', familyId).order('date').order('time'),
        supabase.from('chores').select('*').eq('family_id', familyId),
        supabase.from('chore_completions').select('*').eq('family_id', familyId).eq('completed_date', tf(today)),
        supabase.from('meals').select('*').eq('family_id', familyId),
      ])
      if (mems) setMembers(mems.map(mapMember))
      if (evts) setEvents(evts.map(mapEvent))
      if (chrs && comps) setChores(chrs.map(r => mapChore(r, comps)))
      if (mls) {
        const obj = {}
        mls.forEach(r => { obj[r.date] = { breakfast:r.breakfast??'', lunch:r.lunch??'', dinner:r.dinner??'', snack:r.snack??'' } })
        setMeals(obj)
      }
      setReady(true)
    }
    load()
  }, [familyId])

  // Real-time subscriptions
  useEffect(() => {
    if (!isConfigured || !familyId) return
    const reload = async (table, setter, mapper) => {
      const { data } = await supabase.from(table).select('*').eq('family_id', familyId)
      if (data) setter(data.map(mapper))
    }

    const channels = [
      supabase.channel('mobile-events-'+familyId)
        .on('postgres_changes',{event:'*',schema:'public',table:'events',filter:`family_id=eq.${familyId}`},
          async () => {
            const {data} = await supabase.from('events').select('*').eq('family_id',familyId).order('date').order('time')
            if (data) setEvents(data.map(mapEvent))
          })
        .subscribe(),
      supabase.channel('mobile-chores-'+familyId)
        .on('postgres_changes',{event:'*',schema:'public',table:'chores',filter:`family_id=eq.${familyId}`},
          async () => {
            const [{data:chrs},{data:comps}] = await Promise.all([
              supabase.from('chores').select('*').eq('family_id',familyId),
              supabase.from('chore_completions').select('*').eq('family_id',familyId).eq('completed_date',tf(today)),
            ])
            if (chrs&&comps) setChores(chrs.map(r=>mapChore(r,comps)))
          })
        .subscribe(),
      supabase.channel('mobile-completions-'+familyId)
        .on('postgres_changes',{event:'*',schema:'public',table:'chore_completions',filter:`family_id=eq.${familyId}`},
          async () => {
            const [{data:chrs},{data:comps}] = await Promise.all([
              supabase.from('chores').select('*').eq('family_id',familyId),
              supabase.from('chore_completions').select('*').eq('family_id',familyId).eq('completed_date',tf(today)),
            ])
            if (chrs&&comps) setChores(chrs.map(r=>mapChore(r,comps)))
          })
        .subscribe(),
      supabase.channel('mobile-meals-'+familyId)
        .on('postgres_changes',{event:'*',schema:'public',table:'meals',filter:`family_id=eq.${familyId}`},
          async () => {
            const {data} = await supabase.from('meals').select('*').eq('family_id',familyId)
            if (data) { const obj={}; data.forEach(r=>{obj[r.date]={breakfast:r.breakfast??'',lunch:r.lunch??'',dinner:r.dinner??'',snack:r.snack??''}}); setMeals(obj) }
          })
        .subscribe(),
    ]
    return () => channels.forEach(c => supabase.removeChannel(c))
  }, [familyId])

  const getEventsForDate = useCallback((date) => {
    const ds = tf(date)
    return events.filter(e => e.date === ds).sort((a,b) => a.time.localeCompare(b.time))
  }, [events])

  const getMemberById = useCallback((id) => members.find(m => m.id === id), [members])

  const addEvent = useCallback(async (ev) => {
    if (isConfigured && fid.current) {
      await supabase.from('events').insert({
        family_id: fid.current, title: ev.title, date: ev.date,
        time: ev.time, duration_minutes: ev.duration || 60,
        member_id: ev.memberId || null, location: ev.location || null, notes: ev.notes || null,
      })
    } else {
      setEvents(prev => [...prev, { ...ev, id: 'e'+Date.now() }])
    }
  }, [])

  const deleteEvent = useCallback(async (id) => {
    if (isConfigured && fid.current) await supabase.from('events').delete().eq('id', id)
    else setEvents(prev => prev.filter(e => e.id !== id))
  }, [])

  const toggleChore = useCallback(async (id) => {
    const chore = chores.find(c => c.id === id)
    if (!chore) return
    if (isConfigured && fid.current) {
      if (chore.done) await supabase.from('chore_completions').delete().eq('chore_id',id).eq('completed_date',tf(today))
      else await supabase.from('chore_completions').upsert({ chore_id:id, family_id:fid.current, completed_date:tf(today) })
    } else {
      setChores(prev => prev.map(c => c.id===id ? {...c,done:!c.done} : c))
    }
  }, [chores])

  const addMember = useCallback(async (name) => {
    const idx = members.length % COLORS.length
    if (isConfigured && fid.current) {
      await supabase.from('members').insert({
        family_id: fid.current, name, initials: name.slice(0,2),
        color: COLORS[idx], color_bg: BGS[idx], sort_order: members.length,
      })
    } else {
      setMembers(prev => [...prev, { id:'m'+Date.now(), name, initials:name.slice(0,2), color:COLORS[idx], bg:BGS[idx] }])
    }
  }, [members.length])

  const saveMeal = useCallback(async (dateStr, slot, value) => {
    if (isConfigured && fid.current) {
      await supabase.from('meals').upsert(
        { family_id: fid.current, date: dateStr, [slot]: value },
        { onConflict: 'family_id,date' }
      )
    } else {
      setMeals(prev => ({ ...prev, [dateStr]: { ...(prev[dateStr]||{}), [slot]: value } }))
    }
  }, [])

  return (
    <AppContext.Provider value={{
      members, events, chores, meals, ready,
      getEventsForDate, getMemberById,
      addEvent, deleteEvent, toggleChore, addMember, saveMeal,
      COLORS, BGS,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
