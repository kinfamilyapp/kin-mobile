import { useState, useCallback } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Modal, TextInput, Alert,
  FlatList, Platform,
} from 'react-native'
import { format, addMonths, subMonths, startOfMonth, endOfMonth,
  startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth,
  isToday, addDays } from 'date-fns'
import { useApp } from '../context/AppContext'
import { colors, spacing, radius, typography, shadows } from '../lib/theme'

const DAYS = ['S','M','T','W','T','F','S']

function EventDot({ color }) {
  return <View style={{ width:5, height:5, borderRadius:3, backgroundColor:color, marginRight:2 }} />
}

function AddEventModal({ visible, onClose, onAdd, members, defaultDate }) {
  const [form, setForm] = useState({
    title:'', date: format(defaultDate||new Date(),'yyyy-MM-dd'),
    time:'09:00', duration:60, memberId:'', location:'', notes:'',
  })
  const set = (k,v) => setForm(f=>({...f,[k]:v}))

  const handleAdd = () => {
    if (!form.title.trim()) return Alert.alert('Missing title','Please enter an event title.')
    onAdd(form)
    onClose()
    setForm(f => ({ ...f, title:'', location:'', notes:'' }))
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={ms.container}>
        <View style={ms.header}>
          <TouchableOpacity onPress={onClose}><Text style={ms.cancel}>Cancel</Text></TouchableOpacity>
          <Text style={ms.title}>New Event</Text>
          <TouchableOpacity onPress={handleAdd}><Text style={ms.add}>Add</Text></TouchableOpacity>
        </View>
        <ScrollView style={ms.body} keyboardShouldPersistTaps="handled">
          <TextInput style={[ms.input, ms.titleInput]} value={form.title}
            onChangeText={v=>set('title',v)} placeholder="Event title" autoFocus
            placeholderTextColor={colors.text3} />

          <View style={ms.row}>
            <View style={ms.halfField}>
              <Text style={ms.label}>Date</Text>
              <TextInput style={ms.input} value={form.date} onChangeText={v=>set('date',v)}
                placeholder="YYYY-MM-DD" placeholderTextColor={colors.text3} />
            </View>
            <View style={ms.halfField}>
              <Text style={ms.label}>Time</Text>
              <TextInput style={ms.input} value={form.time} onChangeText={v=>set('time',v)}
                placeholder="HH:MM" placeholderTextColor={colors.text3} />
            </View>
          </View>

          <Text style={ms.label}>Family member</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={ms.memberScroll}>
            <TouchableOpacity onPress={()=>set('memberId','')}
              style={[ms.memberChip, form.memberId==='' && ms.memberChipActive]}>
              <Text style={[ms.memberChipText, form.memberId==='' && {color:'#fff'}]}>Everyone</Text>
            </TouchableOpacity>
            {members.map(m => (
              <TouchableOpacity key={m.id} onPress={()=>set('memberId',m.id)}
                style={[ms.memberChip, form.memberId===m.id && {backgroundColor:m.color, borderColor:m.color}]}>
                <Text style={[ms.memberChipText, form.memberId===m.id && {color:'#fff'}]}>{m.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={ms.label}>Location</Text>
          <TextInput style={ms.input} value={form.location} onChangeText={v=>set('location',v)}
            placeholder="Optional" placeholderTextColor={colors.text3} />

          <Text style={ms.label}>Notes</Text>
          <TextInput style={[ms.input,{height:80}]} value={form.notes} onChangeText={v=>set('notes',v)}
            placeholder="Optional" placeholderTextColor={colors.text3} multiline />
        </ScrollView>
      </View>
    </Modal>
  )
}

export default function CalendarScreen() {
  const { events, members, getEventsForDate, getMemberById, addEvent, deleteEvent } = useApp()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState(null)

  const monthStart = startOfMonth(currentMonth)
  const monthEnd   = endOfMonth(currentMonth)
  const gridDays   = eachDayOfInterval({ start: startOfWeek(monthStart), end: endOfWeek(monthEnd) })
  const todayEvents = getEventsForDate(selectedDate)

  return (
    <View style={s.root}>
      {/* Month header */}
      <View style={s.monthHeader}>
        <TouchableOpacity onPress={()=>setCurrentMonth(subMonths(currentMonth,1))} style={s.navBtn}>
          <Text style={s.navArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={s.monthTitle}>{format(currentMonth,'MMMM yyyy')}</Text>
        <TouchableOpacity onPress={()=>setCurrentMonth(addMonths(currentMonth,1))} style={s.navBtn}>
          <Text style={s.navArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Day headers */}
      <View style={s.dayHeaders}>
        {DAYS.map((d,i) => <Text key={i} style={s.dayHeader}>{d}</Text>)}
      </View>

      {/* Calendar grid */}
      <View style={s.grid}>
        {gridDays.map(day => {
          const dayEvents = getEventsForDate(day)
          const isSelected = format(day,'yyyy-MM-dd') === format(selectedDate,'yyyy-MM-dd')
          const isCurrent  = isSameMonth(day, currentMonth)
          const today_     = isToday(day)

          return (
            <TouchableOpacity key={day.toISOString()} style={s.dayCell}
              onPress={() => setSelectedDate(day)} activeOpacity={0.7}>
              <View style={[s.dayNum, today_ && s.dayNumToday, isSelected && !today_ && s.dayNumSelected]}>
                <Text style={[s.dayNumText, !isCurrent && s.dayNumDim,
                  today_ && s.dayNumTodayText, isSelected && s.dayNumSelectedText]}>
                  {format(day,'d')}
                </Text>
              </View>
              <View style={s.eventDots}>
                {dayEvents.slice(0,3).map(ev => {
                  const m = ev.memberId ? getMemberById(ev.memberId) : null
                  return <EventDot key={ev.id} color={m ? m.color : colors.text3} />
                })}
              </View>
            </TouchableOpacity>
          )
        })}
      </View>

      {/* Selected day events */}
      <View style={s.dayEventsHeader}>
        <Text style={s.dayEventsTitle}>{format(selectedDate,'EEEE, MMMM d')}</Text>
        <TouchableOpacity onPress={()=>setShowAddModal(true)} style={s.addBtn}>
          <Text style={s.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={todayEvents}
        keyExtractor={e => e.id}
        style={s.eventList}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xl }}
        ListEmptyComponent={() => (
          <View style={s.emptyState}>
            <Text style={s.emptyEmoji}>✨</Text>
            <Text style={s.emptyText}>Nothing scheduled</Text>
            <TouchableOpacity onPress={()=>setShowAddModal(true)} style={s.emptyBtn}>
              <Text style={s.emptyBtnText}>Add event</Text>
            </TouchableOpacity>
          </View>
        )}
        renderItem={({ item: ev }) => {
          const m = ev.memberId ? getMemberById(ev.memberId) : null
          return (
            <TouchableOpacity style={[s.eventCard, { borderLeftColor: m ? m.color : colors.border }]}
              onPress={() => setSelectedEvent(ev)} activeOpacity={0.8}>
              <View style={s.eventCardInner}>
                <View style={{ flex: 1 }}>
                  <Text style={s.eventTitle}>{ev.title}</Text>
                  <Text style={s.eventMeta}>🕐 {ev.time}{ev.location ? `  📍 ${ev.location}` : ''}</Text>
                </View>
                {m && (
                  <View style={[s.memberBadge, { backgroundColor: m.bg }]}>
                    <Text style={[s.memberBadgeText, { color: m.color }]}>{m.initials}</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          )
        }}
      />

      {/* Event detail modal */}
      {selectedEvent && (
        <Modal visible animationType="slide" presentationStyle="pageSheet"
          onRequestClose={() => setSelectedEvent(null)}>
          <View style={ms.container}>
            <View style={ms.header}>
              <TouchableOpacity onPress={()=>setSelectedEvent(null)}><Text style={ms.cancel}>Close</Text></TouchableOpacity>
              <Text style={ms.title}>Event</Text>
              <TouchableOpacity onPress={()=>{
                Alert.alert('Delete event','Remove this event?',[
                  {text:'Cancel',style:'cancel'},
                  {text:'Delete',style:'destructive',onPress:()=>{deleteEvent(selectedEvent.id);setSelectedEvent(null)}},
                ])
              }}><Text style={[ms.cancel,{color:colors.danger}]}>Delete</Text></TouchableOpacity>
            </View>
            <View style={[ms.body,{padding:spacing.xl}]}>
              {(() => { const m = selectedEvent.memberId ? getMemberById(selectedEvent.memberId) : null; return (
                <>
                  <Text style={[ms.title,{textAlign:'left',fontSize:typography.sizes.xl,marginBottom:spacing.sm}]}>{selectedEvent.title}</Text>
                  {m && <View style={[s.memberBadge,{backgroundColor:m.bg,alignSelf:'flex-start',marginBottom:spacing.md}]}><Text style={[s.memberBadgeText,{color:m.color}]}>{m.name}</Text></View>}
                  <Text style={s.eventMeta}>🗓  {format(new Date(selectedEvent.date+'T12:00:00'),'EEEE, MMMM d')}</Text>
                  <Text style={s.eventMeta}>🕐 {selectedEvent.time} · {selectedEvent.duration} min</Text>
                  {selectedEvent.location ? <Text style={s.eventMeta}>📍 {selectedEvent.location}</Text> : null}
                  {selectedEvent.notes ? <Text style={[s.eventMeta,{marginTop:spacing.md}]}>{selectedEvent.notes}</Text> : null}
                </>
              )})()}
            </View>
          </View>
        </Modal>
      )}

      <AddEventModal visible={showAddModal} onClose={()=>setShowAddModal(false)}
        onAdd={addEvent} members={members} defaultDate={selectedDate} />
    </View>
  )
}

const s = StyleSheet.create({
  root:          { flex: 1, backgroundColor: colors.bg },
  monthHeader:   { flexDirection:'row', alignItems:'center', justifyContent:'space-between',
                   paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.sm },
  navBtn:        { padding: spacing.sm },
  navArrow:      { fontSize: 28, color: colors.text2, lineHeight: 32 },
  monthTitle:    { fontFamily: typography.serif, fontSize: typography.sizes.xl, color: colors.text },
  dayHeaders:    { flexDirection:'row', paddingHorizontal: spacing.lg, marginBottom: spacing.xs },
  dayHeader:     { flex:1, textAlign:'center', fontSize: typography.sizes.xs,
                   fontWeight: typography.weights.medium, color: colors.text3,
                   textTransform:'uppercase', letterSpacing: 0.5 },
  grid:          { flexDirection:'row', flexWrap:'wrap', paddingHorizontal: spacing.lg },
  dayCell:       { width:'14.28%', paddingVertical: 3, alignItems:'center' },
  dayNum:        { width:30, height:30, borderRadius:15, alignItems:'center', justifyContent:'center' },
  dayNumToday:   { backgroundColor: colors.green },
  dayNumSelected:{ backgroundColor: colors.surface2 },
  dayNumText:    { fontSize: typography.sizes.sm, color: colors.text },
  dayNumDim:     { color: colors.text3 },
  dayNumTodayText:  { color: '#fff', fontWeight: typography.weights.semibold },
  dayNumSelectedText: { fontWeight: typography.weights.medium },
  eventDots:     { flexDirection:'row', marginTop:2, height:6, alignItems:'center' },
  dayEventsHeader: { flexDirection:'row', alignItems:'center', justifyContent:'space-between',
                     paddingHorizontal:spacing.lg, paddingVertical:spacing.md,
                     borderTopWidth:1, borderTopColor:colors.border, marginTop:spacing.sm },
  dayEventsTitle:{ fontFamily: typography.serif, fontSize: typography.sizes.lg, color: colors.text },
  addBtn:        { backgroundColor: colors.green, borderRadius: radius.full, paddingVertical:6, paddingHorizontal:14 },
  addBtnText:    { color:'#fff', fontSize:typography.sizes.sm, fontWeight:typography.weights.medium },
  eventList:     { flex:1 },
  eventCard:     { backgroundColor:colors.surface, borderRadius:radius.md, marginBottom:spacing.sm,
                   borderLeftWidth:3, borderLeftColor:colors.border, ...shadows.sm },
  eventCardInner:{ flexDirection:'row', alignItems:'center', padding:spacing.md },
  eventTitle:    { fontSize:typography.sizes.base, fontWeight:typography.weights.medium, color:colors.text, marginBottom:3 },
  eventMeta:     { fontSize:typography.sizes.sm, color:colors.text2, marginTop:2 },
  memberBadge:   { width:34, height:34, borderRadius:17, alignItems:'center', justifyContent:'center' },
  memberBadgeText:{ fontSize:typography.sizes.xs, fontWeight:typography.weights.medium },
  emptyState:    { alignItems:'center', paddingVertical:spacing.xxl },
  emptyEmoji:    { fontSize:36, marginBottom:spacing.sm },
  emptyText:     { fontSize:typography.sizes.base, color:colors.text3, marginBottom:spacing.md },
  emptyBtn:      { borderWidth:1, borderColor:colors.borderStrong, borderRadius:radius.full,
                   paddingVertical:8, paddingHorizontal:20 },
  emptyBtnText:  { fontSize:typography.sizes.sm, color:colors.text2 },
})

const ms = StyleSheet.create({
  container:  { flex:1, backgroundColor:colors.bg },
  header:     { flexDirection:'row', alignItems:'center', justifyContent:'space-between',
                padding:spacing.lg, borderBottomWidth:1, borderBottomColor:colors.border,
                backgroundColor:colors.surface },
  cancel:     { fontSize:typography.sizes.base, color:colors.text2 },
  title:      { fontSize:typography.sizes.base, fontWeight:typography.weights.medium, color:colors.text },
  add:        { fontSize:typography.sizes.base, color:colors.green, fontWeight:typography.weights.medium },
  body:       { flex:1, padding:spacing.lg },
  input:      { borderWidth:1, borderColor:colors.borderStrong, borderRadius:radius.sm,
                padding:spacing.md, fontSize:typography.sizes.base, color:colors.text,
                backgroundColor:colors.surface, marginBottom:spacing.md },
  titleInput: { fontSize:typography.sizes.xl, borderWidth:0, borderBottomWidth:1, borderRadius:0,
                paddingHorizontal:0, marginBottom:spacing.lg, fontWeight:typography.weights.medium },
  label:      { fontSize:typography.sizes.sm, fontWeight:typography.weights.medium, color:colors.text2, marginBottom:5 },
  row:        { flexDirection:'row', gap:spacing.sm },
  halfField:  { flex:1 },
  memberScroll:{ marginBottom:spacing.lg },
  memberChip: { borderWidth:1, borderColor:colors.borderStrong, borderRadius:radius.full,
                paddingVertical:6, paddingHorizontal:14, marginRight:spacing.sm,
                backgroundColor:colors.surface },
  memberChipActive: { backgroundColor:colors.green, borderColor:colors.green },
  memberChipText: { fontSize:typography.sizes.sm, color:colors.text2 },
})
